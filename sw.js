/* TCA TIMER offline cache. Bump CACHE when the files change. */
var CACHE='tca-timer-2.19.2';
var FILES=["./", "index.html", "manifest.webmanifest", "logo.png", "sysdata.js", "about.js", "algs_cfop.js", "algs_roux.js", "algs_zb.js", "battle.js", "solver.js", "duel.js", "learn.js", "shop.js", "extras.js", "privacy.html", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png"];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(function(n){if(n.ok){var cp=n.clone();caches.open(CACHE).then(function(c){c.put(e.request,cp)})}return n}).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error())})}))});
