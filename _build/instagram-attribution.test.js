"use strict";
// node --test _build/instagram-attribution.test.js
// Run the two shipped scripts against local stand-ins for storage and the SDK.
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const { redirects } = require("../vercel.json");
const scripts = ["main", "fig-analytics"].map(name =>
  new vm.Script(fs.readFileSync(__dirname + "/../assets/" + name + ".js", "utf8")));
const destination = source => redirects.find(r => r.source === source).destination;
const analytics = require("../api/_consultAnalytics.js");
const edge = new vm.Script(fs.readFileSync(__dirname + "/../middleware.js", "utf8")
  .replace("export const config", "const config").replace("export default function", "function") + "\nmiddleware;");
const router = edge.runInNewContext({ URL, Headers, Response });
const origin = "https://www.figperformance.com";
let coach, gym;
test.before(async () => {
  async function link(path) {
    const response = await router(new Request(origin + path, {method:"HEAD"}), {});
    assert.equal(response.status,307);
    return response.headers.get("location");
  }
  gym = await link("/ig/fig");
  coach = await link("/ig/dan");
});
function storage() {
  return {
    getItem(k) { return this[k] ?? null; },
    setItem(k, v) { this[k] = v; },
    removeItem(k) { delete this[k]; }
  };
}
async function visit(url, sessionStorage = storage(), consent = "allow", referrer = "") {
  const noop = () => {}, events = [], localStorage = storage();
  localStorage.setItem("fig-analytics-consent-v2", consent);
  const el = () => ({ classList: {add: noop}, dataset: {}, append: noop, appendChild: noop,
    setAttribute: noop, addEventListener: noop });
  const document = Object.assign(el(), {
    referrer, cookie: "", querySelector: () => null, querySelectorAll: () => [],
    getElementById: () => null, createElement: el, head: el(), body: el()
  });
  const posthog = {
    __loaded: true,
    init(token, options) {
      this.capture = event => {
        const row = options.before_send({event, properties: {token, utm_content: "private", email: "private"}});
        if (row) events.push(row);
      };
      options.loaded(this);
    }
  };
  const win = new EventTarget();
  const page = vm.createContext({URL, URLSearchParams, Event, document, navigator: {}, posthog,
    location: new URL(url, origin), localStorage, sessionStorage,
    addEventListener: win.addEventListener.bind(win), dispatchEvent: win.dispatchEvent.bind(win),
    fetch: async () => ({ok: true, json: async () => ({token: "phc_test", host:"https://us.i.posthog.com"})})
  });
  page.window = page;
  scripts.forEach(s => s.runInContext(page));
  await new Promise(resolve => setImmediate(resolve));
  // No web client is allowed to emit a confirmation. Exercise only the local attribution mapper.
  page.figAnalyticsCapture("consult_booked");
  assert.equal(events.some(e => e.event === "consult_booked"), false);
  const values = JSON.parse(sessionStorage.getItem("fig-utm") || "{}");
  const measured = analytics.attribution({headers:{}}, {...values,...page.figBookingAnalytics()});
  if (measured) events.push({event:"consult_booked",properties:measured.properties});
  assert.doesNotMatch(JSON.stringify(events), /private|[?]utm_|fbclid/);
  return events.map(e => [e.event, e.properties.instagram_account]);
}
test("both tagged links reach the calendar and label visits and bookings", async () => {
  for (const [link, name] of [[gym, "figperformance"], [coach, "coachdanielfigueroa"]]) {
    assert.equal(new URL(link, origin).hash, "#consult");
    const tab = storage();
    assert.deepEqual(await visit(link.replace("#", "&fbclid=private#"), tab),
      [["instagram_bio_visit", name], ["consult_booked", name]]);
    assert.deepEqual(await visit("/#consult", tab, "allow", origin + "/pricing"), [["consult_booked", name]]);
  }
});
test("generic links, unknown labels and other campaigns cannot claim an account", async () => {
  for (const url of [destination("/ig"), gym.replace("=figperformance", "=private"),
    coach.replace("free_consult", "other"), "/?utm_source=google", "/?utm_content=figperformance"]) {
    const tab = storage();
    await visit(gym, tab);
    assert.deepEqual(await visit(url, tab), [["consult_booked", undefined]]);
    assert.deepEqual(await visit("/", tab), [["consult_booked", undefined]]);
  }
});
test("a new bio replaces the first, and a new referral or opt-out clears attribution", async () => {
  const tab = storage();
  await visit(gym, tab);
  assert.equal((await visit(coach, tab)).at(-1)[1], "coachdanielfigueroa");
  await visit("/", tab, "allow", "https://www.google.com/");
  assert.equal((await visit("/", tab)).at(-1)[1], undefined);
  await visit(gym, tab);
  assert.deepEqual(await visit(coach, tab, "deny"), []);
  assert.equal(tab.getItem("fig-utm"), null);
});

