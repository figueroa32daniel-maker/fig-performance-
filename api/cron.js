/*
 * Daily follow-ups (Vercel Cron runs this once a day, mid-morning Pacific; see vercel.json).
 * Sends the next follow-up text to each person who is due, but ONLY if all of these are true:
 *   - they ticked the optional marketing box when they booked
 *   - they have not texted STOP
 *   - Dan hasn't marked them signed up or not interested, and they haven't replied
 *   - it's between 9 AM and 8 PM Pacific
 * It is safe for anyone to call this address: it only does work that is already due, and at most once.
 */
"use strict";
const sms = require("./_sms.js");
const db = require("./_db.js");
const ai = require("./_ai.js");
const health = require("./health.js");
const bland = require("./_bland.js");
const vera = require("./_vera.js");
const reviews = require("./_review.js");

function done(res, code, body) { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(body)); }
function eligible(lead) {
  return lead && lead.consent && lead.consent.marketingTexts === true && !lead.optedOut &&
    (lead.status === "showed" || lead.status === "no_show") && lead.followBase;
}

/* Dan's daily summary: today's schedule, what the assistant did, and the few things that need him. */
async function digest(now, low, asked, auto) {
  auto = auto || { showed: [], signed: [] };
  const today = db.dateKey(new Date(now)), dayStart = db.zonedToUtc(today, "00:00").getTime(), dayEnd = dayStart + 864e5;
  const sessions = (await db.sessionsBetween(now, dayEnd)).length;
  const consults = (await db.bookingsBetween(now, dayEnd)).filter(b => b.status === "booked");
  const byAssistant = (await db.sessionsBetween(now - 864e5, now + 21 * 864e5)).filter(x => x.by === "assistant" && Date.parse(x.created || 0) > now - 864e5).length;
  const open = (await db.needs()).filter(n => !n.done);
  const unmarked = (await db.bookingsBetween(now - 36 * 3600e3, now - 2 * 3600e3)).filter(b => b.status === "booked");
  const unconfirmed = (await db.bookingsBetween(now, now + 30 * 3600e3)).filter(b => b.status === "booked" && !b.confirmed);
  const lines = ["Fig today: " + sessions + " session" + (sessions === 1 ? "" : "s") + " and " + consults.length + " consult" + (consults.length === 1 ? "" : "s") + " still ahead" +
    (consults.length ? " (" + consults.slice(0, 3).map(b => sms.first(b.name) + " " + sms.when(b.start).time).join(", ") + ")" : "") + "."];
  if (byAssistant) lines.push("Assistant booked " + byAssistant + " session" + (byAssistant === 1 ? "" : "s") + " in the last day.");
  if (asked) lines.push("Asked " + asked + " client" + (asked === 1 ? "" : "s") + " for this week's times.");
  if (open.length) lines.push(open.length + " message" + (open.length === 1 ? " needs" : "s need") + " you: " + open.slice(0, 2).map(n => n.who.split(" ")[0] + " (" + n.reason.slice(0, 40) + ")").join(", ") + ".");
  if (unconfirmed.length) lines.push("Not confirmed yet: " + unconfirmed.slice(0, 3).map(b => sms.first(b.name) + " " + sms.when(b.start).time).join(", ") + ".");
  if (auto.showed.length) lines.push("Marked as showed: " + auto.showed.map(sms.first).join(", ") + " (follow-ups started; if they didn't come, tap No-show under Consults).");
  if (auto.signed.length) lines.push("Already clients, marked signed up: " + auto.signed.map(sms.first).join(", ") + ".");
  if (unmarked.length) lines.push(unmarked.length + " consult" + (unmarked.length === 1 ? "" : "s") + " from today still to mark.");
  if (low.length) lines.push("Low on sessions: " + low.map(x => sms.first(x.name) + " (" + x.credits + ")").join(", ") + ".");
  lines.push("figperformance.com/inbox");
  return lines.join(" ");
}

