/*
 * Forms outside the booking calendar. Review opt-ins go to the private Inbox without a text or email.
 *   POST /api/forms  _form=sign     -> signed waiver / checklist (sign.html)        -> /signed
 *                    _form=review   -> permission for one review request only (no outgoing messages)
 *                    _form=guide    -> free guide request                           -> the guide's download page
 *                    _form=consult  -> a visit request without a booked time        -> /thanks (or JSON for booking.js)
 * Dan reads them on figperformance.com/inbox (Today page). He gets an email when MAIL_PASSWORD is set (api/_mail.js),
 * otherwise a text. Nobody is told "done" unless the form was saved or emailed.
 *
 * Keys:  form:<id> JSON the full record | formsum:<id> JSON one line for the list | forms:byAt ZSET
 * Signed records and affirmative consents are kept as evidence. Other requests expire after a year.
 */
"use strict";
const crypto = require("crypto");
const db = require("./_db.js");
const sms = require("./_sms.js");
const mail = require("./_mail.js");
const permission = require("./_reviewConsent.js");

const SITE = "https://www.figperformance.com";
// The exact words beside the unchecked box on the guide pages. Saved with each yes as proof of what they agreed to.
const OPTIN = "Yes, send me occasional Fig Performance emails about training and nutrition. Unsubscribe anytime.";
const MAX = 200000, YEAR = String(365 * 86400);
const GUIDES = {
  restaurant: { name: "Eat Out. Lose Fat. Restaurant Playbook", to: "/eat-out-lose-fat-download" },
  glutes: { name: "Six-week Glute & Strength Program for Women Over 40", to: "/glute-workout-plan-for-women-over-40-download" }
};

function json(res, status, body) { res.statusCode = status; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(body)); }
function go(res, to) { res.statusCode = 303; res.setHeader("Location", to); res.setHeader("Cache-Control", "no-store"); res.end(); }
/* A plain page for people whose form could not be accepted. The Back button keeps what they typed. */
function sorry(res, status, text) {
  res.statusCode = status; res.setHeader("Content-Type", "text/html; charset=utf-8"); res.setHeader("Cache-Control", "no-store");
  res.end('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Not sent yet | Fig Performance</title>' +
    '<link rel="stylesheet" href="/assets/styles.css?v=59"><link rel="stylesheet" href="/assets/editorial.css?v=5"></head><body class="ed"><main class="thanks-page"><div class="box">' +
    "<h1>That didn&rsquo;t go through.</h1><p>" + text + '</p><p>Use your browser&rsquo;s Back button to try again, or call or text <a href="tel:+17143967178">(714) 396-7178</a>.</p></div></main></body></html>');
}
function text(v, max) { return String(v == null ? "" : v).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, " ").trim().slice(0, max); }
function line(v, max) { return text(v, max).replace(/[<>]/g, "").replace(/\s+/g, " ").trim(); }

async function readBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  let raw = req.body;
  if (raw === undefined) {
    const chunks = []; let size = 0;
    for await (const c of req) { size += c.length; if (size > MAX) throw Object.assign(new Error("too big"), { code: 413 }); chunks.push(c); }
    raw = Buffer.concat(chunks);
  }
  raw = String(raw);
  if (/json/.test(req.headers["content-type"] || "")) { try { return JSON.parse(raw) || {}; } catch (e) { return {}; } }
  return Object.fromEntries(new URLSearchParams(raw));
}
/* What the person filled in, in page order. Names starting with "_" are form plumbing. */
function fieldsOf(b) {
  return Object.keys(b).filter(k => k[0] !== "_").slice(0, 90).map(k => [line(k, 80), text(Array.isArray(b[k]) ? b[k].join(", ") : b[k], 60000)]).filter(f => f[0] && f[1]);
}
async function save(type, who, fields) {
  const at = new Date().toISOString(), id = "f_" + crypto.randomBytes(18).toString("base64url");
  const sum = Object.assign({ id, type, at }, who);
  const rec = Object.assign({}, sum, { fields, sha256: crypto.createHash("sha256").update(JSON.stringify(fields)).digest("hex") });
  const keep = type === "sign" || who.optin || who.reviewConsent ? [] : ["EX", YEAR];
  try {
    const commands = [["SET", "form:" + id, JSON.stringify(rec)].concat(keep), ["SET", "formsum:" + id, JSON.stringify(sum)].concat(keep), ["ZADD", "forms:byAt", String(Date.parse(at)), id]];
    if (who.reviewConsent) commands.push(["SET", permission.key(who), id]);
    await db.pipeline(commands);
    return true;
  } catch (e) { console.error("form not saved", type, e && e.message); return false; }
}
/* Texts cost money and could be abused: at most 15 form alerts an hour. The form itself is always saved. */
async function textDan(t) { if (sms.configured() && !(await db.over("forms:text", 15, 3600))) { await sms.tellDan(t); return true; } return false; }

