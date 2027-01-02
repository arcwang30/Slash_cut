/* 離線快取。自己的檔案：先抓最新版，斷線或 3 秒沒回應才用快取 (所以改完程式不必改版本號)。
   three.js 與字型：網址內容不會變，先用快取。新增程式檔時，記得加進 FILES。 */
const CACHE = 'slashcut-v54', CDN = 'slashcut-cdn-v1', THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const FILES = ['./', 'index.html', 'index3d.html', 'manifest.webmanifest', 'css/style.css', 'css/bronze.css', 'icons/icon-192.png', 'icons/icon-512.png', 'assets/team_logo.webp', 'assets/logo-zh.webp', 'assets/logo-ja.webp', 'assets/logo-en.webp', 'js/confirm.js', 'js/shears.js', 'js/wound.js', 'assets/stages.webp', 'assets/stages2.webp', 'assets/stage-lock.webp', 'assets/chap-bg.webp', 'assets/chap-face.webp', 'assets/chap-icon.webp', ...['caocao', 'ganning', 'guanyu', 'sunce', 'sunshang', 'xiahou', 'xiaoqiao', 'xuchu', 'yueying', 'zhangfei', 'zhangliao', 'zhaoyun', 'zhenji', 'zhouyu', 'zhuge'].map(f => `assets/face-${f}.webp`), ...['boss', 'crawl', 'opening', 'title', 'hub', 'battle', 'win', 'lose'].map(f => `assets/music/${f}.aac`),
  ...['config', 'art', 'audio', 'voice', 'game', 'ui', 'lang', 'options', 'decor', 'bosses2', 'bosses', 'bake', 'chars-more', 'wardrobe', 'moves', 'chars3d', 'finals', 'finals2', 'scene3d', 'boss', 'musou', 'album', 'pranks', 'texture', 'boss2', 'boss3', 'rooms', 'facility', 'pushcue', 'entrance', 'glint', 'blaze', 'photo', 'honor', 'achieve', 'ads', 'music', 'opening', 'crawl', 'movie', 'story', 'story-ja', 'story-en', 'story2', 'story2-ja', 'story2-en', 'taunt', 'feel', 'chapter', 'drama', 'tutorial', 'navbar', 'portrait', 'pwa'].map(f => `js/${f}.js`)];
const isCdn = u => /^https:\/\/(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//.test(u);

const keep = async url => { const c = await caches.open(CDN); if (await c.match(url, { ignoreVary: true })) return; const r = await fetch(url, { mode: 'cors', credentials: 'omit' }); if (r.ok) await c.put(url, r); };

self.addEventListener('install', e => e.waitUntil((async () => {
  await (await caches.open(CACHE)).addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await keep(THREE_URL); self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('slashcut-') && k !== CACHE && k !== CDN) await caches.delete(k);
  await self.clients.claim();
})()));
// 頁面回報第一次載入時用到的字型，補進快取
self.addEventListener('message', e => { if (e.data && Array.isArray(e.data.keep)) e.waitUntil(Promise.allSettled([THREE_URL, ...e.data.keep.filter(isCdn)].map(keep))); });

self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return;
  if (isCdn(q.url)) return e.respondWith((async () => { const hit = await caches.match(q.url, { ignoreVary: true }); if (hit) return hit; const r = await fetch(q); if (r.ok) { const c = await caches.open(CDN), copy = r.clone(); e.waitUntil(c.put(q.url, copy)); } return r; })());
  if (new URL(q.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), old = () => c.match(q, { ignoreSearch: true, ignoreVary: true });
    const net = fetch(q.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok && !r.redirected) { const copy = r.clone(); c.put(q.url.split('?')[0], copy); } return r; });
    e.waitUntil(net.catch(() => {}));
    try { return await Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))]); }
    catch (x) { return await old() || (q.mode === 'navigate' && await c.match('index.html')) || net; }
  })());
});
