"use strict";
const crypto = require("node:crypto");
const db = require("./_db.js");
const sms = require("./_sms.js");

const CONSENT_VERSION = "2026-12-18.ai-callback.1";
const DUE = "ai-callback:due";
const PENDING = "ai-callback:pending";
const AGE_LIMIT = 36 * 3600 * 1000;
const LOCK_SCRIPT = "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end";

function enabled() {
  return process.env.FIG_AI_CALLBACKS === "1" &&
    !!process.env.BLAND_API_KEY && !!process.env.BLAND_AGENT_ID &&
    process.env.CRON_SECRET?.length >= 16;
}
function recordKey(phone) { return "ai-callback:consent:" + phone; }
function clip(value, length) {
  return String(value || "").replace(/[\p{C}<>]/gu, " ").replace(/\s+/g, " ").trim().slice(0, length);
}

async function withPhoneLock(phone, work, busy) {
  const key = "consult:phone-lock:" + phone;
  const token = crypto.randomUUID();
  if ((await db.cmd("SET", key, token, "NX", "EX", "30")) !== "OK") return busy;
  try { return await work(); }
  finally {
    try { await db.cmd("EVAL", LOCK_SCRIPT, "1", key, token); }
    catch (err) { console.error("consult phone lock release failed"); }
  }
}

async function eligible(phone, lead, upcoming) {
  return !upcoming.has(phone) && !lead?.bookingId && !lead?.optedOut &&
    (!lead?.status || lead.status === "new") &&
    !await db.cmd("EXISTS", "consult:has-booked:" + phone) &&
    !await db.cmd("EXISTS", "ai-callback:opt-out:" + phone);
}

async function accept(req, body) {
  if (!enabled()) return 503;
  const name = clip(body.name, 80);
  const phone = sms.usPhone(body.phone);
  if (body.aiCallback !== true || !phone || name.length < 2 || body.website) return 400;
  if (await db.over("ai-callback:ip:" + sms.clientIp(req), 4, 3600, true) ||
      await db.over("ai-callback:all", 30, 86400, true)) return 429;

  const now = Date.now();
  const consent = {
    id: crypto.randomUUID(), phone, name, at: now, granted: true,
    version: CONSENT_VERSION, page: clip(body.page, 120)
  };
  // Store the consent and queue item together. A repeat submit never creates another call.
  const script = `
    if redis.call('EXISTS', KEYS[1]) == 1 then return 0 end
    redis.call('SET', KEYS[1], ARGV[1])
    redis.call('ZADD', KEYS[2], ARGV[2], ARGV[3])
    return 1
  `;
  await db.cmd("EVAL", script, "2", recordKey(phone), DUE, JSON.stringify(consent), String(now + 15 * 60000), phone);
  return 202;
}

async function bland(path, payload) {
  const response = await fetch("https://api.bland.ai/v1/" + path, {
    method: payload ? "POST" : "GET",
    headers: { Authorization: "Bearer " + process.env.BLAND_API_KEY, "Content-Type": "application/json" },
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error("Bland HTTP " + response.status);
  return response.json();
}

async function dispatch(now, runtime = bland) {
  if (!enabled() || sms.quietHours(new Date(now))) return;
  const phones = await db.cmd("ZRANGEBYSCORE", DUE, "0", String(now), "LIMIT", "0", "5");
  if (!phones?.length) return;
  const upcoming = new Set((await db.bookingsBetween(now, now + 90 * 864e5))
    .filter(b => b.status === "booked").map(b => b.phone));

  for (const phone of phones) {
    await withPhoneLock(phone, async () => {
      const consent = await db.getJSON(recordKey(phone));
      const lead = await db.getLead(phone);
      if (!consent || consent.phone !== phone || consent.granted !== true ||
          consent.version !== CONSENT_VERSION || now - consent.at > AGE_LIMIT ||
          !await eligible(phone, lead, upcoming)) {
        await db.cmd("ZREM", DUE, phone);
        return;
      }

      // Claim before the external request. Never redial automatically after an ambiguous failure.
      if (!await db.cmd("ZREM", DUE, phone)) return;
      await db.cmd("ZADD", PENDING, String(now), phone);
      try {
        await runtime("calls", {
          phone_number: phone, from: "+17149425492",
          agent_id: process.env.BLAND_AGENT_ID, agent_version: "production",
          external_id: consent.id, request_data: { lead_name: sms.first(consent.name) },
          record: false, voicemail: { action: "hangup" }
        });
      } catch (err) {
        console.error("AI callback dispatch could not be confirmed");
      }
    });
  }
}

async function collect(now, runtime = bland) {
  if (!enabled()) return;
  const phones = await db.cmd("ZRANGEBYSCORE", PENDING, "0", String(now - 5 * 60000), "LIMIT", "0", "40");
  for (const phone of phones || []) {
    const consent = await db.getJSON(recordKey(phone));
    if (!consent || now - consent.at > AGE_LIMIT + 864e5) {
      await db.cmd("ZREM", PENDING, phone);
      continue;
    }
    let call;
    try { call = await runtime("calls/" + encodeURIComponent(consent.id) + "?fields=completed,to,variables"); }
    catch (err) { continue; }
    if (call.completed !== true || call.to !== phone) continue;
    const result = call.variables || {};
    if (result.outcome === "do_not_call") {
      await db.cmd("SET", "ai-callback:opt-out:" + phone, "1");
    } else if (["booked", "callback_requested", "wants_dan_callback"].includes(result.outcome)) {
      const lead = await db.getLead(phone);
      if (!lead?.bookingId && !lead?.optedOut &&
          (await db.cmd("SET", "ai-callback:reported:" + consent.id, "1", "NX", "EX", "604800")) === "OK") {
        const timing = clip(result.outcome === "booked" ? result.preferred_times : result.callback_time, 240);
        await db.addNeed({
          who: consent.name, phone, reason: result.outcome === "booked" ?
            "AI call: confirm a free consult" : "AI call: requested a callback from Dan",
          text: timing || "See the Bland call for details."
        });
      }
    }
    await db.cmd("ZREM", PENDING, phone);
  }
}

module.exports = { enabled, accept, dispatch, collect, withPhoneLock };
