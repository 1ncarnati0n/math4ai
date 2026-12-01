// 서비스 워커: 같은 출처의 GET 요청을 네트워크 우선으로 받고, 실패하면 캐시로 응답한다.
// 네트워크 우선이라 콘텐츠를 고치면 온라인에서는 바로 반영되고, 오프라인에서는 마지막으로 본 버전이 뜬다.
const CACHE = 'math4ai-v5';
const PRECACHE = ['./', 'index.html', 'lesson.html', 'unit.html', 'css/base.css', 'css/viz.css',
  'vendor/katex/katex.min.css', 'vendor/katex/katex.min.js', 'vendor/katex/auto-render.min.js',
  'vendor/three/three.module.min.js', 'vendor/three/OrbitControls.js', 'manifest.webmanifest', 'icon.svg',
  'vendor/fonts/Geist-Variable.woff2', 'vendor/fonts/GeistMono-Variable.woff2', 'vendor/fonts/PretendardVariable.woff2', 'vendor/fonts/MaruBuri-Regular.woff2', 'vendor/fonts/MaruBuri-SemiBold.woff2', 'vendor/fonts/MaruBuri-Bold.woff2',
  'js/core/theme.js', 'js/viz/palette.js', 'js/practice/check.js', 'js/lesson-cards.js',
  'course.html', 'js/course-page.js', 'js/dashboard.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: url.pathname.endsWith('.html') }))
  );
});
