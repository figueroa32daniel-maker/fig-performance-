/*
 * Counts visits from AI bots, so Dan can see which AI tools read the site (inbox, Today tab).
 * Normal visitors pass straight through: nothing about them is stored. For a bot we keep only its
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

export default function middleware(request, context) {
  try {
    const ua = (request.headers.get("user-agent") || "").toLowerCase();
    const bot = BOTS.find(b => ua.includes(b.toLowerCase()));
    if (!bot) return;
    const path = new URL(request.url).pathname;
    context.waitUntil(count(bot, /^\/[a-z0-9\-/._]{0,90}$/i.test(path) ? path : "(other)"));
  } catch (e) { /* never block a page */ }
}
