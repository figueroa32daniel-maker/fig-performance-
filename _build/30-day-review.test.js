"use strict";
// In-memory clients only. No Redis, Google, or Twilio requests.
const test = require("node:test");
const assert = require("node:assert/strict");
const db = require("../api/_db"), sms = require("../api/_sms"), reviews = require("../api/_review");
const permission = require("../api/_reviewConsent");
const formID = "f_"+"p".repeat(24);
const day = 86400000, now = Date.parse("2027-01-31T18:30:00Z"), end = now - 30 * day;
const phone = "+12025550143", id = "s_" + "a".repeat(24);
const settings = { review: {link:"https://search.google.com/local/writereview?placeid=example"} };
const text = "Hi {first}, it's Dan at FIG Performance. Would you share an honest Google review of your first month? https://www.figperformance.com/review Reply STOP to opt out.";
async function setup(t, approved=true, checked=true) {
  const kv = new Map(), mock = { clients:[{phone, name:"Alex Sample", joinedAt:"2026-12-31T01:30:00Z"}], sent:[], needs:[], lead:{consent:{marketingTexts:true}}, history:{ok:true,j:{messages:[]}} };
  // One review permission is separate from marketing. Its source is the form summary.
  mock.consentKey=permission.key(mock.clients[0]);
  kv.set(mock.consentKey,formID);
  kv.set("formsum:"+formID,JSON.stringify({name:"Alex Sample",phone,id:formID,type:"sign",at:"2026-12-31T02:00:00Z",reviewConsent:permission.version}));
  const iso = n=>new Date(n).toISOString();
  kv.set("ses:"+id,JSON.stringify({id,phone,start:iso(end-3600000)}));
  t.mock.method(global,"fetch",async()=>assert.fail("network disabled"));
  t.mock.method(db,"cmd",async(cmd,k,...v)=>{
    if (cmd==="GET")return kv.get(k);
    if (cmd==="MGET")return [k,...v].map(n=>kv.get(n));
    if (cmd==="DEL")return kv.delete(k);
    assert.equal(cmd,"SET");
    if (v.includes("NX") && kv.has(k))return null;
    kv.set(k,v[0]);return "OK";
  });
  t.mock.method(db,"getJSON",async k=>JSON.parse(kv.get(k)||"null"));
  t.mock.method(db,"setJSON",async(k,v)=>kv.set(k,JSON.stringify(v)));
  t.mock.method(db,"clients",async()=>mock.clients);
  t.mock.method(db,"settings",async()=>db.cleanSettings(settings));
  t.mock.method(db,"getLead",async()=>mock.lead);
  t.mock.method(db,"getLeads",async phones=>phones.map(()=>mock.lead));
  t.mock.method(db,"logActivity",async()=>{});
  t.mock.method(db,"addNeed",async n=>mock.needs.push(n));
  t.mock.method(sms,"configured",()=>true);
  t.mock.method(sms,"twilio",async()=>mock.history);
  t.mock.method(sms,"sendText",async(to,body)=>{mock.sent.push([to,body]);return !mock.fail;});
  if (approved)await reviews.setApproval(true,text,end-1);
  assert.equal(await reviews.markSession(id,end-1),null);
  await reviews.markSession(id,end);
  if (approved && checked) assert.equal(await reviews.checkGoogle(id,"Alex Sample",true,now-3600000),true);
  assert.equal(mock.sent.length,0);
  return Object.assign(mock,{kv});
}
test("approval is separate, exact and off by default", async t=>{
  const m=await setup(t,false);
  assert.deepEqual(await reviews.status(),{active:false,text,since:null});
  assert.equal(await reviews.setApproval(true,text+"changed"),null);
  await reviews.run({...settings,reviewAutomation:{active:true}},now);
  assert.deepEqual(m.sent,[]);
  await reviews.setApproval(true,text,end);
  await reviews.setApproval(false);
  await reviews.run(settings,now);
  assert.deepEqual(m.sent,[]);
});
test("30 full days from confirmed attendance, then one text even with overlapping jobs", async t=>{
  const m=await setup(t);
  await reviews.run(settings,now-1);
  assert.deepEqual(m.sent,[]);
  await Promise.all([reviews.run(settings,now),reviews.run(settings,now)]);
  await reviews.run(settings,now+day);
  assert.deepEqual(m.sent,[[phone,text.replace("{first}","Alex")]]);
});
for(const [reason,change] of Object.entries({
  "opt-out":m=>m.lead.optedOut=true,
  "appointment consent alone":m=>{m.lead.consent={appointmentTexts:true};m.kv.delete(m.consentKey);},
  "marketing consent alone":m=>m.kv.delete(m.consentKey),
  "missing consent":m=>{m.lead=null;m.kv.delete(m.consentKey);},
  "removed permission record":m=>m.kv.delete("formsum:"+formID),
  "withdrawn after Google check":m=>permission.withdraw(formID),
  "START after STOP without fresh consent":m=>m.lead={optedOut:false,optedOutAt:"2027-01-02T00:00Z",optedInAt:"2027-01-03T00:00Z"},
  "opt-in for another client":m=>m.kv.set("formsum:"+formID,JSON.stringify({...JSON.parse(m.kv.get("formsum:"+formID)),name:"Other Name"})),
  "marked completed":m=>m.kv.set(reviews.completedKey(phone),"done"),
  "previous SMS or email":m=>m.kv.set(reviews.requestedKey(phone),"already"),
  "legacy request":m=>m.clients[0].reviewAsked=true,
  "no longer active":m=>m.clients=[],
  "unconfirmed":m=>m.kv.delete("session:completed:"+id),
  "link in legacy history":m=>m.history.j.messages.push({body:settings.review.link}),
  "link in new history":m=>m.history.j.messages.push({body:"www.figperformance.com/review"}),
  "unavailable history":m=>m.history.ok=false,
  "truncated history":m=>m.history.j.next_page_uri="next",
  "wrong phone":m=>m.kv.set("ses:"+id,JSON.stringify({...JSON.parse(m.kv.get("ses:"+id)),phone:"other"})),
  "enabled after due date":()=>reviews.setApproval(true,text,now+1),
  "changed approval":m=>m.kv.set("review:day30:approval",JSON.stringify({text:"older",since:end})),
}))test("skips "+reason,async t=>{const m=await setup(t);await change(m);await reviews.run(settings,now);await reviews.run(settings,now+day);assert.deepEqual(m.sent,[])});
test("no stale requests, disabled links, or quiet hours",async t=>{
  const m=await setup(t);
  await reviews.run(settings,now+2*day);
  await reviews.run(settings,now+12*3600000);
  await reviews.run({review:{link:""}},now);
  assert.deepEqual(m.sent,[]);
});
test("failed delivery held for review, no automatic retry",async t=>{
  const m=await setup(t);m.fail=true;await reviews.run(settings,now);await reviews.run(settings,now+day);
  assert.equal(m.sent.length,1);assert.equal(m.needs.length,1);
});
test("only a signed-in explicit approval can turn it on, and logging an email sends nothing", async t=>{
  const m=await setup(t,false);
  const handler=require("../api/inbox");
  const old=process.env.INBOX_PASSWORD;
  process.env.INBOX_PASSWORD="sample-only-staff-password";
  t.after(()=>{if(old===undefined)delete process.env.INBOX_PASSWORD;else process.env.INBOX_PASSWORD=old});
  t.mock.method(db,"configured",()=>true);
  t.mock.method(db,"over",async()=>false);
  t.mock.method(sms,"secret",()=>"only-for-in-memory-test");
  let cookie="";
  async function post(body) {
    let result;
    const res={setHeader(k,v){if(k==="Set-Cookie")cookie=v.split(";")[0]},end(v){result=JSON.parse(v)}};
    await handler({method:"POST",url:"/api/inbox",headers:{host:"example.test","content-type":"application/json",cookie},body},res);
    return {status:res.statusCode,...result};
  }
  const action="review_automation";
  assert.equal((await post({action,enable:true,text})).status,401);
  assert.equal((await post({action:"review_withdraw",id:formID})).status,401);
  assert.equal((await post({action:"review_timing",phone,name:"Alex Sample",date:"2026-12-01"})).status,401);
  assert.equal((await post({action:"review_google_check",id,name:"Alex Sample",clear:true})).status,401);
  assert.equal((await post({action:"login",password:process.env.INBOX_PASSWORD})).ok,true);
  assert.equal((await post({action:"settings",settings:{...settings,reviewAutomation:{active:true}}})).ok,true);
  assert.equal((await reviews.status()).active,false);
  assert.equal((await post({action,enable:true,text:"stale copy"})).status,400);
  assert.equal((await post({action,enable:true,text})).reviewAutomation.active,true);
  assert.equal((await post({action:"review_email_record",phone})).clients[0].reviewAsked!==null,true);
  assert.equal((await post({action,enable:false})).reviewAutomation.active,false);
  assert.deepEqual(m.sent,[]);
});
test("read-only preview uses next daily run, not the first day or the first session time", async t=>{
  const m=await setup(t,true,false);
  const before=JSON.stringify([...m.kv]);
  const first=(await reviews.schedule(settings,now-8*day)).rows[0];
  assert.equal(first.at,now);assert.equal(first.today,false);assert.equal(first.id,undefined);
  assert.equal(first.verified,false);assert.equal(first.name,"Alex Sample");assert.equal(first.phone,undefined);
  assert.equal((await reviews.schedule(settings,now+1)).rows[0].at,now+day);
  assert.equal(JSON.stringify([...m.kv]),before);
  assert.deepEqual(m.sent,[]);
  assert.equal(await reviews.checkGoogle(id,"Alex Sample",true,now-day),false);
  assert.equal(await reviews.checkGoogle(id,"Different Client",true,now-20),false);
});
test("missing, revoked or yesterday's Google check cannot authorize delivery",async t=>{
  const m=await setup(t,true,false);
  await reviews.run(settings,now);
  assert.equal(await reviews.checkGoogle(id,"Alex Sample",true,now-1),true);
  assert.equal((await reviews.schedule(settings,now)).rows[0].verified,true);
  await reviews.run(settings,now+day);
  assert.equal(await reviews.checkGoogle(id,"Alex Sample",false,now),true);
  await reviews.run(settings,now);
  assert.deepEqual(m.sent,[]);
});
test("review recorded after morning check vetoes the text at send time",async t=>{
  const m=await setup(t);
  m.kv.set(reviews.completedKey(phone),"done");
  assert.equal((await reviews.schedule(settings,now)).rows[0].reason,"Review marked completed");
  assert.equal(await reviews.checkGoogle(id,"Alex Sample",true,now),false);
  await reviews.run(settings,now);
  assert.deepEqual(m.sent,[]);
});
test("preview explains exclusions without listing them as upcoming",async t=>{
  const m=await setup(t,true,false);
  const reason=async()=>{const item=(await reviews.schedule(settings,now)).rows[0];assert(!item.at);return item.reason};
  m.history.j.messages=[{body:"https://figperformance.com/review"}];
  assert.match(await reason(),/earlier text/);
  m.lead.optedOut=true;assert.equal(await reason(),"Opted out");
  m.lead={};m.kv.delete(m.consentKey);assert.match(await reason(),/opt-in/);
  m.kv.delete("review:first-session:"+phone);assert.match(await reason(),/confirmed/);
  delete m.clients[0].joinedAt;assert.match(await reason(),/tracked/);
  m.kv.set(reviews.requestedKey(phone),"pending");assert.match(await reason(),/Previous/);
  m.kv.set(reviews.completedKey(phone),"yes");assert.match(await reason(),/marked completed/);
});
test("confirmed dates only change review timing, including for clients without a recorded start",async t=>{
  const m=await setup(t,true,false);
  const asOf=Date.parse("2027-01-02T15:00Z");
  await reviews.setApproval(true,text,asOf);
  delete m.clients[0].joinedAt;
  const before=JSON.stringify([m.clients,m.lead,[...m.kv]]);
  for (const [date,expected] of [["2026-12-06","2027-01-05"],["2026-12-15","2027-01-14"],["2026-12-17","2027-01-16"],["2026-12-28","2027-01-27"]]){
    assert(await reviews.saveTiming(phone,"Alex Sample",date,asOf));
    const row=(await reviews.schedule(settings,asOf)).rows[0];
    assert.equal(row.startDate,date);
    assert.equal(row.at,Date.parse(expected+"T18:30:00Z"));
    assert.equal(row.verified,false);
    assert.equal(row.today,false);
  }
  m.kv.delete("review:timing:"+phone);
  assert.equal(JSON.stringify([m.clients,m.lead,[...m.kv]]),before);
  assert.deepEqual(m.sent,[]);
});
test("invalid dates and mismatched clients can't set timing",async t=>{
  const m=await setup(t,true,false);
  for(const date of ["","2026-13-55","2026-02-30","2027-02-01",null,["2027-01-01"]])
    assert.equal(await reviews.saveTiming(phone,"Alex Sample",date,now),false);
  assert.equal(await reviews.saveTiming(phone,"Wrong Name","2027-01-01",now),false);
  assert.equal(await reviews.saveTiming("+12025550144","Alex Sample","2027-01-01",now),false);
  assert.equal(m.kv.has("review:timing:"+phone),false);
});
test("a timing date cannot bypass consent, prior requests, completed reviews or the Google check",async t=>{
  const m=await setup(t);
  await reviews.setApproval(true,text,end-day);
  const date="2027-01-01";
  assert(await reviews.saveTiming(phone,"Alex Sample",date,now));
  const row=async()=> (await reviews.schedule(settings,now)).rows[0];
  const token=(await row()).id;
  assert.match(token,/^r_/);
  assert.equal(await reviews.checkGoogle(id,"Alex Sample",true,now),false);
  await reviews.run(settings,now);
  m.lead={};m.kv.delete(m.consentKey);
  assert.deepEqual(await row(),{name:"Alex Sample",reason:"No review text opt-in",startDate:date});
  assert.equal(await reviews.checkGoogle(token,"Alex Sample",true,now),false);
  m.kv.set(m.consentKey,formID);
  assert(await reviews.checkGoogle(token,"Alex Sample",true,now));
  for(const key of [reviews.requestedKey(phone),reviews.completedKey(phone)]){
    m.kv.set(key,"done");
    assert.equal((await row()).at,undefined);
    await reviews.run(settings,now);
    m.kv.delete(key);
  }
  assert.deepEqual(m.sent,[]);
  await reviews.run(settings,now);
  assert.equal(m.sent.length,1);
});
test("a review-only opt-in works without any booking or promotion consent",async t=>{
  const m=await setup(t,true,false);m.lead=null;
  const item=(await reviews.schedule(settings,now)).rows[0];
  assert.equal(item.optIn.source,"Onboarding");
  assert.equal(item.at,now);
  assert.equal(await reviews.checkGoogle(id,"Alex Sample",true,now-1),true);
  await reviews.run(settings,now);await reviews.run(settings,now+day);
  assert.equal(m.sent.length,1);assert.equal(m.lead,null);
});
test("a new opt-in cannot reuse a Google check or resend a request",async t=>{
  const m=await setup(t);
  const next="f_"+"z".repeat(24);
  m.kv.set(m.consentKey,next);
  m.kv.set("formsum:"+next,JSON.stringify({...JSON.parse(m.kv.get("formsum:"+formID)),id:next,type:"review"}));
  await reviews.run(settings,now);assert.equal(m.sent.length,0);
  assert(await reviews.checkGoogle(id,"Alex Sample",true,now));
  await reviews.run(settings,now);
  m.kv.set(m.consentKey,formID);
  assert.equal(await reviews.checkGoogle(id,"Alex Sample",true,now),false);
  await reviews.run(settings,now);assert.equal(m.sent.length,1);
});
