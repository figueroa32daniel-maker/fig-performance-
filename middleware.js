/*
 * Counts visits from AI bots, so Dan can see which AI tools read the site (inbox, Today tab).
 * The two Instagram short links also keep daily totals, without visitor identifiers. For a bot we keep only its
 * name, the page and the day, for 100 days. No IP addresses. Counting runs after the page is on its
 * way, and any failure here is ignored, so it can never hold up or break a page.
 * Bots name themselves, so a fake one can slip in: treat the counts as a guide.
 * Reader: api/_bots.js. Keep the names in the two files the same.
 */
export const config = { runtime: "edge", matcher: ["/((?!api/|assets/|inbox|manage|sign).*)"] };

const BOTS = [
  "ChatGPT-User", "Claude-User", "Perplexity-User", "MistralAI-User", "Meta-ExternalFetcher", "DuckAssistBot",
  "OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "Meta-WebIndexer", "Applebot",
  "GPTBot", "ClaudeBot", "Meta-ExternalAgent", "CCBot", "Amazonbot", "Bytespider"
];
const DAILY_CAP = 3000;      // a runaway or fake bot can't fill the database that holds the bookings

async function redis(cmds) {
  const base = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!base || !token) return null;
  const r = await fetch(base.replace(/\/$/, "") + "/pipeline", {
    method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(cmds), signal: AbortSignal.timeout(3000)
  });
  return r.ok ? r.json() : null;
}

async function count(bot, path) {
  try {
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    const pre = process.env.VERCEL_ENV === "production" ? "bots:" : "bots-test:";
    const total = pre + "n:" + day, key = pre + day;
    const r = await redis([["INCR", total], ["EXPIRE", total, "172800"]]);
    if (!r || !(+r[0].result <= DAILY_CAP)) return;
    await redis([["HINCRBY", key, bot + "|" + path, "1"], ["EXPIRE", key, "8640000"]]);
  } catch (e) { /* counting is optional */ }
}

// These URLs are published in Instagram. Rebuild the whole destination so the
// app's own utm_content=link_in_bio cannot replace the profile label.
const PROFILE = new Map([["/ig/fig", "figperformance"], ["/ig/dan", "coachdanielfigueroa"]]);
const PREVIEW = /bot|crawler|spider|facebookexternalhit|meta-external|preview|unfurl|headless|slurp|whatsapp|curl\/|wget\//i;

async function countOpen(account, test) {
  try {
    const day = new Intl.DateTimeFormat("en-CA", { timeZone:"America/Los_Angeles", year:"numeric", month:"2-digit", day:"2-digit" }).format(new Date());
    const prefix = test ? "ig:qa:" : process.env.VERCEL_ENV === "production" ? "ig:daily:" : "ig:dev:";
    const key = prefix + day;
    // Only fixed hash fields and one key per Pacific day. No cookies, IP, URL or user agent stored.
    const result = await redis([["HINCRBY",key,"open:"+account,"1"], ["EXPIRE",key,test ? "300" : "2592000"]]);
    return !!(result && result[0]?.result > 0 && +result[1]?.result === 1);
  } catch { return false; }
}

async function instagram(request, context, url, account) {
  const headers = new Headers({
    Location: new URL("/?utm_source=ig&utm_medium=social&utm_campaign=free_consult&utm_content=" + account + "#consult",url.origin).href,
    "Cache-Control":"private, no-store", "Referrer-Policy":"no-referrer"
  });
  const h = request.headers, agent = h.get("user-agent") || "";
  const purpose = [h.get("purpose"), h.get("sec-purpose"), h.get("x-purpose"), h.get("x-moz")].join(" ");
  if (request.method === "GET" && agent && !PREVIEW.test(agent) && !BOTS.some(b=>agent.toLowerCase().includes(b.toLowerCase())) &&
      !/preview|prefetch|prerender/i.test(purpose) && (!h.get("sec-fetch-dest") || h.get("sec-fetch-dest")==="document") &&
      h.get("sec-gpc") !== "1" && h.get("dnt") !== "1") {
    // Smoke tests can confirm a write to a separate short-lived counter. Never expose real totals.
    if (url.searchParams.get("fig_qa") === "1") {
      headers.set("X-Fig-Test-Counter", await countOpen(account,true) ? "ok" : "unavailable");
    } else {
      try { context.waitUntil(countOpen(account,false)); } catch { /* still redirect */ }
    }
  }
  return new Response(null,{status:307, headers});
}

export default function middleware(request, context) {
  try {
    const url = new URL(request.url);
    const account = PROFILE.get(url.pathname.toLowerCase().replace(/\/$/, ""));
    if (account && (request.method === "GET" || request.method === "HEAD")) return instagram(request, context, url, account);
    const ua = (request.headers.get("user-agent") || "").toLowerCase();
    const bot = BOTS.find(b => ua.includes(b.toLowerCase()));
    if (!bot) return;
    const path = new URL(request.url).pathname;
    context.waitUntil(count(bot, /^\/[a-z0-9\-/._]{0,90}$/i.test(path) ? path : "(other)"));
  } catch (e) { /* never block a page */ }
}
