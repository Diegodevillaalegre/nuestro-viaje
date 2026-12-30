// Guarda la página completa para usarla sin internet
const V='viaje-cfcbc56191',A=['./','./index.html','./manifest.webmanifest','./iconos/192.png','./iconos/512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('viaje-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 const inicio=/^(index\.html)?$/.test(u.pathname.slice(new URL(self.registration.scope).pathname.length));if(e.request.mode==='navigate'&&inicio){e.respondWith((async()=>{const c=await caches.open(V);try{const t=new AbortController(),i=setTimeout(()=>t.abort(),4000),r=await fetch(e.request,{signal:t.signal});clearTimeout(i);if(r.ok){c.put('./index.html',r.clone());return r}}catch{}return(await c.match('./index.html'))||(await caches.match('./'))||Response.error()})());return}
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
