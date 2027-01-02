"use strict";
const db = require("./_db.js");
const sms = require("./_sms.js");
const permission = require("./_reviewConsent.js");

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

// One eligibility calculation for the private staff preview and the daily job.
// Google display names do not supply a client phone number. A same-day check is
// tied to the exact client/session and approval. No Google profile data is stored.
// A coach-confirmed date belongs only to review timing. Never synthesize sessions,
// change a membership start, record attendance, or write consent or credits here.
const timingKey = phone => "review:timing:" + phone;
const timingId = id => /^r_[0-9a-f]{32}$/.test(id);
function dayThirty(date) {
  if (typeof date !== "string" || !/^20\d{2}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date+"T00:00:00Z"))) return null;
  const base = db.zonedToUtc(date,"00:00");
  if (!base) return null;
  const localDay = db.dateKey(new Date(+base + 30*day + 12*3600000));
  return db.zonedToUtc(localDay,"00:00")?.getTime() || null;
}
async function saveTiming(phone, name, date, now=Date.now()) {
  const matches = (await db.clients()).filter(c=>c.name===name);
  const client = matches[0];
  if (!phone || matches.length!==1 || client.phone!==phone || !dayThirty(date) || date>db.dateKey(new Date(now))) return false;
  const existing=await db.getJSON(timingKey(phone));
  if (existing && existing.date===date && existing.name===name && existing.joinedAt===(client.joinedAt||null)) return true;
  const id = "r_"+require("node:crypto").randomUUID().replaceAll("-","");
  await db.setJSON(timingKey(phone),{id,name,date,joinedAt:client.joinedAt||null});
  return true;
}
function readTiming(raw,client) {
  if (!raw) return null;
  const saved=JSON.parse(raw);
  if (!saved || !timingId(saved.id) || saved.name!==client.name || saved.joinedAt!==(client.joinedAt||null) ||
      !dayThirty(saved.date)) throw new Error("Review date needs verification");
  return saved;
}
const checkedKey = id => "review:checked:" + id;
const validId = id => /^s_[A-Za-z0-9_-]{20,40}$/.test(id);
const sameDay = (a,b) => db.dateKey(new Date(a)) === db.dateKey(new Date(b));
const proof = (client, approval, now, opt) => JSON.stringify([client.phone,client.name,client.joinedAt,approval.since,db.dateKey(new Date(now)),opt.id]);

// Match the 18:30 UTC job in vercel.json. Daylight saving is handled when displaying it.
function nextRun(at) {
  const d = new Date(at);
  d.setUTCHours(18,30,0,0);
  return d.getTime() + (d.getTime() < at ? day : 0);
}

async function inspect(client, id, facts, approval, settings, now, preview, timing, opt, lead) {
  const [raw, attended, complete, asked, checked] = facts;
  if (complete) return { reason: "Review marked completed" };
  if (asked || client.reviewAsked) return { reason: "Previous request or delivery pending" };
  let due;
  if (timing) {
    if (timing.id !== id) return {reason:"Review date changed"};
    due = dayThirty(timing.date);
  } else {
    if (!client.joinedAt) return { reason: "No tracked start date" };
    if (!validId(id) || !attended || !raw) return { reason: "No confirmed first session" };
    const session = JSON.parse(raw);
    const start = Date.parse(session.start);
    const end = start + db.SESSION_MIN * 60000;
    due = end + 30 * day;
    if (session.phone !== client.phone || session.id !== id || !(start >= Date.parse(client.joinedAt)) ||
        !(Date.parse(attended) >= end && Date.parse(attended) <= now)) return { reason: "Attendance needs verification" };
  }
  if (!approval.active) return { reason: "Automation paused" };
  if (due < approval.since) return { reason: "Due before activation" };
  const at = preview ? nextRun(Math.max(now, due)) : now;
  if (at < due || at >= due + 2 * day) return { reason: "Outside the 30-day request window" };
  if (!settings.review.link || !sms.configured()) return { reason: "Texting or review link unavailable" };
  if (!permission.active(opt,lead,now)) return { reason: lead?.optedOut ? "Opted out" : "No review text opt-in" };

  const verified = sameDay(now, at) && checked === proof(client,approval,now,opt);
  if (!preview && !verified) return { reason: "Google check needed" };
  const history = await sms.twilio("/Messages.json?" + new URLSearchParams({ To: client.phone, PageSize: "400" }));
  if (!history.ok || !Array.isArray(history.j?.messages) || history.j.next_page_uri)
    return { reason: "Text history incomplete" };
  if (history.j.messages.some(m => isRequest(String(m.body || ""), settings.review.link)))
    return { reason: "Review link in earlier text" };
  return { at, due, verified, today: sameDay(now, at) };
}

