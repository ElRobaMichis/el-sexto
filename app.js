'use strict';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const ic=(n,e='')=>`<i class="ic" aria-hidden="true"${e?` style="${e}"`:''}>${String.fromCharCode(ICO[n]||0xE000)}</i>`;
const espera=ms=>new Promise(r=>setTimeout(r,ms));
const mm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const instalada=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
// iOS le da a la app instalada una altura más corta que la pantalla: se usa la real para que no quede una franja negra abajo
const llena=()=>{if(navigator.standalone!==true)return;const r=document.documentElement,h=innerHeight,p=Math.max(screen.height,screen.width);r.classList.add('inst');r.style.setProperty('--alto',innerWidth<h&&p>h&&p-h<=120?p+'px':h+'px')};
llena();addEventListener('resize',llena);addEventListener('pageshow',llena);addEventListener('orientationchange',()=>setTimeout(llena,350));document.addEventListener('visibilitychange',llena);
const iphone=/iPhone|iPod|iPad/.test(navigator.userAgent);
/* ---------- estado ---------- */
const VACIO={fase:0,n:0,cap:0,lis:0,ab:{},leido:{},viva:[],vist:0,ext:[],pend:{},swap:0,reloj:0,fin:{},tema:'osc',pista:{},toque:null,fam:0,antes:0,todos:0,gol:0,borr:0};
let E;try{E=Object.assign({},JSON.parse(JSON.stringify(VACIO)),JSON.parse(localStorage.sexto||'{}'))}catch(e){E=JSON.parse(JSON.stringify(VACIO))}
E.viva.forEach(x=>{if(ACLARA.has(x.t))x.t=ACLARA.get(x.t)});
const guarda=()=>{try{localStorage.sexto=JSON.stringify(E)}catch(e){}};
const FO=Object.fromEntries([...FOTOS,...OCULTAS,...FAMILIA].map(f=>[f[0],f]));
const chat=id=>CHATS.find(c=>c.id===id);
const img=(n,m)=>`img/${m?'m_':''}${n.replace('v:luces','pasillo-v')}.jpg`;
/* Desde que Abril está por salir, él cambia de lugar los nombres de Teo y Nico */
const cruz=id=>E.swap&&!E.todos?({teo:'nico',nico:'teo'})[id]||id:id;
const nombre=id=>id==='grupo'?'Nadie Entra 🔦':id==='desconocido'?'Teo':GENTE[cruz(id)][0];
const avatar=(id,s=52)=>{const a=AV[cruz(id)];return a?`<img class="av" src="${img(a,1)}" alt="" style="width:${s}px;height:${s}px">`:`<span class="av" style="width:${s}px;height:${s}px;font-size:${s*.42}px">${(nombre(id)||'?')[0]}</span>`};
const che=()=>ic('chevron_right').replace('class="ic"','class="ic che"');

/* ---------- reloj del teléfono: detenido a las 3:33; al final corre de 1:39 a 1:46 ---------- */
const VEL=15e3,LARGO=80e3;
function minuto(){if(!E.reloj)return null;const s=Date.now()-E.reloj;if(s<VEL*4)return 39+Math.floor(s/VEL);if(s<VEL*4+LARGO)return 43;return 44+Math.floor((s-VEL*4-LARGO)/VEL)}
const horaTel=()=>{const m=minuto();return m===null?(E.todos?'3:34':'3:33'):'1:'+m};
function late(){
  const m=minuto(),r=$('#reloj2'),b=$('#bloqueo .ho');if(b&&b.textContent!==horaTel())b.textContent=horaTel();$('#estado b').textContent=horaTel();
  const ver=m!==null&&!$('#llam')&&!$('#negro')&&$('#bloqueo').classList.contains('nv');r.classList.toggle('nv',!ver);$('#tel').classList.toggle('anda',ver);
  if(m===null)return;r.innerHTML=ic('clock_fill')+'1:'+m;r.classList.toggle('ya',m===43);const g=$('#relojApp');if(g)g.textContent='1:'+m;
  if(m>45&&!$('#llam')){E.reloj=0;guarda();dice(['Se nos pasó la hora en que llegó. Puedo regresar el reloj otra vez.','Cuando quieras empezar, escribe: ya']);r.classList.add('nv');$('#tel').classList.remove('anda')}
}
setInterval(late,500);

/* ---------- navegación ---------- */
let pila=[],appAct=null,ocupado=0;
function vista(h,o={}){
  const v=document.createElement('section');v.className='vista '+(o.c||'')+(o.modal?' modal':'');v.innerHTML=h;v._o=o;
  const ant=pila[pila.length-1];$('#app').append(v);pila.push(v);
  if(ant){cierraTec();v.classList.add('der');v.offsetWidth;v.classList.remove('der');if(!o.modal)ant.classList.add('izq')}
  o.al&&o.al(v);return v;
}
function volver(){
  if(ocupado)return;if(pila.length<2)return inicio();cierraTec();
  const v=pila.pop(),a=pila[pila.length-1];v.classList.add('der');a.classList.remove('izq');v._o.fuera&&v._o.fuera(v);a._o.vuelve&&a._o.vuelve(a);setTimeout(()=>v.remove(),360);
}
const btn=(i,a,v='',c='')=>`<button class="bo vi ${c}" data-a="${a||'nada'}" data-v="${v}" aria-label="${i}">${i.split(' ').map(x=>ic(x)).join('')}</button>`;
const cab=(t='',o={})=>`<header class="cab">${o.raiz?'':btn(o.x?'xmark':'chevron_left','volver')}<h1>${t}</h1>${o.d||(o.raiz?'':'<span class="bo vac"></span>')}</header>`;
const tabs=(L,on,acc,bus)=>`<nav class="tabs ${bus?'cb2':''}"><div class="vi">${L.map(t=>`<button data-a="${acc}" data-v="${t[0]}" class="${t[0]===on?'on':''}">${ic(t[1])}<span>${t[2]}</span></button>`).join('')}</div>${bus?`<button class="vi" data-a="nada" aria-label="Buscar">${ic('search')}</button>`:''}</nav>`;
const pieBus=(b,izq='')=>`<div class="pbus">${izq}<div class="ca vi">${ic('search')}Buscar${ic('mic_fill').replace('class="ic"','class="ic m"')}</div>${b||''}</div>`;
function abrirApp(id,el){
  if(ocupado)return;const r=(el&&$('img',el)||$('#tel')).getBoundingClientRect(),t=$('#tel').getBoundingClientRect(),a=$('#app');
  a.style.setProperty('--ox',r.left+r.width/2-t.left+'px');a.style.setProperty('--oy',r.top+r.height/2-t.top+'px');
  pausar();cierraTec();a.innerHTML='';a.className='capa';pila=[];appAct=id;$('#tel').dataset.app=id;$('#inicio').classList.add('lejos');APPS[id].abre();tinta();
}
function inicio(){
  $$('.vel').forEach(x=>x.remove());$('#clave')?.remove();cierraTec();if(!appAct)return;pausar();const a=$('#app');a.classList.add('cierra');appAct=null;$('#tel').dataset.app='';ocupado=1;$('#inicio').classList.remove('lejos');pintaInicio();tinta();
  setTimeout(()=>{a.className='capa nv';a.innerHTML='';pila=[];ocupado=0},260);
}
function tinta(){$('#estado').classList.toggle('osc',(E.tema==='claro'&&!!appAct&&!['clima','camara','calculadora'].includes(appAct))||appAct==='safari'&&0)}
const tema=()=>{$('#tel').classList.toggle('claro',E.tema==='claro');$('#tel').classList.toggle('osc2',E.tema!=='claro');tinta()};

/* ---------- alertas, hojas, avisos ---------- */
function alerta(t,m,bs=[['Aceptar']]){
  const v=document.createElement('div');v.className='vel';v.innerHTML=`<div class="ale vi" role="alertdialog"><div><b class="h">${t}</b>${m||''}</div><footer class="${bs.length>2?'v':''}">${bs.map((b,i)=>`<button data-i="${i}" class="${b[2]?'ro':''}">${b[0]}</button>`).join('')}</footer></div>`;
  v.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;e.stopPropagation();v.remove();const f=bs[b.dataset.i][1];f&&f()};$('#tel').append(v);return v;
}
function hoja(h){const v=document.createElement('div');v.className='vel ab';v.innerHTML=`<div class="hoja vi">${h}</div>`;v.onclick=e=>{if(e.target===v||e.target.closest('.cer')){e.stopPropagation();v.remove()}};$('#tel').append(v);return v}
let tb;function banner(app,t,m,fn){
  const b=$('#banner');b.innerHTML=`<button class="aviso vi"><img src="ico/${app}.png" alt=""><div><b><span>${t}</span><em>ahora</em></b><p>${m}</p></div></button>`;b.classList.add('si');clearTimeout(tb);
  b.firstChild.onclick=e=>{e.stopPropagation();b.classList.remove('si');fn&&fn()};tb=setTimeout(()=>b.classList.remove('si'),5600);suelta('aviso');
}
const LET=['','A B C','D E F','G H I','J K L','M N O','P Q R S','T U V','W X Y Z'];
const nk=(ex='')=>[1,2,3,4,5,6,7,8,9].map((n,i)=>`<button data-n="${n}">${n}<small>${LET[i]}</small></button>`).join('')+ex;
function pideClave(k,fn){
  if(E.ab[k])return fn();const [t,p,ok]=CANDADO[k],c=document.createElement('div');c.id='clave';c.className='capa';let s='';
  c.innerHTML=`<h3>${t}</h3><p>${p}</p><div class="pun">${'<i></i>'.repeat(ok.length)}</div><div class="nk">${nk(`<span></span><button data-n="0">0<small></small></button><button class="pl" data-n="x">Cancelar</button>`)}</div>`;
  const pinta=()=>{$$('.pun i',c).forEach((x,i)=>x.classList.toggle('p',i<s.length));$('.pl',c).textContent=s?'Borrar':'Cancelar'};
  c.onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;e.stopPropagation();const n=b.dataset.n;
    if(n==='x'){if(s){s=s.slice(0,-1);pinta()}else c.remove();return}
    if(s.length>=ok.length)return;s+=n;pinta();
    if(s.length===ok.length)setTimeout(()=>{if(s===ok){c.remove();E.ab[k]=1;guarda();fn()}else{$('.pun',c).classList.add('mal');setTimeout(()=>{s='';pinta();$('.pun',c).classList.remove('mal')},420)}},130)};
  $('#tel').append(c);
}

/* ---------- audio: dos reproductores que se activan con el primer toque ---------- */
const VOZ=new Audio(),EFE=new Audio(),AIR=new Audio();[VOZ,EFE,AIR].forEach(a=>{a.preload='auto';a.setAttribute('playsinline','')});
const sonidos={};let activo=0;
function activa(){if(activo)return;activo=1;[VOZ,EFE,AIR].forEach(a=>{if(!a.paused)return;a.src='audio/nada.m4a';a.play().catch(e=>{if(e.name==='NotAllowedError')activo=0})})}
const carga=L=>L.forEach(n=>sonidos[n]||fetch(`audio/${n}.m4a`).then(r=>r.blob()).then(b=>sonidos[n]=URL.createObjectURL(new Blob([b],{type:'audio/mp4'}))).catch(()=>{}));
const pon=(a,n,vuelta=0,vol=1)=>{a.onended=a.ontimeupdate=null;a.loop=!!vuelta;const l=`audio/${n}.m4a`;a.onerror=()=>{if(a.src.startsWith('blob:')){delete sonidos[n];a.src=l;a.play().catch(()=>{})}};a.src=sonidos[n]||l;a.volume=vol;return a.play().catch(()=>{})};
const suelta=n=>activo&&pon(EFE,n);
const calla=()=>[VOZ,EFE,AIR].forEach(a=>{a.onended=a.ontimeupdate=null;a.pause()});
let au=null;function pausar(){if(au){VOZ.pause();au.fin();au=null}$$('#app video').forEach(v=>v.pause())}
const onda=(id,n)=>{const s=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%997;return Array.from({length:n},(_,i)=>{const v=Math.abs(Math.sin(i*1.93+s)*Math.sin(i*.41+s*.7)*.75+Math.sin(i*5.1+s*3)*.35);return`<i style="height:${Math.round(12+Math.min(1,v)*86)}%"></i>`}).join('')};
const repro=(id,s,n=40)=>`<div class="repr" data-au="${id}" data-s="${s}"><button data-a="suena" aria-label="Reproducir">${ic('play_fill')}</button><div class="on2">${onda(id,n)}</div><time>${mm(s)}</time></div>`;
function suenaR(_,el){
  const r=el.closest('.repr'),id=r.dataset.au;if(au&&au.r===r){pausar();return}pausar();activa();
  const b=$$('.on2 i',r),t=$('time',r),bt=$('button',r),fin=()=>{bt.innerHTML=ic('play_fill');b.forEach(x=>x.classList.remove('p'));t.textContent=mm(+r.dataset.s)};
  pon(VOZ,id);VOZ.ontimeupdate=()=>{const k=VOZ.currentTime/(VOZ.duration||r.dataset.s);b.forEach((x,i)=>x.classList.toggle('p',i/b.length<k));t.textContent=mm(VOZ.currentTime)};VOZ.onended=()=>{fin();au=null};
  au={r,fin};bt.innerHTML=ic('pause_fill');
}
const transcribe=(_,el)=>{const t=el.nextElementSibling;t.classList.toggle('nv');el.textContent=t.classList.contains('nv')?'Ver transcripción':'Ocultar transcripción'};

