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
const origin = "https://www.figperformance.com";
const coach = destination("/ig/dan"), gym = destination("/ig/fig");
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
  page.figAnalyticsCapture("consult_booked");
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
  for (const url of [destination("/ig"), gym.replace("figperformance", "private"),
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
