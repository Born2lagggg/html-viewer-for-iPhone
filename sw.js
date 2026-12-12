/* HTML 查看器 · Service Worker
   仅用于“添加到主屏幕后离线打开”。页面本体是完全自包含的单文件，
   即使没有 SW 也能在联网时正常使用。
   更新站点内容时把 VERSION 加 1，即可让老用户拿到新版本。 */
const VERSION = 'v3';
const CACHE = 'html-viewer-' + VERSION;

// 预缓存应用外壳（相对 sw.js 所在目录，支持部署到子目录）
const PRECACHE = [
  './index.html',
  './manifest.webmanifest',
  './assets/icon-180.png',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return; // 只接管同源资源

  // 导航请求：网络优先，失败时回退到缓存的 index.html（离线启动）
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        if (fresh && fresh.ok) {
          const cache = await caches.open(CACHE);
          cache.put(request, fresh.clone()).catch(() => {});
        }
        return fresh;
      } catch (_) {
        const fallback = new URL('index.html', self.registration.scope).href;
        const cached = await caches.match(fallback, { ignoreSearch: true });
        return cached || Response.error();
      }
    })());
    return;
  }

  // 静态资源：缓存优先，后台更新
  event.respondWith((async () => {
    const cached = await caches.match(request, { ignoreSearch: true });
    const network = fetch(request).then((response) => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
      }
      return response;
    }).catch(() => null);
    return cached || (await network) || Response.error();
  })());
});
