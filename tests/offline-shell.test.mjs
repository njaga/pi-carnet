import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const worker = readFileSync(new URL("../public/local-shell-sw.js", import.meta.url), "utf8");
const origin = "https://pi-carnet.example";
const asset = "/_next/static/chunks/page-a.js";
const css = "/_next/static/css/page-a.css";
const doc = `<!doctype html><link rel="stylesheet" href="${css}"><script src="${asset}"></script><h1>PI CARNET</h1>`;
const html = body => new Response(body, { headers: { "content-type": "text/html" } });

function harness() {
  const listeners = new Map(), stores = new Map();
  const state = { skip: false, claimed: false, offline: false, responses: new Map() };
  state.responses.set("/", () => html(doc));
  state.responses.set(asset, () => new Response("/* code */", { headers: { "content-type": "application/javascript" } }));
  state.responses.set(css, () => new Response("body{}", { headers: { "content-type": "text/css" } }));
  vm.runInNewContext(worker, {
    self: {
      location: { origin },
      addEventListener: (type, handler) => listeners.set(type, handler),
      skipWaiting: () => { state.skip = true; },
      clients: { claim: () => { state.claimed = true; } },
    },
    caches: {
      keys: async () => [...stores.keys()],
      delete: async key => stores.delete(key),
      open: async key => {
        if (!stores.has(key)) stores.set(key, new Map());
        const store = stores.get(key);
        return {
          match: async path => store.get(path)?.clone(),
          put: async (path, response) => { store.set(path, response.clone()); },
        };
      },
    },
    fetch: async request => {
      if (state.offline) throw new Error("offline");
      const url = new URL(typeof request === "string" ? request : request.url, origin);
      return state.responses.get(url.pathname)?.() ?? new Response(null, { status: 404 });
    },
    URL, Response, AbortController, setTimeout, clearTimeout,
  });
  function dispatch(type, event = {}) {
    let promise;
    listeners.get(type)({ ...event, waitUntil: p => { promise = p; }, respondWith: p => { promise = p; } });
    return promise;
  }
  const navigate = path => dispatch("fetch", { request: { method: "GET", mode: "navigate", url: origin + path } });
  return { state, stores, dispatch, navigate };
}

test("installation caches the exact shell without waiting for a client message", async () => {
  const h = harness();
  await h.dispatch("install");
  assert.ok(h.state.skip);
  await h.dispatch("activate");
  assert.ok(h.state.claimed);
  h.state.offline = true;
  const offline = await h.navigate("/?vue=reglages");
  assert.equal(await offline.text(), doc);
  const code = await h.dispatch("fetch", { request: { method: "GET", url: origin + asset } });
  assert.equal(await code.text(), "/* code */");
});

test("a failed or incorrect new App Shell neither activates nor replaces a complete one", async () => {
  const h = harness();
  h.state.responses.set(asset, () => html("not a JavaScript response"));
  await assert.rejects(h.dispatch("install"), /Invalid app asset/);
  assert.equal(h.state.skip, false);
  assert.ok(![...h.stores.values()].some(store => store.has("/")));
});

test("offline or failed server responses fall back to the full shell; the API is never intercepted", async () => {
  const h = harness();
  await h.dispatch("install");
  const badAsset = "/_next/static/chunks/broken.js";
  h.state.responses.set("/", () => html(doc.replace(asset, badAsset)));
  await h.dispatch("message", { data: { type: "WARM_LOCAL_SHELL" } });
  h.state.responses.set("/", () => new Response(null, { status: 503 }));
  assert.equal(await (await h.navigate("/")).text(), doc);
  assert.equal(h.dispatch("fetch", { request: { method: "GET", url: origin + "/api/export-reminder" } }), undefined);
});
