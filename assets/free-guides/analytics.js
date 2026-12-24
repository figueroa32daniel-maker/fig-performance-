
(function () {
  if(window.__figAnalyticsScript) return;
  window.__figAnalyticsScript=true;
  var css=document.createElement("link");css.rel="stylesheet";css.href="/assets/fig-analytics.css?v=1129794edb";document.head.appendChild(css);
  var js=document.createElement("script");js.src="/assets/fig-analytics.js?v=f31e1ff7da";js.async=true;document.head.appendChild(js);
})();
window.addEventListener('fig:analytics-ready',()=>{
  function enabled(){return window.figAnalyticsAllowed && window.figAnalyticsAllowed()}
  function track(name, params) {
    if(enabled())window.gtag("event", name, { ...params, transport_type: "beacon" });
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
    if (!guideName || !enabled()) return;
    try {
      window.sessionStorage.setItem("fig_guide_pending", guideName);
    } catch (_) {}
    track("guide_form_submit_attempt", { guide_name: guideName });
  });
},{once:true});
