const V='c7d6650525',VIEJAS=["a8714b7d5d","8d96a337dc","b4b2f12786"],LISTA=["./","lista.js","app.css","app.js","audio/abre.m4a","audio/aire.m4a","audio/antes.m4a","audio/aviso.m4a","audio/c00.m4a","audio/c01.m4a","audio/c02.m4a","audio/c03.m4a","audio/c23.m4a","audio/f41.m4a","audio/f42.m4a","audio/falto.m4a","audio/final.m4a","audio/fuera.m4a","audio/golpes.m4a","audio/hola.m4a","audio/mama.m4a","audio/marcando.m4a","audio/nada.m4a","audio/noexiste.m4a","audio/ocupado.m4a","audio/respira.m4a","audio/timbre.m4a","audio/vamonos.m4a","audio/viento.m4a","datos.js","fuente/ico.woff2","ico/ajustes.png","ico/archivos.png","ico/banco.png","ico/calculadora.png","ico/calendario.png","ico/camara.png","ico/clima.png","ico/correo.png","ico/encontrar.png","ico/fotos.png","ico/grabadora.png","ico/linterna.png","ico/mapas.png","ico/mensajes.png","ico/notas.png","ico/recordatorios.png","ico/reloj.png","ico/safari.png","ico/salud.png","ico/sexto.png","ico/telefono.png","ico/whatsapp.png","ico/youtube.png","img/acta.jpg","img/altura.jpg","img/bascula-1.jpg","img/bascula-2.jpg","img/bloqueo.jpg","img/bosque-d.jpg","img/bosque-n.jpg","img/cascos.jpg","img/cuad1.jpg","img/cuad2.jpg","img/cuarto.jpg","img/diario.jpg","img/directorio.jpg","img/equipo.jpg","img/exped.jpg","img/fachada-noche-todos-teo.jpg","img/fachada-noche-todos.jpg","img/fachada.jpg","img/fondowa.png","img/inicio.jpg","img/libro.jpg","img/linternas-2.jpg","img/linternas-3.jpg","img/linternas-4.jpg","img/linternas-5.jpg","img/linternas-6.jpg","img/linternas-7.jpg","img/m_acta.jpg","img/m_altura.jpg","img/m_bascula-1.jpg","img/m_bascula-2.jpg","img/m_bosque-d.jpg","img/m_bosque-n.jpg","img/m_cascos.jpg","img/m_cuad1.jpg","img/m_cuad2.jpg","img/m_cuarto.jpg","img/m_diario.jpg","img/m_directorio.jpg","img/m_equipo.jpg","img/m_exped.jpg","img/m_fachada-noche-todos-teo.jpg","img/m_fachada-noche-todos.jpg","img/m_fachada.jpg","img/m_libro.jpg","img/m_linternas-2.jpg","img/m_linternas-3.jpg","img/m_linternas-4.jpg","img/m_linternas-5.jpg","img/m_linternas-6.jpg","img/m_linternas-7.jpg","img/m_pano.jpg","img/m_pasillo-v.jpg","img/m_pasillo.jpg","img/m_pastel-23.jpg","img/m_pastel-24.jpg","img/m_rayas.jpg","img/m_recibo.jpg","img/m_renta.jpg","img/m_sierra.jpg","img/m_taza.jpg","img/m_tortalista.jpg","img/m_tortas.jpg","img/mapa.jpg","img/pano.jpg","img/pasillo-v.jpg","img/pasillo.jpg","img/pastel-23.jpg","img/pastel-24.jpg","img/rayas.jpg","img/recibo.jpg","img/renta.jpg","img/sierra.jpg","img/taza.jpg","img/tortalista.jpg","img/tortas.jpg","manifest.webmanifest","video/canal.mp4","video/pasillo.mp4"];
const C='sexto-'+V;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(C),cola=[...LISTA];
  // Fotos, audios e iconos nunca cambian de contenido: se toman de la versión ya guardada y sólo se baja lo nuevo
  const previas=[];for(const k of await caches.keys())if(k.startsWith('sexto-')&&k!==C)previas.push(await caches.open(k));
  const copia=async u=>{if(!/^(img|audio|video)\//.test(u))return;for(const v of previas){const r=await v.match(u);if(r){await c.put(u,r);return 1}}};
  const baja=async u=>{const r=await fetch(u+'?v='+V,{cache:'reload'});if(!r.ok)return 0;if(u==='lista.js'&&!(await r.clone().text()).includes(V))return 0;await c.put(u,r);return 1};
  const uno=async()=>{while(cola.length){const u=cola.shift();if(await c.match(u)||await copia(u))continue;let ok=0;for(let i=0;i<4&&!ok;i++){try{ok=await baja(u)}catch(x){}if(!ok)await new Promise(r=>setTimeout(r,800*(i+1)))}if(!ok)throw new Error(u)}};
  await Promise.all([uno(),uno(),uno(),uno()]);await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  let vieja=0;for(const k of await caches.keys())if(k.startsWith('sexto-')&&k!==C){if(VIEJAS.includes(k.slice(6)))vieja=1;await caches.delete(k)}
  await self.clients.claim();
  // Las primeras versiones no sabían actualizarse solas: se les abre la nueva
  if(vieja)for(const w of await self.clients.matchAll({type:'window'}))w.navigate(w.url).catch(()=>{});
})()));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET'||!q.url.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(C);let r=await c.match(q,{ignoreSearch:true});if(!r&&q.mode==='navigate')r=await c.match('./');
    if(!r)return fetch(q);const g=q.headers.get('range');if(!g)return r;
    const b=await r.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(g)||[],a=+m[1]||0,z=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;
    return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream','Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}});
  })());
});
