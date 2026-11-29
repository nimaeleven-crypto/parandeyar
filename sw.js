/* Service worker: app shell offline + runtime cache for fonts and the QR library. */
const VER='v48',SHELL='parandeyar-shell-'+VER,RUN='parandeyar-run';
const FILES=['./','./index.html','./manifest.webmanifest','././icon-192.png','././icon-512.png','././apple-touch-icon.png','./privacy.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('parandeyar-shell-')&&k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    /* network first for the page so updates arrive, cache as fallback; cache first for the rest */
    if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(SHELL).then(k=>k.put('./index.html',c));return x}).catch(()=>caches.match('./index.html')));return}
    e.respondWith(caches.match(r).then(m=>m||fetch(r)));return;
  }
  if(/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(u.host)){
    e.respondWith(caches.open(RUN).then(c=>c.match(r).then(m=>{const f=fetch(r).then(x=>{if(x&&(x.ok||x.type==='opaque'))c.put(r,x.clone());return x}).catch(()=>m);return m||f})));
  }
});
