"use strict";
// Run with node --test _build/booking-email.test.js. No external calls or real contacts: the mail server is a pretend one on this computer.
const test = require("node:test");
const assert = require("node:assert/strict");
const net = require("node:net");
const tls = require("node:tls");
const db = require("../api/_db");
const sms = require("../api/_sms");
const analytics = require("../api/_consultAnalytics");
const booking = require("../api/booking");
const forms = require("../api/forms");

/* A tiny mail server. refuse: the command it says no to. */
async function mailbox(t, refuse) {
  const got = [];
  const server = net.createServer(s => {
    const m = {}; let data = null, buf = ""; s.setEncoding("utf8"); s.write("220 hi\r\n"); s.on("error", () => {});
    s.on("data", d => {
      buf += d;
      for (let i; (i = buf.indexOf("\r\n")) >= 0;) {
        const l = buf.slice(0, i); buf = buf.slice(i + 2);
        if (data !== null) { if (l === ".") { m.raw = data; data = null; s.write("250 queued\r\n"); } else data += l + "\r\n"; continue; }
        if (refuse && l.startsWith(refuse)) { s.write("535 no\r\n"); continue; }
        if (l.startsWith("EHLO")) s.write("250-hello\r\n250 AUTH PLAIN\r\n");
        else if (l.startsWith("AUTH")) { m.auth = Buffer.from(l.split(" ")[2], "base64").toString(); got.push(m); s.write("235 ok\r\n"); }
        else if (l.startsWith("RCPT")) { m.to = l; s.write("250 ok\r\n"); }
        else if (l === "DATA") { data = ""; s.write("354 go\r\n"); }
        else if (l === "QUIT") s.end("221 bye\r\n"); else s.write("250 ok\r\n");
      }
    });
  });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  t.after(() => server.close());
  t.mock.method(tls, "connect", () => net.connect(server.address().port, "127.0.0.1"));
  process.env.MAIL_PASSWORD = "pässword"; t.after(() => { delete process.env.MAIL_PASSWORD; });
  return got;
}
const bodyOf = m => Buffer.from(m.raw.split("\r\n\r\n")[1], "base64").toString("utf8");
const subjectOf = m => /Subject: ((?:.|\r\n )*)/.exec(m.raw)[1].replace(/\r\n /g, "").replace(/=\?UTF-8\?B\?(.*?)\?=/g, (x, b) => Buffer.from(b, "base64").toString("utf8"));

function setup(t, opt = {}) {
  const texts = [], store = new Map(), needs = [], noop = async () => {};
  const stub = (o, m) => { for (const [k, f] of Object.entries(m)) t.mock.method(o, k, f); };
  stub(console, { error() {} });
  stub(globalThis, { fetch: async () => { throw Error("nothing may leave this test"); } });
  stub(sms, { configured: () => true, tellDan: async x => { texts.push(x); }, scheduleDanReminders: async () => [], tooMany: () => false });
  stub(analytics, { attribution: () => null, confirmed: noop });
  stub(db, { configured: () => true, over: async k => (opt.over || (() => false))(k), openSlots: async () => [start], getLead: async () => null,
    createBooking: async r => ({ ...r, id: "x".repeat(24), status: "booked" }), saveLead: noop, saveBooking: noop,
    stopFollowups: noop, settings: async () => ({ ai: { alerts: opt.alerts || "urgent" } }), addNeed: async n => { needs.push(n); },
    pipeline: async cmds => { if (opt.dbDown) throw Error("db down"); cmds.forEach(c => { if (c[0] === "SET") store.set(c[1], { v: JSON.parse(c[2]), ttl: c[4] }); }); return []; } });
  return { texts, store, needs };
}
async function call(handler, body, type = "application/json", headers = {}) {
  const res = { h: {}, setHeader(k, v) { this.h[k] = v; }, end(s) { this.body = s || ""; } };
  await handler({ method: "POST", headers: { "content-type": type, host: "www.figperformance.com", ...headers }, body, socket: {} }, res);
  return res;
}
const FORM = "application/x-www-form-urlencoded";
const start = "2030-01-15T03:00:00.000Z";
const good = { name: "TEST Person", phone: "(202) 555-0123", start, consent: true, smsAppt: false, goal: "Wants to: a | Why now: b | Most frustrating: c", want: "a", why: "b", hard: "c", policy: "2027-01-01.2" };
const waiver = { _form: "sign", _honey: "", "First name": "José", "Last name": "O'Test", "Cell phone": "(202) 555-0123", Email: "test@example.com",
  "Waiver initials, section 1": "JT", "Waiver signature (typed full legal name)": "José O'Test", "Electronic signature consent": "Yes: agreed",
  "Waiver full text as signed": "1. Who <this> covers.\n\n.\n\nI SIGN IT FREELY." + " x".repeat(9000) };

