// Service worker do Kloser: guarda as telas para abrir rápido e sem internet. Dados (Supabase) nunca ficam no cache.
// Gerado por scripts/pos_build.mjs a cada build: VERSAO e a lista de arquivos mudam sozinhas.
const VERSAO = "kloser-20261226152124";
const TELAS = ["./","assets/Configuracoes-DHysV0Y6.js","assets/Contatos-BKWWOZcC.js","assets/Conversas-DlyD5q_q.js","assets/Equipe-DT69IieP.js","assets/Funil-B72Ixkg8.js","assets/Globais-Ca6Ubqqi.js","assets/Importar-WC0gzFCD.js","assets/index-Ad2ocGMX.css","assets/index-BrNFxPXR.js","assets/inter-latin-400-normal-Dz5hFgMn.woff2","assets/inter-latin-500-normal-e9ra3Nbz.woff2","assets/inter-latin-600-normal-CjlSY3Bz.woff2","assets/inter-latin-700-normal-CDj-kV6V.woff2","assets/Leads-CTyRQVgA.js","assets/Legal-DC7QDBbZ.js","assets/ListaDia-BRWKaZ8s.js","assets/ListaDia-CSVuCEcW.css","assets/Perfil-BSnUs9pQ.js","assets/Resultado-C4T3YPGS.js","assets/space-grotesk-latin-600-normal-CqejhFUc.woff2","assets/space-grotesk-latin-700-normal-B_PeSPd3.woff2","assets/Tarefas-1dgD22Ws.js","icones/apple-touch-180.png","icones/favicon-16.png","icones/favicon-32.png","icones/icone-192.png","icones/icone-512.png","icones/icone-mascara-512.png","icones/simbolo.svg","index.html","manifest.webmanifest"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(TELAS.map((t) => new Request(t, { cache: "no-cache" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // Supabase passa direto, sem cache
  if (u.pathname.includes("/assets/")) {
    // arquivos com hash no nome: cache primeiro
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((resp) => { const cp = resp.clone(); caches.open(VERSAO).then((c) => c.put(e.request, cp)); return resp; })));
    return;
  }
  // página e manifest: rede primeiro, cache se estiver sem internet
  e.respondWith(fetch(new Request(e.request, { cache: "no-cache" })).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(VERSAO).then((c) => c.put(e.request, cp)); } return r; })
    .catch(() => caches.match(e.request).then((r) => r || caches.match("index.html"))));
});
// Push (fase 2): o servidor manda só {t, c, u}: título, corpo e endereço "#/...". Nada de texto de conversa.
const ENDERECO_OK = /^#\/[A-Za-z0-9/_?=&.-]*$/;
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = {}; }
  e.waitUntil(self.registration.showNotification(String(d.t || "Kloser").slice(0, 120), { body: String(d.c || "").slice(0, 240), tag: String(d.g || "kloser").slice(0, 64), lang: "pt-BR", icon: "icones/icone-192.png", badge: "icones/favicon-32.png", data: { u: ENDERECO_OK.test(d.u || "") ? d.u : "#/meu-dia" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const u = (e.notification.data && e.notification.data.u) || "#/meu-dia";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((l) => { const a = l.find((c) => c.url.startsWith(self.registration.scope)); if (a) { a.navigate(self.registration.scope + u); return a.focus(); } return self.clients.openWindow(self.registration.scope + u); }));
});
