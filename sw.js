// 一炷：ネットが無くても開ける・座れるようにする仕組み（サービスワーカー）
// - ページ・guide.json・config.js：ネット優先・無い／遅いときは前回の控え
// - ガイドの声（audio/*.mp3）：最初に全部を控える（ネット無しの職員室でも声が出る）
// - 字（Google Fonts）：一度読めたものを控える
// 記録（localStorage）には触らない。
const CACHE = 'isshu-v6';
const PAGE = './';
const WAIT_MS = 3000;
const CORE = ['./guide.json', './config.js', './manifest.webmanifest'];
const OPTIONAL = ['./icon-192.png', './icon-512.png', './icon-maskable-512.png', './favicon-32.png', './apple-touch-icon.png'];
const AUDIO = [
  './audio/posture.mp3',
  './audio/close.mp3',
  './audio/close_short.mp3',
  './audio/kazoeru_intro.mp3',
  './audio/kazoeru_c1.mp3',
  './audio/kazoeru_c2.mp3',
  './audio/kazoeru_c3.mp3',
  './audio/kazoeru_c4.mp3',
  './audio/kazoeru_c5.mp3',
  './audio/kazoeru_c6.mp3',
  './audio/kazoeru_c7.mp3',
  './audio/kazoeru_c8.mp3',
  './audio/karada_intro.mp3',
  './audio/karada_c1.mp3',
  './audio/karada_c2.mp3',
  './audio/karada_c3.mp3',
  './audio/karada_c4.mp3',
  './audio/karada_c5.mp3',
  './audio/karada_c6.mp3',
  './audio/karada_c7.mp3',
  './audio/karada_c8.mp3',
  './audio/iki_intro.mp3',
  './audio/iki_c1.mp3',
  './audio/iki_c2.mp3',
  './audio/iki_c3.mp3',
  './audio/iki_c4.mp3',
  './audio/iki_c5.mp3',
  './audio/iki_c6.mp3',
  './audio/oto_intro.mp3',
  './audio/oto_c1.mp3',
  './audio/oto_c2.mp3',
  './audio/oto_c3.mp3',
  './audio/oto_c4.mp3',
  './audio/oto_c5.mp3',
  './audio/oto_c6.mp3',
  './audio/omoi_intro.mp3',
  './audio/omoi_c1.mp3',
  './audio/omoi_c2.mp3',
  './audio/omoi_c3.mp3',
  './audio/omoi_c4.mp3',
  './audio/omoi_c5.mp3',
  './audio/b/close.mp3',
  './audio/b/close_short.mp3',
  './audio/b/ground.mp3',
  './audio/b/iki_c1.mp3',
  './audio/b/iki_c2.mp3',
  './audio/b/iki_c3.mp3',
  './audio/b/iki_c4.mp3',
  './audio/b/iki_c5.mp3',
  './audio/b/iki_c6.mp3',
  './audio/b/iki_c7.mp3',
  './audio/b/iki_c8.mp3',
  './audio/b/iki_intro.mp3',
  './audio/b/karada_c1.mp3',
  './audio/b/karada_c10.mp3',
  './audio/b/karada_c11.mp3',
  './audio/b/karada_c2.mp3',
  './audio/b/karada_c3.mp3',
  './audio/b/karada_c4.mp3',
  './audio/b/karada_c5.mp3',
  './audio/b/karada_c6.mp3',
  './audio/b/karada_c7.mp3',
  './audio/b/karada_c8.mp3',
  './audio/b/karada_c9.mp3',
  './audio/b/karada_intro.mp3',
  './audio/b/kazoeru_c1.mp3',
  './audio/b/kazoeru_c10.mp3',
  './audio/b/kazoeru_c2.mp3',
  './audio/b/kazoeru_c3.mp3',
  './audio/b/kazoeru_c4.mp3',
  './audio/b/kazoeru_c5.mp3',
  './audio/b/kazoeru_c6.mp3',
  './audio/b/kazoeru_c7.mp3',
  './audio/b/kazoeru_c8.mp3',
  './audio/b/kazoeru_c9.mp3',
  './audio/b/kazoeru_intro.mp3',
  './audio/b/omoi_c1.mp3',
  './audio/b/omoi_c2.mp3',
  './audio/b/omoi_c3.mp3',
  './audio/b/omoi_c4.mp3',
  './audio/b/omoi_c5.mp3',
  './audio/b/omoi_c6.mp3',
  './audio/b/omoi_intro.mp3',
  './audio/b/oto_c1.mp3',
  './audio/b/oto_c2.mp3',
  './audio/b/oto_c3.mp3',
  './audio/b/oto_c4.mp3',
  './audio/b/oto_c5.mp3',
  './audio/b/oto_c6.mp3',
  './audio/b/oto_c7.mp3',
  './audio/b/oto_intro.mp3',
  './audio/b/posture.mp3'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(async (c) => {
    await c.addAll([new Request(PAGE, { cache: 'reload' }), ...CORE]);
    await Promise.all([...OPTIONAL, ...AUDIO].map((u) => c.add(u).catch(() => {})));   // 声はそろっていなくても入れる
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('isshu-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

function netFirst(req, key) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), WAIT_MS);
    fetch(req, { cache: 'no-cache' }).then((res) => {
      clearTimeout(timer);
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key || req, copy)); }
      resolve(res);
    }, (err) => { clearTimeout(timer); reject(err); });
  }).catch(() => caches.match(key || req, { ignoreSearch: true }).then((hit) => hit || Promise.reject(new Error('no cache'))));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate') {
    if (url.origin !== location.origin) return;
    e.respondWith(netFirst(req, PAGE).catch(() => new Response('<meta charset="utf-8"><p style="font:16px sans-serif;padding:24px">一度ネットにつないで開いてください。</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
    return;
  }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }))));
    return;
  }
  if (url.origin === location.origin && url.pathname.includes('/audio/')) {   // 声は控え優先（変わらないため）
    e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); } return res; })));
    return;
  }
  if (url.origin === location.origin) e.respondWith(netFirst(req).catch(() => fetch(req)));
});
