// Офлайн. Страницата идва от мрежата, ако отговори до 4 с (така е винаги новата версия), иначе от кеша.
// Иконите и манифестът: от кеша, обновяват се отзад. Прогресът (api/) и version.txt не минават през кеша.
// cache: 'no-cache' пита сървъра всеки път (304, ако няма промяна), вместо браузърът да реши, че копието му е свежо.
const C = 'ski-a';
self.addEventListener('install', () => self.skipWaiting());
// нов sw.js на телефон със стар: отворената страница се презарежда веднага с новата версия
self.addEventListener('activate', e => e.waitUntil(caches.has(C).then(old => self.clients.claim().then(() => old &&
  self.clients.matchAll({type: 'window'}).then(cs => cs.forEach(c => c.navigate(c.url).catch(() => {})))))));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/') || u.pathname.endsWith('/version.txt')) return;
  const net = fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)) } return r });
  e.waitUntil(net.catch(() => {}));
  const cached = () => caches.match(e.request, {ignoreSearch: true});
  if (e.request.mode !== 'navigate') return e.respondWith(cached().then(h => h || net));
  e.respondWith(new Promise(res => {
    const slow = setTimeout(() => cached().then(h => h && res(h)), 4000);
    net.then(r => r.ok ? r : Promise.reject()).then(r => { clearTimeout(slow); res(r) }, () => cached().then(h => res(h || net)));
  }));
});
