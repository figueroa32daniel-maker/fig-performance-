"use strict";
// A one-time Google review request is independent of appointment and promotional texts.
// Keep an index to the evidence, never a writable "yes" on a lead or client record.
const db = require("./_db");
const crypto = require("node:crypto");
const version = "review-v1";
const wording = "I agree to one automated text from Fig Performance at the mobile number I provided, inviting me to leave an honest Google review around day 30 of training.";
const details = "Consent is optional and isn’t required to train or buy anything. Message and data rates may apply. Reply STOP to opt out or HELP for help.";
const normalize = name => String(name || "").normalize("NFKC").toLowerCase().trim().replace(/’/g,"'").replace(/\s+/gu," ");
const key = ({phone,name}) => "review:optin:" + crypto.createHash("sha256").update(JSON.stringify([phone,normalize(name)])).digest("hex");
const formId = id => typeof id === "string" && /^f_[\w-]{24}$/.test(id);

function choice(body) {
  return body._reviewText === version && (body._form!=="sign" || body._reviewVersion===version) && !body["Client is under 18"] && !body["Guardian signature (typed full legal name)"];
}
function evidence(page) {
  return [["Google review text", "Yes, checked the optional box"], ["Consent wording", wording + " " + details],
    ["Consent page", page], ["Consent version", version]];
}

// A removed record no longer grants permission. The index contains only an opaque ID.
// This also handles paperwork signed before the coach adds the person to Clients.
async function lookup(clients) {
  if (!clients.length) return [];
  const ids = await db.cmd("MGET", ...clients.map(key));
  if (!ids.some(formId)) return clients.map(()=>null);
  const rows = await db.cmd("MGET", ...ids.flatMap(id=>formId(id) ? ["formsum:"+id,"review:withdrawn:"+id] : ["formsum:missing","formsum:missing"]));
  return clients.map((c,i)=>{
    try {
      if (rows[2*i+1]) return null;
      const rec = JSON.parse(rows[2*i]);
      if (!rec || !formId(ids[i]) || rec.id!==ids[i] || rec.reviewConsent!==version ||
          !["review","sign"].includes(rec.type) || rec.phone!==c.phone || normalize(rec.name)!==normalize(c.name) ||
          !Number.isFinite(Date.parse(rec.at))) return null;
      return {id:rec.id,at:rec.at,source:rec.type==="sign" ? "Onboarding" : "Opt-in page"};
    } catch (_) { return null; }
  });
}
function active(record, lead, now) {
  if (!record || lead?.optedOut || !(Date.parse(record.at) <= now)) return false;
  // START restores the channel after STOP, never an earlier one-time permission.
  return [lead?.optedOutAt,lead?.optedInAt].every(stamp=>!stamp || Date.parse(record.at)>Date.parse(stamp));
}
async function current(client,now) {
  const [[rec],lead]=await Promise.all([lookup([client]),db.getLead(client.phone)]);
  return active(rec,lead,now) ? rec : null;
}
// Tell staff about name/number discrepancies without making the public form
// disclose the roster. The schedule, not a submission, decides whether to send.
async function labelForms(forms) {
  const submissions=forms.filter(f=>f.reviewConsent===version);
  if (!submissions.length) return forms;
  const roster=new Set((await db.clients()).map(key));
  const [records,leads]=await Promise.all([lookup(submissions),db.getLeads(submissions.map(f=>f.phone))]);
  submissions.forEach((f,i)=>{
    const rec=records[i];
    f.reviewMatch = !roster.has(key(f)) ? "Check name and number in Clients" :
      !rec || !active(rec,leads[i],Date.now()) ? "Permission inactive" :
      rec.id !== f.id ? "Newer opt-in on file" : "Matched to Clients";
  });
  return forms;
}
async function withdraw(id) {
  if (!formId(id)) return false;
  const rec = await db.getJSON("formsum:"+id);
  if (rec?.id!==id || rec.reviewConsent!==version) return false;
  await db.cmd("SET","review:withdrawn:"+id,new Date().toISOString(),"NX");
  return true;
}
module.exports = {labelForms,withdraw,version,wording,details,key,choice,evidence,lookup,active,current};
