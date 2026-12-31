importScripts('lista.js');
const C='sexto-'+VERSION;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(C),cola=[...LISTA];
  // Fotos, audios e iconos nunca cambian de contenido: se toman de la versión ya guardada y sólo se baja lo nuevo
  const previas=[];for(const k of await caches.keys())if(k.startsWith('sexto-')&&k!==C)previas.push(await caches.open(k));
  const copia=async u=>{if(!/^(img|audio|video)\//.test(u))return;for(const v of previas){const r=await v.match(u);if(r){await c.put(u,r);return 1}}};
  const uno=async()=>{while(cola.length){const u=cola.shift();if(await c.match(u)||await copia(u))continue;let ok=0;for(let i=0;i<4&&!ok;i++){try{const r=await fetch(u,{cache:'no-cache'});if(r.ok){await c.put(u,r);ok=1}}catch(x){}if(!ok)await new Promise(r=>setTimeout(r,800*(i+1)))}if(!ok)throw new Error(u)}};
  await Promise.all([uno(),uno(),uno(),uno()]);await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('sexto-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET'||!q.url.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(C);let r=await c.match(q,{ignoreSearch:true});if(!r&&q.mode==='navigate')r=await c.match('./');
    if(!r)return fetch(q);const g=q.headers.get('range');if(!g)return r;
    const b=await r.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(g)||[],a=+m[1]||0,z=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;
    return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream','Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}});
  })());
});
