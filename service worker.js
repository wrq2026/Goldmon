// 缓存名称和需要缓存的文件
const CACHE_NAME = 'gold-price-v3';
const CACHE_FILES = [
    '/index.html',
    '/manifest.json',
    '/icon.png'
];

// 安装阶段：缓存静态资源
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(CACHE_FILES))
            .then(() => self.skipWaiting())
    );
});

// 激活阶段：清理旧缓存
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.filter(name => name !== CACHE_NAME)
                    .map(name => caches.delete(name))
            );
        }).then(() => self.clients.claim())
    );
});

// 拦截请求：静态资源用缓存，接口请求走网络
self.addEventListener('fetch', (event) => {
    // 黄金价格接口不走缓存
    if (event.request.url.includes('goldprice.org')) {
        event.respondWith(fetch(event.request));
        return;
    }

    // 其他请求优先用缓存
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                return response || fetch(event.request);
            })
    );
});