/* ---------- inicio y bloqueo ---------- */
const nl=c=>(E.leido[c.id]?0:c.nl)+E.ext.filter(x=>x.c===c.id&&!x.v&&!x.y).length;
const REJ=['fotos','notas','grabadora','salud','archivos','encontrar','calendario','reloj','youtube','banco','calculadora','mapas','mensajes','correo','recordatorios','ajustes'],DOCK=['telefono','whatsapp','safari','camara'];
const insignia=id=>({whatsapp:CHATS.reduce((a,c)=>a+nl(c),0),notas:E.viva.length>E.vist?1:0,grabadora:E.cap>=4&&!E.gol?1:0,correo:E.leido.correo?0:3,mensajes:E.leido.sms?0:1,recordatorios:2})[id]||0;
const icono=id=>{const n=insignia(id);return`<button class="app" data-a="app" data-v="${id}" aria-label="${APPS[id].n}"><img src="ico/${id}.png" alt="">${n?`<em>${n}</em>`:''}<span>${APPS[id].n}</span></button>`};
function pintaInicio(){
  $('#inicio').innerHTML=`<div class="wid"><div><button class="wcli" data-a="app" data-v="clima"><small class="una">Monte Claro</small><strong>2°</strong>${ic('cloud_fog_fill')}<span>Niebla<br>Máx.: 9° Mín.: −1°</span></button><span class="et">Clima</span></div><div><button class="wcal" data-a="app" data-v="calendario"><small>DOMINGO</small><strong>18</strong><div class="ev"><span class="una" style="display:block">Regreso y dormir</span><em>12:00</em></div></button><span class="et">Calendario</span></div></div><div class="rej">${REJ.map(icono).join('')}</div><button class="bqs vi" data-a="busca">${ic('search')}Buscar</button><div class="dock vi">${DOCK.map(icono).join('')}</div>`;
}
const aviso=(a,c='')=>`<div class="aviso vi ${c}"><img src="ico/${a[0]}.png" alt=""><div><b><span>${a[1]}</span><em>${a[3]}</em></b><p>${a[2]}</p></div></div>`;
function pintaBloqueo(){
  let A;if(E.todos)A=[];else{A=[['whatsapp',nombre('teo'),'Abril','3:33'],['whatsapp','Mamá','Yo sólo tengo un hijo, se llama Mateo.','3:27'],['whatsapp','Sol','No conozco a ninguna Abril. Es muy tarde, buenas noches','3:21']];
    if(E.viva.length>E.vist)A.push(['notas','Notas',`Hay cambios en «${NOTAS[0].t}».`,'ahora'])}
  $('#bloqueo').innerHTML=`<div class="fe">domingo, 18 de enero</div><div class="ho">${horaTel()}</div><div id="avisos">${A.map(a=>aviso(a)).join('')}</div><div class="pie"><button class="r vi" data-a="linterna" aria-label="Linterna"><img src="ico/linterna.png" alt=""></button><button id="abrir" data-a="desbloquea">Desliza para abrir</button><span class="r vi">${ic('camera_fill')}</span></div>`;
}
const linterna=()=>{const b=$('#bloqueo');b.classList.toggle('luz');$('.pie .r').classList.toggle('on')};
const desbloquea=()=>{$('#bloqueo').classList.add('fuera');setTimeout(()=>{$('#bloqueo').classList.add('nv');if(E.fase===3){E.fase=4;guarda();mision()}},430);$('#toque').classList.remove('nv')};
const bloquea=()=>{inicio();pintaBloqueo();const b=$('#bloqueo');b.classList.remove('nv','luz');b.offsetWidth;b.classList.remove('fuera');$('#toque').classList.add('nv')};

/* ---------- teclado ---------- */
let TEC=null;const FILAS={a:['qwertyuiop','asdfghjklñ','zxcvbnm'],n:['1234567890','-/:;()$&@"','.,?¿!¡']},ACEN={a:'á',e:'é',i:'í',o:'ó',u:'ú',n:'ñ'};
function abreTec(v,o){ // o: {al:texto=>, envia:texto=>, env}
  cierraTec();const t=document.createElement('div');t.id='tecla';TEC={v,o,s:'',m:'a',may:1,t};v.classList.add('contec');v.append(t);pintaTec();
  let act=null,tm;const suel=()=>{clearTimeout(tm);if(act){act.classList.remove('p');act=null}};
  t.onpointerdown=e=>{const b=e.target.closest('[data-k]');if(!b)return;e.preventDefault();suel();act=b;b.classList.add('p');const k=b.dataset.k;teclaK(k);
    if(k==='⌫')tm=setTimeout(function r(){if(act&&TEC){teclaK('⌫');tm=setTimeout(r,70)}},420);else if(ACEN[k.toLowerCase()]&&k.length===1)tm=setTimeout(()=>{if(TEC){const a=ACEN[k.toLowerCase()];TEC.s=TEC.s.slice(0,-1)+(k===k.toLowerCase()?a:a.toUpperCase());TEC.o.al(TEC.s)}},480)};
  t.onpointerup=t.onpointercancel=t.onpointerleave=suel;t.onclick=e=>e.stopPropagation();o.al('');
}
function pintaTec(){
  const {m,may,t,o}=TEC,K=k=>`<div class="te" data-k="${may&&m==='a'?k.toUpperCase():k}">${may&&m==='a'?k.toUpperCase():k}</div>`,F=FILAS[m];
  t.innerHTML=`<div class="tr sj">${[...F[0]].map(K).join('')}</div><div class="tr sj">${[...F[1]].map(K).join('')}</div><div class="tr"><div class="te f ${may&&m==='a'?'es':''}" data-k="${m==='a'?'⇧':'#+'}">${m==='a'?ic(may?'shift_fill':'shift'):'#+='}</div>${[...F[2]].map(K).join('')}<div class="te f" data-k="⌫">${ic('delete_left')}</div></div><div class="tr" style="margin-bottom:6px"><div class="te k2" data-k="123">${m==='a'?'123':'ABC'}</div><div class="te es" data-k=" ">espacio</div><div class="te k2 ok" data-k="↵">${o.env||'intro'}</div></div><div class="tb2">${ic('smiley')}${ic('mic_fill')}</div>`;
}
function teclaK(k){
  const T=TEC;if(!T)return;if(k==='⇧'){T.may=!T.may;return pintaTec()}if(k==='123'){T.m=T.m==='a'?'n':'a';return pintaTec()}if(k==='#+')return;
  if(k==='↵'){const s=T.s.trim();if(!s)return;T.s='';T.may=1;T.m='a';pintaTec();T.o.al('');T.o.envia(s);return}
  if(k==='⌫')T.s=T.s.slice(0,-1);else if(T.s.length<140)T.s+=k;
  const may=!T.s||/[.?!]\s$/.test(T.s);if(may!==T.may&&T.m==='a'){T.may=may;pintaTec()}T.o.al(T.s);
}
function cierraTec(){if(TEC){TEC.t.remove();TEC.v.classList.remove('contec');const f=TEC.o.cierra;TEC=null;f&&f()}}

/* ---------- la nota de Abril: capítulos ---------- */
const nota=()=>$('.vista.viva');
function dice(L,app){L.forEach(t=>E.viva.push({t}));guarda();const v=nota();if(v)escribe(v);else{const lk=!$('#bloqueo').classList.contains('nv');if(lk)pintaBloqueo();else if(!appAct)pintaInicio();if(!lk&&!$('#negro')&&!$('#llam'))banner('notas','Notas',`Abril está escribiendo en «${NOTAS[0].t}».`,()=>{abrirApp('notas');abreNota('viva')})}}
const parr=x=>`<p class="${x.y?'y':''}">${x.t}</p>`;
let escri=0;
async function escribe(v){
  if(escri)return;escri=1;const c=$('.nt',v),s=$('.sc',v);
  while(E.vist<E.viva.length&&v.isConnected){
    const x=E.viva[E.vist],p=document.createElement('p');p.className=x.y?'y':'';c.append(p);
    if(x.y||v._rap)p.textContent=x.t;else{await espera(rapido?1:520);const T=[...x.t];let i=0;while(i<T.length&&v.isConnected&&!v._rap){p.textContent+=T[i++];if(i%14===0)s.scrollTop=s.scrollHeight;await espera(rapido?0:/[.,?]/.test(T[i-1])?230:26)}p.textContent=x.t}
    if(!v.isConnected&&!x.y)break;E.vist++;guarda();s.scrollTop=s.scrollHeight;
  }
  escri=0;v._rap=0;if(v.isConnected){$('.viv span',v).textContent='Abril está conectada desde su iPad'}
}
let rapido=0;
function capitulo(n){E.cap=n;E.lis=0;guarda();dice(CAP[n].di)}
const limpia=s=>{s=s.trim().replace(/[.!¡¿?»"]+$/,'').replace(/^[¿¡"«]+/,'').trim();let a;do{a=s;s=s.replace(/^(creo que|yo creo que|me parece que|a|como|eran?|fue|fueron|éramos|eramos|eran|son|somos|es|está|esta|estás|estas|entraron|entraban|entramos|en|el|cuarto|habitación|habitacion|número|numero|al|marca|que|no iba)\s+(?=\S)/i,'')}while(s!==a);return s};
function responde(s){
  E.viva.push({y:1,t:s.replace(/</g,'&lt;')});guarda();const v=nota();if(v)v._rap=E.vist<E.viva.length-1?1:0;const t=limpia(s),c=CAP[E.cap];
  const an=()=>{
    if(E.todos)return dice(['Ya estoy en mi casa. Gracias por contarme.']);
    if(/^(ayuda|pista|no s[eé]|help)/i.test(t))return dice(['No te preocupes. Toca el botón flotante y pide una pista.']);
    if(E.lis){ // ya sólo falta la llamada
      if(E.reloj)return dice([minuto()===43?'¡Ya es la 1:43! Marca ahora al 555 0307.':'Espera a que den la 1:43 y marca al 555 0307 desde la app Teléfono.']);
      if(/^ya\b|empe|list|^s[ií]\b|vamos/i.test(t)){E.reloj=Date.now();guarda();late();carga(['aire','final','f42','f41','abre','marcando','vamonos','mama','falto']);return dice(['Va. Es la 1:39. El reloj corre más rápido aquí.','En cuanto den la 1:43, marca al 555 0307 desde la app Teléfono.'])}
      return dice(['Cuando quieras empezar, escribe: ya'])}
    if(c.ok.test(t)&&!(E.cap===1&&/\d\d|:/.test(t)))return logra();
    const m=c.mal.find(m=>m[0].test(t));dice([m?m[1]:c.otra]);
  };
  if(v)escribe(v);setTimeout(an,rapido?5:700);
}
function logra(){
  const n=E.cap;dice(CAP[n].bien);
  if(n===1)programa('t1',26e3);if(n===2)programa('t2',22e3);if(n===3){programa('t3',14e3);programa('v3',60e3)}if(n===4){E.swap=1;programa('t4',16e3);programa('v4',70e3)}
  if(n<5){E.cap=n+1;guarda();dice(CAP[n+1].di);if(n===3)setTimeout(()=>banner('grabadora','Notas de Voz','Se guardó una grabación nueva.',()=>abrirApp('grabadora')),rapido?1:24e3)}else{E.lis=1;guarda()}
}
const FRG=()=>`<div class="viv"><i></i><span>Abril está escribiendo…</span></div>`;
function abreNota(id){$('#banner').classList.remove('si');
  const n=NOTAS.find(x=>x.id===id);if(n.l&&!E.ab.nota)return pideClave('nota',()=>{refresca();abreNota(id)});
  const d=btn('square_arrow_up ellipsis','masNota',id,'d2');
  if(id!=='viva')return vista(cab('',{d})+`<div class="sc"><div class="nt"><time>${n.f}</time><h2>${n.t}</h2>${n.c}</div></div>`,{c:'no pl'});
  const v=vista(cab('',{d})+`<div class="sc"><div class="nt"><time>domingo, 18 de enero</time><h2>${n.t}</h2></div></div><div class="pde"><button class="ca vi" data-a="escNota"><p>Responde a Abril</p></button><button class="bo vi az" data-a="mandaNota" aria-label="Enviar">${ic('arrow_up')}</button></div>`,{c:'no pl viva',vuelve:0,al:v=>{
    const c=$('.nt',v);$('.sc',v).insertAdjacentHTML('afterbegin',FRG());E.viva.slice(0,E.vist).forEach(x=>c.insertAdjacentHTML('beforeend',parr(x)));$('.sc',v).style.paddingBottom='14px';
    c.onclick=()=>{if(escri)v._rap=1};const s=$('.sc',v);requestAnimationFrame(()=>s.scrollTop=s.scrollHeight);if(E.vist<E.viva.length)setTimeout(()=>escribe(v),rapido?1:480);else $('.viv span',v).textContent='Abril está conectada desde su iPad'}});
  return v;
}
function escNota(){const v=nota();if(!v||TEC)return;const c=$('.pde .ca',v);abreTec(v,{env:'enviar',al:s=>{c.classList.toggle('es',!!s);c.innerHTML=`<p>${s.replace(/</g,'&lt;')}<span class="cur"></span></p>`},envia:s=>responde(s),cierra:()=>{c.classList.remove('es');c.innerHTML='<p>Responde a Abril</p>'}});const s=$('.sc',v);setTimeout(()=>s.scrollTop=s.scrollHeight,60)}
function mandaNota(){if(!TEC)return escNota();teclaK('↵')}
function masNota(id){hoja(`<h3>${NOTAS.find(n=>n.id===id).t}</h3><button class="fila cer" style="padding:10px 4px">${ic('pin_fill')}<div class="x">Fijar nota</div></button><button class="fila cer" data-bo="1" style="padding:10px 4px;color:var(--ro)">${ic('trash')}<div class="x">Eliminar nota</div></button>`).addEventListener('click',e=>{if(e.target.closest('[data-bo]'))borraNota(id)},true)}
function borraNota(id){if(id!=='viva'||E.todos)return alerta('No se puede eliminar','Esta nota está compartida con el iPad de Abril y sólo se puede borrar desde ahí.');
  alerta('¿Eliminar la nota?','Abril ya no podrá escribirte. '+nombre('teo')+' te pidió que lo hicieras.',[['Eliminar',()=>final('amigo'),1],['Cancelar']])}