test("a booking emails Dan from Fig's own mailbox with all three answers, and no extra text", async t => {
  const got = await mailbox(t), { texts } = setup(t), res = await call(booking, good);
  assert.equal(JSON.parse(res.body).ok, true); assert.equal(got.length, 1); assert.equal(texts.length, 0);
  assert.equal(got[0].auth, "\0trainat@figperformance.com\0pässword"); assert.equal(got[0].to, "RCPT TO:<figueroa32daniel@gmail.com>");
  assert.equal(subjectOf(got[0]), "New consult booked: TEST Person · Monday, January 14 at 7:00 PM (Pacific)");
  for (const x of ["Wants to: a", "Why now: b", "Most frustrating: c", "(202) 555-0123"]) assert.ok(bodyOf(got[0]).includes(x));
});
test("with no mailbox, or one that refuses, the booking still succeeds and Dan gets exactly one text", async t => {
  const a = setup(t); assert.equal(JSON.parse((await call(booking, good)).body).ok, true);
  assert.equal(a.texts.length, 1); assert.match(a.texts[0], /^New consult booked: TEST Person/); t.mock.restoreAll();
  const b = setup(t, { alerts: "all" }); await call(booking, good); assert.equal(b.texts.length, 1); t.mock.restoreAll();
  await mailbox(t, "AUTH"); const c = setup(t); assert.equal(JSON.parse((await call(booking, good)).body).ok, true); assert.equal(c.texts.length, 1);
});
test("a signed waiver is saved in full, with no expiry, before the person sees the signed page", async t => {
  const { store, texts } = setup(t), res = await call(forms, waiver, FORM);
  assert.equal(res.statusCode, 303); assert.equal(res.h.Location, "/signed");
  const [key, rec] = [...store].find(x => x[0].startsWith("form:"));
  assert.match(key, /^form:f_[\w-]{24}$/); assert.equal(rec.ttl, undefined);
  const f = Object.fromEntries(rec.v.fields);
  assert.equal(f["Waiver full text as signed"], waiver["Waiver full text as signed"]); assert.equal(f["Waiver initials, section 1"], "JT");
  assert.ok(!Object.keys(f).some(k => k[0] === "_")); assert.equal(rec.v.name, "José O'Test"); assert.equal(rec.v.phone, "+12025550123");
  assert.deepEqual(texts, ["Signed waiver: José O'Test, (202) 555-0123. Saved on figperformance.com/inbox"]);
});
test("a waiver that reaches the server unparsed is read the same way", async t => {
  const { store } = setup(t), raw = new URLSearchParams(waiver).toString();
  const res = { h: {}, setHeader(k, v) { this.h[k] = v; }, end() {} };
  await forms({ method: "POST", headers: { "content-type": FORM }, async *[Symbol.asyncIterator]() { yield Buffer.from(raw); } }, res);
  assert.equal(res.h.Location, "/signed"); assert.equal(store.size, 2);
});
test("an emailed waiver carries the full text and no second alert", async t => {
  const got = await mailbox(t), { texts } = setup(t); await call(forms, waiver, FORM);
  assert.equal(subjectOf(got[0]), "SIGNED: Fig Performance waiver - José O'Test"); assert.ok(bodyOf(got[0]).includes("I SIGN IT FREELY."));
  assert.match(got[0].raw, /Reply-To: test@example\.com/); assert.equal(texts.length, 0);
});
test("nobody is told they signed when nothing was kept", async t => {
  setup(t, { dbDown: true }); let res = await call(forms, waiver, FORM);
  assert.equal(res.statusCode, 503); assert.match(res.body, /has not been signed yet/); t.mock.restoreAll();
  const { store } = setup(t); res = await call(forms, { ...waiver, "Electronic signature consent": "" }, FORM);
  assert.equal(res.statusCode, 400); assert.equal(store.size, 0);
});
test("guide requests are saved and always open the right guide", async t => {
  let s = setup(t), res = await call(forms, { _form: "guide", _guide: "glutes", email: "A@Example.com" }, FORM);
  assert.equal(res.h.Location, "/glute-workout-plan-for-women-over-40-download"); assert.equal([...s.store.values()][0].ttl, "31536000"); assert.equal(s.texts.length, 0);
  t.mock.restoreAll(); setup(t, { dbDown: true });
  res = await call(forms, { _form: "guide", _guide: "restaurant", email: "a@example.com" }, FORM); assert.equal(res.h.Location, "/eat-out-lose-fat-download");
  for (const g of ["https://evil.example", "constructor", undefined]) assert.equal((await call(forms, { _form: "guide", _guide: g, email: "a@example.com" }, FORM)).statusCode, 400);
  assert.equal((await call(forms, { _form: "guide", _guide: "glutes", email: "a@b.co\r\nBcc: x@y.co" }, FORM)).statusCode, 400);
});
test("with a mailbox, a guide is emailed to the person and Dan, at most twice a day per address", async t => {
  const got = await mailbox(t); setup(t); await call(forms, { _form: "guide", _guide: "glutes", email: "a@example.com" }, FORM);
  assert.deepEqual(got.map(m => m.to).sort(), ["RCPT TO:<a@example.com>", "RCPT TO:<figueroa32daniel@gmail.com>"]);
  t.mock.restoreAll(); const again = await mailbox(t); setup(t, { over: k => k.startsWith("guide:") });
  await call(forms, { _form: "guide", _guide: "glutes", email: "a@example.com" }, FORM); assert.equal(again.length, 0);
});
test("a visit request is saved, listed under Needs you and texted", async t => {
  const s = setup(t), res = await call(forms, { _form: "consult", Name: "TEST", Mobile: "2025550123", Appointment: "Tuesday 5 PM", "Wants to": "a" });
  assert.deepEqual(JSON.parse(res.body), { ok: true }); assert.equal(s.needs[0].phone, "+12025550123"); assert.match(s.texts[0], /Tuesday 5 PM/);
  t.mock.restoreAll(); setup(t, { dbDown: true, over: k => k === "forms:text" });
  assert.equal((await call(forms, { _form: "consult", Name: "TEST", Mobile: "2025550123" })).statusCode, 503);
});
test("bots, other websites, unknown forms and floods are turned away", async t => {
  const { store, texts } = setup(t, { over: k => k.startsWith("forms:guide") });
  assert.equal((await call(forms, { ...waiver, _honey: "x" }, FORM)).h.Location, "/signed");
  assert.equal((await call(forms, waiver, FORM, { origin: "https://evil.example" })).statusCode, 403);
  assert.equal((await call(forms, { _form: "x" }, FORM)).statusCode, 400);
  assert.equal((await call(forms, { _form: "guide", _guide: "glutes", email: "a@example.com" }, FORM)).statusCode, 429);
  assert.equal(store.size + texts.length, 0);
  assert.equal((await call(forms, waiver, FORM, { origin: "https://www.figperformance.com" })).h.Location, "/signed");
});

