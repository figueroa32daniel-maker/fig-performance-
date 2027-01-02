/*
 * Email to Dan (and guide links to people who ask for one), sent from Fig's own mailbox. No outside form service.
 * Needs one setting in Vercel: MAIL_PASSWORD, the password of trainat@figperformance.com (Namecheap Private Email).
 * Optional: MAIL_USER, MAIL_HOST, MAIL_TO. Until MAIL_PASSWORD is set, everything here returns false and the caller texts Dan instead.
 */
"use strict";
const tls = require("tls");
const crypto = require("crypto");

const user = () => process.env.MAIL_USER || "trainat@figperformance.com";
const host = () => process.env.MAIL_HOST || "mail.privateemail.com";
const owner = () => process.env.MAIL_TO || "figueroa32daniel@gmail.com";
function configured() { return !!process.env.MAIL_PASSWORD; }

const EMAIL = /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]{1,64}@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;      // plain addresses only: nothing that could add a header
const b64 = s => Buffer.from(s, "utf8").toString("base64");
const wrap = s => s.replace(/.{1,76}/g, "$&\r\n").trimEnd();
function header(v) {                                 // any text, safely, in a header line
  v = String(v).replace(/[\u0000-\u001F\u007F]+/g, " ").trim().slice(0, 200);
  if (/^[\x20-\x7E]*$/.test(v) && v.length < 70) return v;
  const out = []; let part = "";
  for (const ch of v) { if (Buffer.byteLength(part + ch) > 42) { out.push(part); part = ""; } part += ch; }
  return out.concat(part).map(p => "=?UTF-8?B?" + b64(p) + "?=").join("\r\n ");
}
function message(m) {
  return ["From: Fig Performance <" + user() + ">", "To: " + m.to, m.replyTo ? "Reply-To: " + m.replyTo : "",
    "Subject: " + header(m.subject), "Date: " + new Date().toUTCString().replace("GMT", "+0000"),
    "Message-ID: <" + crypto.randomBytes(16).toString("hex") + "@figperformance.com>", "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8", "Content-Transfer-Encoding: base64"].filter(Boolean).join("\r\n") +
    "\r\n\r\n" + wrap(b64(m.text)) + "\r\n";
}

/* One message over an encrypted connection (port 465). Resolves when the mail server has accepted it. */
function deliver(m) {
  return new Promise((resolve, reject) => {
    const sock = tls.connect({ host: host(), port: 465, servername: host() });
    let buf = "", step = 0, over = false;
    const end = err => { if (over) return; over = true; clearTimeout(timer); sock.destroy(); err ? reject(err) : resolve(true); };
    const timer = setTimeout(() => end(new Error("timeout")), 9000);
    const script = [
      [220, "EHLO figperformance.com"],
      [250, "AUTH PLAIN " + b64("\0" + user() + "\0" + process.env.MAIL_PASSWORD)],
      [235, "MAIL FROM:<" + user() + ">"], [250, "RCPT TO:<" + m.to + ">"], [250, "DATA"], [354, message(m) + "."], [250, "QUIT"]
    ];
    sock.setEncoding("utf8");
    sock.on("error", end); sock.on("close", () => end(new Error("closed")));
    sock.on("data", d => {
      buf += d;
      for (let i; !over && (i = buf.indexOf("\r\n")) >= 0;) {
        const line = buf.slice(0, i); buf = buf.slice(i + 2);
        if (/^\d{3}-/.test(line)) continue;                           // more lines of the same reply follow
        const want = script[step];
        if (+line.slice(0, 3) !== want[0]) return end(new Error("step " + step + " got " + line.slice(0, 3)));
        sock.write(want[1] + "\r\n"); step++;
        if (step === script.length) return end();
      }
    });
  });
}
async function send(m) {
  if (!configured() || !EMAIL.test(m.to)) return false;
  if (m.replyTo && !EMAIL.test(m.replyTo)) m = Object.assign({}, m, { replyTo: "" });
  try { return await deliver(m); }
  catch (e) { console.error("email not sent:", e && (e.code || e.message)); return false; }       // never the address, password or contents
}
/* fields: [[label, value], ...] */
function tellOwner(subject, fields, replyTo) {
  return send({ to: owner(), replyTo, subject, text: fields.map(f => f[0] + ":" + (String(f[1]).length > 120 ? "\n" : " ") + f[1]).join("\n\n") });
}

const fmt = opts => new Intl.DateTimeFormat("en-US", Object.assign({ timeZone: "America/Los_Angeles" }, opts));
function longWhen(iso) {
  const d = new Date(iso);
  return fmt({ weekday: "long", month: "long", day: "numeric" }).format(d) + " at " + fmt({ hour: "numeric", minute: "2-digit" }).format(d) + " (Pacific)";
}
function sendBooking(d) {
  const when = longWhen(d.start);
  const answers = d.want || d.why || d.hard ? [["Wants to", d.want], ["Why now", d.why], ["Most frustrating", d.hard]] : [["Goal", d.goal]];
  return tellOwner("New consult booked: " + d.name + " · " + when, [["Name", d.name], ["Mobile", d.phone], ["Email", d.email || "(not given)"], ["Appointment", when]]
    .concat(answers.filter(a => a[1]), [
      ["Consent", "Appointment texts: " + (d.smsAppt ? "YES (ticked the box)" : "no (call or email only)") + ". Marketing texts: " + (d.marketing ? "YES (ticked the optional box)" : "no") + ". Policy version " + d.policy]],
      d.source ? [["Came from", d.source]] : [], d.page ? [["Consult source page", d.page]] : []), d.email);
}

module.exports = { configured, send, tellOwner, sendBooking, message, EMAIL };