/* ---------- mensajes en vivo ---------- */
const T0=()=>horaTel();
function entrega(id,L){L.forEach(m=>E.ext.push(typeof m==='string'?{c:id,t:m,h:T0()}:{c:id,...m,i:m.i==='LINTERNAS'?'linternas-'+Math.min(7,Math.max(2,E.n)):m.i,h:T0()}));guarda()}
const TIM={};
function programa(k,ms){E.pend[k]=1;guarda();clearTimeout(TIM[k]);TIM[k]=setTimeout(()=>llega(k),rapido?20:ms)}
async function llega(k){
  if(!E.pend[k]||E.todos)return;if($('#llam')||$('#negro')||!$('#bloqueo').classList.contains('nv')&&0){TIM[k]=setTimeout(()=>llega(k),6e3);return}
  delete E.pend[k];const [id,L]=VIVO[k];const antes=E.ext.length;entrega(id,L);const nue=E.ext.slice(antes);avisaMsg(id,nue);
}
function avisaMsg(id,nue){
  const v=$(`.wfo[data-id="${id}"]`),u=nue[nue.length-1];
  if(v&&v===pila[pila.length-1]){nue.forEach(x=>x.v=1);guarda();pintaChat(v,chat(id));suelta('aviso')}
  else{const l=$('#lista');if(l)l.innerHTML=listaChats();if(!$('#bloqueo').classList.contains('nv')){$('#avisos').insertAdjacentHTML('beforeend',aviso(['whatsapp',nombre(id),u.t||'Foto','ahora'],'nue'));suelta('aviso')}else if(!$('#negro')&&!$('#llam'))banner('whatsapp',nombre(id),u.t||'Foto',()=>{abrirApp('whatsapp');abreChat(id)});if(!appAct)pintaInicio()}
}
/* ---------- WhatsApp ---------- */
const COL={sol:'#e58f8a',memo:'#7fc6f2',nico:'#d8b45c',vale:'#a6a3f0',teo:'#9aa5a8'};
const men=c=>{const x=E.ext.filter(e=>e.c===c.id);return x.length?[...c.m,{d:'Hoy'},...x]:c.m};
const orden=()=>[...CHATS].sort((a,b)=>{const p=c=>{let k=-1;E.ext.forEach((e,i)=>{if(e.c===c.id)k=i});return k};return p(b)-p(a)||CHATS.indexOf(a)-CHATS.indexOf(b)});
const previo=c=>{const u=[...men(c)].reverse().find(x=>!x.d);if(u.s)return u.s;return(u.y?'Tú: ':u.q?u.q+': ':'')+(u.i&&!u.t?'📷 Foto':u.a?'🎤 Mensaje de voz':u.t)};
const listaChats=()=>orden().map(c=>{const n=nl(c),e=E.ext.filter(x=>x.c===c.id).pop();return`<button class="ch" data-a="chat" data-v="${c.id}">${avatar(c.id,56)}<div class="cu2"><div class="l1 ${n?'n':''}"><b class="una">${nombre(c.id)}</b><time>${e?e.h:c.f}</time></div><div class="l2"><span class="dos">${previo(c)}</span>${n?`<em>${n}</em>`:''}</div></div></button>`}).join('');
function burbuja(x,p){
  if(x.d)return`<div class="dia">${x.d}</div>`;if(x.s)return`<div class="dia">${x.s}</div>`;
  const j=!p||p.d||!!p.y!==!!x.y||p.q!==x.q,q=x.q&&j?`<span class="qn" style="color:${COL[x.q.toLowerCase()]}">${x.q}</span>`:'';
  const h=`<span class="hh">${x.h}${x.y?ic(x.g?'checkmark_alt':'checkmark_2').replace('class="ic"',`class="ic ${x.g?'g':''}"`):''}</span>`,k=`gl ${x.y?'y':''} ${j?'j':''}`;
  if(x.i)return`<div class="${k} fo" style="--ar:${/tortalista/.test(x.i)?.75:1.33}">${q}<button data-a="foto1" data-v="${x.i}" style="display:block;width:100%"><img src="${img(x.i)}" alt="Foto"></button>${h}</div>`;
  if(x.a)return`<div class="${k}" style="width:80%">${repro(x.a,x.sg,24)}<button class="trb" data-a="transcribe">Ver transcripción</button><p class="trx nv">${x.tr}</p>${h}</div>`;
  return`<div class="${k}">${q}${x.t}${h}</div>`;
}
function pintaChat(v,c){const s=$('.sc',v),m=men(c);s.innerHTML=m.map((x,i)=>burbuja(x,m[i-1])).join('')+(v._esc?'<div class="esb"><i></i><i></i><i></i></div>':'');s.scrollTop=s.scrollHeight}
function abreChat(id){$('#banner').classList.remove('si');
  const c=chat(id);if($(`.wfo[data-id="${id}"]`))return;E.leido[id]=1;E.ext.forEach(x=>x.c===id&&(x.v=1));guarda();
  const fuera=id==='grupo'&&!E.todos,sub=id==='grupo'?(E.todos?'Memo, Nico, Sol, Tú, Vale':'Memo, Nico, Sol, Teo, Vale'):id==='teo'?'en línea':'';
  const v=vista(`<div class="fon"></div><header class="cab">${btn('chevron_left','volver')}<button class="wca" data-a="infoChat" data-v="${id}">${avatar(id,38)}<div><b class="una">${nombre(id)}</b>${sub?`<small class="una">${sub}</small>`:''}</div></button>${btn('videocam phone','llamaC',id,'d2')}</header><div class="sc conv"></div>${fuera?'<div class="pde" style="justify-content:center;color:var(--t2);font-size:14px;text-align:center;padding-top:12px">No puedes enviar mensajes a este grupo porque ya no eres participante.</div>':`<div class="pde">${btn('plus')}<button class="ca vi" data-a="escChat"><p>Mensaje</p></button>${btn('camera')}<button class="bo vi az" data-a="mandaChat" aria-label="Enviar" style="--c:#1dab61">${ic('paperplane_fill')}</button></div>`}`,{c:'wa wfo',al:v=>{v.dataset.id=id;pintaChat(v,c);$$('img',$('.sc',v)).forEach(i=>i.addEventListener('load',()=>{const s=$('.sc',v);if(!v._t)s.scrollTop=s.scrollHeight}));['touchmove','wheel'].forEach(k=>$('.sc',v).addEventListener(k,()=>v._t=1,{passive:true}))},fuera:pausar});
  const l=$('#lista');if(l)l.innerHTML=listaChats();return v;
}
function escChat(){const v=pila[pila.length-1],c=$('.pde .ca',v);if(TEC||!c)return;abreTec(v,{env:'enviar',al:s=>{c.classList.toggle('es',!!s);c.innerHTML=`<p>${s.replace(/</g,'&lt;')}<span class="cur"></span></p>`},envia:s=>mandaMsg(v.dataset.id,s),cierra:()=>{c.classList.remove('es');c.innerHTML='<p>Mensaje</p>'}});const s=$('.sc',v);setTimeout(()=>s.scrollTop=s.scrollHeight,60)}
const mandaChat=()=>TEC?teclaK('↵'):escChat();
const cuenta={};
async function mandaMsg(id,s){
  const v=pila[pila.length-1],c=chat(id);E.ext.push({c:id,y:1,t:s.replace(/</g,'&lt;'),h:T0(),v:1,g:0});guarda();pintaChat(v,c);if(id==='grupo')return;
  if(E.todos){if(id==='teo')return;await espera(1400);E.ext.push({c:id,t:'❤️',h:T0(),v:1});guarda();if(v.isConnected)pintaChat(v,c);return}
  const R=RESP[id]?.find(r=>r[0].test(s));if(!R)return;const k=id+RESP[id].indexOf(R),n=cuenta[k]=cuenta[k]||0,L=R[1];cuenta[k]=L[n]==='NO'?n:(n+1)%L.length;let t=L[n];if(t==='NO'){E.ext[E.ext.length-1].g=1;guarda();return pintaChat(v,c)}
  if(t==='BORRAR')t='Entonces abre la nota, toca los tres puntos y elimínala. Yo te dejo ir';
  await espera(900);v._esc=1;if(v.isConnected)pintaChat(v,c);await espera(1500);v._esc=0;E.ext.push({c:id,t,h:T0()});guarda();avisaMsg(id,[E.ext[E.ext.length-1]]);
}
function infoChat(id){vista(cab('')+`<div class="sc"><div style="display:grid;place-items:center;padding:4px 20px 22px;text-align:center">${avatar(id,112)}<b style="font-size:26px;margin-top:12px">${nombre(id)}</b><span style="color:var(--t2)">${id==='grupo'?'Grupo · 5 participantes':GENTE[id][1]}</span></div><div class="gru"><div class="fila"><div class="x">Fotos en este chat</div><span class="v">${men(chat(id)).filter(x=>x.i).length}</span></div><div class="fila"><div class="x">Mensajes temporales</div><span class="v">No</span></div></div>${id==='grupo'&&!E.todos?`<div class="tit">Participantes</div><div class="gru">${['Memo','Nico','Sol','Teo','Vale'].map(n=>`<div class="fila"><div class="x">${n}</div></div>`).join('')}</div><div class="nota">Sol te eliminó el 18 de enero a las 3:12.</div>`:''}</div>`,{c:'wa'})}
const waT=on=>tabs([['nov','circle','Novedades'],['llam','phone','Llamadas'],['com','person_3_fill','Grupos'],['chats','chat_bubble_2_fill','Chats'],['conf','gear_alt_fill','Tú']],on,'waTab');
function waTab(t){const v=pila[0];v.innerHTML=(({
  chats:()=>`<header class="cab">${btn('ellipsis')}<h1></h1>${btn('camera')}${btn('plus','nada','','az')}</header><div class="sc"><div class="gt">Chats</div><div class="pil"><span class="on">Todos</span><span>No leídos</span><span>Favoritos</span><span>Grupos</span></div><div id="lista">${listaChats()}</div></div>`,
  llam:()=>`<div class="sc"><div class="gt">Llamadas</div><div class="pla">${LLAMADAS.filter(l=>['mama','sol','memo'].includes(l[0])).map(filaLl).join('')}</div></div>`,
  nov:()=>`<div class="sc"><div class="gt">Novedades</div><p class="vac2">No hay novedades recientes de tus contactos.</p></div>`,
  com:()=>`<div class="sc"><div class="gt">Grupos</div><button class="ch" data-a="chat" data-v="grupo">${avatar('grupo',56)}<div class="cu2"><b>${nombre('grupo')}</b><div style="color:var(--t2);font-size:15px">${E.todos?'5 participantes':'Ya no eres participante'}</div></div></button></div>`,
  conf:()=>`<div class="sc"><div style="display:grid;place-items:center;padding-bottom:20px">${avatarYo(96)}<b style="font-size:24px;margin-top:10px">Abril Cano</b><span style="color:var(--t2)">Uno, y grabo</span></div><div class="gru">${[['person_crop_circle','Cuenta'],['lock','Privacidad'],['chat_bubble_2_fill','Chats'],['bell','Notificaciones']].map(f=>`<div class="fila">${ic(f[0])}<div class="x">${f[1]}</div>${che()}</div>`).join('')}</div></div>`})[t])()+waT(t);v.classList.add('con')}
const avatarYo=s=>`<img class="av" src="${img(AV.yo,1)}" alt="" style="width:${s}px;height:${s}px">`;

/* ---------- teléfono ---------- */
const filaLl=l=>`<button class="fila" data-a="${l[0]==='desconocido'?'llamaA':'llamaC'}" data-v="${l[0]==='desconocido'?'5550307':l[0]}">${avatar(l[0]==='desconocido'?'teo':l[0],44)}<div class="x"><span class="una" style="display:block;font-weight:600">${l[0]==='desconocido'?(E.swap&&!E.todos?'Nico':'Teo'):nombre(l[0])}</span><small>${ic(l[3]==='ent'?'arrow_down_left':'arrow_up_right','font-size:12px')} ${l[3]==='ent'?'entrante':'saliente'}</small></div><span class="v" style="font-size:15px;flex:none">${l[2]}</span></button>`;
const telT=on=>tabs([['rec','clock_fill','Llamadas'],['con','person_crop_circle_fill','Contactos'],['tec','circle_grid_3x3_fill','Teclado']],on,'telTab',1);
let num='';const fmt=s=>s.length>7?s.replace(/(\d{3})(\d{3})(\d+)/,'$1 $2 $3'):s.length>3?s.slice(0,3)+' '+s.slice(3):s;
const deNum=n=>Object.keys(GENTE).find(k=>GENTE[k][1].replace(/\D/g,'')===n);
function telTab(t){const v=pila[0];num='';v.className='vista con'+(t==='tec'?' pl':'');v.innerHTML=(({
  rec:()=>`<header class="cab"><h1></h1>${btn('ellipsis')}</header><div class="sc"><div class="gt">Llamadas</div><div class="pla" style="--si:77px">${LLAMADAS.map(filaLl).join('')}</div></div>`,
  con:()=>`<header class="cab"><h1></h1>${btn('plus')}</header><div class="sc"><div class="gt">Contactos</div><div class="gru"><div class="fila">${avatarYo(56)}<div class="x"><b>Abril Cano</b><small>Mi tarjeta</small></div></div></div><div class="gru" style="--si:73px">${Object.keys(GENTE).sort((a,b)=>nombre(a).localeCompare(nombre(b))).map(k=>`<button class="fila" data-a="abreCont" data-v="${k}">${avatar(k,44)}<div class="x">${nombre(k)}</div></button>`).join('')}</div></div>`,
  tec:()=>`<div style="margin-top:auto;padding-bottom:calc(max(var(--sb),14px) + 78px)"><div class="nu" id="nu"></div><div class="nus" id="nus"></div><div class="nk" style="margin-top:12px">${nk(`<button data-n="*">＊<small></small></button><button data-n="0">0<small>+</small></button><button data-n="#">＃<small></small></button><span></span><button class="ve" data-a="marca" aria-label="Llamar">${ic('phone_fill')}</button><button class="pl" data-a="borraN" aria-label="Borrar">${ic('delete_left_fill')}</button>`)}</div></div>`})[t])()+telT(t);
  if(t==='tec'){$('.nk',v).addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b&&num.length<12){num+=b.dataset.n;pintaNum()}});pintaNum()}}
const pintaNum=()=>{$('#nu').textContent=fmt(num);const k=deNum(num);$('#nus').textContent=k?nombre(k):'';$('#app .nk .pl').style.visibility=num?'':'hidden'};
const borraN=()=>{num=num.slice(0,-1);pintaNum()},marca=()=>{if(num.length>2)llama(num)};
function abreCont(k){vista(cab('',{d:'<button class="bo vi tt" data-a="nada">Editar</button>'})+`<div class="sc"><div style="display:grid;place-items:center;padding:0 20px 20px">${avatar(k,120)}<b style="font-size:29px;margin-top:12px">${nombre(k)}</b></div><div style="display:flex;gap:10px;margin:0 16px 22px">${[['chat_bubble_fill','mensaje','chatC'],['phone_fill','llamar','llamaC'],['videocam_fill','video','nada'],['envelope_fill','correo','nada']].map(b=>`<button class="gru" style="flex:1;margin:0;border-radius:22px;padding:11px 2px;text-align:center;font-size:12px;color:var(--az);min-width:0" data-a="${b[2]}" data-v="${k}">${ic(b[0]==='chat_bubble_fill'?'chat_bubble_2_fill':b[0])}<br>${b[1]}</button>`).join('')}</div><div class="gru"><button class="fila" data-a="llamaC" data-v="${k}"><div class="x"><small>celular</small><span style="color:var(--az)">${GENTE[k][1]}</span></div></button></div>${k==='teo'||k==='nico'?`<div class="gru"><div class="fila"><div class="x"><small>notas</small>${k==='teo'?'(sin fecha de creación)':'El de la cámara'}</div></div></div>`:''}</div>`)}
const chatC=k=>{abrirApp('whatsapp');abreChat(k)};
const llamaC=k=>k==='grupo'?alerta('No se puede llamar','Ya no eres participante de este grupo.'):llama(GENTE[k][1].replace(/\D/g,'')),llamaA=n=>llama(n);

