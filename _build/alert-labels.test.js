"use strict";
// Run with node --test _build/alert-labels.test.js. No external calls or real contacts.
const test = require("node:test");
const assert = require("node:assert/strict");
const db = require("../api/_db");
const sms = require("../api/_sms");
const ai = require("../api/_ai");
const incoming = require("../api/sms");
const missed = require("../api/voice");

const from = "+12025550123", owner = "+12025550199";
const client = { phone: from, name: "Sample Client" };

async function simulate(t, opt = {}) {
  const sent = [], oldOwner = process.env.DAN_MOBILE;
  process.env.DAN_MOBILE = owner;
  t.after(() => {
    if (oldOwner === undefined) delete process.env.DAN_MOBILE;
    else process.env.DAN_MOBILE = oldOwner;
  });
  const stub = (obj, methods) => {
    for (const [key, fn] of Object.entries(methods)) t.mock.method(obj, key, fn);
  };
  const capture = async (to, text) => { sent.push({ to, text }); return true; };
  const noop = async () => {};
  stub(globalThis, { fetch: async () => { throw Error("Offline test"); } });
  stub(sms, { configured: () => true, validTwilioSignature: () => true,
    sendText: capture, tellDan: text => capture(owner, text), cancelScheduled: noop });
  stub(db, { configured: () => true, cmd: async () => "OK",
    settings: async () => ({ ai: { alerts: opt.alerts || "all" }, missedCall: { on: true, ring: false, text: "Sample reply" } }),
    getLead: async phone => ({ phone, name: opt.leadName }),
    clients: opt.clients || (async () => [client]), saveLead: noop, stopFollowups: noop, addNeed: noop, logActivity: noop });
  stub(ai, { handle: async () => opt.done || null });
  const res = { setHeader() {}, end() {} };
  const handler = opt.call ? missed : incoming;
  await handler({ method: "POST", body: { From: from, Body: opt.body || "How about Tuesday?" } }, res);
  assert.equal(res.statusCode, 200);
  return sent;
}

test("manual reply uses the matching client's full name ahead of the lead", async t => {
  const sent = await simulate(t, { leadName: "Earlier name", alerts: "urgent" });
  assert.deepEqual(sent, [{ to: owner, text: 'Fig: Sample Client (202) 555-0123: "How about Tuesday?". Answer at figperformance.com/inbox' }]);
});
test("a different client never labels this sender, and lead whitespace is normalized", async t => {
  const sent = await simulate(t, { clients: async () => [{ ...client, phone: "+12025550124" }], leadName: "  Sample   Lead  " });
  assert.ok(sent[0].text.startsWith("Fig: Sample Lead (202) 555-0123:"));
});
test("a roster error still delivers the alert with the available name", async t => {
  const sent = await simulate(t, { clients: async () => { throw Error("unavailable"); }, leadName: "Saved Lead" });
  assert.ok(sent[0].text.startsWith("Fig: Saved Lead (202) 555-0123:"));
});
test("unsaved numbers are explicitly labeled and never named from message content", async t => {
  const sent = await simulate(t, { clients: async () => [], body: "I'm Sample Client" });
  assert.ok(sent[0].text.startsWith("Fig: Unknown sender (202) 555-0123:"));
});
test("assistant alerts include the number and preserve urgency and the client reply", async t => {
  const sent = await simulate(t, { done: { who: "Resolved Client", did: [], urgent: true, reply: "See you then!" } });
  assert.deepEqual(sent[0], { to: from, text: "See you then!" });
  assert.equal(sent[1].to, owner);
  assert.ok(sent[1].text.startsWith("URGENT. Fig: Resolved Client (202) 555-0123:"));
});
test("quiet notifications and opt-outs stay quiet", async t => {
  const sent = await simulate(t, { alerts: "urgent", done: { who: "Sample Client", did: [], reply: "OK" } });
  assert.deepEqual(sent, [{ to: from, text: "OK" }]);
  await incoming({ method: "POST", body: { From: from, Body: "STOP" } }, { setHeader() {}, end() {} });
  assert.equal(sent.length, 1);
});
test("missed calls use the roster name and phone in the owner's text", async t => {
  const sent = await simulate(t, { call: true });
  assert.equal(sent[1].to, owner);
  assert.ok(sent[1].text.includes("missed call from Sample Client (202) 555-0123"));
});
