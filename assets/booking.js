/* ==========================================================
   Fig Performance: on-page consult booking.
   Pick a day -> pick a time -> name, mobile (required), email -> booked.
   Talks to /api/booking (same site): the gym's own booking engine.
   If online booking is down, the same form sends Dan a request instead,
   so a visitor's number is never lost.
   ========================================================== */
(function () {
  "use strict";
  var root = document.getElementById("booking");
  if (!root) return;

  var TZ = "America/Los_Angeles";
  var DAYS = 14;
  var PHONE = (window.CONFIG && CONFIG.PHONE) || "(714) 396-7178";
  var POLICY = (window.CONFIG && CONFIG.POLICY_VERSION) || "";
  var loadedAt = Date.now();

  var st = { mode: "loading", slots: {}, day: null, time: null, page: 0, loaded: {} };

  /* Only use campaign data with permission. Check again after asynchronous bookings. */
  function analyticsAllowed() {
    try { return typeof window.figAnalyticsAllowed === "function" && window.figAnalyticsAllowed() === true; }
    catch (e) { return false; }
  }
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  function attribution() {
    if (!analyticsAllowed()) return null;
    var utm = {};
    var consultSourcePage = "";
    try {
      var q = new URLSearchParams(location.search);
      var sourceCity = q.get("consult_source");
      if (["fullerton", "yorba-linda", "brea", "anaheim-hills"].indexOf(sourceCity) !== -1) {
        consultSourcePage = "/personal-trainer-" + sourceCity;
      }
      UTM_KEYS.forEach(function (k) { if (q.get(k)) utm[k] = q.get(k).slice(0, 100); });
      if (q.get("gclid")) { utm.utm_source = utm.utm_source || "google-ads"; utm.utm_medium = utm.utm_medium || "cpc"; }
      if (q.get("fbclid")) utm.utm_source = utm.utm_source || "facebook";
      if (Object.keys(utm).length) sessionStorage.setItem("fig-utm", JSON.stringify(utm));
      else {
        var prior = JSON.parse(sessionStorage.getItem("fig-utm") || "{}") || {};
        UTM_KEYS.forEach(function (k) { if (typeof prior[k] === "string") utm[k] = prior[k].slice(0, 100); });
      }
    } catch (e) {}
    if (!utm.utm_source && document.referrer && document.referrer.indexOf(location.host) < 0) {
      try { utm.utm_source = new URL(document.referrer).hostname.replace(/^www\./, ""); utm.utm_medium = "referral"; } catch (e) {}
    }
    return { utm: utm, page: consultSourcePage };
  }
  function source(utm) { return UTM_KEYS.filter(function (k) { return utm[k]; }).map(function (k) { return k.replace("utm_", "") + ": " + utm[k]; }).join(", ") || "direct / unknown"; }

  var fmtDay = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short" });
  var fmtNum = new Intl.DateTimeFormat("en-US", { timeZone: TZ, day: "numeric" });
  var fmtMon = new Intl.DateTimeFormat("en-US", { timeZone: TZ, month: "short" });
  var fmtTime = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
  var fmtLong = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "long", month: "long", day: "numeric" });
  var fmtKey = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });

  function key(d) { return fmtKey.format(d); }              // YYYY-MM-DD in Pacific time
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function telHref() { return "tel:+1" + PHONE.replace(/\D/g, "").slice(-10); }
  function smsHref() { return "sms:+1" + PHONE.replace(/\D/g, "").slice(-10); }

  var aiCallbackAvailable = false;
  var expanded = false;
  var submitting = false;
  var dayList = [];
  (function () {
    var noon = new Date();
    for (var i = 0; i < DAYS; i++) dayList.push(key(new Date(noon.getTime() + i * 864e5)));
  })();

  /* ---------- Data ---------- */
  function loadWeek(fromKey) {
    if (st.loaded[fromKey]) return st.loaded[fromKey];
    var p = fetch("/api/booking?from=" + fromKey, { headers: { Accept: "application/json" }, credentials: "same-origin", referrerPolicy: "strict-origin" })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (j) {
        aiCallbackAvailable = j.aiCallbackAvailable === true;
        (j.slots || []).forEach(function (iso) {
          var k = key(new Date(iso));
          (st.slots[k] = st.slots[k] || []).push(iso);
        });
        Object.keys(st.slots).forEach(function (k) { st.slots[k].sort(); st.slots[k] = st.slots[k].filter(function (v, i, a) { return a.indexOf(v) === i; }); });
      });
    st.loaded[fromKey] = p;
    return p;
  }
  function loadAll() {
    return Promise.all([loadWeek(dayList[0]), loadWeek(dayList[7])]);
  }

  /* ---------- Render ---------- */
  function render() {
    if (st.mode === "loading") {
      root.innerHTML = '<p class="bk-loading" role="status">Loading open times&hellip;</p>';
      return;
    }
    if (st.mode === "done") return;
    root.dataset.state = st.mode;
    var html = "";
    if (st.mode === "pick") {
      var previewStart = Math.min(DAYS - 5, Math.max(0, dayList.indexOf(st.day) - 2));
      html += '<p class="bk-label bk-day-label"><span>1</span> Pick a day' +
        '<button type="button" class="bk-dates" aria-controls="bk-dates" aria-expanded="' + expanded + '">' +
        (expanded ? "Fewer dates" : "All dates") + '</button></p>';
      html += '<div class="bk-days" id="bk-dates" data-expanded="' + expanded + '" data-week="' + st.page + '" role="group" aria-label="Days">';
      html += '<button type="button" class="bk-page" data-page="-1" aria-label="Earlier days"' + (st.page === 0 ? " disabled" : "") + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>';
      html += '<div class="bk-day-row">';
      for (var i = 0; i < DAYS; i++) {
        var k = dayList[i];
        var d = new Date(k + "T12:00:00Z");
        var open = (st.slots[k] || []).length > 0;
        var sun = fmtDay.format(d) === "Sun";
        var preview = i >= previewStart && i < previewStart + 5;
        html += '<button type="button" class="bk-day' + (preview ? " bk-preview" : "") + '" data-day="' + k + '"' +
          (open ? "" : " disabled") + ' aria-pressed="' + (st.day === k) + '">' +
          '<span class="bk-dow">' + fmtDay.format(d) + '</span>' +
          '<span class="bk-num">' + fmtNum.format(d) + '</span>' +
          '<span class="bk-mon">' + (open ? fmtMon.format(d) : (sun ? "Closed" : "Full")) + "</span></button>";
      }
      html += "</div>";
      html += '<button type="button" class="bk-page" data-page="1" aria-label="Later days"' + (st.page === 1 ? " disabled" : "") + '><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg></button>';
      html += "</div>";

      var chosen = new Date(st.day + "T12:00:00Z");
      var dayLabel = fmtDay.format(chosen) + ", " + fmtMon.format(chosen) + " " + fmtNum.format(chosen);
      html += '<p class="bk-label"><span>2</span> Pick a time <em>' + esc(dayLabel) + ' (Pacific)</em></p>';
      if (!st.day) {
        html += '<p class="bk-hint">Choose a day above to see open times.</p>';
      } else {
        html += '<div class="bk-times" role="group" aria-label="Times">';
        (st.slots[st.day] || []).forEach(function (iso) {
          html += '<button type="button" class="bk-time" data-time="' + esc(iso) + '" aria-pressed="' + (st.time === iso) + '">' + esc(fmtTime.format(new Date(iso))) + "</button>";
        });
        html += "</div>";
      }
    }

    var request = st.mode === "request";
    if (request) {
      html += '<p class="bk-down" role="status">Online booking is taking a break. Request a time below. We’ll call to confirm or text if you choose appointment texts. Or call/text <a href="' + telHref() + '">' + esc(PHONE) + "</a>.</p>";
    }
    // Only replace the calendar. Preserve the actual form, including autofill,
    // optional fields and the visitor's choices, until confirmation or navigation.
    var picker = root.querySelector(".bk-picker");
    if (!picker) {
      picker = document.createElement("div");
      picker.className = "bk-picker";
      root.replaceChildren(picker);
    }
    picker.innerHTML = html;
    var ready = request || st.time;
    var summary = st.time ? fmtLong.format(new Date(st.time)) + " at " + fmtTime.format(new Date(st.time)) + " (Pacific) · Fig Performance, Placentia" : "";
    var existing = root.querySelector(".bk-form");
    if (existing) {
      existing.hidden = !ready;
      existing.querySelector(".bk-summary").textContent = summary;
      if (request) {
        existing.querySelector(".bk-label").hidden = true;
        existing.querySelector(".bk-summary").hidden = true;
        existing.elements.when.closest("label").hidden = false;
        existing.elements.when.required = true;
        existing.querySelector("[type=submit]").textContent = "Request my free first visit";
        existing.querySelector(".bk-fine").textContent = "Free · No credit card · Request only. No appointment reserved yet.";
      }
      return;
    }
    html = "";
    html += '<form class="bk-form" novalidate' + (ready ? "" : " hidden") + ">";
    html += '<p class="bk-label"' + (request ? ' hidden' : '') + '><span>3</span> Your details</p><p class="bk-summary"' +
      (request ? ' hidden' : '') + '>' + esc(summary) + "</p>";
    html +=
      '<p class="bk-note">We use the details you submit to arrange your consultation. Texts are optional. Please leave medical details out of this form. <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a></p>' +
      '<div class="bk-fields">' +
        '<label class="bk-field"><span>Name</span><input name="name" autocomplete="name" maxlength="80" placeholder="First and last" required></label>' +
        '<label class="bk-field"><span>Mobile phone</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="(714) 555-0123" required>' +
          '<small class="bk-note">Required for your booking. Appointment texts are optional.</small></label>' +
        '<label class="bk-field bk-wide"' + (request ? '' : ' hidden') + '><span>Best day and time for you</span><input name="when" maxlength="120" placeholder="e.g. Tuesday after 5 PM"' + (request ? ' required' : '') + '></label>' +
        '<label class="bk-field bk-wide"><span>What made you start looking for a trainer now?</span><textarea name="why" rows="2" maxlength="250" required></textarea></label>' +
        '<label class="bk-field bk-wide"><span>What would you like to be able to do?</span><textarea name="want" rows="2" maxlength="250" required></textarea></label>' +
        '<label class="bk-field bk-wide"><span>What has been most frustrating so far?</span><textarea name="hard" rows="2" maxlength="250" required></textarea></label>' +
        '<div class="bk-wide bk-extras">' +
          '<button type="button" class="bk-more" data-more="email" aria-expanded="false">+ Add email for a calendar invite <i>(optional)</i></button>' +
        "</div>" +
        '<label class="bk-field bk-wide" data-extra="email" hidden><span>Email</span><input name="email" type="email" autocomplete="email" maxlength="254"></label>' +
        '<input name="website" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      "</div>" +
      '<label class="bk-check"><input type="checkbox" name="smsAppt" value="yes"><span>Text me about my appointment: my confirmation, reminders and replies to my questions from Fig Performance. Message frequency varies. Msg &amp; data rates may apply. Reply STOP to opt out, HELP for help. Optional: you can book without it.</span></label>' +
      '<details class="bk-communication"><summary class="bk-note">Optional marketing texts' + (aiCallbackAvailable ? ' or AI callback' : '') + '</summary>' +
      '<label class="bk-check"><input type="checkbox" name="marketing" value="yes"><span>Optional: also text me training tips and offers from Fig Performance, up to 4 messages a month. Msg &amp; data rates may apply. Reply STOP to opt out. Not required to book or buy anything.</span></label>' +
      (aiCallbackAvailable ?
        '<label class="bk-check"><input type="checkbox" name="aiCallback" value="yes"><span>Optional: I agree that Fig Performance (Train With Dan Inc.) may call the number I entered using an automated, AI-generated voice to follow up about its personal training services and help me book a free consultation. Consent is not required to book or buy anything. I can withdraw consent by telling the assistant to stop or contacting Fig Performance.</span></label>' +
        '<button class="btn btn-block" type="button" data-ai-callback disabled>Request an AI callback instead</button>' : "") +
      "</details>" +
      '<p class="consent">By booking, you agree to our <a href="/privacy">Privacy Policy</a> and <a href="/terms#sms">Terms, including the text message terms</a>. We never sell or share your number or text opt-in with anyone for their marketing.</p>' +
      '<p class="form-status" role="alert" tabindex="-1"></p>' +
      '<button class="btn btn-gold btn-lg btn-block" type="submit" aria-live="polite" aria-atomic="true">' + (request ? "Request my free first visit" : "Confirm my free first visit") + "</button>" +
      '<p class="bk-fine">Free &middot; No credit card &middot; ' + (request ? "Request only; no appointment reserved yet" : "Confirmed only when your booking succeeds") + "</p>" +
      "</form>" +
      '<p class="bk-talk">Prefer to talk? Call <a href="' + telHref() + '">' + esc(PHONE) + "</a> and we\'ll book it for you.</p>" +
      '<a class="bk-cookies" data-cookie-settings href="/privacy#fig-analytics-preferences">Cookie settings</a>';
    picker.insertAdjacentHTML("afterend", html);
  }

  /* ---------- Events ---------- */
  root.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || b.disabled || !root.contains(b)) return;
    if (b.closest(".bk-picker") && submitting) return;
    if (b.classList.contains("bk-dates")) {
      expanded = !expanded;
      b.setAttribute("aria-expanded", String(expanded));
      b.textContent = expanded ? "Fewer dates" : "All dates";
      root.querySelector(".bk-days").dataset.expanded = String(expanded);
      scheduleVisible();
      return;
    }
    if (b.hasAttribute("data-more")) {
      var which = b.getAttribute("data-more");
      var box = root.querySelector('[data-extra="' + which + '"]');
      if (box) { box.hidden = false; b.hidden = true; b.setAttribute("aria-expanded", "true"); var inp = box.querySelector("input, textarea"); if (inp) inp.focus(); }
      return;
    }
    if (b.hasAttribute("data-page")) {
      st.page = Math.max(0, Math.min(1, st.page + Number(b.getAttribute("data-page"))));
      render();
      var f = root.querySelector('.bk-page:not([disabled])'); if (f) f.focus();
    } else if (b.hasAttribute("data-day")) {
      if (st.day !== b.dataset.day) st.time = null;
      st.day = b.dataset.day;
      st.page = dayList.indexOf(st.day) < 7 ? 0 : 1;
      expanded = false;
      scheduleVisible();
      measure("consult_day_selected");
      render();
      var t = root.querySelector(".bk-time");
      if (t) {
        t.focus({ preventScroll: true });
        if (t.getBoundingClientRect().bottom > visibleBottom()) root.querySelector(".bk-times").scrollIntoView({block:"start"});
      }
    } else if (b.hasAttribute("data-time")) {
      st.time = b.getAttribute("data-time");
      measure("consult_time_selected");
      render();
      var form = root.querySelector(".bk-form");
      if (form) {
        var field = form.elements.name.value ? (form.elements.phone.value ? form.querySelector(".bk-summary") : form.elements.phone) : form.elements.name;
        if (field.classList.contains("bk-summary")) field.setAttribute("tabindex", "-1");
        if (!e.detail || field.tagName === "P") field.focus({ preventScroll: true });
        if (form.elements.phone.getBoundingClientRect().bottom > visibleBottom() - 14 || form.getBoundingClientRect().top < 80) {
          form.scrollIntoView({block:"start"});
        }
      }
    }
  });

  function visibleBottom() {
    var notice = document.querySelector(".fig-analytics-notice:not([hidden])");
    return notice ? notice.getBoundingClientRect().top : window.innerHeight;
  }

  function measure(name) {
    try { if (analyticsAllowed() && typeof window.figAnalyticsCapture === "function") window.figAnalyticsCapture(name); }
    catch (e) {} // A measurement failure must not prevent a booking.
  }

  // Availability is prefetched well before the section appears. Count a visit
  // only when the picker is actually on screen, with permission. No field data.
  var calendarSeen = false, availabilitySeen = false, timesSeen = false, formStarted = false;
  var availability = "";
  function measureVisible() {
    if (!analyticsAllowed() || document.hidden || st.mode === "done") return;
    var rect = root.getBoundingClientRect(), bottom = visibleBottom();
    if (rect.top >= bottom || rect.bottom <= 76) return;
    if (!calendarSeen) { calendarSeen = true; measure("consult_calendar_viewed"); }
    if (availability && !availabilitySeen) { availabilitySeen = true; measure(availability); }
    if (!timesSeen && st.mode === "pick") {
      var times = root.querySelector(".bk-times");
      if (!times) return;
      var area = times.getBoundingClientRect();
      if (area.top + 24 <= bottom && area.bottom >= 100) {
        timesSeen = true;
        measure("consult_times_viewed");
        window.removeEventListener("scroll", scheduleVisible);
        window.removeEventListener("resize", scheduleVisible);
      }
    }
  }
  var visibilityFrame;
  function scheduleVisible() {
    if (visibilityFrame || timesSeen || st.mode === "done" || !analyticsAllowed()) return;
    visibilityFrame = requestAnimationFrame(function () {
      visibilityFrame = null;
      measureVisible();
    });
  }
  window.addEventListener("fig:analytics-ready", scheduleVisible);
  window.addEventListener("fig:notice-closed", scheduleVisible);
  document.addEventListener("visibilitychange", scheduleVisible);
  window.addEventListener("scroll", scheduleVisible, {passive:true});
  window.addEventListener("resize", scheduleVisible);
  // Only a direct link should start loading before the visitor scrolls.
  var initialQuery = new URLSearchParams(location.search);
  var instagramEntry = initialQuery.get("utm_source")==="ig" && initialQuery.get("utm_campaign")==="free_consult" && initialQuery.get("utm_medium")==="social";
  if (instagramEntry && !location.hash) history.replaceState(history.state, "", location.pathname + location.search + "#consult");

  /* Each error sits under its own field and is read out with it (aria-describedby). */
  function clearFieldErrors(form) {
    form.querySelectorAll(".bk-err").forEach(function (n) { n.remove(); });
    form.querySelectorAll("[aria-invalid]").forEach(function (i) { i.removeAttribute("aria-invalid"); i.removeAttribute("aria-describedby"); });
  }
  function fieldError(form, name, msg) {
    var f = form.elements[name]; if (!f) return;
    var box = f.closest("[data-extra]"); if (box && box.hidden) { box.hidden = false; }
    var note = document.createElement("small");
    note.className = "bk-err"; note.id = "bk-err-" + name; note.setAttribute("role", "alert"); note.textContent = msg;
    f.insertAdjacentElement("afterend", note);
    f.setAttribute("aria-invalid", "true"); f.setAttribute("aria-describedby", note.id); f.focus();
  }

  root.addEventListener("input", function (e) {
    var f = e.target.closest(".bk-form"); if (!f) return;
    if (!formStarted && analyticsAllowed() && ["name","phone","when","email","why","want","hard"].indexOf(e.target.name) >= 0) {
      formStarted = true; measure("consult_form_started");
    }
    if (e.target.hasAttribute("aria-invalid")) {
      var n = f.querySelector("#" + e.target.getAttribute("aria-describedby")); if (n) n.remove();
      e.target.removeAttribute("aria-invalid"); e.target.removeAttribute("aria-describedby");
    }
    var s = f.querySelector(".form-status.err"); if (s) { s.className = "form-status"; s.textContent = ""; }
  });

  root.addEventListener("change", function (e) {
    if (e.target.name !== "aiCallback") return;
    var form = e.target.closest(".bk-form");
    form.querySelector("[data-ai-callback]").disabled = !e.target.checked;
  });

  root.addEventListener("click", async function (e) {
    var button = e.target.closest("[data-ai-callback]");
    if (!button) return;
    var form = button.closest(".bk-form");
    var name = form.elements.name.value.trim(), phone = form.elements.phone.value.trim();
    var status = form.querySelector(".form-status");
    clearFieldErrors(form);
    if (!form.elements.aiCallback.checked || form.elements.website.value) return;
    if (name.length < 2) return fieldError(form, "name", "Please enter your name.");
    if (digits(phone).length !== 10) return fieldError(form, "phone", "Please enter your 10-digit mobile number.");
    button.disabled = true;
    try {
      var response = await fetch("/api/booking", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", referrerPolicy: "strict-origin",
        body: JSON.stringify({ action: "ai_callback", name: name, phone: phone, aiCallback: true, page: location.pathname })
      });
      if (!response.ok) throw new Error("callback");
      status.className = "form-status";
      status.textContent = "We received your request. You can still book online and skip the callback.";
      form.elements.aiCallback.disabled = true;
    } catch (err) {
      status.className = "form-status err";
      status.textContent = "We couldn’t accept your callback request. You can still book online or call us.";
      button.disabled = !form.elements.aiCallback.checked;
    }
    status.focus();
  });

  function digits(v) { var d = String(v || "").replace(/\D/g, ""); if (d.length === 11 && d[0] === "1") d = d.slice(1); return d; }

  // A pointer click has a nonzero detail. Keyboard and implicit submits keep
  // instant feedback. The result always follows the server, never a timer.
  var animateSubmit = false;
  root.addEventListener("click", function (e) {
    animateSubmit = e.detail > 0 && !!e.target.closest('button[type="submit"]');
  });

  function bookingIcon(state) {
    var mark = state === "confirmed" ? '<path class="bk-tick" pathLength="1" d="M7 12l3.3 3.3L17 8.5"/>' :
      state === "requested" ? '<path d="M12 6.5V12l4 2.5"/>' : "";
    return '<svg class="bk-icon" aria-hidden="true" viewBox="0 0 24 24">' +
      '<circle cx="12" cy="12" r="10" pathLength="100"/>' + mark + '</svg>';
  }

  root.addEventListener("submit", function (e) {
    e.preventDefault();
    var motion = animateSubmit;
    animateSubmit = false;
    var form = e.target;
    var btn = form.querySelector('button[type="submit"]');
    var status = form.querySelector(".form-status");
    if (btn.disabled || submitting || (st.mode === "pick" && !st.time)) return;
    var v = function (n) { var el = form.elements[n]; return el ? String(el.value || "").trim() : ""; };
    var name = v("name"), phone = v("phone"), email = v("email"), when = v("when");
    var why = v("why"), want = v("want"), hard = v("hard");
    // One line, so the answers reach the inbox, calendar, alerts and email through the existing goal field.
    var goal = "Wants to: " + want + " | Why now: " + why + " | Most frustrating: " + hard;
    var err = null, bad = null;
    if (name.length < 2) { err = "Please enter your name."; bad = "name"; }
    else if (digits(phone).length !== 10) { err = "Please enter a 10-digit mobile number so we can contact you about your consultation."; bad = "phone"; }
    else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err = "Please check your email, or leave it blank."; bad = "email"; }
    else if (st.mode === "request" && when.length < 2) { err = "Tell us a day and time that suits you."; bad = "when"; }
    else if (why.length < 2) { err = "Please tell us what made you start looking now. A few words is fine."; bad = "why"; }
    else if (want.length < 2) { err = "Please tell us what you’d like to be able to do. A few words is fine."; bad = "want"; }
    else if (hard.length < 2) { err = "Please tell us what has been most frustrating. A few words is fine."; bad = "hard"; }
    clearFieldErrors(form);
    if (err) { measure("consult_validation_failed"); fieldError(form, bad, err); return; }
    if (v("website")) return;                                    // bot
    if (Date.now() - loadedAt < 2500) { status.className = "form-status err"; status.textContent = "Please check your details, then tap the button again."; loadedAt = 0; return; }

    measure("consult_form_submitted");
    submitting = true;
    var label = btn.textContent;
    btn.disabled = true;
    btn.classList.toggle("bk-motion", motion);
    btn.innerHTML = bookingIcon("waiting") + (st.mode === "request" ? "Sending…" : "Booking…");
    status.className = "form-status"; status.textContent = "";

    var marketing = !!(form.elements.marketing && form.elements.marketing.checked);
    var smsAppt = !!(form.elements.smsAppt && form.elements.smsAppt.checked);
    var lead = {
      "Name": name, "Mobile": phone, "Email": email || "(not given)", "Wants to": want, "Why now": why, "Most frustrating": hard,
      "Consent": "Appointment texts: " + (smsAppt ? "YES (ticked the box)" : "no (call or email only)") + ". Marketing texts: " + (marketing ? "YES (ticked the optional box)" : "no") + ". Policy version " + POLICY,
      "Submitted from": "figperformance.com booking", _form: "consult"
    };

    var done = function (booked, result) {
      var tracking = attribution();
      if (tracking) {
        lead["Came from"] = source(tracking.utm);
        if (tracking.page) lead["Consult source page"] = tracking.page;
      }
      lead["Status"] = booked ? "Booked through Fig Performance website" :
        (smsAppt ? "Needs a time. Call or text to confirm." : "Needs a time. Call to confirm. No appointment texts.");
      lead["Appointment"] = booked ? fmtLong.format(new Date(st.time)) + " at " + fmtTime.format(new Date(st.time)) + " (Pacific)" : (when || "(see note)");
      // The booking API tells Dan about bookings. Only a request without a booked time is sent from here.
      if (booked) return finish();
      sendLead(lead).then(function (sent) {
        if (sent) return finish();
        submitting = false; btn.disabled = false; btn.textContent = label; btn.classList.remove("bk-motion");
        status.className = "form-status err";
        status.textContent = "We couldn't send that just now. Please call or text " + PHONE + " and we'll book it for you.";
        status.focus();
      });
      function finish() {
      try {
        if (analyticsAllowed() && typeof window.gtag === "function") {
          var eventName = booked ? "consult_booked" : "consult_requested";
          if (tracking && tracking.page) window.gtag("event", eventName, { consult_source_page: tracking.page });
          else window.gtag("event", eventName);
        }
      } catch (e) {}
      // The server owns PostHog's consult_booked event, even if this tab closes.
      if (!booked) measure("consult_request_attempted");
      showDone(name, booked, result, smsAppt, motion);
      }
    };

    if (st.mode === "request") return done(false);

    var tracking = attribution(), measurement = {};
    try {
      if (tracking && typeof window.figBookingAnalytics === "function") measurement = window.figBookingAnalytics();
    } catch (e) { /* measurement must never block booking */ }
    fetch("/api/booking", {
      method: "POST", credentials: "same-origin", referrerPolicy: "strict-origin",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(Object.assign({ name: name, phone: phone, email: email, goal: goal, want: want, why: why, hard: hard, policy: POLICY, start: st.time, website: v("website"),
        consent: true, smsAppt: smsAppt, marketing: marketing, page: (tracking && tracking.page) || location.pathname }, tracking ? tracking.utm : {}, measurement))
    })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, j: j }; }); })
      .then(function (r) {
        if (r.status === 200 && r.j.ok && r.j.start === st.time) return done(true, r.j);
        submitting = false;
        measure(r.status === 409 && r.j.error !== "already_booked" ? "consult_slot_taken" : "consult_booking_failed");
        btn.disabled = false; btn.textContent = label; btn.classList.remove("bk-motion");
        status.className = "form-status err";
        if (r.status === 409 && r.j.error === "already_booked") {
          status.textContent = "This number already has a consult booked. To change it, call or text " + PHONE + ".";
        } else if (r.status === 429) {
          status.textContent = "Too many tries from this connection. Please call or text " + PHONE + " and we'll book it for you.";
        } else if (r.status === 409) {
          status.textContent = "That time was just taken. Here are the next openings.";
          submitting = true;
          btn.disabled = true;
          var unavailable = st.time;
          st.time = null; st.slots = {}; st.loaded = {};
          loadAll().then(function () {
            // The public availability response may briefly be cached.
            st.slots[st.day] = (st.slots[st.day] || []).filter(function (iso) { return iso !== unavailable; });
            if (!(st.slots[st.day] || []).length) st.day = dayList.find(function (k) { return (st.slots[k] || []).length; });
            st.page = dayList.indexOf(st.day) >= 7 ? 1 : 0;
            refreshPicker(st.day ? "pick" : "request");
          }, function () { refreshPicker("request"); });
          function refreshPicker(mode) {
            submitting = false; btn.disabled = false; st.mode = mode;
            status.textContent = ""; status.className = "form-status";
            render();
            var message = document.createElement("p");
            message.className = "bk-notice"; message.tabIndex = -1;
            message.textContent = mode === "pick" ? "That time was just taken. Pick another time. We kept your details." : "That time was just taken. We kept your details.";
            root.querySelector(".bk-picker").prepend(message);
            message.focus({preventScroll:true});
            root.scrollIntoView({block:"start"});
          }
          return;
        } else if (r.status === 400) {
          status.className = "form-status";
          if (r.j.error === "phone") fieldError(form, "phone", "Please check your mobile number.");
          else if (r.j.error === "email") fieldError(form, "email", "Please check your email, or leave it blank.");
          else if (r.j.error === "name") fieldError(form, "name", "Please enter your name.");
          else { status.className = "form-status err"; status.textContent = "Please check your details and try again."; }
          return;
        } else {
          // Booking system trouble: don't lose them. Send Dan the request with the time they picked.
          when = fmtLong.format(new Date(st.time)) + " at " + fmtTime.format(new Date(st.time)) + " (online booking failed, please confirm)";
          done(false);
        }
        status.focus();
      })
      .catch(function () {
        measure("consult_booking_failed");
        when = fmtLong.format(new Date(st.time)) + " at " + fmtTime.format(new Date(st.time)) + " (online booking failed, please confirm)";
        done(false);
      });
  });

  /* After booking: an "Add to my calendar" file, made in the browser. */
  function icsHref() {
    var s = new Date(st.time), e = new Date(s.getTime() + 60 * 60000);
    var f = function (d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); };
    var body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Fig Performance//Booking//EN", "BEGIN:VEVENT",
      "UID:" + f(s) + "-" + Math.random().toString(36).slice(2) + "@figperformance.com", "DTSTAMP:" + f(new Date()),
      "DTSTART:" + f(s), "DTEND:" + f(e), "SUMMARY:Free consultation at Fig Performance",
      "LOCATION:Fig Performance\\, 1284 E. Yorba Linda Blvd\\, Placentia\\, CA 92870",
      "DESCRIPTION:body composition scan\\, assessment and game plan. Wear workout clothes. Questions: " + PHONE,
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    try { return URL.createObjectURL(new Blob([body], { type: "text/calendar" })); } catch (e) { return null; }
  }

  /* Resolves to true only when our server has the request. */
  function sendLead(data) {
    return fetch("/api/forms", {
      method: "POST", credentials: "same-origin", referrerPolicy: "strict-origin", keepalive: true,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    }).then(function (r) { return r.ok; }, function () { return false; });
  }

  function showDone(name, booked, result, smsAppt, motion) {
    st.mode = "done";
    var first = esc(name.split(" ")[0]);
    var when = booked ? esc(fmtLong.format(new Date(st.time))) + " at " + esc(fmtTime.format(new Date(st.time))) : "";
    root.setAttribute("data-state", "done");
    root.innerHTML =
      '<div class="quiz-done' + (motion ? ' bk-motion' : '') + '" data-outcome="' + (booked ? 'confirmed' : 'requested') + '">' +
        '<div class="done-check" aria-hidden="true">' + bookingIcon(booked ? "confirmed" : "requested") + '</div>' +
        (booked
          ? '<h3 class="q-title" tabindex="-1">You\'re booked, ' + first + ".</h3><p><strong>" + when + "</strong> (Pacific)<br>Fig Performance &middot; 1284 E. Yorba Linda Blvd, Placentia</p>" +
            '<ul class="done-steps"><li>' + (smsAppt && result && result.texting ? "We\'re texting you a confirmation now, plus a reminder before your visit." : "Your time is held. Save this page or add it to your calendar below.") + "</li>" + '<li>Wear workout clothes. We\'ll start with your body composition scan.</li><li>Your consult is free.</li></ul>' +
            (function () {
              var id = result && /^\/manage\?t=[A-Za-z0-9_-]{20,40}$/.test(result.manage_url || "") ? result.manage_url.split("=")[1] : null;
              var h = id ? "/api/cal?b=" + id : icsHref();
              return h ? '<a class="btn btn-secondary" href="' + h + '"' + (id ? "" : ' download="fig-performance-consult.ics"') + ">Add to my calendar</a>" : "";
            })() +
            (result && /^\/manage\?t=[A-Za-z0-9_-]{20,40}$/.test(result.manage_url || "") ? '<p class="bk-fine"><a href="' + esc(result.manage_url) + '">Need to change or cancel?</a></p>' : "") +
            '<p class="bk-fine">Questions? Call or text <a href="' + telHref() + '">' + esc(PHONE) + "</a>.</p>"
          : '<h3 class="q-title" tabindex="-1">Consultation requested, ' + first + ".</h3><p>Your appointment is not booked yet. We\'ll follow up to confirm a time. Your consult is free.</p>" +
            '<p class="bk-fine">Can\'t wait? Call or text <a href="' + telHref() + '">' + esc(PHONE) + "</a>.</p>") +
      "</div>";
    var h = root.querySelector(".q-title");
    h.focus({ preventScroll: true });
    // The form shrinks substantially on success. Keep the result in view
    // below the fixed header, without a long scroll past the confirmation.
    var finalTitle = h.textContent;
    try {
      var rect = root.getBoundingClientRect();
      if (rect.top < 96 || rect.top > window.innerHeight - 180) {
        root.scrollIntoView({ block: "start", behavior: "instant" });
      }
      if (booked && motion && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        morphBooking(h, finalTitle);
      }
    } catch (e) {
      // A visual enhancement must never trigger the network-failure fallback.
      h.textContent = finalTitle;
    }
  }

  // Match the shared letters in Booking… and You're booked. Wrapped names
  // keep their natural line breaks, with no animation or extra waiting.
  function morphBooking(title, text) {
    if (!title.animate || title.offsetHeight > parseFloat(getComputedStyle(title).lineHeight) * 1.5) return;
    var start = text.indexOf("ook");
    if (start < 0) return;
    var prefix = document.createElement("span"), shared = document.createElement("span"), suffix = document.createElement("span");
    prefix.textContent = text.slice(0, start);
    shared.className = "bk-shared";
    shared.textContent = "ook";
    suffix.textContent = text.slice(start + 3);
    var from = document.createElement("span");
    from.className = "bk-from";
    from.setAttribute("aria-hidden", "true");
    from.innerHTML = "B<span>ook</span>ing…";
    title.setAttribute("aria-label", text);
    title.replaceChildren(prefix, shared, suffix, from);
    var delta = from.firstElementChild.getBoundingClientRect().left - shared.getBoundingClientRect().left;
    var style = getComputedStyle(title);
    shared.animate([{ transform: "translateX(" + delta + "px)" }, { transform: "none" }],
      { duration: 200, easing: style.getPropertyValue("--fp-shift").trim() || "ease-in-out" });
    from.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, fill: "forwards" });
    var fade = [{ opacity: 0 }, { opacity: 1 }];
    var timing = { duration: 160, delay: 80, fill: "backwards" };
    prefix.animate(fade, timing);
    var finish = suffix.animate(fade, timing);
    finish.onfinish = finish.oncancel = function () { title.textContent = text; };
  }

  /* ---------- Start ---------- */
  render();
  var started = false;
  function start() {
    if (started) return; started = true;
    loadAll()
      .then(function () {
        st.mode = "pick";
        var firstOpen = dayList.filter(function (k) { return (st.slots[k] || []).length; })[0];
        if (!firstOpen) st.mode = "request";
        else { st.day = firstOpen; st.page = dayList.indexOf(firstOpen) >= 7 ? 1 : 0; }
        availability = firstOpen ? "consult_times_loaded" : "consult_no_times";
        render(); scheduleVisible();
      })
      .catch(function () {
        st.mode = "request";
        availability = "consult_availability_failed";
        render(); scheduleVisible();
      });
  }
  if (location.hash === "#consult") {
    start();
    // Skip the long smooth scroll past the homepage on a direct booking link.
    var section = document.getElementById("consult");
    if (section) section.scrollIntoView({block:"start",behavior:"instant"});
  }
  // Load times when the booking section gets close to the screen (keeps the page fast).
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); start(); } }, { rootMargin: "800px 0px" }).observe(root);
  } else start();
  document.querySelectorAll('a[href="#consult"], a[href="/#consult"]').forEach(function (a) { a.addEventListener("click", start); });
})();
