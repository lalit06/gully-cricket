const CACHE='gully-v23.0';
const SDK=['https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js','https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js','https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png']);await Promise.allSettled(SDK.map(x=>c.add(x)));await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if((k.startsWith('gully-v19')||k.startsWith('gully-v20')||k.startsWith('gully-v21')||k.startsWith('gully-v22')||k.startsWith('gully-v23'))&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{const r=event.request;if(r.method!=='GET')return;const u=new URL(r.url);if(!SDK.includes(u.href)&&u.origin!==self.location.origin)return; if(!SDK.includes(u.href)&&!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 if(r.mode==='navigate'){event.respondWith(fetch(r).then(async res=>{if(res.ok){const c=await caches.open(CACHE);await c.put('./index.html',res.clone());}return res;}).catch(()=>caches.match('./index.html')));return;}
 event.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(async res=>{if(res.ok){const c=await caches.open(CACHE);await c.put(r,res.clone());}return res;})));
});
