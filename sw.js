// O app abre sempre do que está guardado no aparelho: rápido, e igual sem internet ou com sinal ruim.
// A cada versão publicada, mude o número abaixo. O aparelho baixa tudo de novo por trás e troca de uma vez.
const CACHE = 'primeiro-toque-1.16.1';
const ARQUIVOS = ['./', 'estilo.css', 'app.js', 'dados.js', 'imagens.js', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png', 'icones/icone-recorte.png', 'icones/escudo.png', 'icones/grama.png', 'fontes/Barlow_500Medium.ttf', 'fontes/Barlow_600SemiBold.ttf', 'fontes/Barlow_700Bold.ttf', 'fontes/BarlowCondensed_700Bold.ttf'];
// O "?v=" impede que o servidor misture arquivos da versão anterior com os da nova.
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS.map((a) => new Request(`${a}?v=${CACHE}`, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('primeiro-toque-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) ?? fetch(e.request)));
});
