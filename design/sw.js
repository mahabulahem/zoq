// يعمل البرنامج بلا إنترنت بعد أول فتح. الشبكة أولًا حتى تصل التحديثات فورًا.
const C="zoqzack-1";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./","manifest.webmanifest","zoqzack-180.png","zoqzack-512.png"])))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("zoqzack-")&&n!=C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const q=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request.mode=="navigate"?"./":e.request,q)))}return r}).catch(()=>caches.match(e.request.mode=="navigate"?"./":e.request).then(r=>r||Response.error())))});