async function sign(res, b) {
  const first = line(b["First name"], 60), last = line(b["Last name"], 60), email = line(b.Email, 254), phone = sms.usPhone(line(b["Cell phone"], 20));
  if (!first || !last || !phone || !mail.EMAIL.test(email) || !line(b["Waiver signature (typed full legal name)"], 120) || !line(b["Electronic signature consent"], 300))
    return sorry(res, 400, "Some required details are missing, so your waiver has not been signed yet.");
  const name = first + " " + last, both = !!line(b["Checklist signature (typed full legal name)"], 120);
  const what = both ? "waiver and checklist" : "waiver";
  const fields = fieldsOf(b).concat([["Received by our server", new Date().toISOString()]]);
  const opted = permission.choice(b);
  if (opted) fields.push(...permission.evidence("/sign"));
  else if (b._reviewVersion === permission.version) fields.push(["Google review text", "No new permission given"]);
  const saved = await save("sign", { name, phone, email, what, ...(opted ? {reviewConsent:permission.version} : {}) }, fields);
  const emailed = await mail.tellOwner("SIGNED: Fig Performance " + what + " - " + name, fields, email);
  if (!saved && !emailed) return sorry(res, 503, "We could not save your signature, so your waiver has not been signed yet.");
  if (!emailed) await textDan("Signed " + what + ": " + name + ", " + sms.prettyPhone(phone) + ". Saved on figperformance.com/inbox");
  return go(res, "/signed");
}
async function review(req,res,b) {
  const wantsJson = /json/.test(req.headers["content-type"] || "");
  const bad = (status,error,copy)=>wantsJson ? json(res,status,{error}) : sorry(res,status,copy);
  if (b._honey || !permission.choice(b))
    return bad(400,"choice","Check the box only if you want one review text.");
  const name = typeof b.name === "string" ? line(b.name,121) : "";
  const phone = typeof b.phone === "string" && /^[+() .0-9-]{10,24}$/.test(b.phone) && sms.usPhone(b.phone);
  if (!/^[\p{L}\p{M}.'’ -]{2,120}$/u.test(name) || !/\p{L}.* \p{L}/u.test(name))
    return bad(400,"name","Please use your first and last name as listed with your coach.");
  if (!phone) return bad(400,"phone","Please enter the U.S. mobile number you use with your coach.");
  // The response never identifies a member, their prior choices or their schedule.
  if (await db.over("review-form:"+permission.key({phone,name:""}),4,3600,true))
    return bad(429,"limit","Please try again later or speak with your coach.");
  const saved = await save("review",{name,phone,what:"One Google review text",reviewConsent:permission.version},
    [["Name",name],["Mobile",phone],...permission.evidence("/opt-in"),["Received by our server",new Date().toISOString()]]);
  if (!saved) return bad(503,"unavailable","We could not save your choice. Please try again later.");
  if (wantsJson) return json(res,200,{ok:true});
  return go(res,"/opt-in-saved");
}

async function guide(res, b) {
  const g = Object.prototype.hasOwnProperty.call(GUIDES, b._guide) ? GUIDES[b._guide] : null, email = line(b.email, 254).toLowerCase();
  if (!g) return sorry(res, 400, "We couldn&rsquo;t tell which guide you wanted.");
  if (!mail.EMAIL.test(email)) return sorry(res, 400, "Please check your email address.");
  const optin = b.optin === "yes";                   // never assume yes
  const saved = await save("guide", Object.assign({ name: email, email, what: g.name }, optin ? { optin: true } : {}), [["Email", email], ["Guide", g.name],
    ["Email list", optin ? "YES, checked the box: \u201C" + OPTIN + "\u201D" : "No, did not check the box"]]);
  if (mail.configured() && !(await db.over("guide:" + crypto.createHash("sha256").update(email).digest("hex").slice(0, 24), 2, 86400)))
    await Promise.all([
      mail.send({ to: email, subject: "Your Fig Performance guide", text: "Here is the guide you asked for:\n" + g.name + "\n" + SITE + g.to + "\n\nFig Performance\n1284 E. Yorba Linda Blvd, Placentia, CA\n(714) 396-7178\n\nYou got this one email because this address was entered on our website. If that wasn't you, you can ignore it." }),
      mail.tellOwner("Guide request: " + g.name, [["Email", email], ["Guide", g.name]], email)
    ]);
  // The guide opens even if saving failed, so a failure must not be silent: Dan gets a text with the address instead.
  if (!saved) await textDan("Guide request that did not save: " + email + ", " + g.name + (optin ? ". Checked the email list box." : ""));
  res.setHeader("X-Form-Saved", saved ? "yes" : "no");   // lets a check from outside see that saving works
  return go(res, g.to);                              // they always get the guide itself
}
async function consult(req, res, b) {
  const wantsJson = /json/.test(req.headers["content-type"] || "");
  const bad = (status, error, t) => wantsJson ? json(res, status, { error }) : sorry(res, status, t);
  const name = line(b.Name, 80), phone = sms.usPhone(line(b.Mobile, 20)), when = line(b.Appointment || b["Best time"], 160), email = line(b.Email, 254);
  if (name.length < 2 || !phone) return bad(400, "details", "Please check your name and mobile number.");
  const fields = fieldsOf(b).slice(0, 20).map(f => [f[0], f[1].slice(0, 600)]);
  const saved = await save("consult", { name, phone, email: mail.EMAIL.test(email) ? email : "", what: "Visit request" + (when ? ": " + when : "") }, fields);
  const emailed = await mail.tellOwner("Consult request: " + name + (when ? " · " + when : ""), fields, email);
  let told = false;
  if (!emailed) told = await textDan("Visit request (no time booked): " + name + ", " + sms.prettyPhone(phone) + (when ? ". Wants: " + when : "") + ". Details on figperformance.com/inbox");
  if (saved) { try { await db.addNeed({ phone, who: name, text: line(b["Wants to"], 300) || "Asked for a free first visit.", reason: "Asked for a visit. No time is booked yet." + (when ? " Best time: " + when : ""), urgent: false }); } catch (e) { /* it is on the forms list */ } }
  if (!saved && !emailed && !told) return bad(503, "server", "We could not send your request.");
  return wantsJson ? json(res, 200, { ok: true }) : go(res, "/thanks");
}

/* Claude's own test entries: hidden from the list, not deleted. example.com can never receive mail, so a guide request
   from it is always a test. A waiver is hidden only when it is exactly the labeled test one. */
function isTest(f) { return (f.type === "guide" && /@example\.com$/.test(f.email || "")) || (f.type === "sign" && f.name === "TEST Please Delete" && f.email === "test@example.com"); }

/* ---- for Dan's inbox (api/inbox.js checks he is signed in) ---- */
const okId = id => /^f_[A-Za-z0-9_-]{24}$/.test(String(id || ""));
async function list() {
  const ids = (await db.cmd("ZREVRANGE", "forms:byAt", "0", "499")) || [];
  if (!ids.length) return [];
  return (await db.cmd.apply(null, ["MGET"].concat(ids.map(i => "formsum:" + i)))).map(x => { try { return JSON.parse(x); } catch (e) { return null; } }).filter(f => f && !isTest(f));
}
async function get(id) { return okId(id) ? db.getJSON("form:" + id) : null; }
async function remove(id) { if (!okId(id)) return false; await db.pipeline([["DEL", "form:" + id, "formsum:" + id], ["ZREM", "forms:byAt", id]]); return true; }

module.exports = async function handler(req, res) {
  try {
    if (req.method !== "POST") { res.setHeader("Allow", "POST"); return json(res, 405, { error: "method" }); }
    const origin = req.headers.origin, host = req.headers["x-forwarded-host"] || req.headers.host;
    if (origin && origin !== "null") { let from = ""; try { from = new URL(origin).host; } catch (e) { /* not a site */ } if (from !== host) return json(res, 403, { error: "origin" }); }
    if (+req.headers["content-length"] > MAX) return sorry(res, 413, "That was too long to send.");
    const b = await readBody(req), type = b._form;
    if (b._honey && type !== "review") return go(res, type === "sign" ? "/signed" : "/thanks");               // bot: fake success, nothing saved
    if (["sign", "guide", "consult", "review"].indexOf(type) < 0) return json(res, 400, { error: "form" });
    // People sign on the studio's own Wi-Fi, so waivers get more room per address than the other forms.
    if (await db.over("forms:" + type + ":" + sms.clientIp(req), type === "sign" ? 30 : 8, 3600) || await db.over("forms:all", 120, 3600))
      return sorry(res, 429, "We&rsquo;ve had a lot of forms from this connection.");
    if (type === "review") return await review(req,res,b);
    if (type === "sign") return await sign(res, b);
    if (type === "guide") return await guide(res, b);
    return await consult(req, res, b);
  } catch (e) {
    console.error("form error", e && e.message);
    return sorry(res, e && e.code === 413 ? 413 : 500, "Something went wrong on our side.");
  }
};
module.exports.list = list; module.exports.get = get; module.exports.remove = remove;
