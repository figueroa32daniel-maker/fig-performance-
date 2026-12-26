"use strict";
const db = require("./_db.js");
const sms = require("./_sms.js");

const completedKey = phone => "review:completed:" + phone;
const requestedKey = phone => "review:requested:" + phone;
const firstKey = phone => "review:first-session:" + phone;
const attendanceKey = id => "session:completed:" + id;

async function markSession(id, now = Date.now()) {
  if (!/^s_[A-Za-z0-9_-]{20,40}$/.test(String(id || ""))) return null;
  const session = await db.getJSON("ses:" + id);
  if (!session || Date.parse(session.start) + db.SESSION_MIN * 60000 > now) return null;
  const client = (await db.clients()).find(c => c.phone === session.phone);
  if (!client) return null;
  const at = new Date(now).toISOString();
  await db.cmd("SET", attendanceKey(id), at, "NX", "EX", "7776000");
  // Only clients added after this feature is enabled can enter the first-session workflow.
  if (client.joinedAt && Date.parse(session.start) >= Date.parse(client.joinedAt)) {
    await db.cmd("SET", firstKey(client.phone), id, "NX");
  }
  return client;
}

async function attendance(sessions) {
  if (!sessions.length) return sessions;
  const dates = await db.cmd("MGET", ...sessions.map(s => attendanceKey(s.id)));
  return sessions.map((s, i) => ({ ...s, completedAt: dates[i] || null }));
}

async function sendFirst(client, settings, now = Date.now()) {
  const phone = client.phone;
  if (!client.joinedAt || !sms.configured() || sms.quietHours(new Date(now)) || !settings.review.link) return false;
  if (!await db.cmd("GET", firstKey(phone)) || await db.cmd("GET", completedKey(phone)) ||
      await db.cmd("GET", requestedKey(phone)) || client.reviewAsked) return false;
  const lead = await db.getLead(phone);
  if (!lead || lead.optedOut || !lead.consent || lead.consent.marketingTexts !== true) return false;

  // Existing messages can predate the stored request flag. Fail closed if Twilio is unavailable.
  const history = await sms.twilio("/Messages.json?" + new URLSearchParams({ To: phone, PageSize: "400" }));
  if (!history.ok || !Array.isArray(history.j.messages)) return false;
  if (history.j.messages.some(m => String(m.body || "").includes(settings.review.link)) || history.j.next_page_uri) return false;

  // Claim before dispatch so concurrent completion confirmations and cron runs cannot duplicate a text.
  if (await db.cmd("SET", requestedKey(phone), "first-session-pending", "NX") !== "OK") return false;
  if (await db.cmd("GET", completedKey(phone))) return false;
  const freshLead = await db.getLead(phone);
  if (!freshLead || freshLead.optedOut || !freshLead.consent || freshLead.consent.marketingTexts !== true) return false;
  const text = "Hey " + sms.first(client.name) + "! It's V.E.R.A., Dan's assistant at Fig Performance. How was your first training session? We'd love to hear about your experience. If you have a moment, you can share an honest Google review here: " + settings.review.link + " Reply STOP to opt out.";
  // Keep the claim if delivery is uncertain, avoiding an accidental second request.
  const sent = await sms.sendText(phone, text);
  if (!sent) {
    await db.addNeed({ phone, who: client.name, text: "First-session review request could not be sent.", reason: "Check the texting history before retrying.", urgent: false });
    return false;
  }
  await db.cmd("SET", requestedKey(phone), new Date(now).toISOString());
  await db.logActivity({ who: client.name, did: ["sent first-session Google review request"], phone });
  return true;
}

async function run(settings, now = Date.now()) {
  for (const client of await db.clients()) {
    if (!client.joinedAt) continue;
    await sendFirst(client, settings, now);
  }
}

module.exports = { completedKey, requestedKey, markSession, attendance, sendFirst, run };
