/*
 * Fig Performance booking engine (Vercel serverless function). No Calendly: the site keeps its
 * own calendar in the database (api/_db.js) and sends its own texts (api/_sms.js).
 *
 *   GET  /api/booking                          -> open consult times (from Dan's hours in Settings)
 *   POST /api/booking {name, phone, start,...} -> books it: holds the time, texts the client, texts Dan
 *   POST /api/booking {action:"manage", t}     -> the booking behind a private "manage" link
 *   POST /api/booking {action:"cancel", t}     -> client cancels
 *   POST /api/booking {action:"move", t, start}-> client picks a new time
 */
"use strict";
const sms = require("./_sms.js");
const db = require("./_db.js");
const bland = require("./_bland.js");
const mail = require("./_mail.js");

const analytics = require("./_consultAnalytics.js");

const SITE = "https://www.figperformance.com";
const CONSENT_VERSION = "2026-11-24.1";      // bump when the wording next to the booking button changes

function send(res, status, body, cache) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cache || "no-store");
  res.end(JSON.stringify(body));
}
function clean(v, max) { return String(v == null ? "" : v).replace(/[\u0000-\u001F\u007F<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max); }
async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 10000) throw Object.assign(new Error("too big"), { code: 413 }); chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); } catch (e) { return {}; }
}
function manageUrl(id) { return SITE + "/manage?t=" + id; }
function pub(b) { return { start: b.start, status: b.status, first: sms.first(b.name), canChange: b.status === "booked" && Date.parse(b.start) > Date.now() }; }

/* Confirmation now, reminders the day before and 2 hours before. Old reminders are cleared first. */
async function sendBookingTexts(b, moved) {
  if (!sms.configured()) return false;
  try {
    await sms.cancelScheduled(b.phone);
    const ok = await sms.sendText(b.phone, sms.confirmationText(b.name, b.start, moved, manageUrl(b.id)));
    await sms.scheduleReminders(b.phone, b.name, b.start);
    return !!ok;
  } catch (e) { console.error("booking texts failed", e && e.message); return false; }
}

/* Dan's own heads-ups for this consult (separate from the client's texts; sent even if the client opted out). */
async function danHeadsUp(b) {
  try {
    if (b.danSids && b.danSids.length) await sms.cancelSids(b.danSids);
    b.danSids = b.status === "booked" ? await sms.scheduleDanReminders(b) : [];
    await db.saveBooking(b);
  } catch (e) { console.error("dan reminders failed", e && e.message); }
}

/* Booking news for Dan's phone: only when he asked for everything, or when it changes today (a consult in the
   next 12 hours cancelled or moved). The rest shows on the inbox's Today page and his daily summary. */
async function tellDanIf(text, startIso) {
  try {
    const s = await db.settings(), soon = startIso && Date.parse(startIso) - Date.now() < 12 * 3600e3;
    if (s.ai.alerts === "all" || soon) { await sms.tellDan(text); return true; }
  } catch (e) { /* not critical */ }
  return false;
}

/* Texts about a booking only go to people who ticked the appointment-texts box (and never after STOP).
   Older leads without that record keep the consent they gave under the earlier wording. */
function canText(lead) { return !!lead && !lead.optedOut && !(lead.consent && lead.consent.appointmentTexts === false); }