/* pantalla de llamada. estado: {n, fase} */
const COLG=()=>`<button class="lb ro" data-c="cuelga">${ic('phone_down_fill')}Finalizar</button>`;
function pantLlam(es,quien,cl=''){$('#llam')?.remove();$('#banner').classList.remove('si');const d=document.createElement('div');d.id='llam';d.className='capa '+cl;d.innerHTML=`<div class="es">${es}</div><h2>${quien}</h2><div class="cu3" style="display:contents"></div>`;$('#tel').append(d);d.onclick=e=>{const b=e.target.closest('[data-c]');if(b){e.stopPropagation();LL[b.dataset.c]&&LL[b.dataset.c](b)}};late();return d}
const botones=()=>`<div class="bs">${[['speaker_2_fill','Altavoz'],['videocam_fill','FaceTime'],['mic_slash_fill','Silenciar'],['ellipsis','Más'],0,['circle_grid_3x3_fill','Teclado']].map(b=>b?`<button class="lb" data-c="${b[1]==='Teclado'?'teclado':'nada'}">${ic(b[0])}${b[1]}</button>`:COLG()).join('')}</div>`;
const LL={cuelga:()=>finLlam(),nada:()=>{}};let tc=0;
function corre(d){clearInterval(tc);const t=Date.now();$('.es',d).textContent='0:00';tc=setInterval(()=>{if(!d.isConnected)return clearInterval(tc);$('.es',d).textContent=mm((Date.now()-t)/1000)},500)}
function finLlam(fn){clearInterval(tc);calla();const d=$('#llam');if(!d)return;$('.es',d).textContent='Llamada finalizada';d.style.pointerEvents='none';setTimeout(()=>{d.remove();late();fn&&fn()},rapido?5:900)}
/* reproduce una voz y va mostrando la transcripción; frases: [segundo, texto] */
function habla(d,n,F){return new Promise(ok=>{let tv=$('.tv',d);if(!tv){$('.cu3',d).insertAdjacentHTML('beforebegin','<div class="tv vi"><small>Transcripción en vivo</small><span></span></div>');tv=$('.tv',d)}const s=$('span',tv);s.textContent='';let t0=Date.now(),i=0,listo=0;const dur=F[F.length-1][0];
  pon(VOZ,n);const iv=setInterval(()=>{if(!d.isConnected){clearInterval(iv);return}const c=(Date.now()-t0)/1000,u=VOZ.currentTime||0,t=rapido?99:VOZ.paused||(u<.05&&c>2.5)||c>dur+4?Math.max(u,c):u;while(i<F.length-1&&F[i][0]<=t){s.textContent+=(s.textContent?' ':'')+F[i][1];i++;tv.scrollTop=tv.scrollHeight}if(t>=dur&&!listo){listo=1;clearInterval(iv);ok()}},rapido?5:120)})}
const HAB={hola:[[1.2,'¿Bueno?'],[4,'¿Quién contestó?'],[7.6,'Ese teléfono es mío.'],[10.6,'No lo apagues.'],[13.6,'Ahorita subo.'],[18]],
 fuera:[[.2,'El número que usted marcó se encuentra apagado o fuera del área de servicio.'],[4.9]],noexiste:[[.2,'El número que usted marcó no existe. Favor de verificarlo.'],[5.1]],
 antes:[[1,'Uno.'],[3.2,'Dos.'],[5.4,'Tres.'],[8.2,'¿Cuántos éramos?'],[13]],
 final:[[.8,'¿Bueno?'],[2.8,'Estoy en mi cuarto.'],[5.4,'Hacía mucho que nadie me hablaba aquí.'],[9.4,'Dime la verdad.'],[12.4,'Aquella noche, ¿cuántos éramos?'],[17]],
 f42:[[.8,'Cuarenta y dos.'],[3.4,'Sí.'],[4.8,'Éramos cuarenta y dos.'],[8.2,'Gracias por contarme.'],[12]],f41:[[.8,'No.'],[2.6,'Eso no es cierto.'],[5.8,'Tú tampoco me contaste.'],[11]],
 abre:[[.3,'¡Se cayó la pared! Ya estoy en el pasillo. Ya veo sus luces.'],[6.2,'Vámonos, pero en la puerta hay que contarnos bien.'],[10.4,'¿Cuántos salimos?'],[13.4]],
 falto:[[.8,'¿Bueno?'],[2.6,'Falto yo.'],[5,'(tres golpes)'],[9]],vamonos:[[.8,'Qué bueno que me contaron.'],[4,'¿Ya nos vamos?'],[8.2]]};
async function llama(n){
  if($('#llam'))return;activa();pausar();const k=deNum(n),d=pantLlam('llamando…',k?nombre(k):fmt(n));$('.cu3',d).insertAdjacentHTML('afterend',botones());let viva=1;
  LL.cuelga=()=>{viva=0;finLlam()};LL.teclado=()=>{};const en=minuto();pon(VOZ,'marcando');await espera(rapido?20:4200);if(!viva)return;
  if(n==='5550307'&&!E.todos&&!(E.fin.actual)){
    if(en===43)return llamadaFinal(d,()=>viva);
    if(en!==null){viva=0;calla();d.remove();return final('hora')}
    if(!E.antes||E.antes<2){E.antes++;guarda();corre(d);await habla(d,'antes',HAB.antes);if(viva){viva=0;finLlam()}return}
    pon(VOZ,'ocupado');await espera(rapido?5:2400);if(viva){viva=0;finLlam()}return}
  if(n==='5550144'&&en===43){viva=0;calla();d.remove();return final('nico')}
  const a=k||n==='911'?'fuera':'noexiste';await habla(d,a,HAB[a]);if(viva){viva=0;finLlam()}
}
function pregunta(d,t,fn){ // teclado dentro de la llamada
  $('.bs',d)?.remove();$('.res',d)?.remove();d.classList.add('pre');let s='';const r=document.createElement('div');r.className='res';r.style.cssText='margin-top:auto;width:100%';
  r.innerHTML=`<div style="font-size:15px;color:rgba(255,255,255,.7)">${t}</div><div class="nu"></div><div class="nk" style="margin-top:6px">${nk(`<span></span><button data-n="0">0<small></small></button><button class="pl" data-n="x" aria-label="Borrar">${ic('delete_left_fill')}</button>`)}</div><div style="display:flex;justify-content:center;gap:50px;margin-top:14px"><button class="lb ve" data-n="ok">${ic('checkmark_alt')}Decirlo</button></div>`;d.append(r);
  r.onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;e.stopPropagation();const n=b.dataset.n;if(n==='x')s=s.slice(0,-1);else if(n==='ok'){if(!s)return;r.remove();d.classList.remove('pre');fn(+s);return}else if(s.length<3)s+=n;$('.nu',r).textContent=s};
}
async function llamadaFinal(d,viva){
  LL.cuelga=()=>alerta('No cuelgues','Abril sigue adentro.',[['Seguir en la llamada']]);corre(d);pon(AIR,'aire',1);await habla(d,'final',HAB.final);$('h2',d).textContent='Cuarto 307';
  pregunta(d,'¿Cuántos pacientes había aquella noche de 1962?',async a=>{
    const bien=a===42;d.insertAdjacentHTML('beforeend',botones());await habla(d,bien?'f42':'f41',HAB[bien?'f42':'f41']);
    suelta('golpes');await espera(rapido?5:2600);EFE.pause();$('h2',d).textContent='Abril';await habla(d,'abre',HAB.abre);
    pregunta(d,'¿Cuántas personas salen hoy del sanatorio?',b=>{E.reloj=0;E.cuentas=[a,b];guarda();calla();d.remove();late();final(b<=E.n?'cuadra':b>E.n+1?'mas':bien?'todos':'tocaba')})})
}

/* ---------- finales ---------- */
const TXF={
 todos:n=>['«Cuarenta y dos», repites en voz alta. Del otro lado del teléfono alguien llora de alivio.',`Una mano fría toma la tuya en la escalera. En la puerta se cuentan otra vez: ${n+1}. Están completos.`,'Mientras bajan al camino, el teléfono empieza a sonar y no para. Todos se acaban de acordar de Abril al mismo tiempo.','Arriba, en la séptima ventana, la luz se apaga.','Mateo Ledesma por fin salió en la cuenta.'],
 tocaba:n=>[`Abril salió. En la puerta fueron ${n+1} y nadie faltó.`,'Pero no dijiste cuántos pacientes había en 1962, y Teo lo notó. La luz de la séptima ventana sigue prendida.','El próximo 18 de enero, cuando alguien suba a contarse en voz alta, va a volver a hacer falta un número.'],
 cuadra:n=>['Se cuentan en la puerta. El número está completo y se van.','A medio camino suena el teléfono.','En tu grupo nadie recuerda ya de quién era ese teléfono, ni a quién fueron a buscar.'],
 mas:(n,b)=>[`Dijiste ${b}. En la puerta se cuentan en voz alta y sí, hay ${b} voces.`,`Pero entraron ${n} y sólo iban a sacar a una persona.`,'En el camino de regreso, en el asiento de atrás, alguien hace un comentario sobre el frío. Todos se ríen. Es el de siempre.'],
 nico:n=>['Marcaste el número que decía «Teo». Contestó Nico, el de verdad, medio dormido en su casa.','«¿Bueno? ¿Abril?», alcanzó a decir. Era la 1:43.','La llamada se cortó y en Monte Claro se prendió otra ventana. Los nombres se mueven. Los números no.'],
 amigo:n=>['Borras la nota. La pantalla se apaga y se vuelve a prender sola.','Ahora dice «iPhone de Mateo». En las fotos, el casco 1 mide un metro ochenta y dos.','Dejas el teléfono en el piso, como te pidió Teo. Es muy amable. Cuando bajan, él les va alumbrando la escalera.'],
 hora:n=>['El teléfono del cuarto 307 suena y suena, pero todavía no hay quien conteste.','Teo apareció a una hora exacta. Antes no estaba. Después ya se había ido con los demás.']};
const AUF={cuadra:'falto',mas:'vamonos',tocaba:'golpes'};
function negro(h){$('#negro')?.remove();$('#banner').classList.remove('si');const d=document.createElement('div');d.id='negro';d.className='capa';d.innerHTML=`<div class="in">${h}</div>`;$('#tel').append(d);late();return d}
async function final(k){
  inicio();$$('.vel').forEach(x=>x.remove());$('#toque').classList.add('nv');E.fin[k]=1;E.reloj=k==='hora'?E.reloj:0;E.reloj=0;const n=E.n,b=E.cuentas?.[1];if(k==='todos')E.todos=1;guarda();late();
  const L=TXF[k](n,b),fu=(e,i,x)=>`style="animation-delay:${rapido?0:i*x}s"`;
  let h=L.map((t,i)=>`<p ${fu(0,i,4.2)}>${t}</p>`).join('');const fin=L.length*4.2;
  h+=`<button class="bl" ${fu(0,1,fin)} data-a="finDos" data-v="${k}">${k==='todos'?'Ver el teléfono':'Continuar'}</button>`;negro(h);
  pon(AIR,'aire',1);if(AUF[k])setTimeout(()=>$('#negro')&&pon(VOZ,AUF[k]),k==='tocaba'?4e3:6e3);if(k==='amigo')pon(VOZ,'respira');
}
const FLU=[['Mamá','ABRIL'],['Sol','ABRIL DÓNDE ESTÁS'],['Memo','ya vamos para allá'],['Nico','No sé cómo se me pudo olvidar tu cara. Voy en camino'],['Vale','Eras tú. La nota de las tortas decía 5 y éramos 5'],['Don Chuy','Señorita, ya abri la reja. Aqui los espero'],['Mamá','Contéstame hija por favor']];
async function finDos(k){
  if(k!=='todos'||E.flu)return finTres(k);
  E.flu=1;const M='Abril. Mi amor, ¿dónde estás? Desperté y me acordé de ti. Todo el año se me vino encima. Perdóname, hija. No sé cómo se me pudo olvidar.';
  const X=(c,t,o)=>E.ext.push({c,t,h:'3:34',...o});X('mama','ABRIL');X('mama','Contéstame hija por favor');X('mama','',{a:'mama',sg:14,tr:M});X('sol','ABRIL DÓNDE ESTÁS');X('sol','Perdóname. PERDÓNAME. Cómo no te iba a conocer');X('memo','ya vamos para allá');X('memo','¿estás bien? neta perdón');X('nico','No sé cómo se me pudo olvidar tu cara. Voy en camino');X('vale','Eras tú. Éramos cinco y la quinta eras tú');X('chuy','Señorita, ya abri la reja. Aqui los espero');E.ext.push({c:'grupo',s:'Sol te añadió al grupo',h:'3:34'},{c:'grupo',q:'Sol',t:'Conteo. Uno por uno. Nadie se vuelve a ir si falta alguien',h:'3:35'},{c:'grupo',q:'Memo',t:'tres',h:'3:35'},{c:'grupo',q:'Nico',t:'cuatro, detrás de la cámara',h:'3:35'},{c:'grupo',q:'Vale',t:'cinco, con chamarra',h:'3:35'},{c:'grupo',q:'Sol',t:'Dos. Falta la uno',h:'3:35'},{c:'grupo',y:1,t:'Uno, y grabo ❤️',h:'3:36',v:1});guarda();
  $('#negro').remove();calla();pintaBloqueo();const b=$('#bloqueo');b.classList.remove('nv','fuera');b.style.pointerEvents='none';pintaInicio();
  for(const [q,t] of FLU){await espera(rapido?3:850);$('#avisos').insertAdjacentHTML('beforeend',aviso(['whatsapp',q,t,'ahora'],'nue'));$('#avisos').scrollTop=9e9;suelta('aviso')}
  await espera(rapido?3:1200);const d=pantLlam('Mensaje de voz','Mamá','te0');b.style.pointerEvents='';LL.cuelga=()=>{calla();d.remove();finTres(k)};
  $('.cu3',d).insertAdjacentHTML('afterend',`<div class="dos2">${COLG()}</div>`);pon(VOZ,'mama');await habla(d,'mama',[[.2,'Abril. Mi amor, ¿dónde estás?'],[3.2,'Desperté y me acordé de ti.'],[5.6,'Todo el año se me vino encima.'],[8.4,'Perdóname, hija. No sé cómo se me pudo olvidar.'],[13.8]]);await espera(rapido?3:1200);if(d.isConnected){d.remove();finTres(k)}
}
function finTres(k){
  calla();const T=Object.keys(FINALES),q=T.filter(x=>E.fin[x]).length,z=rapido?0:.5;
  negro(`${k==='todos'?`<img class="gr" src="img/fachada-noche-todos.jpg" alt="Los cinco frente al sanatorio">`:''}<h1>${FINALES[k]}</h1><p style="font-size:17px;animation-delay:${z}s">${k==='todos'?(DEDICATORIA||'Los contaste a todos: a Abril, a tu grupo y a Mateo.'):k==='hora'?'Se puede volver a intentar. El reloj empieza otra vez a la 1:39.':'No era la única forma de terminar.'}</p><div class="fnl" style="animation-delay:${z*2}s"><span class="s" style="font-weight:600">Finales encontrados: ${q} de ${T.length}</span>${T.map(x=>`<span class="${E.fin[x]?'s':''}">${ic(E.fin[x]?'checkmark_circle_fill':'circle')}${E.fin[x]?FINALES[x]:'Sin descubrir'}</span>`).join('')}</div>${E.lis||k==='todos'?`<button class="bl" style="animation-delay:${z*3}s" data-a="otraVez">Volver a la 1:39</button>`:`<button class="bl" style="animation-delay:${z*3}s" data-a="regresa">Volver a la nota de Abril</button>`}${k==='todos'?`<button class="bl s" style="animation-delay:${z*3.4}s" data-a="mira">Seguir viendo el teléfono</button>`:''}<button class="bl s" style="animation-delay:${z*3.8}s" data-a="deCero">Empezar de nuevo</button>`);
}
function regresa(){$('#negro')?.remove();$('#bloqueo').classList.add('nv');$('#toque').classList.remove('nv');pintaInicio();late()}
function otraVez(){if(E.todos||E.flu){E.ext=E.ext.filter(x=>!/^3:3[4-6]$/.test(x.h));E.todos=0;E.flu=0;E.swap=1}E.reloj=0;E.lis=1;E.cap=5;delete E.cuentas;guarda();regresa();dice(['Volvimos a la hora en que se detuvo el reloj. Lo demás ya lo sabes.','Cuando quieras empezar, escribe: ya'])}
function mira(){pintaBloqueo();regresa();$('#bloqueo').classList.add('nv')}
const deCero=()=>alerta('¿Empezar de nuevo?','Se borra tu avance, pero se conservan los finales que ya encontraste.',[['Empezar de nuevo',()=>{const f=E.fin,t=E.tema;E=JSON.parse(JSON.stringify(VACIO));E.fin=f;E.tema=t;guarda();location.reload()},1],['Cancelar']]);

