(() => {
  const measurementId = "G-BTJWNH2G73";
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId);
  document.head.appendChild(tag);

  function track(name, params) {
    window.gtag("event", name, { ...params, transport_type: "beacon" });
  }

  const body = document.body;
  const guide = body?.dataset.guide;
  let pending = "";
  try {
    pending = window.sessionStorage.getItem("fig_guide_pending") || "";
  } catch (_) {}
  if (guide && pending === guide) {
    try {
      window.sessionStorage.removeItem("fig_guide_pending");
    } catch (_) {}
    track("generate_lead", { method: "free_guide", guide_name: guide });
  }

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const preview = target?.closest("[data-preview]");
    const select = target?.closest("[data-select]");
    const download = target?.closest("a[download]");
    const consult = target?.closest('a[href*="#consult"]');

    if (preview) track("guide_preview", { guide_name: preview.dataset.preview });
    if (select) track("guide_request_start", { guide_name: select.dataset.select });
    if (download) track("guide_pdf_download", { guide_name: guide || "unknown" });
    if (consult) track("consultation_click", { source_page: "free_guide", guide_name: guide || "unknown" });
  });

  document.addEventListener("submit", (event) => {
    const form = event.target instanceof HTMLFormElement ? event.target : null;
    if (!form?.action.includes("formsubmit.co")) return;
    const guideName = form.querySelector('[name="guide"]')?.value;
    if (!guideName) return;
    try {
      window.sessionStorage.setItem("fig_guide_pending", guideName);
    } catch (_) {}
    track("guide_form_submit_attempt", { guide_name: guideName });
  });
})();
