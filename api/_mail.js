/*
 * The "New consult booked" email to Dan, sent by the server so a visitor's ad blocker can't stop it.
 * FormSubmit only accepts posts that name the website they came from, so Origin and Referer are set here.
 * Returns true only when FormSubmit says it accepted the email. On false, the visitor's browser sends it instead.
 */
"use strict";
const SITE = "https://www.figperformance.com";
const ENDPOINT = "https://formsubmit.co/ajax/figueroa32daniel@gmail.com";   // same inbox as FORM_ENDPOINT in assets/main.js
const CC = "trainat@figperformance.com";

const fmt = opts => new Intl.DateTimeFormat("en-US", Object.assign({ timeZone: "America/Los_Angeles" }, opts));
function longWhen(iso) {
  const d = new Date(iso);
  return fmt({ weekday: "long", month: "long", day: "numeric" }).format(d) + " at " +
    fmt({ hour: "numeric", minute: "2-digit" }).format(d) + " (Pacific)";
}

function bookingEmail(d) {
  const when = longWhen(d.start);
  const out = { "Name": d.name, "Mobile": d.phone, "Email": d.email || "(not given)" };
  if (d.want || d.why || d.hard) Object.assign(out, { "Wants to": d.want || "", "Why now": d.why || "", "Most frustrating": d.hard || "" });
  else if (d.goal) out["Goal"] = d.goal;
  Object.assign(out, {
    "Consent": "Appointment texts: " + (d.smsAppt ? "YES (ticked the box)" : "no (call or email only)") +
      ". Marketing texts: " + (d.marketing ? "YES (ticked the optional box)" : "no") + ". Policy version " + d.policy,
    "Submitted from": "figperformance.com booking"
  });
  if (d.source) out["Came from"] = d.source;
  if (d.page) out["Consult source page"] = d.page;
  Object.assign(out, {
    "Status": "Booked through Fig Performance website", "Appointment": when,
    _subject: "New consult booked: " + d.name + " · " + when,
    _template: "table", _captcha: "false", _cc: CC
  });
  if (d.email) out._replyto = d.email;
  return out;
}

let note = "";
const lastNote = () => note;

async function sendBooking(d) {
  try {
    const r = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Origin: SITE, Referer: SITE + "/" },
      body: JSON.stringify(bookingEmail(d)),
      signal: AbortSignal.timeout(6000)
    });
    const j = await r.json().catch(() => ({}));
    const ok = r.ok && String(j.success) === "true";
    if (!ok) {
      note = r.status + " " + (r.headers.get("cf-mitigated") || "") + " " + String(j.message || r.headers.get("content-type") || "").slice(0, 160);
      console.error("booking email not accepted", note);
    }
    return ok;
  } catch (e) { note = String(e && e.name); console.error("booking email failed", note); return false; }
}

module.exports = { sendBooking, bookingEmail, lastNote };