/* ---------- fotos ---------- */
const esV=id=>id.startsWith('v:');
const rejilla=(L,k)=>`<div class="fgr">${L.map((f,i)=>`<button data-a="fotoG" data-v="${k}:${i}" aria-label="Foto del ${f[1]}, ${f[2]}"><img src="${img(f[0],1)}" alt="" loading="lazy">${esV(f[0])?'<span>0:14</span>':''}</button>`).join('')}</div>`;
const GRUPOS={todas:FOTOS,oculto:OCULTAS,familia:FAMILIA,monte:FOTOS.filter(f=>f[3]==='Monte Claro'),viaje:FOTOS.filter(f=>/carretera|ocotal/i.test(f[3]))};
function fTab(t){const v=pila[0];v.className='vista pl con '+(t==='foto'?'foto1':'');v.innerHTML=(t==='foto'?`<header class="cab"><h1 style="text-align:left;font-size:26px;font-weight:700">Fototeca<small style="font-size:13px">${FOTOS.length} elementos</small></h1><button class="bo vi tt" data-a="nada">Seleccionar</button></header><div class="sc">${rejilla(FOTOS,'todas')}</div>`:
  `<header class="cab"><h1 style="text-align:left;font-size:30px;font-weight:700">Colecciones</h1>${btn('ellipsis')}</header><div class="sc"><div class="gt2" style="margin-top:4px">Álbumes${ic('chevron_right')}</div><div class="alb">${[['monte','fachada','Monte Claro'],['viaje','bosque-d','Camino'],['familia','pastel-23','Familia']].map(a=>`<button data-a="album" data-v="${a[0]}"><img src="${img(a[1],1)}" alt=""><b>${a[2]}<small>${GRUPOS[a[0]].length} ${a[0]==='familia'?'compartidas por Mamá':'fotos'}</small></b></button>`).join('')}</div><div class="gt2">Tipos de contenido</div><div class="gru"><button class="fila" data-a="album" data-v="videos">${ic('videocam')}<div class="x">Videos</div><span class="v">1</span>${che()}</button><button class="fila" data-a="album" data-v="panos">${ic('photo')}<div class="x">Panorámicas</div><span class="v">1</span>${che()}</button></div><div class="gt2">Utilidades</div><div class="gru"><button class="fila" data-a="abreOcu">${ic('eye_slash')}<div class="x">Oculto</div>${ic(E.ab.oculto?'lock_open_fill':'lock_fill','font-size:17px;color:var(--t2)')}${che()}</button><div class="fila">${ic('trash')}<div class="x">Eliminado</div><span class="v">0</span>${che()}</div></div></div>`)+tabs([['foto','photo_fill_on_rectangle_fill','Fototeca'],['col','rectangle_stack_fill','Colecciones']],t,'fTab',1);if(t==='foto'){const s=$('.sc',v);s.scrollTop=9e9}}
GRUPOS.videos=FOTOS.filter(f=>esV(f[0]));GRUPOS.panos=FOTOS.filter(f=>f[0]==='pano');
const album=k=>vista(cab({monte:'Monte Claro',viaje:'Camino',familia:'Familia',videos:'Videos',panos:'Panorámicas',oculto:'Oculto'}[k])+`<div class="sc">${rejilla(GRUPOS[k],k)}${k==='familia'?'<p class="vac2" style="padding-top:26px">Álbum compartido por Mamá</p>':''}</div>`,{c:'pl'});
const abreOcu=()=>pideClave('oculto',()=>{fTab('col');album('oculto')});
const PIEO={recibo:'El recibo de don Chuy.',renta:'La hoja de la renta, con las medidas de cada quien.'};
function visor(L,i,){
  i=+i;const f=L[i],id=f[0],v=vista('',{c:'visor',al(v){
    const pinta=()=>{const f=L[i],id=f[0];v.innerHTML=`<header class="cab">${btn('chevron_left','volver')}<h1>${(f[1]||'').replace(/^(lunes|martes|miércoles|jueves|viernes|sábado|domingo), /,'')}<small>${f[2]||''}</small></h1>${btn('ellipsis')}</header><div class="lz">${esV(id)?`<video src="video/pasillo.mp4" poster="${img(id)}" playsinline webkit-playsinline preload="auto"></video>`:`<img src="${img(id)}" alt="${PIE[id]||'Foto'}">`}</div>${PIE[id]||PIEO[id]||f[4]?`<div class="pf">${PIE[id]||PIEO[id]||f[4]}</div>`:''}<div class="bjo">${btn('square_arrow_up')}<div class="bo vi d2">${esV(id)?`<button data-pl="1">${ic('play_fill')}</button>`:ic('heart')}<button data-inf="1" aria-label="Información">${ic('info_circle')}</button></div>${btn('trash')}</div>`;zoom()};
    const zoom=()=>{const lz=$('.lz',v),im=$('img,video',lz);let k=1,x=0,y=0,P=new Map(),d0=0,k0=1,mx=0,my=0,t0=0,mov=0,ult=0,sx=0;
      const ap=()=>{const W=lz.clientWidth,H=lz.clientHeight;k=Math.max(1,Math.min(7,k));x=Math.min(0,Math.max(W-W*k,x));y=Math.min(0,Math.max(H-H*k,y));im.style.transform=`translate(${x}px,${y}px) scale(${k})`};
      const esc=(nk,px,py)=>{nk=Math.max(1,Math.min(7,nk));x=px-(px-x)*nk/k;y=py-(py-y)*nk/k;k=nk;ap()},pt=e=>{const r=lz.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
      lz.onpointerdown=e=>{lz.setPointerCapture(e.pointerId);P.set(e.pointerId,pt(e));mov=0;sx=e.clientX;if(P.size===2){const[a,b]=[...P.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1]);k0=k;mov=9}};
      lz.onpointermove=e=>{if(!P.has(e.pointerId))return;const a=P.get(e.pointerId),b=pt(e);if(P.size===1){if(Math.hypot(b[0]-a[0],b[1]-a[1])>2)mov++;if(k>1){x+=b[0]-a[0];y+=b[1]-a[1];ap()}}P.set(e.pointerId,b);if(P.size===2){const[c,d]=[...P.values()];esc(k0*Math.hypot(c[0]-d[0],c[1]-d[1])/d0,(c[0]+d[0])/2,(c[1]+d[1])/2)}};
      lz.onpointerup=lz.onpointercancel=e=>{const p=P.get(e.pointerId);P.delete(e.pointerId);if(mov>2){const dx=e.clientX-sx;if(k===1&&P.size===0&&Math.abs(dx)>60&&mov<200){const j=i+(dx<0?1:-1);if(L[j]){i=j;pinta()}}return}const n=Date.now();if(n-ult<300&&p){ult=0;v.classList.remove('solo');esc(k>1.2?1:3,p[0],p[1])}else{ult=n;setTimeout(()=>{if(ult===n&&k===1)v.classList.toggle('solo')},310)}};
      lz.onwheel=e=>{esc(k*(e.deltaY<0?1.2:.83),...pt(e));e.preventDefault()};
      const pl=$('[data-pl]',v);if(pl){const vi=$('video',v);pl.onclick=e=>{e.stopPropagation();vi.paused?vi.play():vi.pause()};vi.onplay=()=>pl.innerHTML=ic('pause_fill');vi.onpause=()=>pl.innerHTML=ic('play_fill');vi.play().catch(()=>{})}
      $('[data-inf]',v).onclick=e=>{e.stopPropagation();const f=L[i];hoja(`<h3>${f[1]||'Foto recibida'}</h3><p style="margin:0 0 6px;color:var(--t2)">${f[2]||''}${f[2]?' · ':''}${f[3]||'WhatsApp'}</p>${PIE[f[0]]||PIEO[f[0]]||f[4]?`<p>${PIE[f[0]]||PIEO[f[0]]||f[4]}</p>`:''}<button class="bl cer">Listo</button>`)}};
    pinta()}});return v}
const foto1=id=>visor([FO[id]||[id,'Foto recibida','','WhatsApp']],0),fotoG=s=>{const[k,i]=s.split(':');visor(GRUPOS[k],+i)};

/* ---------- notas, voz, archivos ---------- */
const refresca=()=>{const a=appAct;if(pila.length===1&&a)LISTAS[a]&&LISTAS[a]()};
const LISTAS={notas(){const v=pila[0],n=E.viva.length>E.vist;v.innerHTML=`<header class="cab">${btn('chevron_left','nada','','vac')}<h1></h1>${btn('ellipsis')}</header><div class="sc"><div class="gt">Notas<small>${NOTAS.length} notas</small></div><div class="tit">Compartidas</div><div class="gru"><button class="fila" data-a="abreNota" data-v="viva"><div class="x"><b class="una" style="display:block">${NOTAS[0].t}</b><small class="una">${n?'<span style="color:var(--c)">Hay cambios.</span> ':''}${E.todos?'Abril ya no está escribiendo':'Abril está escribiendo'}</small></div>${n?'<span style="width:11px;height:11px;border-radius:6px;background:var(--az);flex:none"></span>':''}</button></div><div class="tit">2025 y 2026</div><div class="gru">${NOTAS.slice(1).map(x=>`<button class="fila" data-a="abreNota" data-v="${x.id}"><div class="x"><b class="una" style="display:block">${x.t}</b><small class="una">${x.l&&!E.ab.nota?'Nota bloqueada':x.f.split(',')[0]}</small></div>${x.l?ic(E.ab.nota?'lock_open_fill':'lock_fill','font-size:17px;color:var(--t2)'):''}</button>`).join('')}</div></div>${pieBus(btn('square_pencil','sinNota'))}`},
 grabadora(){const v=pila[0],G=E.cap>=4;v.innerHTML=`<header class="cab">${btn('chevron_left','nada','','vac')}<h1></h1><button class="bo vi tt" data-a="nada">Editar</button></header><div class="sc"><div class="gt">Notas de Voz</div>${G?`<div class="gb"><b>${GOLPES[1]}</b><small><span>${GOLPES[2]}</span></small>${repro(GOLPES[0],29.9)}<button class="trb" data-a="transcribe">Ver transcripción</button><p class="trx nv">${GOLPES[3]}</p></div>`:''}${E.ab.conteos?CONTEOS.map(c=>`<div class="gb"><b>${c[1]}</b><small><span>${c[2]}</span></small>${repro(c[0],{c23:13.7,c00:13.7,c01:14.1,c02:16.1,c03:25}[c[0]])}<button class="trb" data-a="transcribe">Ver transcripción</button><p class="trx nv">${c[3]}</p></div>`).join(''):`<div class="gru" style="margin-top:14px"><button class="fila" data-a="abreConteos">${ic('folder_fill','color:var(--az)')}<div class="x">Conteos<small>5 grabaciones, carpeta bloqueada</small></div>${ic('lock_fill','font-size:17px;color:var(--t2)')}</button></div>`}</div>`;v.classList.add('pl');if(G&&!E.gol){E.gol=1;guarda()}},
 archivos(){const v=pila[0],C=(k,t,s)=>`<button data-a="carpeta" data-v="${k}"><div class="cj">${ic('folder_fill')}${CANDADO[k]&&!E.ab[k]?`<em>${ic('lock_fill')}</em>`:''}</div>${t}<small>${s}</small></button>`;v.innerHTML=`<header class="cab">${btn('ellipsis')}<h1>Escaneos</h1>${btn('square_grid_2x2')}</header><div class="sc"><div class="barc">${ic('search')}Buscar${ic('mic_fill').replace('class="ic"','class="ic m"')}</div><div class="arc" style="padding-top:6px">${C('cuaderno','Papeles de Amalia','5 elementos')}${C('exped','Expediente 42','1 elemento')}${C('directorio','Directorio del tercer piso','1 elemento')}</div><p class="vac2" style="padding-top:44px;font-size:15px">3 carpetas. Escaneadas el 18 de enero de 2026 en la dirección del sanatorio.</p></div>${tabs([['rec','clock_fill','Recientes'],['com','folder_badge','Compartida'],['exp','folder_fill','Explorar']].map(t=>t[1]==='folder_badge'?['com','person_2_fill','Compartida']:t),'exp','nada',1)}`;v.className='vista pl con'}};
