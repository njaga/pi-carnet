/* Cache public app resources only. User data stays in IndexedDB. */
const PREFIX = "pi-links-local-shell-";
const CACHE = PREFIX + "v14";
const CORE_ASSETS = [
  "/icon.svg", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png",
  "/manifest.webmanifest", "/select-arrow.svg",
  ...["bj", "bf", "ci", "gw", "ml", "ne", "sn", "tg"].map(code => "/flags/" + code + ".svg"),
];

function publicAsset(path) {
  return path.startsWith("/_next/static/") ||
    path.startsWith("/flags/") || path.startsWith("/institutions/") ||
    CORE_ASSETS.includes(path);
}

function shellFiles(html) {
  const paths = new Set();
  for (const tag of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
    const ref = /\s(?:src|href)=["']([^"']+)["']/i.exec(tag[0]);
    if (!ref) continue;
    const url = new URL(ref[1], self.location.origin);
    if (url.origin === self.location.origin && url.pathname.startsWith("/_next/static/")) {
      paths.add(url.pathname);
    }
  }
  return [...paths];
}

async function fetchPublic(path) {
  const response = await fetch(path, {
    cache: "reload", credentials: "omit", redirect: "error",
  });
  if (!response.ok || response.redirected) throw new Error("App resource unavailable");
  return response;
}

// Install the page and its exact build together before taking control.
let warming;
function prepareShell() {
  if (warming) return warming;
  warming = (async () => {
    const cache = await caches.open(CACHE);
    const root = await fetchPublic("/");
    if (!root.headers.get("content-type")?.includes("text/html")) {
      throw new Error("App shell is not an HTML document");
    }
    const assets = shellFiles(await root.clone().text());
    if (!assets.some(path => path.endsWith(".js"))) {
      throw new Error("App shell has no JavaScript");
    }
    await Promise.all(assets.map(async path => {
      if (await cache.match(path)) return;
      const asset = await fetchPublic(path);
      const mime = asset.headers.get("content-type") || "";
      if ((path.endsWith(".js") && !/(?:java|ecma)script/i.test(mime)) ||
          (path.endsWith(".css") && !mime.includes("text/css"))) {
        throw new Error("Invalid app asset");
      }
      await cache.put(path, asset);
    }));
    await cache.put("/", root);
    await Promise.allSettled(CORE_ASSETS.map(async path => {
      if (!(await cache.match(path))) await cache.put(path, await fetchPublic(path));
    }));
  })().finally(() => { warming = undefined; });
  return warming;
}

self.addEventListener("install", event => {
  event.waitUntil(prepareShell().then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    await Promise.all((await caches.keys())
      .filter(key => key.startsWith(PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
  })());
});

self.addEventListener("message", event => {
  if (event.data?.type === "WARM_LOCAL_SHELL") {
    event.waitUntil(prepareShell().catch(() => {
      // Keep the last complete shell if an offline or interrupted refresh fails.
    }));
  }
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const main = event.request.mode === "navigate" && url.pathname === "/";
  if (!main && !publicAsset(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(url.pathname);
    if (!main && saved) return saved;
    const controller = new AbortController();
    const timeout = main && saved ? setTimeout(() => controller.abort(), 2500) : null;
    try {
      const live = await fetch(event.request, { credentials: "omit", signal: controller.signal });
      if (live.ok && !live.redirected) {
        if (!main) {
          try { await cache.put(url.pathname, live.clone()); } catch {}
        }
        return live;
      }
      return saved || live;
    } catch {
      return saved || new Response("Reconnectez-vous pour ouvrir PI CARNET.", {
        status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    } finally {
      if (timeout !== null) clearTimeout(timeout);
    }
  })());
});

self.addEventListener("push",event=>{
  let data;
  try{data=event.data?.json();}catch{return;}
  if(data?.kind!=="export-reminder")return;
  event.waitUntil(self.registration.showNotification("PI CARNET · Rappel d’export",{body:"Pensez à sauvegarder votre carnet.",icon:"/icon-192.png",tag:"pi-links-export",data:{url:"/?vue=reglages"}}));
});
self.addEventListener("notificationclick",event=>{
  if(event.notification.tag!=="pi-links-export")return;
  event.notification.close();
  event.waitUntil((async()=>{
    const url=new URL("/?vue=reglages",self.location.origin).href;
    const tabs=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    const app=tabs.find(tab=>new URL(tab.url).origin===self.location.origin&&new URL(tab.url).pathname==="/");
    if(app){const moved=await app.navigate(url).catch(()=>null);if(moved){await moved.focus();return;}}
    await self.clients.openWindow(url);
  })());
});