test("an Instagram redirect records just the profile and Pacific day, without changing the URL for opt-outs", async () => {
  const writes = [], waiting = [];
  const handle = edge.runInNewContext({
    URL, Headers, Response, AbortSignal,
    process:{env:{VERCEL_ENV:"production", KV_REST_API_URL:"https://example.invalid", KV_REST_API_TOKEN:"mock"}},
    fetch:async (url,options) => {
      writes.push(JSON.parse(options.body));
      return {ok:true,json:async()=>[{result:1},{result:1}]};
    }
  });
  const req = (slug, headers={}, method="GET", qa="") => handle(new Request(origin + "/ig/" + slug +
    "?utm_content=link_in_bio&fbclid=private" + qa, {method,headers:{"user-agent":"Instagram iPhone",...headers}}),
    {waitUntil:task=>waiting.push(task)});
  for (const [slug,account] of [["fig","figperformance"],["dan","coachdanielfigueroa"]]) {
    const r = await req(slug);
    assert.equal(r.status,307);
    assert.equal(r.headers.has("set-cookie"),false);
    assert.match(r.headers.get("cache-control"),/no-store/);
    assert.equal(r.headers.get("location"),origin+"/?utm_source=ig&utm_medium=social&utm_campaign=free_consult&utm_content="+account+"#consult");
    await Promise.all(waiting);
    const commands = writes.at(-1);
    assert.match(commands[0][1],/^ig:daily:\d{4}-\d{2}-\d{2}$/);
    assert.deepEqual(commands,[["HINCRBY",commands[0][1],"open:"+account,"1"],["EXPIRE",commands[0][1],"2592000"]]);
  }
  for (const headers of [{"user-agent":"facebookexternalhit/1.1"},{"user-agent":"Googlebot"},
    {"sec-purpose":"prefetch"},{"sec-gpc":"1"},{dnt:"1"},{"sec-fetch-dest":"image"}]) {
    assert.equal((await req("dan",headers)).status,307);
  }
  assert.equal((await req("dan",{},"HEAD")).status,307);
  assert.equal(await req("other"),undefined);
  assert.equal(writes.length,2);
  const qa=await req("fig",{},"GET","&fig_qa=1");
  assert.equal(qa.headers.get("X-Fig-Test-Counter"),"ok");
  assert.match(writes[2][0][1],/^ig:qa:/);
  assert.doesNotMatch(JSON.stringify(writes),/private|iphone|fbclid|utm/i);
});

test("trusted fields, explicit measurement consent and privacy signals gate the server event", () => {
  const data={analyticsConsent:true,consent:true,marketing:true,analyticsId:"someone@example.com",
    utm_source:"ig",utm_medium:"social",utm_campaign:"free_consult",utm_content:"figperformance"};
  for (const flag of [undefined,false,"true",1]) assert.equal(analytics.attribution({headers:{}},{...data,analyticsConsent:flag}),null);
  for (const h of [{"sec-gpc":"1"},{dnt:"1"}]) assert.equal(analytics.attribution({headers:h},data),null);
  for (const change of [{utm_content:"private"},{utm_medium:"cpc"},{utm_campaign:"unrelated"},{utm_source:"email"}]) {
    const m=analytics.attribution({headers:{}},{...data,...change});
    assert.equal(m.properties.instagram_account,undefined);
    assert.doesNotMatch(JSON.stringify(m),/private|example.com/);
  }
});

