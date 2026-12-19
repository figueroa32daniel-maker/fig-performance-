"use strict";
const db = require("./_db.js");
const sms = require("./_sms.js");
const vera = require("./_vera.js");

module.exports = async function handler(req, res) {
  const secret = process.env.CRON_SECRET || "";
  if (req.method !== "GET" || secret.length < 16 ||
      !sms.safeEqual(String(req.headers.authorization || ""), "Bearer " + secret)) {
    return res.status(401).json({ ok: false });
  }
  try {
    const now = Date.now();
    const plan = vera.campaign(now);
    // 02:00 UTC Monday is 6 PM PST Sunday for this December batch.
    if (plan && db.configured() && sms.configured() &&
        +new Intl.DateTimeFormat("en-US", { timeZone: db.TZ, hourCycle: "h23", hour: "2-digit" }).format(now) === 18) {
      await vera.report(plan);
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("V.E.R.A. report failed", error.message);
    return res.status(500).json({ ok: false });
  }
};
