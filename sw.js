/* The build embeds the cache version, file paths and SHA-256 digests. */
const PREFIX = "dva-navigator-cache:" + self.registration.scope + ":";
const CACHE = PREFIX + "958fd66cc3ddb054";
const FILES = {"./THIRD-PARTY-NOTICES.md":"sha256-vd15xrfQVnj17k1Y+eob95aFN/z6on3is1prgk7X32g=","./assets/index-BYSNLoR4.js":"sha256-0CWqelJVprDsHzRJCAROTT8Nd1hvLdGzNnc+1+3vz30=","./assets/index-C2Hi2bxL.css":"sha256-jiJ4UMx/4o28jHbLqiRiajskklOoKLvvJ+kyV5e8Jbo=","./assets/question-bank-C3L93hVA.js":"sha256-j70TNpn++/be7rxSkY9MMSXhS0O1yhPPBIL4gI9hZFI=","./assets/question-bank-CMQIgazm.js":"sha256-k5KPb8awk/fC5Tk1DO8p8kCwFFvrWL+RpcWyPUvlPqY=","./assets/question-bank-DB1MPuJp.js":"sha256-Mie2eI5JIcy+SC0UTuEO3qHkL+NTRodXS6dOjtr3ids=","./assets/question-bank-DMEsK5TD.js":"sha256-yr8E8EycJ62HHTcFMNLxAgYo0qb6/+cpwSRQlJ7YFuA=","./assets/question-bank-Do14PGkL.js":"sha256-yLWQAb70Wnw3vo21d/0LaR0QoyEN6Gvp/SOU7/fOzxU=","./assets/question-bank-DylXG6pp.js":"sha256-mPv7GvQxpHxWuCN0qGCy0+WnLza+FNyM3vAeTXi74Y0=","./assets/question-bank-kIKMChBu.js":"sha256-4vJzIyXwcxxFUaSOo0tPzy1PuIjZR5YJmxokA0eZbN4=","./assets/question-bank-pwMLXw3u.js":"sha256-CvctnhFRXZn1e6BCKsfDU+SxDaOcesEagf4J+D2ZBIc=","./assets/question-bank-xoVmYDQ0.js":"sha256-Kl619Pqezp02erZbL8lhKmTGsbIZ6MKfrTXXpLlNVn8=","./assets/rolldown-runtime-WkwZ5CU-.js":"sha256-JinyrTy3WlfZjeaXEn9a99d371crvN+m486PQ4zUUn4=","./assets/vendor-BKIcwJmT.js":"sha256-e/ZFNP9khq6LVWucHI2eCz4K3/A7WwM25A+1PJB/DWU=","./icon-192.png":"sha256-VsiPJMsEIWR0HwyuPCGtxAk/Gz097BHMi2Uzbt+M5Jg=","./icon-512.png":"sha256-1eVRtCSAB92I2UL7LhfkyFIFIjgjj71ksVE7Ee5zGEk=","./icon.svg":"sha256-6xt36vlLTdeiN5mv9Mk8X+QSEuoxm8Ok/a0DHP21NvU=","./index.html":"sha256-KRKQPKhBUGHX9CWpNKsquqN2z9/FM5qsIp5YMYDkSvk=","./manifest.webmanifest":"sha256-3Ncr/GUMuJPdCxdp1FR1j32FohMGLHddihX5iHqbJLI="};
const base = new URL(self.registration.scope);
self.addEventListener("install", (event) => {
  const requests = Object.entries(FILES).map(([file, integrity]) => new Request(new URL(file, base), {
    cache: "reload",
    redirect: "error",
    mode: "same-origin",
    integrity,
  }));
  // Um arquivo de outro build cancela a instalação e mantém o worker ativo.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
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
