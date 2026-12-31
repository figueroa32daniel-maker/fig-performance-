"use strict";
// Only the successful creation of a new web reservation calls confirmed().
// Never use a booking ID (a private manage link), contact, time slot or form text as an analytics identifier.
const db = require("./_db.js");
const { randomUUID } = require("node:crypto");
const accounts = ["figperformance", "coachdanielfigueroa"];
const prefix = () => process.env.VERCEL_ENV === "production" ? "ig:daily:" : "ig:dev:";
const uuid = value => typeof value === "string" && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value);

// The required booking agreement and optional marketing/text permissions are unrelated to measurement.
function attribution(req, b) {
  if (b.analyticsConsent !== true || req.headers["sec-gpc"] === "1" || req.headers.dnt === "1") return null;
  const props = {
    $host: "www.figperformance.com", $current_url: "https://www.figperformance.com/", $pathname: "/",
    $process_person_profile: false, $is_identified: false, $geoip_disable: true, confirmation_source: "server"
  };
  if (["Mobile","Tablet","Desktop"].includes(b.analyticsDevice)) props.$device_type = b.analyticsDevice;
  if (["ig","instagram"].includes(b.utm_source) && b.utm_medium === "social" && b.utm_campaign === "free_consult") {
    Object.assign(props, {utm_source:"instagram", utm_medium:"social", utm_campaign:"free_consult"});
    if (accounts.includes(b.utm_content)) props.instagram_account = b.utm_content;
  }
  if (["/personal-trainer-fullerton","/personal-trainer-yorba-linda","/personal-trainer-brea","/personal-trainer-anaheim-hills"].includes(b.page)) {
    props.consult_source_page = b.page;
  }
  return { distinct_id: uuid(b.analyticsId) ? b.analyticsId : randomUUID(), properties: props };
}

async function deliver(measurement) {
  const host = process.env.POSTHOG_HOST, token = process.env.POSTHOG_PROJECT_TOKEN;
  if (process.env.VERCEL_ENV !== "production" || !token || host !== "https://us.i.posthog.com") return;
  // Use the same UUID, timestamp and anonymous ID on a transient retry.
  const body = JSON.stringify({ api_key:token, event:"consult_booked", uuid:randomUUID(),
    timestamp:new Date().toISOString(), ...measurement });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await fetch(host + "/i/v0/e/", {
        method:"POST", headers:{"Content-Type":"application/json"}, redirect:"error",
        body, signal:AbortSignal.timeout(1200)
      });
      if (result.ok) return;
      if (result.status < 500 && result.status !== 408) break;
    } catch { /* retry transport failures once */ }
  }
  console.warn("Consult analytics delivery failed");
}

async function confirmed(measurement) {
  if (!measurement) return;
  const account = measurement.properties.instagram_account;
  const tasks = [deliver(measurement)];
  if (account) {
    const key = prefix() + db.dateKey(new Date());
    tasks.push(db.pipeline([["HINCRBY", key, "book:"+account, "1"], ["EXPIRE", key, "2592000"]], AbortSignal.timeout(1500)));
  }
  const results = await Promise.allSettled(tasks);
  if (results.some(r => r.status === "rejected")) console.warn("Consult metrics unavailable");
}

// Authenticated staff view, in the same Pacific calendar days as the redirect totals.
async function summary(now) {
  const noon = Date.parse(db.dateKey(new Date(now)) + "T20:00:00Z");
  const fields = accounts.flatMap(account => ["open:"+account,"book:"+account]);
  const days = Array.from({length:30}, (_,i) => db.dateKey(new Date(noon - i * 86400000)));
  const rows = await db.pipeline(days.map(day => ["HMGET",prefix()+day,...fields]));
  const total = i => rows.reduce((n,row) => n + (Number(row[i]) || 0),0);
  return { profiles: accounts.map((account,i) => ({ account, opens:total(i*2), booked:total(i*2+1) })) };
}
module.exports = { attribution, confirmed, summary };