module.exports = async function handler(req, res) {
  try {
    if (!db.configured()) return done(res, 200, { ok: true, skipped: "not set up" });
    if (sms.tooMany("cron", 6, 3600 * 1000)) return done(res, 429, { error: "slow_down" });
    // Only the scheduler may run this. With CRON_SECRET set in Vercel, Vercel sends it and nothing else gets in.
    // Without it: one run a day, between 10 AM and 8 PM Pacific, so a stranger hitting this address can at most
    // make the day's run happen a little early, never twice and never at night.
    const auth = String(req.headers.authorization || ""), cs = process.env.CRON_SECRET || "";
    if (cs.length >= 16) { if (!sms.safeEqual(auth, "Bearer " + cs)) return done(res, 401, { error: "unauthorized" }); }
    else if (!process.env.CRON_OPEN) {
      const h = +new Intl.DateTimeFormat("en-US", { timeZone: db.TZ, hourCycle: "h23", hour: "2-digit" }).format(new Date());
      if (h < 10 || h >= 20) return done(res, 200, { ok: true, skipped: "outside daytime" });
      if ((await db.cmd("SET", "cron:ran:" + db.dateKey(new Date()), "1", "NX", "EX", "90000")) !== "OK") return done(res, 200, { ok: true, skipped: "already ran today" });
    }
    const now0 = Date.now();
    try { await bland.collect(now0); await bland.dispatch(now0); }
    catch (e) { console.error("AI consult callback processing failed"); }
    try { await db.cmd("SET", "health:cron", String(now0)); } catch (e) { /* heartbeat for /api/health */ }
    let low = [];
    try { low = (await db.tallySessions(now0)).low; } catch (e) { console.error("session count failed", e && e.message); }   // sessions that happened come off each client's count
    try { await db.ensureFixed(3); } catch (e) { console.error("fixed sessions fill failed", e && e.message); }   // keeps fixed weekly clients on the calendar
    if (!sms.configured()) return done(res, 200, { ok: true, skipped: "texting not set up" });
    if (sms.quietHours()) return done(res, 200, { ok: true, skipped: "quiet hours" });
    const s = await db.settings(), now = Date.now();
    try { await reviews.run(s, now); } catch (e) { console.error("first-session review processing failed", e && e.message); }
    let sent = 0;
    for (const phone of await db.dueFollowups(now)) {
      // Claim it first (remove from the due list) so a second run can never send the same text twice.
      if (!(await db.cmd("ZREM", "fu:due", phone))) continue;
      const lead = await db.getLead(phone);
      if (!eligible(lead)) continue;
      const step = lead.followStep || 0, plan = s.followups[step];
      if (!plan) continue;
      const ok = await sms.sendText(phone, plan.text.replace(/\{first\}/g, sms.first(lead.name)));
      if (!ok) continue;                                     // failed: dropped rather than retried forever
      sent++;
      lead.followStep = step + 1; lead.lastFollowAt = new Date().toISOString();
      await db.saveLead(lead);
      const next = s.followups[step + 1];
      if (next) await db.scheduleFollowup(phone, Date.parse(lead.followBase) + next.day * 864e5);
    }
    // Session reminders: everyone training tomorrow gets one text this morning.
    if (s.sessionReminders) {
      try {
        const tomorrow = db.dateKey(new Date(now + 864e5)), from = db.zonedToUtc(tomorrow, "00:00").getTime();
        const byPhone = new Map();
        (await db.sessionsBetween(from, from + 864e5 - 1)).forEach(x => { if (db.dateKey(new Date(x.start)) === tomorrow) byPhone.set(x.phone, (byPhone.get(x.phone) || []).concat([x])); });
        for (const [phone, list] of byPhone) {
          if ((await db.cmd("SET", "rem:" + phone + ":" + tomorrow, "1", "NX", "EX", "172800")) !== "OK") continue;
          const lead = await db.getLead(phone); if (lead && lead.optedOut) continue;
          const w = sms.when(list[0].start);
          await sms.sendText(phone, "Hi " + sms.first(list[0].name) + ", reminder from Fig Performance: you train tomorrow (" + w.day.split(",")[0] + ") at " +
            list.map(x => sms.when(x.start).time).join(" and ") + ". Need to change it? Just text back here.");
        }
      } catch (e) { console.error("session reminders failed", e && e.message); }
    }
    // Self-check: if a part of the system is down, Dan hears about it the same morning (on its own).
    try {
      const hc = await health.check();
      if (!hc.ok && (await db.cmd("SET", "health:told:" + db.dateKey(new Date()), "1", "NX", "EX", "90000")) === "OK") await sms.tellDan("Fig system check: problem with " + hc.problems.join(", ") + ". Claude's monitor will look at it; details at figperformance.com/api/health");
    } catch (e) { console.error("health check failed", e && e.message); }
    // Sunday morning: the assistant asks clients with nothing booked what times they want this week.
    let asked = 0;
    try {
      const plan = vera.campaign(now);
      asked = plan ? await vera.outreach(plan, now) : await ai.weeklyAsk(now);
    } catch (e) { console.error("weekly ask failed", e && e.message); }
    try { await db.carrierWatch(true); } catch (e) { console.error("carrier check failed", e && e.message); }
    // Consults Dan didn't mark by now count as "showed", so their follow-ups start on their own.
    let auto = { showed: [], signed: [] };
    try { auto = await require("./inbox.js").autoMark(now); } catch (e) { console.error("auto mark failed", e && e.message); }
    // ONE text to Dan a day with everything that isn't an emergency.
    try {
      if ((await db.cmd("SET", "digest:" + db.dateKey(new Date()), "1", "NX", "EX", "90000")) === "OK") {
        const text = await digest(now, low, asked, auto);
        if (text) await sms.tellDan(text);
      }
    } catch (e) { console.error("digest failed", e && e.message); }
    return done(res, 200, { ok: true, sent });
  } catch (e) {
    console.error("cron error", e && e.message);
    return done(res, 500, { error: "server" });
  }
};