const abreConteos=()=>pideClave('conteos',()=>{refresca()});
const CARP={cuaderno:['cuad1','cuad2','libro','acta','diario'],exped:['exped'],directorio:['directorio']};
function carpeta(k){pideClave(k,()=>{refresca();const L=CARP[k];if(L.length===1)return abreDoc(L[0]);vista(cab(CANDADO[k][0])+`<div class="sc"><div class="arc" style="padding-top:12px">${L.map(d=>`<button data-a="abreDoc" data-v="${d}"><div class="cj"><img src="${img(DOCS[d][1],1)}" alt=""></div>${DOCS[d][0]}<small>18 ene 2026</small></button>`).join('')}</div></div>`,{c:'pl'})})}
const abreDoc=d=>visor([[DOCS[d][1],DOCS[d][0],'Escaneado el 18 ene 2026','Archivos']],0);

/* ---------- web, correo, mensajes, etc. ---------- */
const web=i=>{const p=PAGINAS[i];return`<div class="te1">${p.u==='elserrano.mx'?'El Serrano':'Lugares olvidados'}</div><img src="${img(p.i)}" alt=""><div class="cp"><h2>${p.t}</h2><time>${p.f}</time>${p.c}</div>`};let pw=0;
function pintaWeb(){const v=pila[0];v.innerHTML=`<div class="sc">${web(pw)}<div style="height:70px"></div></div><div class="pbus">${btn('chevron_left','cambiaWeb')}<div class="ca vi">${ic('lock_fill','font-size:13px')}${PAGINAS[pw].u}</div>${btn('square_on_square'in ICO?'square_on_square':'rectangle_on_rectangle','pestanas')}</div>`}
const cambiaWeb=()=>{pw=1-pw;pintaWeb()},pestanas=()=>{const v=hoja(`<h3>2 pestañas</h3>${PAGINAS.map((p,i)=>`<button class="fila cer" data-p="${i}" style="padding:10px 2px"><img src="${img(p.i,1)}" alt="" style="width:64px;height:48px;border-radius:9px;object-fit:cover"><div class="x"><span class="dos">${p.t}</span><small>${p.u}</small></div></button>`).join('')}`);v.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){pw=+b.dataset.p;pintaWeb()}},true)};
const abreCorreo=i=>{const c=CORREOS[i];vista(cab('')+`<div class="sc"><div class="nt"><h2 style="font-size:23px">${c.a}</h2><div style="display:flex;gap:11px;margin-bottom:18px;align-items:center"><span class="av" style="width:42px;height:42px">${c.de[0]}</span><div style="min-width:0"><b class="una" style="display:block">${c.de}</b><small style="color:var(--t2)">${c.h}</small></div></div>${c.c}</div></div>`,{c:'pl'})};
const abreSms=i=>{const s=SMS[i];vista(`<header class="cab">${btn('chevron_left','volver')}<h1>${s.n}</h1><span class="bo vac"></span></header><div class="sc conv" style="--bub:var(--ca2);--fd:var(--bg)">${s.m.map(x=>x.d?`<div class="dia" style="background:none">${x.d}</div>`:`<div class="gl j">${x.t}</div>`).join('')}</div><div class="pde"><span class="ca vi">Este remitente no recibe respuestas</span></div>`,{c:'pl'})};
let mesV=[2026,0],diaV=18;const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function pintaCal(){const[a,m]=mesV,k=a+'-'+String(m+1).padStart(2,'0'),D=new Date(a,m+1,0).getDate(),i0=(new Date(a,m,1).getDay()),ev=EVENTOS[k]||{},hoy=a===2026&&m===0?18:0,v=pila[0];
  v.innerHTML=`<header class="cab">${btn('chevron_left','mueveMes','-1')}<h1>${a}</h1>${btn('chevron_right','mueveMes','1')}</header><div class="sc"><div class="gt">${MES[m][0].toUpperCase()+MES[m].slice(1)}</div><div class="mes"><div class="se">${[...'DLMMJVS'].map(x=>`<span>${x}</span>`).join('')}</div><div class="gm">${'<span></span>'.repeat(i0)}${Array.from({length:D},(_,j)=>`<button data-a="diaCal" data-v="${j+1}" class="${j+1===hoy?'hy':''} ${j+1===diaV&&j+1!==hoy?'se2':''}"><b>${j+1}</b>${ev[j+1]?'<em></em>':''}</button>`).join('')}</div></div><div style="margin-top:12px;border-top:.5px solid var(--li)">${(ev[diaV]||[]).map(e=>`<div class="eve"><i></i><div>${e[1]}</div><time>${e[0]||'todo el día'}</time></div>`).join('')||`<p class="vac2" style="padding:30px">Sin eventos el ${diaV} de ${MES[m]}</p>`}</div></div>`}
const mueveMes=d=>{const t=new Date(mesV[0],mesV[1]+ +d,1);if(t<new Date(2025,0,1)||t>new Date(2026,11,1))return;mesV=[t.getFullYear(),t.getMonth()];diaV=1;pintaCal()},diaCal=d=>{diaV=+d;pintaCal()};
let C={a:'0',p:null,o:null,n:1,x:''};
function tecCal(k){const n=()=>parseFloat(C.a),f=x=>{const s=String(+(+x).toPrecision(9));return s.length>11?(+x).toExponential(4):s},op=(a,o,b)=>o==='+'?a+b:o==='−'?a-b:o==='×'?a*b:b?a/b:NaN;
  if(/[\d.]/.test(k)){if(C.n){C.a=k==='.'?'0.':k;C.n=0}else if(C.a.replace(/\D/g,'').length<9&&!(k==='.'&&C.a.includes('.')))C.a=C.a==='0'&&k!=='.'?k:C.a+k}
  else if(k==='C')C={a:'0',p:null,o:null,n:1,x:''};else if(k==='⌫'){if(!C.n)C.a=C.a.slice(0,-1)||'0'}else if(k==='±')C.a=f(-n());else if(k==='%')C.a=f(n()/100);
  else if(k==='='){if(C.o){C.x=`${f(C.p)}${C.o}${C.a}`;C.a=f(op(C.p,C.o,n()));C.p=C.o=null;C.n=1}}else{if(C.o&&!C.n)C.a=f(op(C.p,C.o,n()));C.p=n();C.o=k;C.n=1;C.x=f(C.p)+k}
  const m=C.a.split('.');m[0]=m[0].replace(/\B(?=(\d{3})+$)/g,',');const e=$('.pa');e.textContent=C.a==='NaN'?'Error':/e/.test(C.a)?C.a:m.join('.');e.style.fontSize=Math.min(76,$('.cal').clientWidth*1.34/Math.max(1,e.textContent.length*.82))+'px';$('.cal .op').textContent=C.x}
const mapa=(pins,b)=>`<div class="map"><div style="position:relative;width:860px"><img src="img/mapa.jpg" alt="Mapa de la sierra">${pins}</div></div>${b}`;
const PIN={monte:[51,30],ocotal:[33,71],casa:[78,88]},pin=(k,h)=>`<div class="pin" style="left:${PIN[k][0]}%;top:${PIN[k][1]}%">${h}</div>`;
const centra=(v,k)=>{const m=$('.map',v),i=$('img',m),f=()=>{m.scrollLeft=PIN[k][0]/100*860-m.clientWidth/2;m.scrollTop=PIN[k][1]/100*i.clientHeight-m.clientHeight*.3};i.onload=f;f()};
const ent=(t,on)=>{const v=pila[0];v.className='vista con';v.innerHTML=mapa(t==='per'?pin('casa',avatar('sol',42)):pin('monte',`<span class="r" style="background:#1c1c1e">${ic('device_tablet_portrait')}</span>`),`<div class="bajo vi"><div class="gt">${{per:'Personas',dis:'Dispositivos',yo:'Yo'}[t]}${btn('plus')}</div>${t==='dis'?`<div class="pla" style="--si:77px"><div class="fila"><span class="av" style="width:44px;height:44px;background:#3a3a3c">${ic('device_tablet_portrait')}</span><div class="x"><b>iPad de Abril</b><small>Sanatorio Monte Claro, tercer piso<br>hace 1 minuto · batería 1 %</small></div></div><div class="fila"><span class="av" style="width:44px;height:44px;background:#3a3a3c">${ic('device_phone_portrait')}</span><div class="x"><b>iPhone de Abril</b><small>Contigo</small></div></div></div>`:t==='per'?`<div class="pla" style="--si:77px">${['mama','sol','memo','vale','nico'].map(k=>`<div class="fila">${avatar(k,44)}<div class="x"><b>${nombre(k)}</b><small>${E.todos?'En camino a Monte Claro':'Dejó de compartir contigo el 18 de enero, 3:12'}</small></div></div>`).join('')}</div>`:`<div class="pla"><div class="fila"><div class="x"><b>Ubicación actual</b><small>Sanatorio Monte Claro</small></div></div><div class="fila"><div class="x">Compartir mi ubicación</div><span class="int on"></span></div></div>`}</div>`)+tabs([['per','person_2_fill','Personas'],['dis','desktopcomputer','Dispositivos'],['yo','person_crop_circle_fill','Yo']],t,'entTab');centra(v,t==='per'?'casa':'monte')};
const entTab=t=>ent(t);
function abreVid(i){const x=VIDEOS[i];vista(`<div class="sc" style="padding-top:var(--st)">${x.id?`<video class="ytv" src="video/canal.mp4" poster="${img(x.i)}" playsinline webkit-playsinline controls preload="auto"></video>`:`<img class="ytv" src="${img(x.i)}" alt="">`}<div style="padding:12px 16px 4px"><b style="font-size:19px;line-height:1.3;display:block">${x.t}</b><small style="color:var(--t2);font-size:14px">${x.v} · ${x.f}</small><p style="margin:12px 0 0">${x.d}</p></div><div class="gt2" style="font-size:17px">Comentarios</div>${x.c.map(c=>`<div class="com"><span class="av" style="width:32px;height:32px;font-size:14px">${c[0][1].toUpperCase()}</span><div><b>${c[0]}</b>${c[1]}</div></div>`).join('')}</div><header class="cab" style="--fd:transparent">${btn('chevron_down','volver')}<h1></h1></header>`,{c:'yt pl',modal:1,fuera:pausar})}
const barras=()=>{const H=[88,86,90,95,92,94,97,99,96,101,142,133,121,112,118,109,126,138];return`<div class="gra">${H.map((h,i)=>`<i class="${i===10?'mx':''}" style="height:${(h-60)/85*100}%"></i>`).join('')}</div><div class="ejx"><span>23:00</span><span>0:00</span><span>1:00</span><span>2:00</span><span>3:00</span></div>`};
const ficha=()=>vista(cab('Ficha médica')+`<div class="sc" style="--c:var(--ro)"><div style="display:grid;place-items:center;padding-bottom:18px">${avatarYo(96)}<b style="font-size:26px;margin-top:10px">Abril Cano</b></div><div class="gru">${[['Fecha de nacimiento','8 de abril de 2002'],['Estatura','1.57 m'],['Peso','58 kg'],['Tipo de sangre','O+'],['Alergias','Ninguna'],['Contacto de emergencia','Mamá']].map(f=>`<div class="fila"><div class="x">${f[0]}</div><span class="v">${f[1]}</span></div>`).join('')}</div><div class="nota">Actualizada el 2 de enero de 2026.</div></div>`);
const corazon=()=>vista(cab('Frecuencia cardiaca')+`<div class="sc" style="--c:#ff375f"><div class="tar"><h4>Más alta <time>18 ene 2026</time></h4><div class="gd">142 <small>lpm, a la 1:43</small></div>${barras()}</div><div class="gru"><div class="fila"><div class="x">1:30</div><span class="v">101 lpm</span></div><div class="fila"><div class="x"><b>1:43</b></div><span class="v" style="color:#ff375f">142 lpm</span></div><div class="fila"><div class="x">1:50</div><span class="v">133 lpm</span></div><div class="fila"><div class="x">3:30</div><span class="v">138 lpm</span></div></div><div class="nota">Notificación: tu frecuencia cardiaca subió de 101 a 142 lpm mientras parecías estar quieta.</div></div>`);
/* ---------- configuración ---------- */
const AJ={wifi:['Wi-Fi',()=>'<div class="gru"><div class="fila"><div class="x">Wi-Fi</div><span class="int on"></span></div></div><div class="nota">No hay redes cerca.</div>'],bat:['Batería',()=>'<div class="gru"><div class="fila"><div class="x">Nivel actual</div><span class="v">61 %</span></div><div class="fila"><div class="x">Última carga completa</div><span class="v">17 de enero de 2026, 13:20</span></div></div><div class="nota">La batería no ha bajado desde el 18 de enero de 2026 a las 3:33.</div>'],
 pan:['Pantalla y brillo',()=>`<div class="tit">Apariencia</div><div class="gru"><div style="display:flex;justify-content:space-evenly;padding:18px 0">${[['claro','Clara'],['osc','Oscura']].map(t=>`<button data-a="ponTema" data-v="${t[0]}" style="text-align:center"><span style="display:block;width:68px;height:138px;border-radius:15px;margin:0 auto 9px;background:url(img/${t[0]==='claro'?'inicio':'bloqueo'}.jpg) center/cover;filter:brightness(${t[0]==='claro'?1.7:.7});border:.5px solid var(--li)"></span>${t[1]}<br>${ic(E.tema===t[0]?'checkmark_circle_fill':'circle',`margin-top:7px;color:${E.tema===t[0]?'var(--az)':'var(--t3)'}`)}</button>`).join('')}</div></div>`],
 inf:['Información',()=>`<div class="gru">${[['Nombre',E.fin.amigo&&!E.todos?'iPhone de Mateo':'iPhone de Abril'],['Versión de iOS','26.2'],['Capacidad','128 GB'],['Fotos',FOTOS.length+OCULTAS.length-1],['Videos',1]].map(f=>`<div class="fila"><div class="x">${f[0]}</div><span class="v">${f[1]}</span></div>`).join('')}</div><div class="gru"><button class="fila" data-a="legales"><div class="x">Avisos legales</div>${che()}</button></div><div class="gru"><button class="fila" data-a="deCero" style="color:var(--ro)"><div class="x">Empezar el juego de nuevo</div></button></div>`]};
