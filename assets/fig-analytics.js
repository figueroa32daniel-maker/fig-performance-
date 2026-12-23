/* FIG public-site measurement. No form contents, identity, replay, or raw query strings. */
(function () {
  "use strict";
  if (window.__figAnalyticsLoaded) return;
  window.__figAnalyticsLoaded = true;
  var paths = ["/daniel-figueroa","/","/pricing","/online-personal-trainer","/in-home-personal-training","/inbody-scan-placentia","/red-light-therapy-placentia","/vibration-therapy-placentia","/personal-trainer-yorba-linda","/personal-trainer-brea","/personal-trainer-fullerton","/personal-trainer-anaheim-hills","/personal-trainer-placentia","/personal-trainer-orange","/personal-trainer-villa-park","/personal-trainer-la-habra","/personal-trainer-anaheim","/personal-trainer-buena-park","/personal-trainer-santa-ana","/personal-trainer-garden-grove","/personal-trainer-tustin","/press","/personal-training-placentia","/free-consult-placentia","/personal-training-cost-placentia","/body-composition-glossary","/what-is-personal-training-for-adults-over-40","/what-is-private-personal-training","/guides","/guides/wearable-data-vs-personal-trainer-inbody","/guides/two-strength-sessions-a-week-over-40","/guides/personal-trainer-cost-north-orange-county-2027","/guides/one-on-one-vs-semi-private-vs-bootcamps-over-40","/guides/private-strength-studio-women-over-40-north-oc","/guides/social-media-workouts-vs-acsm-certified-trainer","/guides/in-home-personal-training-vs-private-studio-yorba-linda","/guides/inbody-scan-near-villa-park","/guides/semi-private-training-cost-orange-county","/guides/personal-training-under-300-orange-county","/guides/small-group-training-near-yorba-linda","/guides/inbody-scan-near-yorba-linda-fullerton-brea","/guides/start-strength-training-over-50-north-orange-county","/guides/personal-training-for-busy-professionals-orange-county","/guides/fig-performance-method","/semi-private-personal-training","/guides/body-composition-scan-vs-dexa","/personal-trainer-executives-placentia","/private-vs-group-training-after-40","/inbody-scan-north-orange-county","/personal-trainer-whittier","/personal-trainer-diamond-bar","/personal-training-business-travelers"];
  var path = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  var eligible = paths.indexOf(path) !== -1;
  var policy = path === "/privacy";
  if (!eligible && !policy) return;
  if (!/^(www\.)?figperformance\.com$/.test(location.hostname)) return;
  var key = "fig-analytics-consent-v1";
  var preference = "";
  try { preference = localStorage.getItem(key) || ""; } catch (e) {}
  var blocked = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || window.doNotTrack === "1";
  var started = false, panel, controls, preferenceText;
  var names = ["$pageview","$pageleave","consultation_cta_clicked","phone_clicked","sms_clicked","email_clicked","pricing_link_clicked","consult_booked","consult_request_attempted","consult_day_selected","consult_time_selected","consult_validation_failed","consult_form_submitted"];
  var pending = [];
  function capture(name) {
    if (!eligible || blocked || preference !== "allow" || names.indexOf(name) < 2) return;
    try {
      if (started && window.posthog && typeof window.posthog.capture === "function") window.posthog.capture(name);
      else if (pending.length < 10) pending.push(name);
    } catch (e) {}
  }
  window.figAnalyticsCapture = capture;
  function safeRef(value) {
    try {
      var u=new URL(value);
      var host=u.hostname.toLowerCase().replace(/^www\./,"");
      if (host === "figperformance.com") return "https://www.figperformance.com/";
      var domains=["google.com","bing.com","duckduckgo.com","yahoo.com","instagram.com","facebook.com","t.co","linkedin.com","chatgpt.com","perplexity.ai","claude.ai","gemini.google.com","youtube.com","yelp.com","tiktok.com"];
      if (domains.indexOf(host) >= 0) return "https://"+host+"/";
      if (/^(l|lm|m)\.facebook\.com$/.test(host)) return "https://facebook.com/";
      if (host === "l.instagram.com") return "https://instagram.com/";
      return "https://other-referral.invalid/";
    } catch (e) { return ""; }
  }
  function safeAttribution() {
    var q=new URLSearchParams(location.search);
    var source=(q.get("utm_source")||"").toLowerCase();
    var medium=(q.get("utm_medium")||"").toLowerCase();
    if (q.has("gclid")) { source="google"; medium="cpc"; }
    if (q.has("fbclid")) { source="facebook"; if(!medium) medium="social"; }
    if (["google","bing","facebook","instagram","youtube","tiktok","linkedin","email","newsletter","chatgpt","perplexity","yelp","organic","direct","google-ads"].indexOf(source)<0) source="";
    if (["cpc","ppc","paid","paid_social","social","organic","email","referral","direct"].indexOf(medium)<0) medium="";
    return {source:source,medium:medium};
  }
  var attribution = safeAttribution();
  var citySource = new URLSearchParams(location.search).get("consult_source");
  var consultSource = ["yorba-linda","fullerton","brea","anaheim-hills"].indexOf(citySource) >= 0 ? "/personal-trainer-" + citySource : "";
  var ref = safeRef(document.referrer);
  function filter(event) {
    if (!event || blocked || preference !== "allow" || names.indexOf(event.event)<0) return null;
    var raw=event.properties||{}, clean={};
    // PostHog requires its public ingestion token even on anonymous events.
    if (typeof raw.token !== "string" || !/^phc_[A-Za-z0-9_-]+$/.test(raw.token)) return null;
    clean.token=raw.token;
    ["distinct_id","$device_id","$session_id","$window_id","$insert_id","$lib","$lib_version","$browser","$browser_version","$os","$os_version","$device_type","$screen_height","$screen_width","$viewport_height","$viewport_width","$time","$prev_pageview_duration","$prev_pageview_scroll_percentage","$prev_pageview_max_scroll","$prev_pageview_last_scroll"].forEach(function(k){
      var v=raw[k]; if ((typeof v==="number" && Number.isFinite(v)) || (typeof v==="string" && /^[a-zA-Z0-9 ._:\-]{1,100}$/.test(v))) clean[k]=v;
    });
    clean.$current_url="https://www.figperformance.com"+path;
    clean.$pathname=path;
    clean.$host="www.figperformance.com";
    clean.$referrer=ref || "$direct";
    clean.$referring_domain=ref ? new URL(ref).hostname : "$direct";
    clean.$process_person_profile=false;
    clean.$is_identified=false;
    clean.$geoip_disable=true;
    if(attribution.source) clean.utm_source=attribution.source;
    if(attribution.medium) clean.utm_medium=attribution.medium;
    if (consultSource && event.event.indexOf("consult_")===0) clean.consult_source_page=consultSource;
    event.properties=clean;
    return event;
  }
  function init() {
    if (!eligible || started || blocked || preference !== "allow") return;
    started=true;
    fetch("/api/analytics-config",{credentials:"same-origin",cache:"no-store"})
      .then(function(r){if(!r.ok) throw new Error("Analytics config unavailable");return r.json();})
      .then(function(c){
        if(blocked || preference!=="allow" || !c.token || c.host!=="https://us.i.posthog.com") {started=false;return;}
        /* Official HTML loader: https://posthog.com/docs/web-analytics/installation/html-snippet */
        !function(t,e){var o,n,p,r;e.__SV||(window.posthog&&window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
        window.posthog.init(c.token,{
          api_host:c.host, defaults:"2026-08-30",
          person_profiles:"never", persistence:"localStorage",
          capture_pageview:true,capture_pageleave:true,
          autocapture:false,disable_session_recording:true,disable_surveys:true,
          capture_dead_clicks:false,capture_exceptions:false,capture_performance:false,
          advanced_disable_feature_flags:true,advanced_disable_flags:true,
          mask_all_text:true,mask_all_element_attributes:true,
          save_referrer:false,save_campaign_params:false,
          respect_dnt:true,before_send:filter,
          loaded:function(ph){if(preference!=="allow" || blocked){ph.opt_out_capturing();return;} pending.splice(0).forEach(function(n){ph.capture(n);});}
        });
      }).catch(function(){started=false;});
  }
  function save(value) {
    if (blocked && value==="allow") return;
    preference=value;
    try {localStorage.setItem(key,value);} catch(e){}
    if (panel) panel.hidden=true;
    if (preferenceText) preferenceText.textContent=blocked?"Disabled by your browser privacy setting.":value==="allow"?"Optional analytics enabled.":"Optional analytics disabled.";
    if (value==="allow") {
      if (window.posthog && typeof window.posthog.opt_in_capturing==="function") {
        window.posthog.opt_in_capturing({captureEventName:false});
      } else init();
    } else {
      pending.length=0;
      try {if(window.posthog && typeof window.posthog.opt_out_capturing==="function") window.posthog.opt_out_capturing({clear_persistence:true});} catch(e){}
    }
  }
  function button(label,action) {
    var b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",action);return b;
  }
  function addControls(el) {
    el.appendChild(button("Allow analytics",function(){save("allow");}));
    el.appendChild(button("No thanks",function(){save("deny");}));
    if(blocked) el.firstChild.disabled=true;
  }
  if(policy) {
    controls=document.getElementById("fig-analytics-preferences");
    if(controls){controls.className="fig-analytics-controls";preferenceText=document.createElement("p");preferenceText.textContent=blocked?"Disabled by your browser privacy setting.":preference==="allow"?"Optional analytics enabled.":"Optional analytics disabled.";controls.appendChild(preferenceText);addControls(controls);}
  } else if(!preference && !blocked) {
    panel=document.createElement("aside"); panel.className="fig-analytics-notice";panel.setAttribute("aria-label","Optional website analytics");
    var msg=document.createElement("p");msg.textContent="Help us improve the site with optional visit and button-click analytics. No form details or recordings. ";
    var link=document.createElement("a");link.href="/privacy#website-analytics";link.textContent="Privacy choices";msg.appendChild(link);panel.appendChild(msg);
    controls=document.createElement("div");controls.className="fig-analytics-controls";addControls(controls);panel.appendChild(controls);document.body.appendChild(panel);
  }
  if(eligible && preference==="allow" && !blocked) init();
  document.addEventListener("click",function(event){
    if(!eligible || preference!=="allow" || blocked) return;
    var link=event.target && event.target.closest && event.target.closest("a[href]");
    if(!link) return;
    var href=link.getAttribute("href")||"";
    if(/^tel:/i.test(href)) return capture("phone_clicked");
    if(/^sms:/i.test(href)) return capture("sms_clicked");
    if(/^mailto:/i.test(href)) return capture("email_clicked");
    try {
      var u=new URL(href,location.origin);
      if(u.origin!==location.origin) return;
      if(u.hash==="#consult" || u.pathname==="/free-consult-placentia") capture("consultation_cta_clicked");
      else if(u.hash==="#pricing" || u.pathname==="/pricing" || u.pathname==="/personal-training-cost-placentia") capture("pricing_link_clicked");
    } catch(e){}
  });
})();