async function book(req, res, b) {
  if (clean(b.website, 200)) return send(res, 200, { ok: true });            // honeypot: bots get a fake success
  // Spam and "SMS pumping" guard: each booking sends texts, so bots booking with fake numbers would cost money.
  // 6 bookings an hour per address, and at most 12 an hour / 40 a day for the whole site (far above a busy day).
  const ip = sms.clientIp(req);
  if (sms.tooMany("book:" + ip, 6, 3600 * 1000) || await db.over("book:" + ip, 6, 3600)) return send(res, 429, { error: "slow_down" });
  if (await db.over("book:all:h", 12, 3600) || await db.over("book:all:d", 40, 86400)) {
    if ((await db.cmd("SET", "spam:told:" + db.dateKey(new Date()), "1", "NX", "EX", "90000")) === "OK") await sms.tellDan("URGENT. Fig: unusually many online bookings at once, so online booking is paused for now (likely a bot). Check figperformance.com/inbox. It reopens on its own.");
    return send(res, 429, { error: "slow_down" });
  }
  const name = clean(b.name, 80), email = clean(b.email, 254).toLowerCase(), phone = sms.usPhone(b.phone);
  const goal = clean(b.goal, 850), start = clean(b.start, 40);
  if (name.length < 2) return send(res, 400, { error: "name" });
  if (!phone) return send(res, 400, { error: "phone" });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return send(res, 400, { error: "email" });
  if (b.consent !== true) return send(res, 400, { error: "consent" });

  // The time must be one the site is offering right now (Dan's hours, notice period, not taken).
  if ((await db.openSlots()).indexOf(start) < 0) return send(res, 409, { error: "taken" });

  // One upcoming consult per mobile: stops scripts booking (and texting) the same number repeatedly.
  let lead = await db.getLead(phone);
  if (lead && lead.optedOut && sms.configured()) { /* still allowed to book; we just won't text them */ }
  if (lead && lead.bookingId) {
    const cur = await db.getBooking(lead.bookingId);
    if (cur && cur.status === "booked" && Date.parse(cur.start) > Date.now()) return send(res, 409, { error: "already_booked" });
  }

  const measurement = analytics.attribution(req, b);
  const account = measurement && measurement.properties.instagram_account;
  const rec = await db.createBooking({
    ...(account ? { instagramAccount: account } : {}),
    name, phone, email, goal, start,
    source: measurement && [clean(b.utm_source, 60), clean(b.utm_medium, 60), clean(b.utm_campaign, 60)].filter(Boolean).join(" / ") || "website"
  });
  if (!rec) return send(res, 409, { error: "taken" });

  // The reservation is durable. Run metrics alongside the existing work, even if the tab closes.
  const measured = analytics.confirmed(measurement).catch(() => console.warn("Consult metrics unavailable"));
  const mailed = mail.sendBooking({
    name, phone: sms.prettyPhone(phone), email, goal, start,
    want: clean(b.want, 300), why: clean(b.why, 300), hard: clean(b.hard, 300),
    smsAppt: b.smsAppt === true, marketing: b.marketing === true, policy: clean(b.policy, 20) || CONSENT_VERSION,
    source: measurement ? rec.source : "", page: measurement ? clean(b.page, 120) : ""
  });

  // The consent record: what they agreed to, when, and from where. Kept with the lead.
  const now = new Date().toISOString();
  lead = Object.assign({ phone, created: now, status: "new" }, lead || {}, {
    name, email: email || (lead && lead.email) || "", goal: goal || (lead && lead.goal) || "",
    status: "booked", bookingId: rec.id, lastStart: start, followStep: 0,
    consent: {
      at: now, ip: sms.clientIp(req), version: CONSENT_VERSION, page: clean(b.page, 120) || "/",
      appointmentTexts: b.smsAppt === true,                 // only if they ticked the separate, unchecked appointment-texts box
      marketingTexts: b.marketing === true                  // only if they ticked the separate, optional box
    }
  });
  await db.saveLead(lead);
  await db.stopFollowups(phone);

  const texted = canText(lead) ? await sendBookingTexts(rec, false) : false;
  const w = sms.when(start);
  await danHeadsUp(rec);
  const news = "New consult booked: " + name + ", " + w.day + " " + w.time + ", " + sms.prettyPhone(phone) + (goal ? ". " + goal.slice(0, 240) : "");
  const told = await tellDanIf(news, start);
  await measured;
  const emailed = await mailed;                                            // false: the browser sends the email instead
  // A browser can block that email, so a booking the server could not email always gets Dan one text, whatever his alert setting.
  if (!emailed && !told) { try { await sms.tellDan(news); } catch (e) { /* still on the Today page */ } }
  return send(res, 200, { ok: true, start, texting: texted, emailed, email_note: emailed ? undefined : mail.lastNote(), manage_url: "/manage?t=" + rec.id });
}

