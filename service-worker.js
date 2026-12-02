const CACHE='fitness-v7.0.3';
const FILES=[
'./',
'index.html',
'styles.css',
'app.js'
];

self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)));
});

self.addEventListener('fetch',e=>{
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