const ajuste=k=>AJ[k]&&vista(cab(AJ[k][0])+`<div class="sc">${AJ[k][1]()}</div>`),ponTema=t=>{E.tema=t;guarda();tema();const v=pila[pila.length-1];$('.sc',v).innerHTML=AJ.pan[1]()};
const legales=()=>vista(cab('Avisos legales')+`<div class="sc"><div class="nt" style="font-size:15px"><p>Esta es una historia de ficción. Las personas, el sanatorio Monte Claro y Ocotal no existen. No tiene relación con Apple, WhatsApp ni YouTube.</p><p>Las fotos, los videos y los papeles se hicieron por computadora para este juego. Texturas de Poly Haven (CC0). Iconos de Framework7 (MIT). Voces de Piper.</p></div></div>`);
/* ---------- buscar en el teléfono ---------- */
function busca(){abrirApp('buscador')}
function resultados(s){const q=s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),N=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');if(q.length<2)return`<div class="gt2">Sugerencias</div><div style="display:grid;grid-template-columns:repeat(4,1fr);padding:0 12px">${['notas','whatsapp','fotos','archivos'].map(icono).join('')}</div>`;
  const A=Object.keys(APPS).filter(k=>k!=='buscador'&&N(APPS[k].n).includes(q)),K=NOTAS.filter(n=>n.c&&!(n.l&&!E.ab.nota)&&N(n.t+' '+n.c.replace(/<[^>]+>/g,' ')).includes(q)),M=[];CHATS.forEach(c=>men(c).forEach(x=>x.t&&N(x.t).includes(q)&&M.push([c.id,x])));const P=Object.keys(GENTE).filter(k=>N(nombre(k)).includes(q));
  const h=(t,L)=>L.length?`<div class="gt2">${t}</div><div class="gru">${L.join('')}</div>`:'';
  return h('Apps',A.map(k=>`<button class="fila" data-a="app" data-v="${k}"><img src="ico/${k}.png" alt="" style="width:36px"><div class="x">${APPS[k].n}</div></button>`))+h('Contactos',P.map(k=>`<button class="fila" data-a="irCont" data-v="${k}">${avatar(k,36)}<div class="x">${nombre(k)}</div></button>`))+h('Notas',K.map(n=>`<button class="fila" data-a="irNota" data-v="${n.id}"><div class="x">${n.t}</div></button>`))+h('Mensajes',M.slice(-8).reverse().map(m=>`<button class="fila" data-a="chatC" data-v="${m[0]}"><div class="x"><b>${nombre(m[0])}</b><small class="dos">${m[1].t}</small></div></button>`))||'<p class="vac2">Sin resultados</p>'}
const irNota=k=>{abrirApp('notas');abreNota(k)},irCont=k=>{abrirApp('telefono');telTab('con');abreCont(k)};

/* ---------- aplicaciones ---------- */
const lisV=(id,c)=>vista('',{c,al(v){},vuelve(){LISTAS[id]&&LISTAS[id]()}});
const APPS={
 telefono:{n:'Teléfono',abre(){vista('');telTab('tec')}},whatsapp:{n:'WhatsApp',abre(){vista('',{c:'wa pl',vuelve(){const l=$('#lista');if(l)l.innerHTML=listaChats()}});waTab('chats')}},
 fotos:{n:'Fotos',abre(){vista('',{vuelve(){}});fTab('foto')}},notas:{n:'Notas',abre(){lisV('notas','no');LISTAS.notas()}},grabadora:{n:'Notas de Voz',abre(){lisV('grabadora','pl');LISTAS.grabadora()}},archivos:{n:'Archivos',abre(){lisV('archivos');LISTAS.archivos()}},
 salud:{n:'Salud',abre(){vista(`<div class="sc"><div class="gt">Resumen<button data-a="ficha">${avatarYo(44)}</button></div><div class="gt2" style="margin:0 36px 11px">Datos anclados</div><button class="tar" data-a="corazon" style="--c:#ff375f;display:block;width:calc(100% - 32px)"><h4>${ic('heart_fill')}Frecuencia cardiaca<time>18 ene 2026</time></h4><div class="gd">86 – 142 <small>lpm</small></div>${barras()}</button><div class="tar" style="--c:#ff7a00"><h4>${ic('flame_fill')}Pasos<time>17 ene 2026</time></h4><div class="gd">11,482 <small>pasos</small></div></div><button class="tar" data-a="ficha" style="--c:#ff383c;display:block;width:calc(100% - 32px)"><h4>${ic('staroflife_fill')}Ficha médica<time>${ic('chevron_right','font-size:14px')}</time></h4><div style="font-size:17px">Abril Cano, 23 años</div></button><div class="tar" style="--c:#5e5ce6"><h4>${ic('bed_double_fill')}Sueño<time>desde el 18 ene 2026</time></h4><div class="gd">0 <small>h</small></div></div></div>${tabs([['res','heart_fill','Resumen'],['com','person_2_fill','Compartir']],'res','nada',1)}`,{c:'con salu'})}},
 encontrar:{n:'Encontrar',abre(){vista('');ent('dis')}},
 calendario:{n:'Calendario',abre(){vista('',{c:'pl'});pintaCal()}},
 reloj:{n:'Reloj',abre(){vista(`<header class="cab"><h1></h1></header><div class="sc"><div class="gt">Alarmas</div><div class="gru"><div class="fila"><div class="x"><span style="font-size:44px;font-weight:300;line-height:1.1" id="relojApp">${horaTel()}</span><small>${E.reloj?'La hora en Monte Claro':'El reloj está detenido'}</small></div></div></div><div class="tit">Otras</div><div class="gru">${[['23:00','Conteo'],['0:00','Conteo'],['1:00','Conteo'],['2:00','Conteo'],['3:00','Conteo y nos vamos']].map(a=>`<div class="fila"><div class="x"><span style="font-size:32px;font-weight:300;line-height:1.1;color:var(--t2)">${a[0]}</span><small>${a[1]}</small></div><span class="int"></span></div>`).join('')}</div></div>${tabs([['mun','globe','Mundial'],['ala','alarm_fill','Alarmas'],['cro','stopwatch_fill','Cronómetro'],['tem','timer','Timers']],'ala','nada')}`,{c:'con',al(v){v.style.setProperty('--c','var(--na)')}})}},
 youtube:{n:'YouTube',abre(){vista(`<header class="cab"><h1 style="text-align:left;font-size:21px;font-weight:700">Nadie Entra</h1>${btn('search')}</header><div class="sc"><div style="display:flex;gap:14px;align-items:center;padding:0 16px 18px">${avatar('grupo',64)}<div><b style="font-size:20px">Nadie Entra</b><br><small style="color:var(--t2);font-size:14px">@nadieentra · 18 mil suscriptores<br>Lugares que se quedaron sin gente</small></div></div>${VIDEOS.map((x,i)=>`<button class="yti" data-a="abreVid" data-v="${i}"><div class="mi"><img src="${img(x.i)}" alt=""><em>${x.s}</em></div><div class="pi">${avatar('grupo',36)}<div><b>${x.t}</b><small>Nadie Entra · ${x.v} · ${x.f}</small></div></div></button>`).join('')}</div>${tabs([['ini','house_fill','Inicio'],['sus','tv','Suscripciones'],['tu','person_crop_circle_fill','Tú']],'tu','nada')}`,{c:'yt pl con'})}},
 banco:{n:'Colibrí',abre(){vista(`<div class="sc" style="--c:#1fae98"><div class="gt">Hola, Abril</div><div class="gru" style="background:linear-gradient(140deg,#0f7f74,#064b53);color:#fff;padding:20px"><small style="opacity:.8">Cuenta Colibrí ·· 4471</small><div style="font:600 34px/1.2 var(--fr);margin:6px 0 16px">$ ••••••</div><small style="opacity:.8">Los montos están ocultos</small></div><div class="gt2">Movimientos</div><div class="gru">${BANCO.map(b=>`<div class="fila"><span class="cu" style="background:${b[2]==='d'?'#1f8f5f':'#55565c'};border-radius:50%;width:38px;height:38px">${ic(b[2]==='d'?'arrow_down_left':'creditcard_fill')}</span><div class="x">${b[1]}<small>${b[0]} 2026</small></div><span class="v">•••</span></div>`).join('')}</div><div class="nota">Activa «Mostrar montos» con tu huella en una sucursal.</div></div>`)}},
 calculadora:{n:'Calculadora',abre(){vista(`<header class="cab" style="--fd:#000">${btn('list_bullet')}<h1></h1>${btn('plus_slash_minus')}</header><div class="op"></div><div class="pa">0</div><div class="kc" style="margin-top:10px">${['⌫ g','C g','% g','÷ o','7','8','9','× o','4','5','6','− o','1','2','3','+ o','±','0','.','= o'].map(k=>{const[a,b='']=k.split(' ');return`<button class="${b}" data-a="tecCal" data-v="${a}">${a==='⌫'?ic('delete_left'):a==='±'?ic('plus_slash_minus'):a}</button>`}).join('')}</div>`,{c:'cal'});C={a:'0',p:null,o:null,n:1,x:''};}},
 mapas:{n:'Mapas',abre(){const v=vista(mapa(pin('monte',`<span class="r">${ic('building_2_fill')}</span>`),`<div class="bajo vi" style="padding-bottom:calc(var(--sb) + 14px)"><div class="gt" style="display:block;font-size:25px">Sanatorio Monte Claro<small>Edificio abandonado · Camino a Ocotal</small></div><div class="gru" style="background:var(--re)"><div class="fila"><div class="x">Altitud<small>2,910 m</small></div></div><div class="fila"><div class="x">Desde Ocotal<small>11 km de terracería, 38 min</small></div></div><div class="fila"><div class="x">Lo que dice la gente<small>«De noche se ve una luz en el tercer piso. Siempre en la misma ventana».</small></div></div></div></div>`));centra(v,'monte')}},
 mensajes:{n:'Mensajes',abre(){E.leido.sms=1;guarda();vista(`<header class="cab"><button class="bo vi tt" data-a="nada">Editar</button><h1></h1>${btn('list_bullet')}</header><div class="sc"><div class="gt">Mensajes</div>${SMS.map((s,i)=>`<button class="ch" data-a="abreSms" data-v="${i}"><span class="av" style="width:52px;height:52px">${/\d/.test(s.n)?ic('person_fill'):s.n[0]}</span><div class="cu2"><div class="l1"><b>${s.n}</b><time>${s.f}</time></div><div class="l2"><span class="dos">${s.m[s.m.length-1].t}</span></div></div></button>`).join('')}</div>${pieBus(btn('square_pencil'))}`,{c:'pl con'})}},
 correo:{n:'Mail',abre(){E.leido.correo=1;guarda();vista(`<header class="cab">${btn('chevron_left','nada','','vac')}<h1></h1><button class="bo vi tt" data-a="nada">Seleccionar</button></header><div class="sc"><div class="gt">Entrada<small>Actualizado el 18 de enero de 2026</small></div>${CORREOS.map((c,i)=>`<button class="ch" data-a="abreCorreo" data-v="${i}"><div class="cu2"><div class="l1"><b class="una">${c.de}</b><time>${c.f}</time></div><div style="font-size:15px" class="una">${c.a}</div><div class="l2"><span class="dos">${c.c.replace(/<[^>]+>/g,' ').trim()}</span></div></div></button>`).join('')}</div>${pieBus(btn('square_pencil'),btn('line_horizontal_3_decrease'in ICO?'line_horizontal_3_decrease':'list_bullet'))}`,{c:'pl con'})}},
 recordatorios:{n:'Recordatorios',abre(){vista(`<header class="cab"><h1></h1>${btn('ellipsis')}</header><div class="sc"><div class="gt" style="color:var(--az)">Viaje</div><div class="nt"><ul class="che" style="--c:var(--az)">${RECORD.map(r=>`<li class="${r[1]?'s':''}">${r[0]}</li>`).join('')}</ul></div></div>`,{c:'pl'})}},
 ajustes:{n:'Configuración',abre(){const F=g=>`<div class="gru" style="--si:59px">${g.map(f=>`<button class="fila" data-a="${f[4]?'ajuste':'nada'}" data-v="${f[4]||''}"><span class="cu" style="background:${f[1]}">${ic(f[0])}</span><div class="x">${f[2]}</div>${f[3]?`<span class="v">${f[3]}</span>`:''}${che()}</button>`).join('')}</div>`;vista(`<div class="sc"><div class="gt">Configuración</div><div class="gru"><div class="fila" style="min-height:91px">${avatarYo(60)}<div class="x"><b style="font-size:20px;font-weight:600">Abril Cano</b><small>Cuenta de Apple, iCloud y más</small></div>${che()}</div></div>${F([['airplane','#ff9230','Modo de vuelo','No'],['wifi','#0088ff','Wi-Fi','Sin conexión','wifi'],['antenna_radiowaves_left_right','#34c759','Datos celulares','Sin plan'],['battery_25','#34c759','Batería','61 %','bat']])}${F([['gear_alt_fill','#8e8e93','General','','inf'],['sun_max_fill','#0088ff','Pantalla y brillo',E.tema==='claro'?'Clara':'Oscura','pan'],['bell_fill','#ff383c','Notificaciones',''],['speaker_2_fill','#ff2d55','Sonidos y vibración','']])}<p style="text-align:center;font-size:13px;color:var(--t2);margin:6px 0 0">El sexto, versión ${EDICION}</p></div>${pieBus()}`,{c:'con',vuelve(){}})}},
 safari:{n:'Safari',abre(){vista('',{c:'web'});pintaWeb()}},
 camara:{n:'Cámara',abre(){vista(`<div class="vf"><img src="img/pasillo.jpg" alt=""></div><header class="cab" style="--fd:transparent;padding-top:var(--st0);min-height:0">${btn('bolt_slash_fill')}<h1></h1>${btn('ellipsis')}</header><div style="position:absolute;left:0;right:0;bottom:calc(var(--sb) + 122px);display:flex;justify-content:center;gap:24px;font-size:14px;font-weight:600"><span style="opacity:.8">VIDEO</span><span style="color:#ffd600">FOTO</span><span style="opacity:.8">RETRATO</span></div><div class="cb"><button data-a="ultima"><img src="${img('altura',1)}" alt="Última foto" style="width:50px;height:50px;border-radius:50%;object-fit:cover"></button><button class="ob2" data-a="dispara" aria-label="Tomar foto"></button><button class="vi" style="display:grid;place-items:center" data-a="nada">${ic('camera_rotate_fill')}</button></div>`,{c:'cam'})}},
 clima:{n:'Clima',abre(){vista(`<div class="sc" style="padding-top:calc(var(--st) + 24px)"><div style="font-size:31px">Monte Claro</div><div style="font-size:92px;font-weight:200;line-height:1.05">2°</div><div style="font-weight:600;color:rgba(255,255,255,.75)">Niebla</div><div style="font-weight:600;margin-bottom:30px">Máx.: 9° Mín.: −1°</div><div class="cj2"><p style="font-size:15px;border-bottom:.5px solid rgba(255,255,255,.25);padding-bottom:10px;margin:0 0 12px">Niebla densa toda la noche. La visibilidad es de menos de 20 metros.</p><div class="hrs">${[['Ahora','cloud_fog_fill','2°'],['4','cloud_fog_fill','1°'],['5','cloud_fog_fill','0°'],['6','cloud_fill','0°'],['7','cloud_sun_fill','1°'],['8','sun_max_fill','4°'],['9','sun_max_fill','6°']].map(h=>`<span>${h[0]}${ic(h[1])}<b>${h[2]}</b></span>`).join('')}</div></div><div class="cj2"><small style="opacity:.7">SENSACIÓN</small><div style="font-size:28px">−4°</div></div></div>`,{c:'cli'})}},
 buscador:{n:'Buscar',abre(){const v=vista(`<div class="sc" id="res"></div><div class="pde"><span class="ca vi">${ic('search','font-size:19px;margin-right:8px')}<p></p></span>${btn('xmark','inicio')}</div>`,{c:'busq'});abreTec(v,{env:'buscar',al:s=>{$('.pde p',v).innerHTML=(s.replace(/</g,'&lt;')||'<span style="color:var(--t2)">Buscar</span>')+'<span class="cur"></span>';$('#res').innerHTML=resultados(s)},envia:s=>{TEC.s=s;TEC.o.al(s)}})}}};
