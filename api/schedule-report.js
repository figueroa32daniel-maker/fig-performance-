"use strict";
const db = require("./_db.js");
const sms = require("./_sms.js");

const reportHours = new Set([4, 8, 12, 17, 20]);

async function report(now) {
  const today = db.dateKey(new Date(now));
  const start = db.zonedToUtc(today, "00:00").getTime();
  const nextDate = db.dateKey(new Date(start + 36 * 3600e3));
  const end = db.zonedToUtc(nextDate, "00:00").getTime();
  const [sessions, consults, clients] = await Promise.all([
    db.sessionsBetween(start, end - 1), db.bookingsBetween(start, end - 1), db.clients()
  ]);
  const items = sessions.map(s => ({ ...s, kind: "training" }))
    .concat(consults.filter(s => s.status === "booked" || s.status === "showed").map(s => ({ ...s, kind: "consult" })))
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
  const time = new Intl.DateTimeFormat("en-US", { timeZone: db.TZ, hour: "numeric", minute: "2-digit" });
  const date = new Intl.DateTimeFormat("en-US", { timeZone: db.TZ, weekday: "short", month: "short", day: "numeric" });
  const lines = ["Fig schedule • " + date.format(new Date(now)) + " • " + time.format(new Date(now))];
  if (!items.length) lines.push("No appointments today.");
  else {
    const past = items.filter(x => Date.parse(x.start) < now), future = items.filter(x => Date.parse(x.start) >= now);
    const describe = x => time.format(new Date(x.start)) + " " + x.name + (x.kind === "consult" ? " (consult" + (x.confirmed ? ")" : ", unconfirmed)") : "");
    if (future.length) lines.push("Ahead: " + future.map(describe).join("; "));
    if (past.length) lines.push("Earlier scheduled: " + past.map(describe).join("; "));
  }
  if (db.pacificParts(new Date(now)).hour === 20) {
    const followingDate = db.dateKey(new Date(end + 36 * 3600e3));
    const followingEnd = db.zonedToUtc(followingDate, "00:00").getTime();
    const [nextSessions, nextConsults] = await Promise.all([
      db.sessionsBetween(end, followingEnd - 1), db.bookingsBetween(end, followingEnd - 1)
    ]);
    const nextItems = nextSessions.concat(nextConsults.filter(x => x.status === "booked").map(x => ({ ...x, name: x.name + " (consult)" })))
      .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
    lines.push("Tomorrow: " + (nextItems.map(x => time.format(new Date(x.start)) + " " + x.name).join("; ") || "no appointments") + ".");
  }
  const weekStart = db.weekStart(new Date(now)).getTime();
  const week = await db.sessionsBetween(weekStart, weekStart + 7 * 864e5 - 1);
  const booked = new Set(week.map(x => x.phone));
  const unbooked = clients.filter(c => !booked.has(c.phone)).map(c => sms.first(c.name));
  lines.push("This week: " + booked.size + " clients booked.");
  if (unbooked.length) lines.push("No Fig booking this week: " + unbooked.join(", ") + ".");
  lines.push("figperformance.com/inbox");
  return lines.join("\n");
}

module.exports = async function handler(req, res) {
  const secret = process.env.CRON_SECRET || "";
  if (req.method !== "GET" || secret.length < 16 ||
      !sms.safeEqual(String(req.headers.authorization || ""), "Bearer " + secret)) {
    return res.status(401).json({ ok: false });
  }
  try {
    if (!db.configured() || !sms.configured()) return res.status(503).json({ ok: false, error: "not_configured" });
    const now = Date.now(), local = db.pacificParts(new Date(now));
    if (!reportHours.has(local.hour)) return res.status(200).json({ ok: true, skipped: "outside report hours" });
    const to = sms.usPhone(process.env.DAN_MOBILE);
    if (!to) return res.status(503).json({ ok: false, error: "owner_number_missing" });
    const message = await report(now);
    const key = "schedule:report:" + db.dateKey(new Date(now)) + ":" + local.hour;
    if (await db.cmd("SET", key, "pending", "NX", "EX", "172800") !== "OK") {
      return res.status(200).json({ ok: true, skipped: "already processed" });
    }
    const sent = await sms.sendText(to, message);
    if (!sent) return res.status(502).json({ ok: false, error: "send_failed" });
    await db.cmd("SET", key, "sent", "EX", "172800");
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Owner schedule report failed", error.message);
    return res.status(500).json({ ok: false });
  }
};
module.exports.report = report;
