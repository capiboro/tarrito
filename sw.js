// Guarda el juego en el equipo para jugar sin internet. La version viene en la direccion (sw.js?v=N) y cada una tiene su propia copia.
const V = new URL(location.href).searchParams.get("v"), CAJA = "tarrito-" + V;
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(CAJA), js = "dibujo.js?v=" + V, codigo = await (await fetch(js, { cache: "reload" })).text();
  await c.addAll(["./", "capiboro.js?v=" + V, "capiboro.mp3", "reglas.js?v=" + V, js, "version.txt", "manifest.json", "icono-192.png", "icono-512.png"].map(u => new Request(u, { cache: "reload" })));
  const lista = JSON.parse(/\/\* imagenes (\[.*?\]) \*\//.exec(codigo)[1]);
  for (let i = 0; i < lista.length; i += 8) await c.addAll(lista.slice(i, i + 8).map(n => new Request("img/" + n + ".png", { cache: "reload" })));
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith("tarrito-") && k !== CAJA) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const pagina = e.request.mode === "navigate" || u.pathname.endsWith("/"), fresco = pagina || u.pathname.endsWith("version.txt");
  e.respondWith((async () => {
    const c = await caches.open(CAJA), clave = pagina ? "./" : e.request;
    if (!fresco) { const r = await c.match(clave); if (r) return r; }
    try { return await fetch(e.request); } catch (x) { const r = await c.match(clave, { ignoreSearch: pagina }); if (r) return r; throw x; }
  })());
});
