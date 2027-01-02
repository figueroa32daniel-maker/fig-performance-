"use strict";
const test=require("node:test"),assert=require("node:assert/strict"), fs=require("node:fs");
const forms=require("../api/forms"), db=require("../api/_db"), sms=require("../api/_sms"), mail=require("../api/_mail");
const permission=require("../api/_reviewConsent");
const client={name:"Alex Sample",phone:"+12025550143"};
const check={_reviewText:permission.version};
const request={_form:"review", name:"  Alex  Sample ",phone:"(202) 555-0143",...check};
const signed={_form:"sign","First name":"Alex","Last name":"Sample","Cell phone":client.phone,Email:"test@example.com",
  "Waiver signature (typed full legal name)":client.name, "Electronic signature consent":"Yes",_reviewVersion:permission.version};
function setup(t) {
  const kv=new Map(),ctx={kv,blocked:false,down:false,alerts:0};
  t.mock.method(global,"fetch",async()=>assert.fail("network disabled"));
  t.mock.method(sms,"sendText",async()=>assert.fail("no customer text on opt-in"));
  t.mock.method(sms,"configured",()=>false);
  t.mock.method(mail,"tellOwner",async()=>{ctx.alerts++;return false;});
  t.mock.method(db,"over",async()=>ctx.blocked);
  t.mock.method(db,"getLead",async()=>null);
  t.mock.method(db,"getJSON",async k=>JSON.parse(kv.get(k)||"null"));
  t.mock.method(db,"cmd",async(cmd,k,...args)=>{
    if (cmd==="MGET") return [k,...args].map(a=>kv.get(a));
    if (cmd==="SET") {kv.set(k,args[0]);return "OK";}
    if (cmd==="ZREVRANGE") return [...kv.keys()].filter(k=>k.startsWith("formsum:")).map(k=>k.split(":")[1]);
    assert.fail(cmd);
  });
  t.mock.method(db,"pipeline",async cmds=>{
    if(ctx.down)throw Error("offline");
    for(const [cmd,k,v] of cmds) {
      if (cmd==="SET") kv.set(k,v);
      else if(cmd==="DEL"){kv.delete(k);kv.delete(v);}
      else assert(["ZADD","ZREM"].includes(cmd));
    }
  });
  return ctx;
}
async function post(body,type="application/json",origin="https://example.test") {
  const res={headers:{},setHeader(k,v){this.headers[k]=v;},end(data){this.data=data;}};
  await forms({method:"POST",headers:{origin,host:"example.test","content-type":type},body},res);
  return res;
}
test("both consent labels match the evidence and only the opt-in form requires it",()=>{
  for (const page of ["sign","opt-in"]) {
    const html=fs.readFileSync(require.resolve("../"+page+".html"),"utf8");
    const input=html.match(/<input [^>]*name="_reviewText"[^>]*>/g);
    assert.equal(input.length,1);assert(!input[0].includes("checked"));assert(input[0].includes('value="'+permission.version+'"'));
    assert.equal(input[0].includes("required"),page==="opt-in");
    assert(html.includes(permission.wording));assert(html.includes(permission.details));
  }
});
test("a standalone submission saves evidence and matches only the right member, without messaging",async t=>{
  const ctx=setup(t),r=await post(request);
  assert.deepEqual(JSON.parse(r.data),{ok:true});
  const [sum]=await forms.list(), full=await forms.get(sum.id);
  assert.equal(sum.optin,undefined);assert.equal(sum.reviewConsent,permission.version);
  assert.equal(Object.fromEntries(full.fields)["Consent wording"],permission.wording+" "+permission.details);
  assert.equal(Object.fromEntries(full.fields)["Consent page"],"/opt-in");
  const [match,wrongName,wrongPhone]=await permission.lookup([{...client,name:"ALEX SAMPLE"},{...client,name:"Alex Other"},{...client,phone:"+12025550144"}]);
  assert.equal(match.source,"Opt-in page");assert.equal(match.at,sum.at);assert.equal(wrongName,null);assert.equal(wrongPhone,null);
  assert.equal(ctx.alerts,0);
  assert.equal(await permission.withdraw(sum.id),true);
  assert.equal(await permission.current(client,Date.now()),null);
  assert.equal((await forms.get(sum.id)).reviewConsent,permission.version);
});
test("invalid, missing, stale or simulated permissions never opt in, including bots and cross-site posts",async t=>{
  const ctx=setup(t);
  for (const bad of [{name:"Alex"},{phone:"bad"},{_reviewText:"yes"},{_reviewText:true},{_reviewText:[permission.version]},{_reviewText:null},{_honey:"bot"},{_reviewText:undefined}]){
    assert.equal((await post({...request,...bad})).statusCode,400);
  }
  assert.equal((await post(request,"application/json","https://other.test")).statusCode,403);
  ctx.blocked=true;assert.equal((await post(request)).statusCode,429);
  ctx.blocked=false;ctx.down=true;assert.equal((await post(request)).statusCode,503);
  assert.equal(ctx.kv.size,0);
});
test("a waiver submits with or without the optional choice, even before a client is added",async t=>{
  const ctx=setup(t);
  assert.equal((await post(signed)).headers.Location,"/signed");
  assert.equal(await permission.current(client,Date.now()),null);
  assert.equal((await post({...signed,...check})).headers.Location,"/signed");
  const proof=await permission.current(client,Date.now());
  assert.equal(proof.source,"Onboarding");assert.equal(ctx.alerts,2);
  assert.equal(Object.fromEntries((await forms.get(proof.id)).fields)["Consent page"],"/sign");
  await forms.remove(proof.id);assert.equal(await permission.current(client,Date.now()),null);
});
test("an older waiver or an under-18 submission is never treated as a review opt-in",async t=>{
  setup(t);
  await post({...signed,...check,_reviewVersion:undefined});
  await post({...signed,...check,"Client is under 18":"Yes"});
  assert.equal(await permission.current(client,Date.now()),null);
});
test("ordinary mobile form posts receive a receipt without a name or number in the URL",async t=>{
  setup(t);const r=await post(new URLSearchParams(request).toString(),"application/x-www-form-urlencoded");
  assert.equal(r.headers.Location,"/opt-in-saved");
  assert.equal((await permission.current(client,Date.now())).source,"Opt-in page");
});
test("the Inbox flags exact matches, unmatched names, updated records and withdrawals privately",async t=>{
  setup(t);
  t.mock.method(db,"clients",async()=>[client]);
  t.mock.method(db,"getLeads",async phones=>phones.map(()=>null));
  const labels=async()=> (await permission.labelForms(await forms.list())).map(f=>f.reviewMatch);
  await post(request);await post({...request,name:"Other Person"});
  assert.deepEqual(await labels(),["Matched to Clients","Check name and number in Clients"]);
  await post({...signed,...check});
  assert.equal((await labels())[0],"Newer opt-in on file");
  await permission.withdraw((await forms.list())[2].id);
  assert.equal((await labels())[2],"Permission inactive");
});
