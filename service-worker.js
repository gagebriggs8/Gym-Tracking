const CACHE = 'fitness-v7.0.3';

self.addEventListener('install', event => {
    self.skipWaiting();
});

self.addEventListener('activate', event => {

    event.waitUntil(

        caches.keys().then(keys =>

            Promise.all(

                keys.map(key => {

                    if(key !== CACHE){
                        return caches.delete(key);
                    }

                })

            )

        )

    );

    self.clients.claim();

});

self.addEventListener('fetch', event => {

    event.respondWith(

        fetch(event.request)

        .catch(() => {

            return caches.match(
                event.request
            );

        })

    );

});