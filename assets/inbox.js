/* Fig Performance text inbox (staff page). Talks only to /api/inbox on this site. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var login = $("ib-login"), setup = $("ib-setup"), app = $("ib-app"), logout = $("ib-logout");
  var current = null, timer = null, lastSig = "";

  function api(method, data) {
    var url = "/api/inbox", opts = { method: method, credentials: "same-origin", headers: { Accept: "application/json" } };
    if (method === "GET") url += "?" + new URLSearchParams(data || {}).toString();
    else { opts.headers["Content-Type"] = "application/json"; opts.body = JSON.stringify(data || {}); }
    return fetch(url, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, j: j }; });
    });
  }
  var tabs = $("ib-tabs"), tab = "today", signedIn = false;
  function show(which) {                       // which: login | setup | app (texts) | schedule | settings
    login.hidden = which !== "login"; setup.hidden = which !== "setup"; app.hidden = which !== "app";
    $("ib-schedule").hidden = which !== "schedule"; $("ib-settings").hidden = which !== "settings";
    $("ib-week").hidden = which !== "week"; $("ib-clients").hidden = which !== "clients"; $("ib-today").hidden = which !== "today";
    document.body.classList.toggle("ib-signed", signedIn && which !== "login");
    if (which === "login") signedIn = false;
    logout.hidden = !signedIn; tabs.hidden = !signedIn;
    if (which !== "app") { clearInterval(timer); timer = null; }
  }
  function setTab(name) {
    tab = name;
    if (name !== "clients" && location.hash==="#review-schedule") history.replaceState(null, "", location.pathname+location.search);
    tabs.querySelectorAll("button").forEach(function (b) { if (b.getAttribute("data-tab") === name) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    window.scrollTo(0, 0);
    if (name === "today") loadToday(); else if (name === "texts") start(); else if (name === "schedule") loadSchedule(); else if (name === "week") loadWeek(); else if (name === "clients") loadClients(); else loadSettings();
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest("button[data-tab]"); if (b) setTab(b.getAttribute("data-tab")); });
  var STATUS = { "new": "New", booked: "Booked", showed: "Showed", no_show: "No-show", signed_up: "Signed up", not_interested: "Not interested" };
  function pretty(n) { var m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(n || ""); return m ? "(" + m[1] + ") " + m[2] + "-" + m[3] : (n || ""); }
  function ago(iso) {
    var d = new Date(iso), now = new Date();
    if (isNaN(d)) return "";
    var same = d.toDateString() === now.toDateString();
    return same ? d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
      : d.toLocaleDateString([], { month: "short", day: "numeric" }) + ", " + d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function handle(r) {                         // shared handling for "signed out" and "not set up"
    if (r.status === 401) { show("login"); $("ib-pw").focus(); return false; }
    if (r.status === 503) {
      if (r.j.need !== "INBOX_PASSWORD") signedIn = true;
      $("ib-setup-msg").textContent = r.j.need === "INBOX_PASSWORD"
        ? "The inbox password hasn't been added in Vercel yet (INBOX_PASSWORD, at least 12 characters)."
        : r.j.need === "DATABASE"
          ? "The database hasn't been added in Vercel yet (Storage tab). Bookings, hours and follow-ups need it."
          : "The texting account (Twilio) hasn't been connected in Vercel yet. Once its three keys are added, your conversations show up here. The Schedule and Settings tabs work without it.";
      show("setup"); return false;
    }
    signedIn = true;
    return true;
  }

  function addAttendanceControl(row, session, reload) {
    if (session.completedAt) {
      row.appendChild(el("span", "ib-tag", "Training completed"));
      return;
    }
    if (Date.parse(session.start) + 60 * 60000 > Date.now()) return;
    var done = el("button", "ib-link", "Mark training completed");
    done.type = "button";
    done.setAttribute("aria-label", "Mark training completed for " + session.name + " at " + pacTime.format(new Date(session.start)));
    done.addEventListener("click", function () {
      if (done.getAttribute("data-sure") !== "1") {
        done.setAttribute("data-sure", "1"); done.textContent = "Confirm attended"; return;
      }
      done.disabled = true;
      api("POST", { action: "session_complete", id: session.id }).then(function (r) {
        if (!handle(r)) return;
        if (r.j.ok) reload();
        else { done.disabled = false; done.textContent = "Could not mark completed"; }
      });
    });
    row.appendChild(done);
  }

  /* ----- Today: what needs Dan, today's schedule, what the assistant did ----- */
  var pacTime = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", minute: "2-digit" });
  var pacDay = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "short", month: "short", day: "numeric" });
  var pacHour = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", hourCycle: "h23" });
  function first(n) { return String(n || "").split(" ")[0]; }
  function textBtn(phone, label) {
    var b = el("button", "ib-link", label || "Open texts"); b.type = "button";
    b.addEventListener("click", function () { setTab("texts"); openThread(phone); });
    return b;
  }
  function loadToday() {
    return api("GET", { view: "today" }).then(function (r) {
      if (!handle(r)) return;
      show("today");
      var j = r.j, now = new Date(j.now), h = +pacHour.format(now);
      $("td-date").textContent = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "long", month: "long", day: "numeric" }).format(now);
      $("td-hello").textContent = (h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening") + ", Dan";
      var ai = $("td-ai"); ai.textContent = ""; ai.className = "td-ai " + (j.assistant.on && j.assistant.ready ? "is-on" : "is-off");
      ai.appendChild(el("span", "td-dot"));
      ai.appendChild(document.createTextNode(j.assistant.on && j.assistant.ready
        ? "Assistant is answering texts. " + (j.assistant.alerts === "all" ? "You get a text for everything." : "You only get texted for emergencies.")
        : "Assistant is off. Texts go to you. Turn it on in Settings."));
      $("td-status").textContent = !j.texting ? "Texting isn't connected yet." : j.carrier === "approved" ? ""
        : j.carrier === "failed" ? "The carriers turned down the texting registration. Claude is fixing it; texts are paused until then."
        : "Texting is waiting on carrier approval. Bookings still work; texts start the moment it's approved, and you'll get a text saying you're live.";

      var nd = $("td-needs"); nd.textContent = "";
      if (!j.needs.length) nd.appendChild(el("p", "td-empty", "Nothing needs you. The assistant has it covered."));
      j.needs.forEach(function (n) {
        var c = el("article", "td-need" + (n.urgent ? " is-urgent" : ""));
        var top = el("div", "td-need-top");
        top.appendChild(el("strong", "", n.who));
        if (n.urgent) top.appendChild(el("span", "td-urgent", "Urgent"));
        top.appendChild(el("span", "td-when", ago(n.at)));
        c.appendChild(top);
        c.appendChild(el("p", "td-quote", "\u201C" + n.text + "\u201D"));
        c.appendChild(el("p", "td-why", n.reason));
        var acts = el("div", "td-acts");
        acts.appendChild(textBtn(n.phone, "Reply"));
        var done = el("button", "ib-btn ib-btn-light", "Done"); done.type = "button";
        done.addEventListener("click", function () { done.disabled = true; api("POST", { action: "need_done", id: n.id }).then(loadToday); });
        acts.appendChild(done);
        c.appendChild(acts);
        nd.appendChild(c);
      });

      function row(x, withDay) {
        var li = el("li", "td-row" + (x.kind === "consult" ? " is-consult" : "") + (Date.parse(x.start) + (x.kind === "consult" ? 90 : 60) * 60000 < now.getTime() ? " is-past" : ""));
        li.appendChild(el("span", "td-time", (withDay ? pacDay.format(new Date(x.start)).split(",")[0] + " " : "") + pacTime.format(new Date(x.start))));
        var mid = el("span", "td-name", x.name);
        li.appendChild(mid);
        var tag = el("span", "td-kind", x.kind === "consult" ? "Consult · 90 min" : "Training · 1 hr");
        li.appendChild(tag);
        if (x.kind === "consult") li.appendChild(el("span", "td-conf" + (x.confirmed ? " ok" : ""), x.confirmed ? "Confirmed" : "Not confirmed yet"));
        else if (x.by === "assistant") li.appendChild(el("span", "td-conf ok", "Booked by assistant"));
        if (x.kind === "session") addAttendanceControl(li, x, loadToday);
        li.appendChild(textBtn(x.phone, "Text"));
        return li;
      }
      var sc = $("td-sched"); sc.textContent = "";
      if (!j.today.length) sc.appendChild(el("li", "td-empty", "Nothing on the schedule today."));
      j.today.forEach(function (x) { sc.appendChild(row(x)); });
      var tm = $("td-tom"); tm.textContent = "";
      $("td-tom-wrap").hidden = !j.tomorrowConsults.length;
      j.tomorrowConsults.forEach(function (x) { x.kind = "consult"; tm.appendChild(row(x, true)); });

      var ac = $("td-act"); ac.textContent = "";
      if (!j.activity.length) ac.appendChild(el("li", "td-empty", "Nothing yet. When it books, moves or cancels a session, it shows here."));
      j.activity.forEach(function (a) {
        var li = el("li");
        li.appendChild(el("span", "td-when", ago(a.at)));
        li.appendChild(el("span", "", first(a.who) + ": " + a.did.join(", ")));
        ac.appendChild(li);
      });
      loadForms();
      loadBots();
      loadInstagram();
    });
  }
  /* ----- signed waivers, guide requests, visit requests ----- */
  var formList = [], formsAll = false;
  var FORM_KIND = { review: "Opt-in", sign: "Signed", guide: "Guide request", consult: "Request" };
  function formDate(iso) { return new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", month: "short", day: "numeric", year: "numeric" }).format(new Date(iso)); }
  function loadForms() {
    return api("GET", { view: "forms" }).then(function (r) {
      if (r.status !== 200) throw new Error();
      formList = r.j.forms;
      $("td-forms-sum").textContent = (r.j.email ? "Waivers and requests also go to your email. Review opt-ins are recorded here." : "Email isn't connected yet, so you get a text for waivers and visit requests.") + " Waivers signed before December 30, 2026 are in your email.";
      $("td-forms-find").hidden = formList.length <= 5;
      drawForms();
    }).catch(function () { $("td-forms-sum").textContent = "Couldn't load these right now."; });
  }
  function drawForms() {
    var ol = $("td-forms"), q = $("td-forms-q").value.trim().toLowerCase(); ol.textContent = "";
    var hits = formList.filter(function (f) { return !q || (f.name + " " + (f.email || "") + " " + (f.phone || "")).toLowerCase().indexOf(q) >= 0; });
    if (!hits.length) ol.appendChild(el("li", "td-empty", formList.length ? "No match." : "Nothing yet. New signed waivers and requests show here."));
    (q || formsAll ? hits : hits.slice(0, 5)).forEach(function (f) { ol.appendChild(formRow(f)); });
    $("td-forms-all").hidden = !!q || formsAll || hits.length <= 5;
    $("td-forms-all").textContent = "Show all " + hits.length;
    $("td-forms-list").hidden = !optins().length;
    $("td-forms-list").textContent = "Copy email list (" + optins().length + ")";
  }
  function formRow(f) {
    var li = el("li"), d = el("details"), s = el("summary");
    s.appendChild(el("strong", "", f.name));
    s.appendChild(el("span", "", (FORM_KIND[f.type] || "Form") + (f.type === "sign" ? " " : ": ") + (f.what || "").replace(/^Visit request: /, "") + (f.type === "sign" && f.reviewConsent ? " · Review text opt-in" : "") + (f.optin ? " \u00B7 wants emails" : "")));
    if (f.reviewMatch) s.appendChild(el("span", "", f.reviewMatch));
    s.appendChild(el("span", "td-when", formDate(f.at)));
    d.appendChild(s); li.appendChild(d);
    var body = el("div", "td-form-body"); d.appendChild(body);
    d.addEventListener("toggle", function () {
      if (!d.open || body.firstChild) return;
      body.appendChild(el("p", "ib-help", "Loading\u2026"));
      api("GET", { view: "form", id: f.id }).then(function (r) {
        body.textContent = "";
        if (r.status !== 200) throw new Error();
        var dl = el("dl"), lines = [];
        r.j.form.fields.forEach(function (x) { dl.appendChild(el("dt", "", x[0])); dl.appendChild(el("dd", "", x[1])); lines.push(x[0] + ": " + x[1]); });
        var acts = el("div", "td-acts"), save = el("a", "ib-btn ib-btn-light", "Download a copy");
        save.href = URL.createObjectURL(new Blob([lines.join("\r\n\r\n")], { type: "text/plain;charset=utf-8" }));
        save.download = (f.type === "sign" ? "Signed waiver " : "Request ") + f.name.replace(/[^\p{L}\p{N} .@_-]/gu, "") + " " + f.at.slice(0, 10) + ".txt";
        acts.appendChild(save);
        if (f.phone && f.type !== "review") acts.appendChild(textBtn(f.phone, "Text"));
        var del = el("button", "ib-link", "Delete"); del.type = "button";
        del.addEventListener("click", function () {
          if (!del.dataset.sure) { del.dataset.sure = "1"; del.textContent = f.type === "sign" ? "This is your only saved copy here. Tap again to delete for good" : "Tap again to delete for good"; return; }
          del.disabled = true; api("POST", { action: "form_delete", id: f.id }).then(loadForms);
        });
        acts.appendChild(del); body.appendChild(acts); body.appendChild(dl);
      }).catch(function () { body.textContent = ""; d.open = false; $("td-forms-sum").textContent = "Couldn't open that one. Try again."; });
    });
    return li;
  }
  /* People who checked the email-updates box, once each, ready to paste into EmailOctopus. */
  function optins() { return formList.filter(function (f) { return f.optin && f.email; }).map(function (f) { return f.email; }).filter(function (e, i, a) { return a.indexOf(e) === i; }); }
  $("td-forms-list").addEventListener("click", function () {
    var b = this, list = optins().join("\n");
    (navigator.clipboard ? navigator.clipboard.writeText(list) : Promise.reject()).then(function () { b.textContent = "Copied"; }, function () { window.prompt("Copy these addresses:", optins().join(", ")); });
  });
  $("td-forms-q").addEventListener("input", drawForms);
  $("td-forms-all").addEventListener("click", function () { formsAll = true; drawForms(); });

  function loadInstagram() {
    var rows = $("td-ig-rows"), summary = $("td-ig-summary");
    if (!rows) return;
    var table = rows.closest("table");
    return api("GET", { view:"instagram" }).then(function (r) {
      if (r.status !== 200 || !Array.isArray(r.j.profiles)) throw new Error();
      rows.textContent = "";
      r.j.profiles.forEach(function (profile) {
        var tr = el("tr"), account = el("th", "", "@" + profile.account);
        account.scope = "row";
        tr.append(account, el("td", "", String(profile.opens)), el("td", "", String(profile.booked)));
        rows.appendChild(tr);
      });
      summary.textContent = "Last 30 days, including today";
      table.hidden = false;
    }).catch(function () {
      table.hidden = true;
      summary.textContent = "Instagram totals are unavailable right now.";
    });
  }

  /* AI bot visits, last 7 days. Separate from the rest of Today so a problem here never hides the schedule. */
  function loadBots() {
    var sum = $("td-bots-sum"), ol = $("td-bots");
    return api("GET", { view: "bots" }).then(function (r) {
      ol.textContent = "";
      if (!r.j || !r.j.totals) { sum.textContent = "Couldn't load the bot counts right now."; return; }
      var j = r.j, t = j.totals, what = { live: "answering someone's question", search: "building a search index", training: "collecting pages for training" };
      sum.textContent = j.total ? "Last 7 days: " + j.total + " visits (" + j.before + " the week before). " + t.live + " came from an AI assistant opening a page to answer someone, " +
        t.search + " from AI search, " + t.training + " from training bots." : "No AI bot visits counted in the last 7 days.";
      j.bots.forEach(function (b) {
        var li = el("li"); li.appendChild(el("span", "td-when", String(b.n))); li.appendChild(el("span", "", b.name + ", " + what[b.kind])); ol.appendChild(li);
      });
      if (j.pages.length) {
        var li = el("li"); li.appendChild(el("span", "td-when", "Top pages"));
        li.appendChild(el("span", "", j.pages.map(function (p) { return p.name + " (" + p.n + ")"; }).join(", "))); ol.appendChild(li);
      }
    }).catch(function () { sum.textContent = "Couldn't load the bot counts right now."; });
  }
  $("ib-today").addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (b) setTab(b.getAttribute("data-go")); });

  /* ----- conversations list ----- */
  function loadList(quiet) {
    return api("GET", { view: "list" }).then(function (r) {
      if (!handle(r)) return;
      show("app");
      var list = r.j.conversations || [];
      var sig = JSON.stringify(list.map(function (c) { return [c.with, c.at, c.needsReply, c.pending]; }));
      if (sig === lastSig && quiet) return;
      lastSig = sig;
      var ul = $("ib-convos"); ul.textContent = "";
      $("ib-list-status").textContent = list.length ? "" : "No texts yet. New bookings appear here as soon as the confirmation text goes out.";
      list.forEach(function (c) {
        var li = el("li"), b = el("button", "ib-convo"); b.type = "button";
        b.setAttribute("data-with", c.with);
        if (current === c.with) b.setAttribute("aria-current", "true");
        var top = el("div", "ib-convo-top"), name = el("span", "ib-convo-name", c.name ? c.name + " · " + pretty(c.with) : pretty(c.with));
        if (c.needsReply) name.appendChild(el("span", "ib-badge", "Replied"));
        if (c.optedOut) name.appendChild(el("span", "ib-badge ib-badge-stop", "Opted out"));
        else if (c.status && STATUS[c.status]) name.appendChild(el("span", "ib-tag", STATUS[c.status]));
        top.appendChild(name); top.appendChild(el("span", "ib-convo-time", ago(c.at)));
        b.appendChild(top);
        b.appendChild(el("p", "ib-convo-last", (c.lastInbound ? "" : "You: ") + c.last));
        li.appendChild(b); ul.appendChild(li);
      });
    });
  }
  $("ib-convos").addEventListener("click", function (e) {
    var b = e.target.closest(".ib-convo"); if (b) openThread(b.getAttribute("data-with"));
  });

  /* ----- one conversation ----- */
  function openThread(num, quiet) {
    current = num; app.setAttribute("data-view", "thread");
    return api("GET", { view: "thread", with: num }).then(function (r) {
      if (!handle(r) || current !== num) return;
      if (r.status !== 200) {
        $("ib-who").textContent = num; $("ib-compose").hidden = true; $("ib-pending").hidden = true;
        var mb = $("ib-msgs"); mb.textContent = ""; mb.removeAttribute("data-count");
        mb.appendChild(el("p", "ib-empty", "This sender can't be opened here (not a regular US mobile number)."));
        return;
      }
      var t = r.j;
      $("ib-who").textContent = t.name ? t.name + " · " + pretty(num) : pretty(num);
      var call = $("ib-call"); call.hidden = false; call.href = "tel:" + num; call.textContent = "Call";
      var box = $("ib-msgs"), atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
      var count = (t.messages || []).length;
      if (!quiet || String(count) !== box.getAttribute("data-count")) {
        box.textContent = ""; box.setAttribute("data-count", String(count));
        if (!count) box.appendChild(el("p", "ib-empty", "No texts with this number yet. Send the first one below."));
        (t.messages || []).forEach(function (m) {
          var failed = m.status === "failed" || m.status === "undelivered";
          var bot = !m.inbound && /Fig Performance assistant\s*$|^Fig Performance assistant|^Hi \S+, Fig Performance assistant/.test(m.body || "");
          var d = el("div", "ib-msg " + (m.inbound ? "in" : "out") + (bot ? " bot" : "") + (failed ? " failed" : ""), m.body);
          d.appendChild(el("small", "", (bot ? "Assistant · " : m.inbound ? "" : "You · ") + ago(m.at) + (failed ? " · not delivered" : "")));
          box.appendChild(d);
        });
        if (!quiet || atBottom) box.scrollTop = box.scrollHeight;
      }
      var pend = $("ib-pending"); pend.textContent = ""; pend.hidden = !(t.pending || []).length;
      (t.pending || []).forEach(function (p) {
        var row = el("p"), txt = el("span", "", p.body), btn = el("button", "ib-link", "Cancel");
        btn.type = "button"; btn.setAttribute("data-sid", p.sid);
        var left = el("span"); left.appendChild(el("strong", "", "Scheduled reminder  ")); left.appendChild(txt);
        row.appendChild(left); row.appendChild(btn); pend.appendChild(row);
      });
      renderLead(num, t.lead);
      $("ib-compose").hidden = !!(t.lead && t.lead.optedOut);
      document.querySelectorAll(".ib-convo").forEach(function (b) {
        if (b.getAttribute("data-with") === num) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      });
    });
  }
  $("ib-pending").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-sid]"); if (!b) return;
    b.disabled = true;
    api("POST", { action: "cancel", sid: b.getAttribute("data-sid") }).then(function () { if (current) openThread(current); });
  });
  $("ib-back").addEventListener("click", function () { current = null; app.removeAttribute("data-view"); loadList(); });

  $("ib-compose").addEventListener("submit", function (e) {
    e.preventDefault();
    var ta = $("ib-text"), text = ta.value.trim(), st = $("ib-send-status"), btn = e.target.querySelector("button");
    if (!text || !current || btn.disabled) return;
    btn.disabled = true; st.className = "ib-status"; st.textContent = "";
    api("POST", { action: "send", to: current, body: text }).then(function (r) {
      btn.disabled = false;
      if (!handle(r)) return;
      if (r.status === 200 && r.j.ok) { ta.value = ""; openThread(current); loadList(true); }
      else { st.className = "ib-status err"; st.textContent = r.j.error === "opted_out" ? "This person replied STOP. You can't text them unless they text START." : "That text didn't send. Check the number and try again."; }
    }).catch(function () { btn.disabled = false; st.className = "ib-status err"; st.textContent = "No connection. Try again."; });
  });
  $("ib-text").addEventListener("keydown", function (e) {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) $("ib-compose").requestSubmit();
  });

  $("ib-new").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = $("ib-new-to").value.replace(/\D/g, ""); if (d.length === 11 && d[0] === "1") d = d.slice(1);
    var st = $("ib-list-status");
    if (d.length !== 10) { st.className = "ib-status err"; st.textContent = "Enter a 10-digit mobile number."; return; }
    st.className = "ib-status"; st.textContent = ""; $("ib-new-to").value = "";
    openThread("+1" + d).then(function () { $("ib-text").focus(); });
  });

  /* ----- lead card (status, consent, booking) above a conversation ----- */
  function statusSelect(current, onChange) {
    var s = el("select", "ib-select"); s.setAttribute("aria-label", "Lead status");
    Object.keys(STATUS).forEach(function (k) { var o = el("option", "", STATUS[k]); o.value = k; if (k === current) o.selected = true; s.appendChild(o); });
    s.addEventListener("change", function () { onChange(s.value, s); });
    return s;
  }
  function renderLead(num, lead) {
    var box = $("ib-lead"); box.textContent = ""; box.hidden = !lead;
    if (!lead) return;
    var row = el("div", "ib-lead-row");
    row.appendChild(statusSelect(lead.status || "new", function (v, s) {
      s.disabled = true;
      api("POST", { action: "lead", phone: num, status: v }).then(function () { s.disabled = false; loadList(true); });
    }));
    if (lead.booking) {
      var d = new Date(lead.booking.start);
      row.appendChild(el("span", "ib-tag", "Consult " + d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" }) + ", " +
        d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + (lead.booking.status === "booked" ? (lead.booking.confirmed ? " · confirmed" : " · not confirmed yet") : " · " + (STATUS[lead.booking.status] || lead.booking.status))));
    }
    row.appendChild(el("span", "ib-tag" + (lead.optedOut ? " ib-badge-stop" : ""), lead.optedOut ? "Replied STOP: no texts" : (lead.marketing ? "OK to send follow-up texts" : "No promotional text consent")));
    box.appendChild(row);
    if (lead.goal) box.appendChild(el("p", "ib-help", "Goal: " + lead.goal));
  }

  /* ----- Schedule tab ----- */
  function loadSchedule() {
    $("ib-sched-status").textContent = "Loading…";
    api("GET", { view: "schedule" }).then(function (r) {
      if (!handle(r)) return;
      show("schedule");
      var box = $("ib-sched"), list = r.j.bookings || [], now = Date.now(); box.textContent = "";
      $("ib-sched-status").textContent = list.length ? "" : "No consults yet. Set your hours on the Settings tab and bookings will appear here.";
      var groups = [["Needs marking", list.filter(function (b) { return b.status === "booked" && Date.parse(b.start) < now; })],
        ["Coming up", list.filter(function (b) { return b.status === "booked" && Date.parse(b.start) >= now; })],
        ["Past 7 days", list.filter(function (b) { return b.status !== "booked"; }).reverse()]];
      groups.forEach(function (g) {
        if (!g[1].length) return;
        box.appendChild(el("h2", "", g[0]));
        g[1].forEach(function (b) {
          var d = new Date(b.start), card = el("div", "ib-bk");
          var head = el("div", "ib-bk-head");
          head.appendChild(el("strong", "", d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" }) + ", " + d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })));
          head.appendChild(el("span", "", b.name + " · " + pretty(b.phone)));
          card.appendChild(head);
          var tags = el("div", "ib-lead-row");
          tags.appendChild(el("span", "ib-tag", b.status === "booked" ? (b.confirmed ? "Confirmed" : "Not confirmed yet") : (STATUS[b.status] || (b.status === "cancelled" ? "Cancelled" : b.status))));
          if (b.optedOut) tags.appendChild(el("span", "ib-tag ib-badge-stop", "Replied STOP"));
          else if (!b.marketing) tags.appendChild(el("span", "ib-tag", "No marketing consent"));
          if (b.source && b.source !== "website") tags.appendChild(el("span", "ib-tag", "From: " + b.source));
          card.appendChild(tags);
          if (b.goal) card.appendChild(el("p", "ib-help", "Goal: " + b.goal));
          var acts = el("div", "ib-bk-acts");
          function act(label, set, cls) {
            var bt = el("button", cls || "ib-btn ib-btn-light", label); bt.type = "button";
            bt.addEventListener("click", function () {
              if (set === "cancel" && bt.getAttribute("data-sure") !== "1") { bt.setAttribute("data-sure", "1"); bt.textContent = "Tap again to cancel it"; return; }
              acts.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
              api("POST", { action: "booking", id: b.id, set: set }).then(loadSchedule);
            });
            acts.appendChild(bt);
          }
          if (b.status === "booked" && Date.parse(b.start) < now + 3600 * 1000) { act("Showed", "showed", "ib-btn"); act("No-show", "no_show"); }
          if (b.status === "showed" && b.autoShowed) { tags.appendChild(el("span", "ib-tag", "Marked automatically")); act("They didn't come: No-show", "no_show"); }
          if (b.status === "booked" && Date.parse(b.start) >= now) act("Cancel consult", "cancel");
          var txt = el("button", "ib-link", "Open texts"); txt.type = "button";
          txt.addEventListener("click", function () { setTab("texts"); openThread(b.phone); });
          acts.appendChild(txt);
          var call = el("a", "ib-link", "Call"); call.href = "tel:" + b.phone; acts.appendChild(call);
          card.appendChild(acts); box.appendChild(card);
        });
      });
    });
  }

  /* ----- Week tab: client sessions + consults ----- */
  var weekOf = null, weekData = null;
  function addDays(key, n) { var d = new Date(key + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function dayLabel(key, long) { return new Date(key + "T12:00:00Z").toLocaleDateString([], long ? { timeZone: "UTC", weekday: "long", month: "short", day: "numeric" } : { timeZone: "UTC", month: "short", day: "numeric" }); }
  var pacKey = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" });
  var pacTime = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", minute: "2-digit" });
  function loadWeek() {
    var q = { view: "week" }; if (weekOf) q.start = weekOf;
    return api("GET", q).then(function (r) {
      if (!handle(r)) return;
      show("week"); weekData = r.j; weekOf = r.j.weekStart;
      $("ib-wk-label").textContent = dayLabel(weekOf) + " to " + dayLabel(addDays(weekOf, 6));
      var cs = $("ib-ses-client"); cs.textContent = "";
      if (!r.j.clients.length) { var o0 = el("option", "", "Add clients on the Clients tab first"); o0.value = ""; cs.appendChild(o0); }
      r.j.clients.forEach(function (c) { var o = el("option", "", c.name); o.value = c.phone; cs.appendChild(o); });
      var ds = $("ib-ses-day"), keep = ds.value; ds.textContent = "";
      for (var i = 0; i < 7; i++) { var k = addDays(weekOf, i), od = el("option", "", dayLabel(k, true)); od.value = k; if (k === keep) od.selected = true; ds.appendChild(od); }
      var hs = $("ib-ses-hour"); if (!hs.options.length) for (var h = 4; h <= 21; h += 0.5) { var oh = el("option", "", hourLabel(h)); oh.value = h; hs.appendChild(oh); }
      var box = $("ib-wk-days"); box.textContent = "";
      var items = r.j.sessions.map(function (s) { return { kind: "session", id: s.id, name: s.name, phone: s.phone, start: s.start, fixed: s.fixed, by: s.by, counted: s.counted, completedAt: s.completedAt }; })
        .concat(r.j.consults.map(function (c) { return { kind: "consult", name: c.name, phone: c.phone, start: c.start, confirmed: c.confirmed, status: c.status }; }));
      for (var d = 0; d < 7; d++) {
        var key = addDays(weekOf, d), todays = items.filter(function (x) { return pacKey.format(new Date(x.start)) === key; }).sort(function (a, b) { return Date.parse(a.start) - Date.parse(b.start); });
        box.appendChild(el("h2", "", dayLabel(key, true)));
        if (!todays.length) { box.appendChild(el("p", "ib-help", "Nothing booked.")); continue; }
        todays.forEach(function (x) {
          var row = el("div", "ib-wk-row" + (x.kind === "consult" ? " is-consult" : ""));
          row.appendChild(el("strong", "", pacTime.format(new Date(x.start))));
          row.appendChild(el("span", "ib-wk-name", (x.kind === "consult" ? "Consult (90 min): " : "") + x.name));
          if (x.kind === "session" && x.fixed) row.appendChild(el("span", "ib-tag", "Fixed weekly"));
          if (x.kind === "session" && x.by === "assistant") row.appendChild(el("span", "ib-tag", "Booked by assistant"));
          if (x.kind === "consult") row.appendChild(el("span", "ib-tag", x.status === "booked" ? (x.confirmed ? "Confirmed" : "Not confirmed yet") : (STATUS[x.status] || x.status)));
          else {
            addAttendanceControl(row, x, loadWeek);
            var rm = el("button", "ib-link", "Remove"); rm.type = "button";
            rm.addEventListener("click", function () { rm.disabled = true; api("POST", { action: "session_remove", id: x.id }).then(loadWeek); });
            row.appendChild(rm);
            // Inside 24 hours (or already past) for a client whose sessions are counted: Dan can take it off and still count it.
            var cl = (r.j.clients || []).filter(function (c) { return c.phone === x.phone; })[0];
            if (cl && typeof cl.credits === "number" && !x.counted && Date.parse(x.start) - Date.now() < 24 * 3600 * 1000) {
              var lc = el("button", "ib-link", "Late cancel / no-show (counts)"); lc.type = "button";
              lc.addEventListener("click", function () { lc.disabled = true; api("POST", { action: "session_remove", id: x.id, charge: true }).then(loadWeek); });
              row.appendChild(lc);
            }
          }
          box.appendChild(row);
        });
      }
    });
  }
  $("ib-wk-prev").addEventListener("click", function () { weekOf = addDays(weekOf, -7); loadWeek(); });
  $("ib-wk-next").addEventListener("click", function () { weekOf = addDays(weekOf, 7); loadWeek(); });
  $("ib-ses-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var st = $("ib-wk-status"), phone = $("ib-ses-client").value; st.className = "ib-status"; st.textContent = "";
    if (!phone) { st.className = "ib-status err"; st.textContent = "Add the client on the Clients tab first."; return; }
    api("POST", { action: "session", phone: phone, date: $("ib-ses-day").value, hour: +$("ib-ses-hour").value }).then(function (r) {
      if (!handle(r)) return;
      if (r.j.ok) loadWeek();
      else { st.className = "ib-status err"; st.textContent = r.j.error === "taken" ? "That hour already has a session or a consult on it." : "Couldn't add that. Check the day and time."; }
    });
  });
  $("ib-wk-copy").addEventListener("click", function () {
    var st = $("ib-wk-status"); st.className = "ib-status"; st.textContent = "Copying…";
    api("POST", { action: "copy_week", from: addDays(weekOf, -7), to: weekOf }).then(function (r) {
      if (!handle(r)) return;
      loadWeek().then(function () { st.textContent = "Added " + r.j.added + " session" + (r.j.added === 1 ? "" : "s") + (r.j.skipped ? ". Skipped " + r.j.skipped + " (hour taken, already past, or client removed)." : "."); });
    });
  });

  /* ----- Clients tab ----- */
  var reviewPanel = $("review-schedule"), reviewSerial = 0, reviewDates = {};
  var reviewPerson = $("review-person"), reviewDate = $("review-date"), dateStatus = $("review-date-status");
  function showReviewDate() {
    var chosen = reviewPerson.options[reviewPerson.selectedIndex];
    reviewDate.value = chosen && chosen.value ? reviewDates[chosen.textContent] || "" : "";
    dateStatus.textContent = "";
  }
  reviewPerson.addEventListener("change",showReviewDate);
  $("review-dates-form").addEventListener("submit",function (e) {
    e.preventDefault();
    var chosen = reviewPerson.options[reviewPerson.selectedIndex], date = reviewDate.value;
    if (!chosen || !chosen.value || !date) return;
    var button = this.querySelector("button"), name = chosen.textContent;
    button.disabled = true; dateStatus.textContent = "Saving…";
    api("POST",{action:"review_timing",phone:chosen.value,name:name,date:date}).then(function (r) {
      if (!handle(r)) return;
      if (!r.j.ok) throw new Error("not saved");
      dateStatus.textContent = "Saved for " + name + " · " + date + " · Review timing only";
      loadReviewSchedule();
    }).catch(function () { dateStatus.textContent = "Could not verify the date. Check the client and date, then refresh."; })
      .finally(function () { button.disabled = false; });
  });
  $("review-opt-copy").addEventListener("click",function () {
    var button=this;
    if (!navigator.clipboard) { button.textContent="Press and hold the link to copy"; return; }
    navigator.clipboard.writeText("https://www.figperformance.com/opt-in").then(function () {
      button.textContent="Link copied";
      setTimeout(function(){ button.textContent="Copy link"; },2500);
    }).catch(function(){ button.textContent="Press and hold the link to copy"; });
  });
  function showReviewPermissions(rows) {
    var list=$("review-opt-list"), grants=rows.filter(function(x){return x.optIn;});
    $("review-opt-count").textContent="Review text permission ("+grants.length+")";
    list.textContent="";
    if (!grants.length) list.appendChild(el("p","ib-help","No current client matches an active opt-in yet."));
    grants.forEach(function(x){
      var row=el("div","ib-review-item");
      row.appendChild(el("strong","",x.name));
      row.appendChild(el("div","ib-help",x.optIn.source+" · "+scheduledTime.format(new Date(x.optIn.at))));
      var revoke=el("button","ib-link","Withdraw permission");
      revoke.type="button";
      revoke.setAttribute("aria-label","Withdraw review text permission for "+x.name);
      revoke.addEventListener("click",function(){
        if (!window.confirm("Withdraw permission for "+x.name+"’s review text? This leaves their other text preferences unchanged.")) return;
        revoke.disabled=true;
        api("POST",{action:"review_withdraw",id:x.optIn.id}).then(function(r){
          if (!r.j.ok) throw new Error("not saved");
          loadReviewSchedule();
        }).catch(function(){revoke.textContent="Could not save. Refresh schedule.";});
      });
      row.appendChild(revoke);
      list.appendChild(row);
    });
  }
  var scheduledTime = new Intl.DateTimeFormat("en-US", { timeZone:"America/Los_Angeles", weekday:"short",
    month:"short", day:"numeric", year:"numeric", hour:"numeric", minute:"2-digit", timeZoneName:"short" });
  function loadReviewSchedule() {
    if (!reviewPanel.open || tab !== "clients") return;
    var serial = ++reviewSerial, summary = $("review-summary"), next = $("review-next"), reasons = $("review-reasons");
    summary.textContent = "Checking schedule…"; next.textContent = ""; reasons.textContent = "";
    $("review-opt-count").textContent="Review text permission";
    $("review-opt-list").textContent="";
    $("review-skips").hidden = true;
    api("GET", {view:"review_schedule"}).then(function (r) {
      if (serial !== reviewSerial || !handle(r)) return;
      if (!Array.isArray(r.j.rows)) throw new Error("unavailable");
      showReviewPermissions(r.j.rows);
      var upcoming = r.j.rows.filter(function (x) { return x.at; }).sort(function (a,b) { return a.at-b.at; });
      summary.textContent = (r.j.active ? "On" : "Paused") + " · " + (upcoming.length ? upcoming.length + " upcoming" : "No texts scheduled");
      var groups = {};
      reviewDates = Object.create(null);
      r.j.rows.forEach(function (x) {
        if (x.startDate) reviewDates[x.name]=x.startDate;
        if (x.reason) (groups[x.reason] || (groups[x.reason]=[])).push(x.name+(x.startDate ? " (start "+x.startDate+")" : ""));
      });
      Object.keys(groups).forEach(function (why) {
        reasons.appendChild(el("strong","",why+" ("+groups[why].length+")"));
        reasons.appendChild(el("p","ib-help",groups[why].join(", ")));
      });
      var skipCount = r.j.rows.length-upcoming.length;
      $("review-skips").hidden = !skipCount;
      $("review-skips-count").textContent = "Not scheduled ("+skipCount+")";
      upcoming.forEach(function (x) {
        var row=el("div","ib-review-item");
        row.appendChild(el("strong","",x.name));
        if (x.optIn) row.appendChild(el("div","ib-help","Opted in via "+x.optIn.source.toLowerCase()+" · "+formDate(x.optIn.at)));
        if (x.startDate) row.appendChild(el("div","ib-help","Review start " + x.startDate));
        row.appendChild(el("div","",scheduledTime.format(x.at)));
        row.appendChild(el("div","ib-help",x.verified ? "Google checked today" : x.today ? "Held until Google is checked" : "Google check on send day"));
        if (x.today) {
          var button=el("button","ib-link",x.verified ? "Hold text" : "Checked Google and found no match");
          button.type="button";
          button.setAttribute("aria-label",button.textContent+" for "+x.name);
          button.addEventListener("click",function () {
            button.disabled=true;
            api("POST",{action:"review_google_check",id:x.id,name:x.name,clear:!x.verified}).then(function (result) {
              if (!result.j.ok) throw new Error("changed");
              loadReviewSchedule();
            }).catch(function () { button.textContent="Could not confirm. Refresh schedule."; });
          });
          row.appendChild(button);
        }
        next.appendChild(row);
      });
    }).catch(function () { if (serial===reviewSerial) summary.textContent="Schedule unavailable. Refresh to try again."; });
  }
  reviewPanel.addEventListener("toggle",loadReviewSchedule);
  $("review-refresh").addEventListener("click",loadReviewSchedule);
  function openSchedule() {
    if (location.hash!=="#review-schedule") return;
    if (tab!=="clients") setTab("clients");
    if (!reviewPanel.open) reviewPanel.open=true;
  }
  window.addEventListener("hashchange",openSchedule);
  function loadClients() {
    api("GET", { view: "week" }).then(function (r) { if (!handle(r)) return; show("clients"); monthCount = r.j.month || {}; hasReviewLink = !!r.j.reviewLink; renderClients(r.j.clients, r.j.texting); });
  }
  var monthCount = {}, hasReviewLink = false;
  function renderClients(list, texting) {
    loadReviewSchedule();
    var box = $("ib-cl-list"); box.textContent = "";
    var previousPerson = reviewPerson.value;
    reviewPerson.textContent="";
    var promptOption=el("option","","Choose a client"); promptOption.value=""; reviewPerson.appendChild(promptOption);
    list.forEach(function (c) {
      var choice=el("option","",c.name);choice.value=c.phone;reviewPerson.appendChild(choice);
    });
    reviewPerson.value=previousPerson;
    showReviewDate();
    if (!list.length) box.appendChild(el("p", "ib-help", "No clients yet."));
    list.forEach(function (c) {
      var row = el("div", "ib-wk-row");
      row.appendChild(el("strong", "", c.name)); row.appendChild(el("span", "ib-wk-name", pretty(c.phone) + (c.note ? " · " + c.note : "")));
      var t = el("button", "ib-link", "Text"); t.type = "button"; t.addEventListener("click", function () { setTab("texts"); openThread(c.phone); }); row.appendChild(t);
      var call = el("a", "ib-link", "Call"); call.href = "tel:" + c.phone; row.appendChild(call);
      var rm = el("button", "ib-link", "Remove"); rm.type = "button";
      rm.addEventListener("click", function () {
        if (rm.getAttribute("data-sure") !== "1") { rm.setAttribute("data-sure", "1"); rm.textContent = "Tap again to remove"; return; }
        api("POST", { action: "client", phone: c.phone, remove: true }).then(function (r) { if (r.j.ok) renderClients(r.j.clients, texting); });
      });
      row.appendChild(rm); box.appendChild(row);
      // Fixed weekly times: these go on the calendar by themselves, three weeks ahead.
      var fx = el("div", "ib-fixed"), fixed = (c.fixed || []).slice();
      function saveFixed(next) { api("POST", { action: "client", phone: c.phone, name: c.name, note: c.note || "", fixed: next }).then(function (r) { if (r.j.ok) renderClients(r.j.clients, texting); }); }
      fx.appendChild(el("span", "ib-fixed-label", fixed.length ? "Fixed every week:" : "No fixed weekly time."));
      fixed.forEach(function (f, i) {
        var chip = el("button", "ib-tag ib-chip", DAYNAME[f.dow] + " " + hourLabel(f.hour) + "  \u00d7"); chip.type = "button";
        chip.setAttribute("aria-label", "Remove fixed time " + DAYNAME[f.dow] + " " + hourLabel(f.hour));
        chip.addEventListener("click", function () { saveFixed(fixed.filter(function (_, k) { return k !== i; })); });
        fx.appendChild(chip);
      });
      var ds = el("select", "ib-select"); ds.setAttribute("aria-label", "Day for " + c.name);
      DAYS.forEach(function (d) { var o = el("option", "", d[1]); o.value = d[0]; ds.appendChild(o); });
      var hs = el("select", "ib-select"); hs.setAttribute("aria-label", "Time for " + c.name);
      for (var h = 4; h <= 21; h += 0.5) { var oh = el("option", "", hourLabel(h)); oh.value = h; hs.appendChild(oh); }
      var add = el("button", "ib-btn ib-btn-light", "Add fixed time"); add.type = "button";
      add.addEventListener("click", function () {
        if (fixed.some(function (f) { return f.dow === ds.value && f.hour === +hs.value; })) return;
        saveFixed(fixed.concat([{ dow: ds.value, hour: +hs.value }]));
      });
      fx.appendChild(ds); fx.appendChild(hs); fx.appendChild(add); box.appendChild(fx);
      // Session count: how many they have left, and a quick way to add a new pack when they pay.
      var cr = el("div", "ib-fixed"), counted = typeof c.credits === "number";
      function saveCount(extra) { var p = { action: "client", phone: c.phone, name: c.name, note: c.note || "", fixed: fixed }; for (var k in extra) p[k] = extra[k]; api("POST", p).then(function (r) { if (r.j.ok) renderClients(r.j.clients, texting); }); }
      cr.appendChild(el("span", "ib-fixed-label", (counted ? "Sessions left: " + c.credits + ". " : "Sessions not counted. ") + "This month: " + (monthCount[c.phone] || 0) + " on the schedule."));
      var num = el("input"); num.type = "number"; num.min = 1; num.max = 100; num.value = 12; num.className = "ib-num"; num.setAttribute("aria-label", "Sessions to add for " + c.name);
      var addP = el("button", "ib-btn ib-btn-light", counted ? "Add sessions" : "Start counting"); addP.type = "button";
      addP.addEventListener("click", function () { var n = Math.round(+num.value); if (n > 0) saveCount(counted ? { add: n } : { credits: n }); });
      cr.appendChild(num); cr.appendChild(addP);
      if (counted) { var stop = el("button", "ib-link", "Stop counting"); stop.type = "button"; stop.addEventListener("click", function () { saveCount({ credits: null }); }); cr.appendChild(stop); }
      var reviewed = el("button", "ib-link", c.reviewCompleted ? "Undo review completed" : "Mark review completed");
      reviewed.type = "button";
      reviewed.setAttribute("aria-label", (c.reviewCompleted ? "Undo review completed for " : "Mark review completed for ") + c.name);
      if (c.reviewCompleted) {
        cr.appendChild(el("span", "ib-tag", "Review completed"));
        reviewed.title = "Recorded " + c.reviewCompleted.slice(0, 10);
      }
      reviewed.addEventListener("click", function () {
        if (c.reviewCompleted && reviewed.getAttribute("data-sure") !== "1") {
          reviewed.setAttribute("data-sure", "1"); reviewed.textContent = "Tap again to undo"; return;
        }
        reviewed.disabled = true;
        api("POST", { action: "review_complete", phone: c.phone, completed: !c.reviewCompleted }).then(function (r) {
          if (!handle(r)) return;
          if (r.j.ok) renderClients(r.j.clients, texting);
          else { reviewed.disabled = false; reviewed.textContent = "Could not save review status"; }
        });
      });
      cr.appendChild(reviewed);
      if (!c.reviewCompleted && !c.reviewAsked) {
        var emailAsked = el("button", "ib-link", "Mark asked by email");
        emailAsked.type = "button";
        emailAsked.addEventListener("click", function () {
          if (!window.confirm("Record an email request for " + c.name + " and skip the review text? This does not send an email.")) return;
          emailAsked.disabled = true;
          api("POST", { action: "review_email_record", phone: c.phone }).then(function (r) {
            if (!handle(r)) return;
            if (r.j.ok) renderClients(r.j.clients, texting);
            else { emailAsked.disabled = false; emailAsked.textContent = "Could not record email"; }
          });
        });
        cr.appendChild(emailAsked);
      }
      if (hasReviewLink && texting && !c.reviewCompleted) {
        var rv = el("button", "ib-link", c.reviewAsked ? "Review asked" : "Ask for a Google review"); rv.type = "button"; rv.disabled = !!c.reviewAsked;
        rv.addEventListener("click", function () {
          if (rv.getAttribute("data-sure") !== "1") { rv.setAttribute("data-sure", "1"); rv.textContent = "Tap again to send the review text"; return; }
          rv.disabled = true; api("POST", { action: "review", phone: c.phone }).then(function (r) { if (r.j.ok) renderClients(r.j.clients, texting); else rv.textContent = r.j.error === "opted_out" ? "They replied STOP" : r.j.error === "review_completed" ? "Review completed" : "Could not send"; });
        });
        cr.appendChild(rv);
      }
      box.appendChild(cr);
    });
  }
  $("ib-cl-form").addEventListener("submit", function (e) {
    e.preventDefault(); var st = $("ib-cl-status"); st.className = "ib-status"; st.textContent = "";
    api("POST", { action: "client", name: $("ib-cl-name").value, phone: $("ib-cl-phone").value, note: $("ib-cl-note").value }).then(function (r) {
      if (!handle(r)) return;
      if (r.j.ok) { e.target.reset(); renderClients(r.j.clients); $("ib-cl-name").focus(); }
      else { st.className = "ib-status err"; st.textContent = r.j.error === "phone" ? "Check the mobile number (10 digits)." : "Enter the client's name."; }
    });
  });

  /* ----- Settings tab ----- */
  $("ib-try-go").addEventListener("click", function () {
    var out = $("ib-try-out"), bt = $("ib-try-go"); if (!$("ib-try-who").value || !$("ib-try-text").value.trim()) { out.textContent = "Pick a client and type a text first."; return; }
    bt.disabled = true; out.textContent = "Thinking...";
    api("POST", { action: "assistant_try", phone: $("ib-try-who").value, text: $("ib-try-text").value }).then(function (r) {
      bt.disabled = false;
      if (r.j && r.j.ok) out.textContent = "It would reply: \u201c" + r.j.reply + "\u201d" + (r.j.did.length ? "  It would have: " + r.j.did.join(", ") + "." : "  No schedule change.") + (r.j.handoff ? "  Passed to you: " + r.j.handoff + "." : "");
      else out.textContent = r.j && r.j.error === "not_configured" ? "The AI key is not connected yet." : "The assistant could not answer (" + ((r.j && r.j.error) || "error") + ").";
    });
  });
  var DAYNAME = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };
  var DAYS = [["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"], ["thu", "Thursday"], ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"]];
  var settings = null;
  // The calendar runs on 30-minute cells, so these offer the half hours too
  // (the gym closes at 8:30 PM). api/_db.js validates saved hours as :00 or :30.
  function hourLabel(h, m) { var whole = Math.floor(h); return (whole % 12 || 12) + ":" + (m || h % 1 ? "30" : "00") + " " + (whole < 12 ? "AM" : "PM"); }
  function hourSelect(val, from, to, withClosed) {
    var s = el("select", "ib-select");
    if (withClosed) { var c = el("option", "", "Closed"); c.value = ""; s.appendChild(c); }
    for (var h = from; h <= to; h++) {
      for (var m = 0; m < 60; m += 30) {
        if (h === to && m) break;                      // stop at the top of the last hour
        var o = el("option", "", hourLabel(h, m));
        o.value = String(h).padStart(2, "0") + ":" + (m ? "30" : "00");
        if (o.value === val) o.selected = true;
        s.appendChild(o);
      }
    }
    return s;
  }
  function renderBlocked() {
    var ul = $("ib-blocked"); ul.textContent = "";
    settings.blocked.slice().sort().forEach(function (d) {
      var li = el("li"), bt = el("button", "ib-link", "Remove"); bt.type = "button";
      li.appendChild(el("span", "", new Date(d + "T12:00:00").toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", year: "numeric" }) + " "));
      bt.addEventListener("click", function () { settings.blocked = settings.blocked.filter(function (x) { return x !== d; }); renderBlocked(); });
      li.appendChild(bt); ul.appendChild(li);
    });
  }
  var reviewPlan = null;
  function showReviewPlan(plan) {
    reviewPlan = plan;
    var preview = $("ib-day30-preview");
    preview.textContent = "";
    if (plan) {
      var parts = plan.text.replace("{first}", "[First name]").split("/review ");
      preview.appendChild(document.createTextNode(parts[0]));
      if (parts.length === 2) {
        preview.appendChild(document.createElement("wbr"));
        preview.appendChild(document.createTextNode("/review " + parts[1]));
      }
    }
    $("ib-day30-status").textContent = !plan ? "Reload to check status" : plan.active ? "On" : "Paused";
    $("ib-day30-btn").textContent = plan && plan.active ? "Pause automatic texts" : "Approve and turn on";
    $("ib-day30-btn").disabled = !plan;
  }
  $("ib-day30-btn").addEventListener("click", function () {
    if (!reviewPlan) return;
    var enable = !reviewPlan.active;
    if (enable && !window.confirm("Approve this automatic review text for eligible clients after 30 days? This runs separately from Save settings.\n\n" + $("ib-day30-preview").textContent)) return;
    var btn = this, notice = $("ib-day30-note");
    btn.disabled = true; notice.textContent = "";
    api("POST", { action: "review_automation", enable: enable, text: reviewPlan.text }).then(function (r) {
      if (!handle(r)) return;
      if (r.j.ok) showReviewPlan(r.j.reviewAutomation);
      else {
        btn.disabled = false;
        notice.textContent = r.j.error === "no_link_or_texting" ? "Check texting and the saved review link." : "Reload to check the latest preview.";
      }
    }).catch(function () { showReviewPlan(null); notice.textContent = "Could not confirm. Reload before trying again."; });
  });
  function loadSettings() {
    api("GET", { view: "settings" }).then(function (r) {
      if (!handle(r)) return;
      show("settings"); settings = r.j.settings; $("ib-feed").value = r.j.feed ? r.j.feed + "&only=training" : ""; $("ib-feed-consults").value = r.j.feed ? r.j.feed + "&only=consults" : "";
      var hours = $("ib-hours"); hours.textContent = "";
      DAYS.forEach(function (d) {
        var h = settings.hours[d[0]], row = el("div", "ib-hours-row"); row.setAttribute("data-day", d[0]);
        row.appendChild(el("span", "ib-hours-day", d[1]));
        var from = hourSelect(h ? h.from : "", 5, 20, true), to = hourSelect(h ? h.to : "18:00", 6, 21, false);
        from.setAttribute("aria-label", d[1] + " first consult starts"); to.setAttribute("aria-label", d[1] + " last consult ends");
        row.appendChild(from); row.appendChild(el("span", "", "to")); row.appendChild(to); hours.appendChild(row);
      });
      $("ib-notice").value = settings.noticeHours; $("ib-ahead").value = settings.daysAhead;
      renderBlocked();
      var f = $("ib-follow"); f.textContent = "";
      settings.followups.forEach(function (x, i) {
        var wrap = el("div", "ib-follow-row"), lab = el("label", "", "Text " + (i + 1) + ": days after the consult"), n = el("input"); n.type = "number"; n.min = "1"; n.max = "120"; n.value = x.day; n.className = "ib-follow-day";
        lab.appendChild(n); wrap.appendChild(lab);
        var ta = el("textarea"); ta.rows = 3; ta.maxLength = 600; ta.value = x.text; ta.className = "ib-follow-text"; ta.setAttribute("aria-label", "Follow-up text " + (i + 1));
        wrap.appendChild(ta); f.appendChild(wrap);
      });
      $("ib-noshow").value = settings.noShowText;
      api("GET", { view: "week" }).then(function (w) {
        var sel = $("ib-try-who"); sel.textContent = "";
        ((w.j && w.j.clients) || []).forEach(function (c) { var o = el("option", "", c.name); o.value = c.phone; sel.appendChild(o); });
        if (!sel.options.length) { var o = el("option", "", "Add a client on the Clients tab first"); o.value = ""; sel.appendChild(o); }
      });
      $("ib-mc-on").checked = settings.missedCall.on; $("ib-mc-ring").checked = settings.missedCall.ring; $("ib-mc-text").value = settings.missedCall.text;
      $("ib-rem-on").checked = settings.sessionReminders;
      showReviewPlan(r.j.reviewAutomation);
      $("ib-rv-link").value = settings.review.link; $("ib-rv-text").value = settings.review.text;
      $("ib-ai-on").checked = !!(settings.ai && settings.ai.on);
      $("ib-ai-weekly").checked = !!(settings.ai && settings.ai.weeklyAsk);
      $(settings.ai && settings.ai.alerts === "all" ? "ib-al-all" : "ib-al-urgent").checked = true;
      $("ib-ai-facts").value = (settings.ai && settings.ai.facts) || "";
      $("ib-ai-need").hidden = !!r.j.assistant;
    });
  }
  $("ib-block-add").addEventListener("click", function () {
    var v = $("ib-block-date").value; if (!v || !settings) return;
    if (settings.blocked.indexOf(v) < 0) settings.blocked.push(v); $("ib-block-date").value = ""; renderBlocked();
  });
  $("ib-set-form").addEventListener("submit", function (e) {
    e.preventDefault(); if (!settings) return;
    var st = $("ib-set-status"), bad = null;
    document.querySelectorAll(".ib-hours-row").forEach(function (row) {
      var s = row.querySelectorAll("select"), d = row.getAttribute("data-day");
      if (!s[0].value) settings.hours[d] = null;
      else if (s[0].value >= s[1].value) bad = d;
      else settings.hours[d] = { from: s[0].value, to: s[1].value };
    });
    if (bad) { st.className = "ib-status err"; st.textContent = "Check the hours: the end time has to be after the start time."; return; }
    settings.noticeHours = +$("ib-notice").value; settings.daysAhead = +$("ib-ahead").value;
    settings.followups = [].map.call(document.querySelectorAll(".ib-follow-row"), function (w) { return { day: +w.querySelector(".ib-follow-day").value, text: w.querySelector(".ib-follow-text").value }; });
    settings.noShowText = $("ib-noshow").value;
    settings.missedCall = { on: $("ib-mc-on").checked, ring: $("ib-mc-ring").checked, text: $("ib-mc-text").value };
    settings.sessionReminders = $("ib-rem-on").checked;
    settings.review = { link: $("ib-rv-link").value, text: $("ib-rv-text").value };
    settings.ai = { on: $("ib-ai-on").checked, weeklyAsk: $("ib-ai-weekly").checked, alerts: $("ib-al-all").checked ? "all" : "urgent", facts: $("ib-ai-facts").value };
    var btn = e.target.querySelector('button[type="submit"]'); btn.disabled = true; st.className = "ib-status"; st.textContent = "Saving…";
    api("POST", { action: "settings", settings: settings }).then(function (r) {
      btn.disabled = false;
      if (!handle(r)) return;
      if (r.j.ok) { st.textContent = "Saved. The website is using these now."; loadSettings(); }
      else { st.className = "ib-status err"; st.textContent = "Couldn't save. Try again."; }
    });
  });

  /* ----- sign in / out ----- */
  login.addEventListener("submit", function (e) {
    e.preventDefault();
    var st = $("ib-login-status"), btn = login.querySelector("button");
    btn.disabled = true; st.className = "ib-status"; st.textContent = "";
    api("POST", { action: "login", password: $("ib-pw").value }).then(function (r) {
      btn.disabled = false; $("ib-pw").value = "";
      if (r.status === 200) { signedIn = true; return setTab(location.hash==="#review-schedule" ? "clients" : "today"); }
      if (r.status === 503) return handle(r);
      st.className = "ib-status err"; st.textContent = r.status === 429 ? "Too many tries. Wait 10 minutes and try again." : "That password isn't right.";
    });
  });
  logout.addEventListener("click", function () { api("POST", { action: "logout" }).then(function () { current = null; lastSig = ""; show("login"); }); });

  function start() {
    loadList().then(function () {
      if (signedIn && !setup.hidden) { tabs.hidden = false; logout.hidden = false; }
      if (app.hidden || timer) return;
      timer = setInterval(function () {            // check for new texts every 20 seconds while the page is open
        if (document.visibilityState !== "visible") return;
        if (tab !== "texts") return;
        loadList(true); if (current) openThread(current, true);
      }, 20000);
    });
  }
  if (location.hash==="#review-schedule") openSchedule(); else setTab("today");
})();
