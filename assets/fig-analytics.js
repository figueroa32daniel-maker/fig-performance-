/* FIG public-site measurement. No form contents, identity, replay, or raw query strings. */
(function () {
  "use strict";
  if (window.__figAnalyticsLoaded) return;
  window.__figAnalyticsLoaded = true;
  var paths = ["/daniel-figueroa","/","/pricing","/online-personal-trainer","/in-home-personal-training","/inbody-scan-placentia","/red-light-therapy-placentia","/vibration-therapy-placentia","/personal-trainer-yorba-linda","/personal-trainer-brea","/personal-trainer-fullerton","/personal-trainer-anaheim-hills","/personal-trainer-placentia","/personal-trainer-orange","/personal-trainer-villa-park","/personal-trainer-la-habra","/personal-trainer-anaheim","/personal-trainer-buena-park","/personal-trainer-santa-ana","/personal-trainer-garden-grove","/personal-trainer-tustin","/press","/personal-training-placentia","/free-consult-placentia","/personal-training-cost-placentia","/body-composition-glossary","/what-is-personal-training-for-adults-over-40","/what-is-private-personal-training","/guides","/guides/wearable-data-vs-personal-trainer-inbody","/guides/two-strength-sessions-a-week-over-40","/guides/personal-trainer-cost-north-orange-county-2027","/guides/one-on-one-vs-semi-private-vs-bootcamps-over-40","/guides/private-strength-studio-women-over-40-north-oc","/guides/social-media-workouts-vs-acsm-certified-trainer","/guides/in-home-personal-training-vs-private-studio-yorba-linda","/guides/inbody-scan-near-villa-park","/guides/semi-private-training-cost-orange-county","/guides/personal-training-under-300-orange-county","/guides/small-group-training-near-yorba-linda","/guides/inbody-scan-near-yorba-linda-fullerton-brea","/guides/start-strength-training-over-50-north-orange-county","/guides/personal-training-for-busy-professionals-orange-county","/guides/fig-performance-method","/semi-private-personal-training","/guides/body-composition-scan-vs-dexa","/personal-trainer-executives-placentia","/private-vs-group-training-after-40","/inbody-scan-north-orange-county","/personal-trainer-whittier","/personal-trainer-diamond-bar","/personal-training-business-travelers"];
  var path = location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
  var eligible = paths.indexOf(path) !== -1;
  var policy = path === "/privacy";
  var production=/^(www\.)?figperformance\.com$/.test(location.hostname);
  var sensitive=/^\/(?:admin|manage|account|sign|waiver|checkout|payment|client-portal|thank|private|internal|staff|api|pay)/.test(path);
  if(sensitive)return;
  var key='fig-analytics-consent-v2';
  function readChoice(){
    try{
      var v=localStorage.getItem(key);
      if(v==='allow'||v==='deny')return v;
      // An old opt-in only covered PostHog. Do not expand it to Google Analytics.
      if(localStorage.getItem('fig-analytics-consent-v1')==='deny')return 'deny';
    }catch(e){}
    return '';
  }
  var preference=readChoice();
  function signal(){return navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1'}
  var blocked=signal();
  var measurementId='G-BTJWNH2G73', disable='ga-disable-'+measurementId;
  function allowed(){return preference==='allow'&&!blocked&&!signal()}
  window.figAnalyticsAllowed=allowed;
  window[disable]=!allowed();
  function clearMeasurement(){
    // Only first-party analytics keys, never form data or the saved preference.
    try {
      for (var store of [sessionStorage,localStorage]){
        Object.keys(store).filter(k=>/^(?:fig-utm|fig_guide_pending|ph_phc_.*|ph_.*_posthog.*)$/.test(k)).forEach(k=>store.removeItem(k));
      }
    }catch(e){}
    try {
      document.cookie.split(';').map(x=>x.trim().split('=')[0]).filter(k=>/^_ga(?:_[a-zA-Z0-9]+)?$/.test(k)).forEach(k=>{
        ['','; Domain='+location.hostname,'; Domain=figperformance.com'].forEach(d=>{document.cookie=k+'=; Max-Age=0; Path=/; SameSite=Lax'+d});
      });
    }catch(e){}
  }
  if(!allowed())clearMeasurement();
  function beginGoogle(){
    if(!allowed()||!production||policy||window.__figGA4Loaded)return;
    window.__figGA4Loaded=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){if(allowed())window.dataLayer.push(arguments)};
    window.gtag('js',new Date());
    var options={
      allow_google_signals:false,allow_ad_personalization_signals:false,
      page_location:location.origin+location.pathname,page_referrer:safeRef(document.referrer)||'',
      cookie_expires:31536000,cookie_update:false
    };
    // The public URL stays query-free. Only the known booking link gets campaign fields.
    if(safeAttribution().campaign){
      options.campaign_source="ig";
      options.campaign_medium="social";
      options.campaign_name="free_consult";
    }
    window.gtag('config',measurementId,options);
    var tag=document.createElement('script');
    tag.async=true;tag.referrerPolicy='origin';
    tag.src='https://www.googletagmanager.com/gtag/js?id='+measurementId;
    document.head.appendChild(tag);
    document.addEventListener('click',function(e){
      var a=e.target.closest&&e.target.closest('a[href]');
      if(!a||!allowed())return;
      if(a.protocol==='tel:')window.gtag('event','phone_click');
      if(a.protocol==='sms:')window.gtag('event','sms_click');
    });
  }
  var started = false, panel;
  var names = ["$pageview","$pageleave","consultation_cta_clicked","phone_clicked","sms_clicked","email_clicked","pricing_link_clicked","consult_request_attempted","consult_day_selected","consult_time_selected","consult_validation_failed","consult_form_submitted"];
  // A confirmed booking and a fallback request already have separate GA events.
  var funnel = ["consult_calendar_viewed","consult_times_loaded","consult_no_times","consult_availability_failed",
    "consult_times_viewed","consult_form_started","consult_slot_taken","consult_booking_failed"];
  names = names.concat(funnel, ["instagram_bio_visit"]);
  var bioVisitSent = false;
  var mirror = funnel.concat(["consultation_cta_clicked","consult_day_selected","consult_time_selected",
    "consult_validation_failed","consult_form_submitted"]);
  var pending = [];
  var deviceType;
  // Reuse only the anonymous browser ID, never the booking's manage token or a person's details.
  window.figBookingAnalytics = function () {
    if (!eligible || !allowed()) return {};
    var data = { analyticsConsent: true, analyticsDevice: deviceType };
    try {
      if (window.posthog && typeof window.posthog.get_distinct_id === "function") {
        var id = window.posthog.get_distinct_id();
        if (typeof id === "string" && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)) data.analyticsId = id;
      }
    } catch (e) { /* permission is independent of SDK availability */ }
    return data;
  };
  function capture(name) {
    if (!eligible || !allowed() || names.indexOf(name) < 2) return;
    try {
      if (production && mirror.indexOf(name) >= 0 && typeof window.gtag === "function") window.gtag("event",name);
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
  // Only these two campaign labels may reach PostHog. Never forward raw UTM content.
  function bioAccount(content) {
    return content==="figperformance" || content==="coachdanielfigueroa" ? content : "";
  }
  function safeAttribution() {
    var q=new URLSearchParams(location.search);
    var source=(q.get("utm_source")||"").toLowerCase();
    var medium=(q.get("utm_medium")||"").toLowerCase();
    if (q.has("gclid")) { source="google"; medium="cpc"; }
    if (source==="ig") source="instagram";
    if (q.has("fbclid") && !source) { source="facebook"; if(!medium) medium="social"; }
    if (["google","bing","facebook","instagram","youtube","tiktok","linkedin","email","newsletter","chatgpt","perplexity","yelp","organic","direct","google-ads"].indexOf(source)<0) source="";
    if (["cpc","ppc","paid","paid_social","social","organic","email","referral","direct"].indexOf(medium)<0) medium="";
    var campaign=source==="instagram" && medium==="social" && q.get("utm_campaign")==="free_consult";
    var account=campaign ? bioAccount(q.get("utm_content")) : "";
    return {source:source,medium:medium,campaign:campaign,account:account};
  }
  function posthogAttribution() {
    var current=safeAttribution();
    // main.js refreshes the consented tab's campaign on each new tagged arrival.
    // A return from pricing or another internal page can have a clean URL.
    var q=new URLSearchParams(location.search);
    if (["utm_source","utm_medium","utm_campaign","utm_content","utm_term","gclid","fbclid"].some(k=>q.has(k))) return current;
    if (document.referrer && safeRef(document.referrer)!=="https://www.figperformance.com/") return current;
    try {
      var prior=JSON.parse(sessionStorage.getItem("fig-utm")||"{}");
      var account=bioAccount(prior.utm_content);
      if (account && prior.utm_source==="ig" && prior.utm_medium==="social" && prior.utm_campaign==="free_consult") {
        return {source:"instagram",medium:"social",campaign:true,account:account};
      }
    } catch(e) {}
    return current;
  }
  function filter(event) {
    if (!event || !allowed() || names.indexOf(event.event)<0) return null;
    var attribution = posthogAttribution();
    var citySource = new URLSearchParams(location.search).get("consult_source");
    var consultSource = ["yorba-linda","fullerton","brea","anaheim-hills"].indexOf(citySource) >= 0 ? "/personal-trainer-" + citySource : "";
    var ref = safeRef(document.referrer);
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
    if(attribution.campaign) clean.utm_campaign="free_consult";
    if(attribution.account) clean.instagram_account=attribution.account;
    if (consultSource && event.event.indexOf("consult_")===0) clean.consult_source_page=consultSource;
    if (clean.$device_type) deviceType = clean.$device_type;
    event.properties=clean;
    return event;
  }
  function init() {
    if (!production || !eligible || started || !allowed()) return;
    started=true;
    fetch("/api/analytics-config",{credentials:"same-origin",cache:"no-store"})
      .then(function(r){if(!r.ok) throw new Error("Analytics config unavailable");return r.json();})
      .then(function(c){
        if(!allowed() || !c.token || c.host!=="https://us.i.posthog.com") {started=false;return;}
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
          loaded:function(ph){if(!allowed()){ph.opt_out_capturing();return;} pending.splice(0).forEach(function(n){ph.capture(n);});}
        });
      }).catch(function(){started=false;});
  }
  function update(){
    blocked=signal();
    window[disable]=!allowed();
    if(allowed()){
      window.dispatchEvent(new Event('fig:attribution'));
      beginGoogle();
      if(window.posthog&&typeof window.posthog.opt_in_capturing==='function'){
        window.posthog.opt_in_capturing({captureEventName:false});
      }else if(production)init();
      // Count the tagged landing once, even if the consent UI is reopened.
      if(!bioVisitSent && path==="/" && safeAttribution().account){
        capture("instagram_bio_visit");
        bioVisitSent=true;
      }
      window.dispatchEvent(new Event('fig:analytics-ready'));
    }else{
      pending.length=0; deviceType=undefined;
      try{if(window.posthog&&typeof window.posthog.opt_out_capturing==='function')window.posthog.opt_out_capturing({clear_persistence:true});}catch(e){}
      clearMeasurement();
    }
    document.querySelectorAll('.fig-analytics-state').forEach(el=>{
      el.hidden = panel.contains(el) && !blocked && !preference;
      el.textContent=blocked?'Your browser privacy signal keeps optional analytics off.':allowed()?'Optional analytics are on.':'Optional analytics are off.';
    });
    document.querySelectorAll('[data-analytics-choice]').forEach(b=>{
      b.disabled=blocked&&b.dataset.analyticsChoice==='allow';
      b.setAttribute('aria-pressed',String(b.dataset.analyticsChoice===(blocked?'deny':preference)));
    });
  }
  let returnTo;
  function dismiss(){
    if(panel)panel.hidden=true;
    if(returnTo){returnTo.focus({preventScroll:true});returnTo=null;}
    window.dispatchEvent(new Event("fig:notice-closed"));
  }
  function save(v){
    if(signal()&&v==='allow')return;
    preference=v;
    try{localStorage.setItem(key,v)}catch(e){}
    update();
    dismiss();
  }
  function drawControls(el){
    el.classList.add('fig-analytics-controls');
    const status=document.createElement('p');status.className='fig-analytics-state';status.setAttribute('aria-live','polite');
    el.append(status);
    for(const [v,label] of [['deny','Reject analytics'],['allow','Allow analytics']]){
      const b=document.createElement('button');b.type='button';b.dataset.analyticsChoice=v;
      b.textContent=label;b.addEventListener('click',()=>save(v));el.append(b);
    }
  }
  const settings=document.getElementById('fig-analytics-preferences');
  if(settings)drawControls(settings);
  panel=document.createElement('aside');
  panel.setAttribute('aria-label','Cookie settings');
  panel.className='fig-analytics-notice';
  panel.hidden=!!(settings||blocked||preference);
  const msg=document.createElement('p');
  msg.textContent='Allow optional cookies to measure visits and bookings? ';
  const link=document.createElement('a');link.href='/privacy#cookies';link.textContent='Details';link.setAttribute('aria-label','Details about analytics cookies');
  msg.append(link);
  const choices=document.createElement('div');
  const close=document.createElement("button");
  close.type="button";close.className="fig-cookie-close";close.textContent="×";
  close.setAttribute("aria-label","Close without changing cookie settings");
  close.addEventListener("click",dismiss);
  drawControls(choices);panel.append(msg,close,choices);document.body.append(panel);
  // The calendar renders its link dynamically. The footer link works the same way.
  document.addEventListener('click',e=>{
    const el=e.target.closest && e.target.closest('[data-cookie-settings]');
    if(!el)return;
    e.preventDefault();returnTo=el;panel.hidden=false;
    choices.querySelector('.fig-analytics-state').hidden=false;
    choices.querySelector('button:enabled').focus({preventScroll:true});
  });
  panel.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
  // Keep keyboard focus clear of the notice, including the last form controls.
  document.addEventListener('focusin', e=>{
    if(panel.hidden || panel.contains(e.target) || !e.target.getBoundingClientRect)return;
    const rect=e.target.getBoundingClientRect(), banner=panel.getBoundingClientRect();
    if(rect.right>banner.left && rect.left<banner.right && rect.bottom>banner.top && rect.top<banner.bottom) {
      e.target.scrollIntoView({block:"center",behavior:"instant"});
    }
  });
  window.addEventListener('storage',e=>{
    if(e.key!==key&&e.key!==null)return;
    preference=readChoice();update();panel.hidden=!!(settings||blocked||preference);
  });
  window.addEventListener('pageshow',e=>{if(e.persisted){preference=readChoice();update();panel.hidden=!!(settings||blocked||preference)}});
  update();
  document.addEventListener("click",function(event){
    if(!eligible || !allowed()) return;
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
