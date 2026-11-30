/* 16596e6d2bbe2a12 and ["./THIRD-PARTY-NOTICES.md","./assets/index-C2Hi2bxL.css","./assets/index-CwhgcOvW.js","./assets/question-bank-BYj2dljq.js","./assets/question-bank-CMQIgazm.js","./assets/question-bank-DB1MPuJp.js","./assets/question-bank-DMEsK5TD.js","./assets/question-bank-DlGDkPzt.js","./assets/question-bank-DyTWa8sR.js","./assets/question-bank-kIKMChBu.js","./assets/question-bank-pwMLXw3u.js","./assets/question-bank-xoVmYDQ0.js","./assets/rolldown-runtime-WkwZ5CU-.js","./assets/vendor-BKIcwJmT.js","./icon-192.png","./icon-512.png","./icon.svg","./index.html","./manifest.webmanifest"] are replaced by the build. Never use another simulator's cache. */
const PREFIX = "dva-navigator-cache:" + self.registration.scope + ":";
const CACHE = PREFIX + "16596e6d2bbe2a12";
const FILES = ["./THIRD-PARTY-NOTICES.md","./assets/index-C2Hi2bxL.css","./assets/index-CwhgcOvW.js","./assets/question-bank-BYj2dljq.js","./assets/question-bank-CMQIgazm.js","./assets/question-bank-DB1MPuJp.js","./assets/question-bank-DMEsK5TD.js","./assets/question-bank-DlGDkPzt.js","./assets/question-bank-DyTWa8sR.js","./assets/question-bank-kIKMChBu.js","./assets/question-bank-pwMLXw3u.js","./assets/question-bank-xoVmYDQ0.js","./assets/rolldown-runtime-WkwZ5CU-.js","./assets/vendor-BKIcwJmT.js","./icon-192.png","./icon-512.png","./icon.svg","./index.html","./manifest.webmanifest"];
const base = new URL(self.registration.scope);
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("message", (event) => {
  if (event.data === "ACTIVATE_UPDATE") self.skipWaiting();
});
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.method !== "GET" ||
    url.origin !== base.origin ||
    !url.pathname.startsWith(base.pathname)
  )
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (event.request.mode === "navigate") {
        // HTML e chunks permanecem na mesma versão até a ativação explícita.
        return (await cache.match(new URL("index.html", base).href, { ignoreVary: true })) || fetch(event.request);
      }
      // Only the immutable public files listed at build time enter this cache.
      // Preview servers can add Vary: Origin; a module's crossorigin header must not
      // make the identical precached asset unavailable offline.
      return (await cache.match(event.request, { ignoreVary: true })) || fetch(event.request);
    })(),
  );
});
