/* Local interface only. No private records, files, or API responses are cached here. */
const CACHE = "pi-links-local-shell-v12";
self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(key => key.startsWith("pi-links-local-shell-") && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("message", event => {
  if (event.data?.type !== "WARM_LOCAL_SHELL") return;
  const urls = Array.isArray(event.data.assets) ? event.data.assets.slice(0, 80) : [];
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(["/", "/icon.svg", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png", "/manifest.webmanifest", "/select-arrow.svg", ...["bj","bf","ci","gw","ml","ne","sn","tg"].map(code=>"/flags/"+code+".svg"), ...urls].map(async url => {
      try {
        const target = new URL(url, self.location.origin);
        if (target.origin !== self.location.origin || (!["/", "/icon.svg", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png", "/manifest.webmanifest"].includes(target.pathname) && !target.pathname.startsWith("/_next/static/") && !target.pathname.startsWith("/flags/") && target.pathname!=="/select-arrow.svg")) return;
        const response = await fetch(target.pathname, { cache: "reload", credentials: "omit" });
        if (response.ok && !response.redirected) await cache.put(target.pathname, response);
      } catch { /* A later online visit can finish cache setup. */ }
    }));
  })());
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const main = event.request.mode === "navigate" && url.pathname === "/";
  const asset = url.pathname.startsWith("/flags/") || url.pathname.startsWith("/institutions/") || url.pathname==="/select-arrow.svg" || url.pathname.startsWith("/_next/static/") || ["/icon.svg", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png", "/manifest.webmanifest"].includes(url.pathname);
  if (!main && !asset) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (asset) {
      const remembered = await cache.match(url.pathname);
      if (remembered) return remembered;
    }
    try {
      const live = await fetch(event.request, { credentials: "omit" });
      if (live.ok && !live.redirected) {
        try { await cache.put(url.pathname, live.clone()); } catch {}
      }
      return live;
    } catch {
      return (await cache.match(url.pathname)) || new Response("Reconnectez-vous pour ouvrir PI CARNET.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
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