async function manage(req, res, b) {
  if (sms.tooMany("manage:" + sms.clientIp(req), 30, 3600 * 1000) || await db.over("manage:" + sms.clientIp(req), 30, 3600)) return send(res, 429, { error: "slow_down" });
  const rec = await db.getBooking(b.t);
  if (!rec) return send(res, 404, { error: "not_found" });
  if (b.action === "manage") return send(res, 200, { ok: true, booking: pub(rec) });
  if (rec.status !== "booked" || Date.parse(rec.start) < Date.now()) return send(res, 409, { error: "closed", booking: pub(rec) });
  const lead = (await db.getLead(rec.phone)) || {};
  const was = sms.when(rec.start);

  if (b.action === "cancel") {
    const oldStart = rec.start;
    await db.cancelBooking(rec, "client");
    if (sms.configured() && canText(lead)) { try { await sms.cancelScheduled(rec.phone); await sms.sendText(rec.phone, sms.consultRescheduleText(rec.name, oldStart)); } catch (e) { /* booking is cancelled either way */ } }
    await danHeadsUp(rec);
    await tellDanIf("Cancelled by client: " + rec.name + ", " + was.day + " " + was.time + ", " + sms.prettyPhone(rec.phone), oldStart);
    return send(res, 200, { ok: true, booking: pub(rec) });
  }
  if (b.action === "move") {
    const start = clean(b.start, 40), oldStartMove = rec.start;
    if ((rec.moved || 0) >= 3) return send(res, 409, { error: "too_many_moves" });
    if (start === rec.start) return send(res, 200, { ok: true, texting: false, booking: pub(rec) });
    if ((await db.openSlots(null, rec.id)).indexOf(start) < 0 || !(await db.moveBooking(rec, start))) return send(res, 409, { error: "taken" });
    if (lead.phone) { lead.lastStart = start; await db.saveLead(lead); }
    if (sms.configured() && !canText(lead)) { try { await sms.cancelScheduled(rec.phone); } catch (e) { /* nothing queued */ } }
    const texted = canText(lead) ? await sendBookingTexts(rec, true) : false;
    const w = sms.when(start);
    await danHeadsUp(rec);
    await tellDanIf("Rescheduled: " + rec.name + ", was " + was.day + " " + was.time + ", now " + w.day + " " + w.time, Date.parse(start) < Date.parse(oldStartMove) ? start : oldStartMove);
    return send(res, 200, { ok: true, texting: texted, booking: pub(rec) });
  }
  return send(res, 400, { error: "action" });
}

function assistantAvailability(slots, date, period, now = new Date()) {
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone: db.TZ, weekday: "long", month: "long", day: "numeric",
    hour: "numeric", minute: "2-digit"
  });
  const today = db.dateKey(now);
  const matches = [];
  const chosenDays = new Set();
  for (const iso of slots) {
    const start = new Date(iso);
    const day = db.dateKey(start);
    const { hour } = db.pacificParts(start);
    if (date && date !== day) continue;
    if (period === "morning" && hour >= 12) continue;
    if (period === "afternoon" && (hour < 12 || hour >= 17)) continue;
    if (period === "evening" && hour < 17) continue;
    if (!date && chosenDays.has(day)) continue;
    matches.push(format.format(start) + " Pacific");
    chosenDays.add(day);
    if (matches.length === 2) break;
  }
  return {
    today, timeZone: db.TZ,
    availability: matches.length ? matches.join(" or ") : "No matching openings",
    reservationCreated: false
  };
}

module.exports = async function handler(req, res) {
  try {
    if (!db.configured()) return send(res, 503, { error: "not_configured" });
    if (req.method === "GET") {
      const search = new URL(req.url || "/", SITE).searchParams;
      if (search.get("view") === "assistant") {
        const date = search.get("date") || "", period = search.get("period") || "";
        if ((date && date !== "any" && !/^\d{4}-\d{2}-\d{2}$/.test(date)) ||
            !["", "any", "morning", "afternoon", "evening"].includes(period)) {
          return send(res, 400, { error: "invalid_filter" });
        }
        const slots = await db.openSlots();
        if (!date && !period) {
          const now = new Date();
          const options = ["morning", "afternoon", "evening"].map(part =>
            part + ": " + assistantAvailability(slots, "", part, now).availability
          );
          return send(res, 200, {
            today: db.dateKey(now), timeZone: db.TZ,
            availability: options.join(" | "), reservationCreated: false
          });
        }
        return send(res, 200, assistantAvailability(slots, date === "any" ? "" : date, period));
      }
      const slots = await db.openSlots();
      try { await db.carrierWatch(); } catch (e) { /* never slows or breaks the calendar */ }
      return send(res, 200, { duration: db.CONSULT_MIN, slots, aiCallbackAvailable: bland.enabled() }, "public, max-age=0, s-maxage=30, stale-while-revalidate=30");
    }
    if (req.method === "POST") {
      if (!String(req.headers["content-type"] || "").includes("application/json")) return send(res, 415, { error: "json_only" });
      const b = await readBody(req);
      if (b.action === "ai_callback") {
        const status = await bland.accept(req, b);
        return send(res, status, { ok: status === 202 });
      }
      if (b.action === "manage" || b.action === "cancel" || b.action === "move") return await manage(req, res, b);
      return await book(req, res, b);
    }
    res.setHeader("Allow", "GET, POST");
    return send(res, 405, { error: "method" });
  } catch (e) {
    console.error("booking error", e && e.message);
    return send(res, e && e.code ? e.code : 500, { error: "server" });
  }
};