async function sameTiming(client,id) {
  const saved = readTiming(await db.cmd("GET",timingKey(client.phone)),client);
  return saved ? saved.id===id : await db.cmd("GET",firstKey(client.phone))===id;
}

async function sendDue(client, id, approval, now, opt) {
  const phone = client.phone;
  const fresh = (await db.clients()).find(c => c.phone === phone && c.joinedAt === client.joinedAt);
  if (!fresh || fresh.name !== client.name || fresh.reviewAsked || (await permission.current(client,now))?.id !== opt.id) return;
  const current = await status();
  if (!current.active || current.since !== approval.since || !await sameTiming(client,id) || await db.cmd("GET", completedKey(phone)) ||
      await db.cmd("GET", checkedKey(id)) !== proof(client,approval,now,opt)) return;
  // The text history and claim are shared with the manual button. Keep the claim
  // on ambiguous delivery so a timeout never triggers another request.
  if (await db.cmd("SET", requestedKey(phone), pending, "NX") !== "OK") return;
  if (await db.cmd("GET", completedKey(phone)) || (await permission.current(client,now))?.id !== opt.id ||
      (await status()).since !== approval.since || !await sameTiming(client,id) || await db.cmd("GET", checkedKey(id)) !== proof(client,approval,now,opt)) return;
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

async function processRoster(settings, now, preview) {
  const approval = await status(), rows = [];
  if (!preview && (!approval.active || !settings.review.link || !sms.configured() || sms.quietHours(new Date(now)))) return;
  const clients = (await db.clients()).filter(c => preview || !c.reviewAsked);
  for (let at = 0; at < clients.length; at += 40) {
    const batch = clients.slice(at,at+40);
    const [dates, opts, leads] = await Promise.all([
      db.cmd("MGET", ...batch.flatMap(c => [firstKey(c.phone),timingKey(c.phone)])),
      permission.lookup(batch), db.getLeads(batch.map(c=>c.phone))
    ]);
    const entries = batch.map((c,i) => {
      try {
        const timing=readTiming(dates[2*i+1],c);
        return { timing, id:timing?.id || dates[2*i] };
      } catch (_) { return { invalid:true }; }
    });
    const facts = await db.cmd("MGET", ...batch.flatMap(({phone},i) => {
      const key = entries[i].id;
      const id = validId(key) || timingId(key) ? key : "missing";
      return ["ses:"+id,attendanceKey(id),completedKey(phone),requestedKey(phone),checkedKey(id)];
    }));
    for (const [i,client] of batch.entries()) {
      const { id, timing, invalid } = entries[i];
      try {
        if (invalid) throw new Error("Review date needs verification");
        const opt = opts[i];
        const result = await inspect(client,id,facts.slice(5*i,5*i+5),approval,settings,now,preview,timing,opt,leads[i]);
        if (preview) rows.push({name:client.name,...result,...(permission.active(opt,leads[i],now) ? {optIn:opt} : {}),...(result.today ? {id} : {}),...(timing ? {startDate:timing.date} : {})});
        else if (result.verified) await sendDue(client,id,approval,now,opt);
      } catch (_) {
        if (preview) rows.push({name:client.name,reason:"Check unavailable"});
        else console.error("30-day review check skipped for a client");
      }
    }
  }
  if (preview) return {active:approval.active, asOf:now, rows};
}

async function schedule(settings, now = Date.now()) { return processRoster(settings,now,true); }
async function run(settings, now = Date.now()) { await processRoster(settings,now,false); }

// Records a screening result only. This action never dispatches a message.
async function checkGoogle(id, name, clear, now = Date.now()) {
  if ((!validId(id) && !timingId(id)) || typeof clear !== "boolean") return false;
  if (!clear) { await db.cmd("DEL", checkedKey(id)); return true; }
  const approval = await status();
  if (!approval.active || now < approval.since) return false;
  const candidates = (await db.clients()).filter(x=>x.name===name);
  if (candidates.length!==1) return false;
  const c=candidates[0];
  if (!await sameTiming(c,id)) return false;
  const timing=readTiming(await db.cmd("GET",timingKey(c.phone)),c);
  const facts = await db.cmd("MGET","ses:"+id,attendanceKey(id),completedKey(c.phone),requestedKey(c.phone),checkedKey(id));
  const [[opt],lead] = await Promise.all([permission.lookup([c]),db.getLead(c.phone)]);
  const eligibility = await inspect(c,id,facts,approval,await db.settings(),now,true,timing,opt,lead);
  if (!eligibility.today) return false;
  return await db.cmd("SET",checkedKey(id),proof(c,approval,now,opt),"EX","86400") === "OK";
}

module.exports = { completedKey, requestedKey, markSession, attendance, run, status, setApproval, isRequest, pending, schedule, checkGoogle, saveTiming };
