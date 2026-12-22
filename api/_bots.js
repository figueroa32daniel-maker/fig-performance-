/* Reads the AI bot counts that middleware.js writes. Bot names here must match that file. */
"use strict";
const db = require("./_db.js");
const LIVE = ["ChatGPT-User", "Claude-User", "Perplexity-User", "MistralAI-User", "Meta-ExternalFetcher", "DuckAssistBot"];
const SEARCH = ["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "Meta-WebIndexer", "Applebot"];
function kind(b) { return LIVE.indexOf(b) >= 0 ? "live" : SEARCH.indexOf(b) >= 0 ? "search" : "training"; }

/* The last 7 days (today included) next to the 7 before them. */
async function week(now) {
  const pre = process.env.VERCEL_ENV === "production" ? "bots:" : "bots-test:";
  const noon = Date.parse(db.dateKey(new Date(now)) + "T20:00:00Z"), days = [];
  for (let i = 0; i < 14; i++) days.push(db.dateKey(new Date(noon - i * 864e5)));
  const rows = await db.pipeline(days.map(d => ["HGETALL", pre + d]));
  const bots = {}, pages = {}, totals = { live: 0, search: 0, training: 0 };
  let before = 0, all = 0;
  rows.forEach((flat, i) => {
    for (let k = 0; flat && k < flat.length; k += 2) {
      const cut = flat[k].indexOf("|"), bot = flat[k].slice(0, cut), page = flat[k].slice(cut + 1), n = +flat[k + 1] || 0;
      if (i > 6) { before += n; continue; }
      all += n; totals[kind(bot)] += n;
      bots[bot] = (bots[bot] || 0) + n;
      if (kind(bot) === "live") pages[page] = (pages[page] || 0) + n;
    }
  });
  const top = (o, max) => Object.keys(o).map(name => ({ name, n: o[name] })).sort((a, b) => b.n - a.n).slice(0, max);
  return { total: all, before, totals, bots: top(bots, 8).map(b => Object.assign(b, { kind: kind(b.name) })), pages: top(pages, 5) };
}
module.exports = { week, kind };