test("new reservation only, one conversion with no private details and no client duplicate", async t => {
  // Fully local booking API, including the PostHog transport. No real slots, texts, mail or external requests.
  const db=require("../api/_db.js"), sms=require("../api/_sms.js"), handler=require("../api/booking.js");
  const env={...process.env};
  t.after(()=>{process.env=env;});
  process.env={VERCEL_ENV:"production",POSTHOG_HOST:"https://us.i.posthog.com",POSTHOG_PROJECT_TOKEN:"mock"};
  const start="2038-01-01T16:00:00Z", sent=[], writes=[], created=[];
  let taken=false, transportError=false;
  for (const [name,value] of Object.entries({
    configured:()=>true,over:async()=>false,openSlots:async()=>[start],getLead:async()=>null,
    createBooking:async data=>{if(taken)return null;created.push(data);return {...data,id:"secret-link",status:"booked"};},
    saveLead:async()=>{},stopFollowups:async()=>{},saveBooking:async()=>{},settings:async()=>({ai:{alerts:"urgent"}}),
    pipeline:async commands=>{writes.push(commands);return [];}
  })) t.mock.method(db,name,value);
  for (const [name,value] of Object.entries({clientIp:()=>"example.invalid",configured:()=>false,tooMany:()=>false,
    scheduleDanReminders:async()=>[],tellDan:async()=>assert.fail("unexpected text")})) t.mock.method(sms,name,value);
  t.mock.method(require("../api/_mail.js"),"sendBooking",async()=>true);   // covered by booking-email.test.js
  t.mock.method(global,"fetch",async (url,opts)=>{
    sent.push([url,JSON.parse(opts.body)]);
    if(transportError) throw Error("simulated network failure");
    return {ok:true};
  });
  const data={name:"Test Visitor",phone:"7145550156",goal:"private goal",email:"test@example.com",consent:true,start,
    analyticsConsent:true,utm_source:"ig",utm_medium:"social",utm_campaign:"free_consult",utm_content:"coachdanielfigueroa",
    analyticsDevice:"Mobile",analyticsId:"00000000-bbbb-4444-aaaa-111111111111"};
  async function call(overrides={}) {
    const res={setHeader(){},end(s){this.data=JSON.parse(s);}};
    await handler({method:"POST",headers:{"content-type":"application/json"},body:{...data,...overrides}},res);
    return res;
  }
  assert.equal((await call({website:"spam"})).data.start,undefined);
  assert.equal((await call({consent:false})).statusCode,400);
  taken=true;
  assert.equal((await call()).statusCode,409);
  taken=false;
  assert.equal((await call({analyticsConsent:false})).data.start,start);
  assert.equal(created[0].instagramAccount,undefined);
  assert.equal(created[0].source,"website");
  assert.equal(sent.length+writes.length,0);
  assert.equal((await call()).data.start,start);
  assert.equal(created[1].instagramAccount,data.utm_content);
  assert.equal(sent.length,1);
  const [url,payload]=sent[0];
  assert.equal(url,"https://us.i.posthog.com/i/v0/e/");
  assert.equal(payload.event,"consult_booked");
  assert.equal(payload.properties.instagram_account,data.utm_content);
  assert.equal(payload.properties.$device_type,"Mobile");
  assert.equal(payload.distinct_id,data.analyticsId);
  assert.equal(payload.properties.$process_person_profile,false);
  assert.equal(writes[0][0][2],"book:coachdanielfigueroa");
  assert.doesNotMatch(JSON.stringify({writes,sent}),/714555|secret-link|example.com|private goal|Test Visitor|2038/);
  transportError=true;
  assert.equal((await call({utm_content:"figperformance"})).data.start,start);
  assert.deepEqual(sent[1],sent[2]);
  assert.equal(writes.length,2);
  assert.equal(writes[1][0][2],"book:figperformance");
});

test("the private report sums only the last 30 Pacific dates, including a DST change",async t=>{
  const db=require("../api/_db.js");
  t.mock.method(db,"pipeline",async commands=>{
    assert.equal(commands.length,30);
    assert.equal(new Set(commands.map(c=>c[1])).size,30);
    assert.deepEqual(commands[0].slice(2),["open:figperformance","book:figperformance","open:coachdanielfigueroa","book:coachdanielfigueroa"]);
    return [[null,"1","2","1"],["9",null,"5",null]];
  });
  assert.deepEqual((await analytics.summary(Date.parse("2026-11-05T01:00:00Z"))).profiles,[
    {account:"figperformance",opens:9,booked:1},{account:"coachdanielfigueroa",opens:7,booked:1}
  ]);
});