test("the email list only ever gets people who checked the box, with the exact words on the page kept as proof", async t => {
  const words = require("node:fs").readFileSync(__dirname + "/../eat-out-lose-fat.html", "utf8").match(/name="optin" value="yes"><span>([^<]+)</)[1];
  const ask = async extra => { const s = setup(t); await call(forms, { _form: "guide", _guide: "glutes", email: "a@example.com", ...extra }, FORM); t.mock.restoreAll(); return [...s.store].map(x => x[1]); };
  for (const extra of [{}, { optin: "" }, { optin: "no" }]) { const [rec, sum] = await ask(extra); assert.equal(sum.v.optin, undefined); assert.match(rec.v.fields[2][1], /^No/); assert.equal(rec.ttl, "31536000"); }
  const [rec, sum] = await ask({ optin: "yes" }); assert.equal(sum.v.optin, true); assert.ok(rec.v.fields[2][1].includes(words)); assert.equal(rec.ttl, undefined);
});

test("a guide request that fails to save is never silent", async t => {
  const ask = { _form: "guide", _guide: "glutes", email: "a@real.co", optin: "yes" };
  let s = setup(t), res = await call(forms, ask, FORM); assert.equal(res.h["X-Form-Saved"], "yes"); assert.equal(s.texts.length, 0); t.mock.restoreAll();
  s = setup(t, { dbDown: true }); res = await call(forms, ask, FORM);
  assert.equal(res.h["X-Form-Saved"], "no"); assert.match(s.texts[0], /a@real\.co/); assert.equal(res.statusCode, 303);
});
test("only labeled test entries are hidden from the inbox list", async t => {
  const rows = [{ type: "guide", email: "test@example.com" }, { type: "sign", name: "TEST Please Delete", email: "test@example.com" },
    { type: "guide", email: "jo@real.co" }, { type: "sign", name: "Jo Real", email: "jo@example.com" }, { type: "consult", name: "TEST" }];
  t.mock.method(db, "cmd", async op => op === "ZREVRANGE" ? rows.map((r, i) => "f" + i) : rows.map(r => JSON.stringify(r)));
  assert.deepEqual(await forms.list(), rows.slice(2));
});
