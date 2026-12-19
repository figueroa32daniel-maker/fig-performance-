"use strict";
const db = require("./_db.js");
const sms = require("./_sms.js");
const ai = require("./_ai.js");

// One-time campaign. Names and custom offers are stored in private production configuration.
function campaign(now) {
  let plan;
  try { plan = JSON.parse(process.env.VERA_SUNDAY_BATCH || "null"); }
  catch { return null; }
  if (!plan || plan.date !== db.dateKey(new Date(now)) || db.pacificParts(new Date(now)).dow !== "sun") return null;
  if (!Array.isArray(plan.clients) || plan.clients.length !== 13) throw new Error("V.E.R.A. requires 13 client entries");
  return plan;
}

async function outreach(plan, now) {
  const date = plan.date, key = "vera:" + date;
  const roster = await db.clients();
  const clients = plan.clients.map(entry => {
    const matches = roster.filter(client => client.name === entry.name);
    if (matches.length !== 1 || !sms.usPhone(matches[0].phone)) throw new Error("V.E.R.A. roster match failed");
    return { ...matches[0], offer: entry.offer };
  });
  if (new Set(clients.map(x => x.phone)).size !== 13) throw new Error("V.E.R.A. duplicate roster number");
  await db.cmd("SET", key + ":roster", JSON.stringify(clients.map(({ name, phone }) => ({ name, phone }))), "EX", "604800", "NX");

  let sent = 0;
  for (const c of clients) {
    if ((await db.cmd("SET", key + ":attempt:" + c.phone, "1", "NX", "EX", "604800")) !== "OK") continue;
    const lead = await db.getLead(c.phone);
    if (lead && lead.optedOut) continue;
    const intro = "Hi " + sms.first(c.name) + ", I'm V.E.R.A., Dan's assistant at Fig Performance. ";
    const question = c.offer
      ? "Do these training times work again this week: " + c.offer + "? Tell me which ones work or suggest alternatives."
      : "How many sessions would you like this week? Send me a couple of days and times that work, or let me know if you're taking the week off.";
    const body = intro + question + " I'll confirm what's open. Reply STOP to opt out.";
    const message = await sms.sendText(c.phone, body);
    if (!message || !message.sid) continue;
    await db.cmd("SET", key + ":sent:" + c.phone, JSON.stringify({ sid: message.sid, at: now }), "EX", "604800");
    await ai.note(c.phone, "a", body, now);
    sent++;
  }
  return sent;
}

async function report(plan) {
  const key = "vera:" + plan.date;
  const roster = await db.getJSON(key + ":roster");
  const owner = sms.usPhone(process.env.DAN_MOBILE);
  if (!Array.isArray(roster) || roster.length !== 13 || !owner) throw new Error("V.E.R.A. report unavailable");
  if (await db.cmd("GET", key + ":report")) return;
  const monday = db.weekStart(new Date(plan.date + "T20:00:00Z")).getTime() + 7 * 864e5;
  const sessions = await db.sessionsBetween(monday, monday + 7 * 864e5 - 1);
  const groups = { Booked: [], "Replied without booking": [], "No reply": [], "Delivery unconfirmed": [] };

  for (const c of roster) {
    const sent = await db.getJSON(key + ":sent:" + c.phone);
    if (!sent) { groups["Delivery unconfirmed"].push(c.name); continue; }
    const outbound = await sms.twilio("/Messages/" + sent.sid + ".json");
    if (!outbound.ok) throw new Error("V.E.R.A. could not read delivery status");
    if (!["sent", "delivered"].includes(outbound.j.status)) { groups["Delivery unconfirmed"].push(c.name); continue; }
    if (sessions.some(s => s.phone === c.phone && Date.parse(s.created) >= sent.at)) { groups.Booked.push(c.name); continue; }
    const query = new URLSearchParams({ From: c.phone, To: outbound.j.from, PageSize: "50" });
    const result = await sms.twilio("/Messages.json?" + query);
    if (!result.ok || !Array.isArray(result.j.messages)) throw new Error("V.E.R.A. could not read replies");
    const replied = result.j.messages.some(m => m.direction === "inbound" && Date.parse(m.date_created) >= sent.at);
    groups[replied ? "Replied without booking" : "No reply"].push(c.name);
  }
  const body = "Fig Performance | V.E.R.A. Sunday update\n" + Object.entries(groups)
    .filter(([label, names]) => label !== "Delivery unconfirmed" || names.length)
    .map(([label, names]) => label + ": " + (names.join(", ") || "None")).join("\n");
  if ((await db.cmd("SET", key + ":report", "attempted", "NX", "EX", "604800")) !== "OK") return;
  const result = await sms.sendText(owner, body);
  if (!result || !result.sid) throw new Error("V.E.R.A. report send failed");
  await db.cmd("SET", key + ":report", result.sid, "EX", "604800");
}

module.exports = { campaign, outreach, report };