const dispara=()=>alerta('No se puede tomar la foto','No hay espacio disponible en el iPhone.');const ultima=()=>{abrirApp('fotos');visor(FOTOS,FOTOS.length-1)};
const sinNota=()=>alerta('Nota nueva','No hay espacio disponible en el iPhone para guardar notas nuevas.');

/* ---------- ayuda ---------- */
const pistaAct=()=>{const P=PISTAS.filter(p=>p[1](E));return P};
function mision(){
  const c=CAP[E.cap],L=[];if(E.cap>1)L.push(['Entraron','5 personas']);if(E.cap>2)L.push(['La sexta persona apareció','a la 1:43']);if(E.cap>3)L.push(['La sexta persona es','Teo']);if(E.cap>4)L.push(['Abril está en el cuarto','307']);if(E.lis)L.push(['Teléfono del cuarto','555 0307']);
  hoja(E.todos?`<h3>Ya terminaste</h3><p>Puedes seguir viendo el teléfono.</p><button class="bl cer">Listo</button>`:`<h3>Tu misión</h3><p>Abril desapareció en este sanatorio hace un año y nadie la recuerda. Para ella no ha pasado ni una noche. Ayúdala a salir.</p><small>${E.lis?'Lo que falta':'Lo que Abril necesita saber ahora'}</small><div class="ob">${E.lis?'Marca al cuarto 307 a la hora en que apareció Teo.':c.q}</div><p style="margin:0;color:var(--t2);font-size:15.5px">${E.lis?'Escribe «ya» en la nota de Abril para que el reloj empiece a correr.':'Busca en el teléfono y contéstale en la nota compartida, dentro de Notas.'}</p>${L.length?`<ul>${L.map(l=>`<li>${l[0]}<b>${l[1]}</b></li>`).join('')}</ul>`:''}<button class="bl cer" data-ir="1">${E.vist?'Listo':'Abrir la nota'}</button>`).addEventListener('click',e=>{if(e.target.closest('[data-ir]')&&!E.vist&&!E.todos)irNota('viva')},true)}
function pista(){
  if(E.todos)return alerta('Ya terminaste','Puedes volver a la 1:39 desde Configuración o empezar de nuevo.');const P=pistaAct();
  const T={c1:'Cuántas personas entraron',c2:'A qué hora apareció la sexta persona',c3:'Quién es la sexta persona',c4:'En qué cuarto está Abril',c5:'El teléfono del cuarto 307',fin:'La llamada',k1:'Abrir el álbum oculto',k2:'Abrir los conteos',k3:'Abrir la nota bloqueada',k4:'Abrir los papeles de Amalia',k5:'Abrir el expediente 42',k6:'Abrir el directorio'};
  const v=hoja(`<h3>¿Con qué te ayudo?</h3>${P.filter(p=>p[0]!=='fin'||E.lis).map(p=>`<button class="fila" data-pi="${p[0]}" style="padding:12px 2px">${ic(p[0][0]==='k'?'lock_fill':'lightbulb_fill','color:var(--am)')}<div class="x">${T[p[0]]}</div>${che()}</button>`).join('')}`);
  v.addEventListener('click',e=>{const b=e.target.closest('[data-pi]');if(!b)return;e.stopPropagation();v.remove();const p=PISTAS.find(x=>x[0]===b.dataset.pi),ver=n=>{E.pista[p[0]]=Math.max(E.pista[p[0]]||0,n);guarda();alerta(`Pista ${n} de 3`,p[2][n-1],n<3?[['Otra pista',()=>ver(n+1)],['Listo']]:[['Listo']])};ver(1)},true)}
function menuToque(){const v=document.createElement('div');v.className='vel';v.innerHTML=`<div class="mt vi">${[['mision','flag','Misión'],['pista','lightbulb','Pista'],['inicio','house_fill','Inicio'],['bloquea','lock_fill','Bloquear']].map(b=>`<button data-m="${b[0]}">${ic(b[1])}${b[2]}</button>`).join('')}</div>`;v.onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-m]');v.remove();if(b)({mision,inicio,pista,bloquea})[b.dataset.m]()};$('#tel').append(v)}
function armaToque(){
  const t=$('#toque'),T=$('#tel');let p=null,o,mov,tm;const pon=(x,y)=>{const W=T.clientWidth,H=T.clientHeight;x=x<W/2-28?6:W-62;y=Math.max(70,Math.min(H-170,y));t.style.left=x+'px';t.style.top=y+'px';E.toque=[x>99?1:0,y/H];guarda()};
  const ini=()=>{const q=E.toque||[1,.6];pon(q[0]?999:0,q[1]*T.clientHeight)};ini();addEventListener('resize',ini);
  t.onpointerdown=e=>{p=[e.clientX,e.clientY];o=[t.offsetLeft,t.offsetTop];mov=0;t.setPointerCapture(e.pointerId)};
  t.onpointermove=e=>{if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(Math.hypot(dx,dy)>8)mov=1;if(mov){t.style.left=o[0]+dx+'px';t.style.top=o[1]+dy+'px'}};
  t.onpointerup=e=>{if(!p)return;p=null;if(mov)return pon(t.offsetLeft,t.offsetTop);if($('.vel')||$('#clave')){$$('.vel').forEach(x=>x.remove());$('#clave')?.remove();return}menuToque()};t.onclick=e=>e.stopPropagation();
}

/* ---------- principio ---------- */
function intro(){
  if(E.fase>=3){$('#toque').classList.toggle('nv',!$('#bloqueo').classList.contains('nv'));if(E.reloj&&minuto()>45)late();return}
  if(E.fase===2)return cuantos();
  const L=['Es la noche del 17 de enero. Tú y tus amigos subieron al sanatorio Monte Claro. Lleva cerrado más de cincuenta años.','Están en el tercer piso cuando suena un teléfono.','Está en el piso del pasillo, lleno de polvo. Ninguno de ustedes lo trajo.','No debería tener batería.'];
  negro(L.map((t,i)=>`<p style="animation-delay:${rapido?0:i*3.1}s">${t}</p>`).join('')+`<button class="bl" style="animation-delay:${rapido?0:12.4}s" data-a="levanta">Levantarlo</button>`);
}
function levanta(){activa();carga(['timbre','hola','aviso']);E.fase=1;guarda();$('#negro')?.remove();entra(0)}
function entra(v){
  const d=pantLlam('llamada entrante','Teo','te0');$('.cu3',d).insertAdjacentHTML('afterend',`<div class="dos2"><button class="lb ro" data-c="no">${ic('phone_down_fill')}Rechazar</button><button class="lb ve" data-c="si">${ic('phone_fill')}Contestar</button></div>`);pon(EFE,'timbre',1);
  LL.no=async()=>{calla();d.remove();$('#bloqueo').classList.remove('nv');await espera(rapido?5:1700);entra(1)};
  LL.si=async()=>{EFE.pause();$('.dos2',d).remove();$('.cu3',d).insertAdjacentHTML('afterend',botones());corre(d);let vi=1;LL.cuelga=()=>{if(vi){vi=0;ya()}};const ya=()=>finLlam(()=>{E.fase=2;guarda();cuantos()});await habla(d,'hola',HAB.hola);if(vi){vi=0;ya()}};
}
function cuantos(){
  negro(`<p>Se corta la llamada.</p><p style="animation-delay:${rapido?0:2}s">Volteas a ver a tu grupo. Los cuentas en silencio.</p><p style="animation-delay:${rapido?0:4.4}s"><b>¿Cuántas personas entraron contigo esta noche al sanatorio, contándote?</b></p><div class="nms" style="animation-delay:${rapido?0:5.6}s">${[2,3,4,5,6,7].map(n=>`<button data-a="somos" data-v="${n}">${n}</button>`).join('')}</div>`)}
function somos(n){E.n=+n;E.fase=3;guarda();$('#negro').remove();$('#bloqueo').classList.remove('nv','fuera');capitulo(1);pintaBloqueo();pintaInicio()}

/* ---------- instalación ---------- */
async function avance(){try{const n=(await caches.keys()).find(k=>k==='sexto-'+VERSION);if(!n)return 0;return(await(await caches.open(n)).keys()).length/LISTA.length}catch(e){return 0}}
async function descarga(alListo){
  const b=$('#inst .prog b'),t=$('#inst .pt');let q=0,ult=-1;
  for(;;){const p=Math.min(1,await avance());if(!$('#inst'))return;if(b)b.style.width=p*100+'%';if(p>=1){t.textContent='Listo. Ya funciona sin internet.';alListo&&alListo();return}
    t.textContent=`Guardando el juego en el teléfono: ${Math.floor(p*100)} %`;q=p===ult?q+1:0;ult=p;if(q===40){t.textContent='La descarga va lenta. Revisa tu conexión y no cierres esta pantalla.';navigator.serviceWorker?.getRegistration().then(r=>r&&r.update()).catch(()=>{})}await espera(300)}
}
function pantallaInst(){
  const d=document.createElement('div');d.id='inst';d.className='capa';
  d.innerHTML=instalada?`<div style="margin:auto 0"><h1>Preparando</h1><p class="pt">Guardando el juego en el teléfono</p><div class="prog"><b></b></div><p style="margin-top:14px">Sólo pasa la primera vez. Después no necesita internet.</p></div>`:
  `<h1>Antes de empezar</h1><p>Este juego se guarda en tu teléfono y luego funciona sin internet. Hazlo una sola vez, con conexión:</p><ol><li>${ic('square_arrow_up')}<span>En Safari, toca <b>Compartir</b>. Si no lo ves, está en el botón de tres puntos.</span></li><li>${ic('plus_app')}<span>Elige <b>Agregar a inicio</b>, deja activado <b>Abrir como app web</b> si aparece, y confirma.</span></li><li>${ic('device_phone_portrait')}<span>Abre el icono <b>El sexto</b> desde tu pantalla de inicio.</span></li><li>${ic('checkmark_circle_fill')}<span>Espera a que diga que está listo. Ya puedes quedarte sin internet.</span></li></ol><p class="pt" style="margin:0"></p><div class="prog"><b></b></div><p style="margin:12px 0 0;font-size:15px">Se disfruta más con audífonos y con poca luz.</p><button class="tx" data-a="sinInstalar">Jugar aquí sin agregarlo</button><p style="margin:14px 0 0;font-size:13px;text-align:center">Versión ${EDICION}</p>`;
  $('#tel').append(d);descarga(instalada?async()=>{await espera(700);d.remove();intro()}:null);
}
function sinInstalar(){$('#inst').remove();intro()}
const nada=()=>{};
const ACC={volver,app:(v,el)=>abrirApp(v,el),suena:suenaR,transcribe,desbloquea,linterna,inicio,chat:abreChat,infoChat,waTab,foto1,fotoG,fTab,album,abreOcu,tecCal,mueveMes,diaCal,abreNota,escNota,mandaNota,masNota,sinNota,escChat,mandaChat,abreCorreo,abreSms,abreCont,chatC,llamaC,llamaA,telTab,marca,borraN,abreConteos,carpeta,abreDoc,cambiaWeb,pestanas,entTab,abreVid,ficha,corazon,ajuste,ponTema,legales,busca,irNota,irCont,dispara,ultima,finDos,otraVez,regresa,mira,deCero,levanta,somos,sinInstalar,nada};
document.addEventListener('click',e=>{activa();if(TEC&&e.target.closest('.sc')&&!e.target.closest('[data-a]'))return cierraTec();const b=e.target.closest('[data-a]');if(b&&ACC[b.dataset.a])ACC[b.dataset.a](b.dataset.v,b)});
/* deslizar: subir para desbloquear, desde el borde izquierdo para volver */
let ds=null;addEventListener('pointerdown',e=>{const r=$('#tel').getBoundingClientRect();ds=[e.clientX,e.clientY,e.clientX-r.left]},{passive:true});
addEventListener('pointerup',e=>{if(!ds)return;const dx=e.clientX-ds[0],dy=e.clientY-ds[1],b=$('#bloqueo'),x0=ds[2];ds=null;if($('#negro')||$('#llam')||$('.vel')||$('#clave'))return;if(!b.classList.contains('nv')){if(dy<-55&&b.style.pointerEvents!=='none')desbloquea();return}if(x0<26&&dx>70&&Math.abs(dy)<70&&pila.length>1)volver()},{passive:true});
document.addEventListener('gesturestart',e=>e.preventDefault());
(async()=>{
  if(!instalada&&!iphone){$('#tel').classList.add('falsa');$('#estado').classList.remove('nv')}
  tema();pintaInicio();pintaBloqueo();armaToque();late();Object.keys(E.pend).forEach((k,i)=>programa(k,9e3+i*2e4));
  if(E.fase>=4&&E.flu&&0)finTres('todos');
  const sw='serviceWorker'in navigator&&location.protocol.startsWith('http');if(sw){const S=navigator.serviceWorker,habia=!!S.controller;S.addEventListener('controllerchange',()=>{if(!habia)return;if($('#inst')||(!$('#llam')&&!E.reloj&&($('#negro')||!$('#bloqueo').classList.contains('nv'))))return location.reload();banner('ajustes','Actualización lista','Toca aquí para abrirla. Tu avance se conserva.',()=>location.reload())});
    S.register('sw.js',{updateViaCache:'none'}).then(r=>{const u=()=>r.update().catch(()=>{});if(habia)u();document.addEventListener('visibilitychange',()=>document.hidden||u())}).catch(()=>{})}navigator.storage?.persist?.().catch(()=>{});
  if(sw&&iphone&&!(instalada&&await avance()>=1))pantallaInst();else intro();
})();
