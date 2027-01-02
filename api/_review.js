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
  if (!session || !Number.isFinite(Date.parse(session.start)) || Date.parse(session.start) + db.SESSION_MIN * 60000 > now) return null;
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

// Approval is separate from the editable, staff-initiated request. Saving unrelated
// settings or deploying a new template cannot enable a campaign.
const approvalKey = "review:day30:approval";
const day = 86400000;
const link = "https://www.figperformance.com/review";
const template = "Hi {first}, it's Dan at FIG Performance. Would you share an honest Google review of your first month? " + link + " Reply STOP to opt out.";
const pending = "day30-pending";
const isRequest = (text, savedLink) => !!((savedLink && text.includes(savedLink)) ||
  /figperformance\.com\/reviews?\b|search\.google\.com\/local\/writereview|g\.page\/r\/[^\s]+\/review\b/i.test(text));

async function status() {
  const a = await db.getJSON(approvalKey);
  const active = !!(a && a.text === template && Number.isSafeInteger(a.since) && a.since > 0);
  return { text: template, active, since: active ? a.since : null };
}

async function setApproval(enabled, text, now = Date.now()) {
  if (enabled === false) await db.cmd("DEL", approvalKey);
  else if (enabled === true && text === template) {
    await db.setJSON(approvalKey, { text, since: now });
  } else return null;
  return status();
}

function hasConsent(lead) {
  return !!(lead && !lead.optedOut && lead.consent && lead.consent.marketingTexts === true);
}

async function sendDue(client, id, facts, approval, savedLink, now) {
  const phone = client.phone;
  const [raw, attended, complete, asked] = facts;
  if (!raw || !attended || complete || asked) return;
  const session = JSON.parse(raw);
  const start = Date.parse(session.start);
  const end = start + db.SESSION_MIN * 60000;
  const due = end + 30 * day;
  // Only recently due visits, never a catch-up blast when first approved or resumed.
  if (session.phone !== phone || session.id !== id || !(start >= Date.parse(client.joinedAt)) ||
      !(Date.parse(attended) >= end && Date.parse(attended) <= now) ||
      !(due >= approval.since && due <= now && now < due + 2 * day)) return;
  if (!hasConsent(await db.getLead(phone))) return;

  // Prior manual requests may predate the database flag. Skip incomplete histories.
  const history = await sms.twilio("/Messages.json?" + new URLSearchParams({ To: phone, PageSize: "400" }));
  if (!history.ok || !Array.isArray(history.j?.messages) || history.j.next_page_uri ||
      history.j.messages.some(m => isRequest(String(m.body || ""), savedLink))) return;

  const fresh = (await db.clients()).find(c => c.phone === phone && c.joinedAt === client.joinedAt);
  if (!fresh || fresh.reviewAsked || !hasConsent(await db.getLead(phone))) return;
  const current = await status();
  if (!current.active || current.since !== approval.since || await db.cmd("GET", completedKey(phone))) return;
  // The text history and claim are shared with the manual button. Keep the claim
  // on ambiguous delivery so a timeout never triggers another request.
  if (await db.cmd("SET", requestedKey(phone), pending, "NX") !== "OK") return;
  if (await db.cmd("GET", completedKey(phone)) || !hasConsent(await db.getLead(phone)) ||
      (await status()).since !== approval.since) return;
  const text = template.replace("{first}", sms.first(fresh.name));
  let sent = false;
  try { sent = await sms.sendText(phone, text); } catch (_) { /* delivery unknown */ }
  if (!sent) {
    await db.addNeed({ phone, who: fresh.name, text: "30-day review text delivery is uncertain.", reason: "Check the conversation before following up.", urgent: false });
    return;
  }
  await db.cmd("SET", requestedKey(phone), new Date(now).toISOString());
  await db.logActivity({ who: fresh.name, did: ["sent 30-day Google review request"], phone });
}

async function run(settings, now = Date.now()) {
  const approval = await status();
  if (!approval.active || !settings.review.link || !sms.configured() || sms.quietHours(new Date(now))) return;
  const clients = (await db.clients()).filter(c => c.joinedAt && !c.reviewAsked);
  if (!clients.length) return;
  const first = await db.cmd("MGET", ...clients.map(c => firstKey(c.phone)));
  const candidates = clients.map((c, i) => ({ client: c, id: first[i] }))
    .filter(c => /^s_[A-Za-z0-9_-]{20,40}$/.test(c.id));
  // Fetch eligibility in batches so completed clients do not delay the rest of the daily job.
  for (let at = 0; at < candidates.length; at += 40) {
    const batch = candidates.slice(at, at + 40);
    const facts = await db.cmd("MGET", ...batch.flatMap(({ client, id }) =>
      ["ses:" + id, attendanceKey(id), completedKey(client.phone), requestedKey(client.phone)]));
    for (const [i, { client, id }] of batch.entries()) {
      try { await sendDue(client, id, facts.slice(4 * i, 4 * i + 4), approval, settings.review.link, now); }
      catch (_) { console.error("30-day review check skipped for a client"); }
    }
  }
}

module.exports = { completedKey, requestedKey, markSession, attendance, run, status, setApproval, isRequest, pending };
