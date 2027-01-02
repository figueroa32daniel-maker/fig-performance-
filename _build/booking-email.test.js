"use strict";
// Run with node --test _build/booking-email.test.js. No external calls or real contacts.
const test = require("node:test");
const assert = require("node:assert/strict");
const db = require("../api/_db");
const sms = require("../api/_sms");
const analytics = require("../api/_consultAnalytics");
const booking = require("../api/booking");

const start = "2030-01-15T03:00:00.000Z";
const good = { name: "TEST Person", phone: "(202) 555-0123", start, consent: true, goal: "Wants to: a | Why now: b | Most frustrating: c",
  want: "a", why: "b", hard: "c", policy: "2027-01-01.1" };

async function run(t, body, reply, alerts = "urgent") {
  const posts = [], texts = [], noop = async () => {};
  const stub = (o, m) => { for (const [k, f] of Object.entries(m)) t.mock.method(o, k, f); };
  stub(console, { error() {} });
  stub(globalThis, { fetch: async (url, o) => { posts.push({ url, o, mail: JSON.parse(o.body) }); return reply(); } });
  stub(sms, { configured: () => false, tellDan: async x => { texts.push(x); return true; }, scheduleDanReminders: async () => [], tooMany: () => false });
  stub(analytics, { attribution: () => null, confirmed: noop });
  stub(db, { configured: () => true, over: async () => false, openSlots: async () => [start], getLead: async () => null,
    createBooking: async r => ({ ...r, id: "x".repeat(24), status: "booked" }), saveLead: noop, saveBooking: noop,
    stopFollowups: noop, settings: async () => ({ ai: { alerts } }) });
  const res = { setHeader() {}, end(s) { this.json = JSON.parse(s); } };
  await booking({ method: "POST", headers: { "content-type": "application/json" }, body, socket: {} }, res);
  return { res, posts, texts };
}
const json = (o, status = 200) => () => new Response(JSON.stringify(o), { status });

test("booking emails Dan from the server with all three answers", async t => {
  const { res, posts, texts } = await run(t, good, json({ success: "true" }));
  assert.equal(texts.length, 0);
  assert.equal(res.statusCode, 200); assert.equal(res.json.emailed, true); assert.equal(posts.length, 1);
  const { url, o, mail } = posts[0];
  assert.equal(url, "https://formsubmit.co/ajax/figueroa32daniel@gmail.com");
  assert.equal(o.headers.Referer, "https://www.figperformance.com/");
  assert.equal(mail["Wants to"], "a"); assert.equal(mail["Why now"], "b"); assert.equal(mail["Most frustrating"], "c");
  assert.equal(mail._cc, "trainat@figperformance.com");
  assert.equal(mail._subject, "New consult booked: TEST Person · Monday, January 14 at 7:00 PM (Pacific)");
});
for (const [name, reply] of [["refuses", json({ success: "false", message: "no" })], ["errors", json({}, 403)],
  ["is unreachable", () => { throw new TypeError("down"); }], ["returns a web page", () => new Response("<html>", { status: 200 })]])
  test("booking still succeeds and reports emailed:false when the mail service " + name, async t => {
    const { res, texts } = await run(t, good, reply);
    assert.equal(texts.length, 1); assert.match(texts[0], /^New consult booked: TEST Person/);
    assert.equal(res.statusCode, 200); assert.equal(res.json.ok, true); assert.equal(res.json.emailed, false);
  });
test("bots and rejected bookings send no email", async t => {
  assert.equal((await run(t, { ...good, website: "spam" }, json({ success: "true" }))).posts.length, 0);
  t.mock.restoreAll();
  assert.equal((await run(t, { ...good, phone: "12" }, json({ success: "true" }))).posts.length, 0);
});
test("no second text when Dan already gets one for every booking", async t => {
  assert.equal((await run(t, good, json({}, 403), "all")).texts.length, 1);
  t.mock.restoreAll();
  assert.equal((await run(t, good, json({ success: "true" }), "all")).texts.length, 1);
});
