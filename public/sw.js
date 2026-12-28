const CACHE = "molife-static-v7";
const PAGE_PREFIX = "molife-pages-v7:";
const PRECACHE = ["/icons/icon-192.png", "/icons/icon-512.png", "/icons/apple-touch-icon.png", "/splash/splash.gif", "/splash/splash-last.png"];
const CORE = ["/home", "/stats", "/assets", "/bank-accounts", "/daily-yield", "/loans", "/loans/active", "/loans/guide", "/loans/collateral", "/loans/collateral/gold", "/loans/collateral/silver", "/loans/collateral/crypto", "/installments", "/debts", "/profile", "/markets", "/markets/gold", "/markets/gold/gold", "/markets/gold/silver", "/markets/crypto", "/markets/stocks", "/markets/iran", "/markets/currency"];
const isAppPage = path => CORE.includes(path) || path === "/markets/calendar" || path === "/markets/leveraged" || /^\/bank-accounts\/[^/]+\/transactions$/.test(path);

function activeOffline() {
  return new Promise(resolve => {
    let settled = false;
    const finish = value => { if (!settled) { settled = true; resolve(value); } };
    const request = indexedDB.open("molife-offline-v1", 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("records")) request.result.createObjectStore("records", { keyPath: "key" });
    };
    request.onerror = () => finish(null);
    request.onblocked = () => finish(null);
    request.onsuccess = () => {
      const db = request.result;
      try {
        const tx = db.transaction("records", "readonly");
        const read = tx.objectStore("records").get("active");
        read.onsuccess = () => {
          const grant = read.result?.value;
          finish(grant?.enabled && Date.now() - grant.verifiedAt <= 7 * 86400000 ? grant : null);
        };
        read.onerror = () => finish(null);
        tx.oncomplete = () => db.close();
        tx.onerror = () => { finish(null); db.close(); };
        tx.onabort = () => { finish(null); db.close(); };
      } catch {
        finish(null);
        db.close();
      }
    };
  });
}
function staticPath(path) {
  return path.startsWith("/_next/static/") || path.startsWith("/brands/") || path.startsWith("/icons/") ||
    path.startsWith("/fonts/") || path.startsWith("/splash/") || path === "/favicon.ico";
}
async function storeStatic(request) {
  const cache = await caches.open(CACHE).catch(() => null);
  const old = await cache?.match(request).catch(() => undefined);
  if (old && new URL(typeof request === "string" ? request : request.url, self.location.origin).pathname.startsWith("/_next/static/")) return old;
  try {
    const response = await fetch(request);
    if (response.ok && !response.redirected) await cache?.put(request, response.clone()).catch(() => {});
    return response;
  } catch {
    return old || Response.error();
  }
}
async function cachePage(path, grant, response) {
  if (!grant || !response.ok || response.redirected || !response.headers.get("content-type")?.includes("text/html")) return false;
  const now = await activeOffline();
  if (now?.owner !== grant.owner) return false;
  const cache = await caches.open(PAGE_PREFIX + grant.owner);
  // Next emits initial route-specific JS/CSS links and font preloads in the
  // document. Cache these before relying on the warmed document offline.
  const responseCopy = response.clone();
  const text = await response.text();
  const assets = [...new Set([...text.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map(match => match[1]))];
  const results = await Promise.allSettled(assets.map(asset => storeStatic(new URL(asset, self.location.origin).href)));
  if (results.some(result => result.status === "rejected" || !result.value.ok)) return false;
  const staticCache = await caches.open(CACHE);
  if (!(await Promise.all(assets.map(asset => staticCache.match(new URL(asset, self.location.origin).href)))).every(Boolean)) return false;
  if ((await activeOffline())?.owner !== grant.owner) return false;
  await cache.put(path, responseCopy);
  return true;
}
async function warmPages(paths) {
  const grant = await activeOffline().catch(() => null);
  const selected = paths.filter(isAppPage);
  if (!grant) return { done: true, cached: 0, total: selected.length };
  let cached = 0;
  for (let index = 0; index < selected.length; index += 3) {
    await Promise.all(selected.slice(index, index + 3).map(async path => {
      try {
        const response = await fetch(path, { cache: "no-store", credentials: "same-origin", headers: { "X-Molife-Owner": grant.owner }, signal: AbortSignal.timeout(10000) });
        if (await cachePage(path, grant, response)) cached++;
      } catch { /* previously cached pages remain available */ }
    }));
  }
  return { done: true, cached, total: selected.length };
}

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(async cache => {
    await Promise.allSettled(PRECACHE.map(path => cache.add(path)));
    await self.skipWaiting();
  }));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    // Keep previous versioned chunks; old cached documents may still refer to them.
    const current = await activeOffline().catch(() => null);
    const expectedPageCache = current ? PAGE_PREFIX + current.owner : null;
    for (const key of await caches.keys()) {
      if (key.startsWith("molife-pages-") && key !== expectedPageCache) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("message", event => {
  if (event.data?.type === "SKIP_WAITING") event.waitUntil(self.skipWaiting());
  if (event.data?.type === "WARM_OFFLINE_PAGES") {
    const paths = Array.isArray(event.data.paths) ? event.data.paths.filter(path => typeof path === "string") : CORE;
    event.waitUntil(warmPages(paths).then(result => event.ports[0]?.postMessage(result)));
  }
});
function offlinePage() {
  return new Response(`<!doctype html><html dir="rtl" lang="fa"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>مولایف آفلاین</title><body style="background:#151715;color:white;font:16px system-ui;padding:24px"><h2>ارتباط با اینترنت قطع است</h2><p>این صفحه هنوز برای حالت آفلاین ذخیره نشده است.</p><p><a style="color:#c6f54d" href="/home">صفحه اصلی</a> · <a style="color:#c6f54d" href="">تلاش دوباره</a></p></body></html>`, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  if (staticPath(url.pathname)) { event.respondWith(storeStatic(request)); return; }
  if (request.mode !== "navigate") return; // never return HTML for RSC, scripts, or API requests
  event.respondWith((async () => {
    try {
      const response = await fetch(request, { cache: "no-store", signal: AbortSignal.timeout(10000) });
      if ([502, 503, 504].includes(response.status)) throw new Error("unavailable");
      // Only explicit, owner-verified warm requests can persist page documents.
      return response;
    } catch {
      const grant = await activeOffline().catch(() => null);
      if (grant) {
        const cache = await caches.open(PAGE_PREFIX + grant.owner);
        if (url.pathname === "/" || url.pathname === "/add") {
          if (await cache.match("/home")) return Response.redirect(new URL("/home", self.location.origin).href);
        } else if (isAppPage(url.pathname)) {
          const page = await cache.match(url.pathname);
          if (page) return page;
        }
      }
      return offlinePage();
    }
  })());
});

self.addEventListener("push", (event) => {
  if (!event.data) return;
  let payload;
  try { payload = event.data.json(); } catch { return; }
  const title = typeof payload.title === "string" ? payload.title : "Molife";
  event.waitUntil(self.registration.showNotification(title, {
    body: typeof payload.body === "string" ? payload.body : "",
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    tag: typeof payload.tag === "string" ? payload.tag : undefined,
    data: { url: (payload.url === "/loans" || payload.url === "/loans/active") ? "/loans/active" : "/markets" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data?.url === "/loans" || event.notification.data?.url === "/loans/active") ? "/loans/active" : "/markets", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (clients) => {
    const client = clients.find((candidate) => new URL(candidate.url).origin === self.location.origin);
    if (client) {
      await client.navigate(url);
      await client.focus();
    } else await self.clients.openWindow(url);
  }));
});
