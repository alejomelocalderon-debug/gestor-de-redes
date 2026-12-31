'use strict';
{
/* ---------- utilidades ---------- */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
class Raw{constructor(s){this.s=s}toString(){return this.s}}
const out=v=>v instanceof Raw?v.s:Array.isArray(v)?v.map(out).join(''):v===false||v==null?'':esc(v);
// html`` escapa todo valor salvo otro html``
const html=(p,...v)=>new Raw(p.map((s,i)=>s+(i<v.length?out(v[i]):'')).join(''));
const fmt=n=>n==null?'sin dato':Math.abs(n)>=1e5?new Intl.NumberFormat('es-CO',{notation:'compact',maximumFractionDigits:1}).format(n):new Intl.NumberFormat('es-CO',{maximumFractionDigits:1}).format(n);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const day=s=>{const[y,m,d]=s.slice(0,10).split('-').map(Number);return new Date(y,m-1,d)};
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const fecha=(d,o)=>new Intl.DateTimeFormat('es-CO',o).format(d);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const nowIn=tz=>new Intl.DateTimeFormat('sv-SE',{timeZone:tz,dateStyle:'short',timeStyle:'medium'}).format(new Date()).replace(' ','T').slice(0,16);
const offset=(when,tz)=>{const base=new Date(when+':00Z');const p=new Intl.DateTimeFormat('en-US',{timeZone:tz,timeZoneName:'longOffset'}).formatToParts(base).find(x=>x.type==='timeZoneName').value.replace('GMT','');return p||'+00:00'};
const hora=w=>{const h=+w.slice(11,13);return `${h%12||12}:${w.slice(14,16)} ${h<12?'a.\u00a0m.':'p.\u00a0m.'}`};
const safe=u=>/^https:\/\//i.test(u||'')?u:null;
let tT;const toast=m=>{const t=$('#toast');t.textContent=m;try{t.hidePopover();t.showPopover()}catch{}t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),5000)};
const store={get(k){try{return JSON.parse(localStorage.getItem('gr:'+k))}catch{return null}},set(k,v){try{v==null?localStorage.removeItem('gr:'+k):localStorage.setItem('gr:'+k,JSON.stringify(v))}catch{}}};
const copy=async t=>{try{await navigator.clipboard.writeText(t);toast('Texto copiado')}catch{toast('No se pudo copiar. Selecciona el texto y cópialo a mano.')}};

/* ---------- catálogo ---------- */
const NETS={
 instagram:{n:'Instagram',c:'#d62976',max:2200,url:u=>`https://www.instagram.com/${u}/`,go:()=>'https://www.instagram.com/'},
 facebook:{n:'Facebook',c:'#1877f2',max:63206,url:u=>`https://www.facebook.com/${u}`,go:()=>'https://business.facebook.com/latest/composer'},
 tiktok:{n:'TikTok',c:'#00a7a0',max:2200,url:u=>`https://www.tiktok.com/@${u}`,go:()=>'https://www.tiktok.com/tiktokstudio/upload'},
 youtube:{n:'YouTube',c:'#e52d27',max:5000,url:u=>/^UC[\w-]{20,}$/.test(u)?`https://www.youtube.com/channel/${u}`:`https://www.youtube.com/@${u}`,go:()=>'https://studio.youtube.com/'},
 linkedin:{n:'LinkedIn',c:'#0a66c2',max:3000,url:u=>`https://www.linkedin.com/${/^(in|company)\//.test(u)?u:'company/'+u}`,go:()=>'https://www.linkedin.com/feed/?shareActive=true'},
 twitter:{n:'X',c:'#7a7a7a',max:280,url:u=>`https://x.com/${u}`,go:t=>'https://x.com/intent/post?text='+encodeURIComponent(t)},
 threads:{n:'Threads',c:'#a05a2c',max:500,url:u=>`https://www.threads.com/@${u}`,go:t=>'https://www.threads.com/intent/post?text='+encodeURIComponent(t)},
 pinterest:{n:'Pinterest',c:'#bd081c',max:500,url:u=>`https://www.pinterest.com/${u}/`,go:()=>'https://www.pinterest.com/pin-creation-tool/'},
 bluesky:{n:'Bluesky',c:'#3a9bff',max:300,url:u=>`https://bsky.app/profile/${u}`,go:t=>'https://bsky.app/intent/compose?text='+encodeURIComponent(t)}};
const ST={idea:'Idea',borrador:'Borrador',listo:'Lista, la publico yo',programado:'Programada',error:'Falta algo',publicado:'Publicada'};
const VIEWS=[['resumen','Inicio'],['calendario','Calendario'],['analitica','Cómo voy'],['marcas','Perfiles'],['biblioteca','Ideas y textos'],['crecimiento','Crecimiento'],['competencia','Competencia'],['conectar','Conexiones']];
// f seguidores, v vistas, r alcance, i interacciones
const EV={instagram:'fvri',facebook:'fvri',youtube:'fv'};
const ML={f:'Seguidores',v:'Vistas',r:'Alcance',i:'Interacciones',c:'Contenidos'};
const RV=['instagram','youtube'],PUBL=['instagram','facebook','youtube','linkedin','tiktok','twitter'],BUF=['tiktok','twitter'];
const APP={instagram:'meta',facebook:'meta',youtube:'youtube',linkedin:'linkedin',tiktok:'tiktok',twitter:'twitter'};
const TZS=['America/Bogota','America/Mexico_City','America/Lima','America/Santiago','America/Argentina/Buenos_Aires','America/New_York','America/Los_Angeles','Europe/Madrid','UTC'];

/* ---------- estado ---------- */
let mt=store.get('motor'),info_=null;
const S={view:'resumen',brand:store.get('marca')||'*',brands:[],posts:[],rivals:[],snips:[],hist:{},ready:false,loadErr:'',late:false,mode:store.get('modoCal')||'mes',cur:new Date(),net:null,range:30,metric:'r',vista:'todo',orden:'i',data:{},busy:{},pic:{},plan:null,diag:null,q:'',st:''};
const brand=id=>S.brands.find(b=>b.id===id);
const cur=()=>brand(S.brand)||(S.brands.length===1?S.brands[0]:null);
const mine=l=>S.brand==='*'?l:l.filter(x=>x.brandId===S.brand);
const tzOf=b=>b?.tz||'America/Bogota';
const netsOf=b=>Object.keys(NETS).filter(n=>b?.nets?.[n]);
// un perfil sin usuarios guardados puede planear en cualquier red
const pickable=b=>netsOf(b).length?netsOf(b):Object.keys(NETS);
const auto=(b,n)=>!!(mt&&b?.auto?.includes(n));
const ico=k=>new Raw(Vida.ICO[k]);
const red=n=>html`<span class="red ${n}" title="${NETS[n]?.n}">${Vida.glifo(n)?new Raw(Vida.glifo(n)):html`<b>${(NETS[n]?.n||'?')[0].toUpperCase()}</b>`}</span>`;
// redes que no vienen en el catálogo: cada perfil guarda su nombre en extra; el enlace va en nets
const BASE=['instagram','facebook','tiktok','youtube','linkedin','twitter'];
// redes que maneja un perfil: las elegidas en «Editar», más las que ya tengan cuenta
const redesDe=b=>[...new Set([...(b.solo?.length?BASE.filter(n=>b.solo.includes(n)):BASE),...netsOf(b)])];
const otra=(id,n,go)=>{if(!NETS[id]||NETS[id].otra)NETS[id]={n,otra:1,c:'#5a5573',max:5000,url:u=>safe(u)||'#marcas',go:()=>safe(go)||'#marcas'}};
function redesOtras(){const u=new Set([...S.posts.flatMap(p=>p.nets||[]),...[...S.rivals,...S.brands].flatMap(r=>Object.keys(r.nets||{}))]);for(const id of u)if(/^otra-/.test(id)&&!NETS[id])otra(id,cap(id.slice(5).replaceAll('-',' ')));for(const b of S.brands)for(const[id,x]of Object.entries(b.extra||{}))otra(id,x.n,b.nets?.[id])}
const enlace=(n,u)=>NETS[n].url(NETS[n].otra?u:encodeURI(u));
const dots=ns=>ns.length?html`<span class="reds">${ns.map(red)}</span>`:'';
const hex=c=>/^#[\da-f]{6}$/i.test(c)?c:'#7a1fe0';
const pronto=b=>{const a=nowIn(tzOf(b)),z=iso(add(day(a),7));return S.posts.filter(p=>p.brandId===b.id&&['listo','programado'].includes(p.status)&&p.when>=a&&p.when<z).sort((x,y)=>x.when.localeCompare(y.when))};
const espera=b=>S.posts.filter(p=>p.brandId===b.id&&(p.status==='error'||due(p)));
const animo=b=>espera(b).length?'alerta':pronto(b).length?'activo':'calma';
// foto de cada perfil: la que subiste, la de una de sus redes conectadas o su inicial
const propia=f=>/^data:image\/jpeg;base64,[\w+/=]+$/.test(f||'')?f:'';
let caras=store.get('caras')||{};
const suRed=b=>{const c=caras[b.id];return c&&auto(b,c.n)?propia(c.img):''};
const siglas=n=>{const w=String(n||'').split(/\s+/).filter(x=>/^[\p{L}\p{N}]/u.test(x)&&!/^(de|del|la|las|el|los|y|e)$/i.test(x));return((w[0]||'?')[0]+(w[1]?.[0]||'')).toUpperCase()};
const fichas={},inicial=b=>{const t=siglas(b.name),k=t+b.color;return fichas[k]||='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360"><linearGradient id="g" x2="1" y2="1"><stop stop-color="${hex(b.color)}"/><stop offset="1" stop-color="${shade(b.color,0)}"/></linearGradient><rect width="360" height="360" fill="url(#g)"/><text x="180" y="${t[1]?232:244}" font-family="Arial,sans-serif" font-weight="900" font-size="${t[1]?148:184}" text-anchor="middle" fill="#fff" stroke="${shade(b.color,0)}" stroke-width="10" paint-order="stroke">${esc(t)}</text></svg>`).replace(/[()']/g,c=>'%'+c.charCodeAt(0).toString(16))};
const foto=b=>propia(b.foto)||suRed(b)||inicial(b);
const cara=(b,a)=>html`<i class="car ${a==='alerta'?'alerta':''}" style="background-image:url(${foto(b)})"></i>`;
// recorta en cuadrado y reduce
const cuadra=(im,l)=>{const q=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=l;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,l,l);x.drawImage(im,(im.width-q)/2,(im.height-q)/2,q,q,0,0,l,l);return c.toDataURL('image/jpeg',.8)};
// pide al motor la foto de cada perfil cuando la página ya se ve, y la guarda aquí una semana
let trayendo;
async function traeCaras(){if(!mt||trayendo||!(info_?.v>=6))return;trayendo=1;const m=mt,g={};for(const b of S.brands)if(caras[b.id])g[b.id]=caras[b.id];caras=g;
 const redes=b=>PUBL.filter(n=>b.auto?.includes(n)),marca=b=>redes(b).map(n=>n+':'+(b.on?.[n]?.id||b.on?.[n]?.n||'')).join(),l=S.brands.filter(b=>{const c=caras[b.id];return redes(b).length&&!propia(b.foto)&&!(c&&c.de===marca(b)&&Date.now()-c.t<(c.img?7:1)*864e5)});
 const uno=async()=>{for(let b;(b=l.shift())&&mt===m;){const de=marca(b);let v=null,img='';try{v=await motor('cara',{b:b.id,nets:redes(b)});if(/^data:image\/(jpeg|png|webp|gif);base64,[\w+/=]+$/.test(v?.img)){const im=new Image;im.src=v.img;await im.decode();img=cuadra(im,360)}}catch{}
  if(mt!==m)return;const a=caras[b.id];caras[b.id]=img?{t:Date.now(),de,n:v.net,img}:{...a,t:Date.now()-(a?.img?6*864e5:0),de};store.set('caras',caras)}};
 await Promise.all([uno(),uno(),uno()]);if(mt===m)paint();trayendo=0}
const dice=b=>{const e=espera(b).length,p=pronto(b)[0];return e?`${b.name}: ${e===1?'una publicación te espera':e+' publicaciones te esperan'}`:p?`${b.name}: sale el ${fecha(day(p.when),{weekday:'long'})} a las ${hora(p.when)}`:`${b.name}: nada en los próximos siete días`};
const vacio=(b,t,x='')=>html`<div class="vacio">${b?cara(b,'calma'):''}<div><p>${t}</p>${x}</div></div>`;
const colores=()=>S.brands.length?S.brands.map(b=>hex(b.color)):['#7a1fe0','#fff04d','#ff5d5d','#12a37f'];
const festeja=b=>Vida.fiesta(b?[hex(b.color),'#fff04d','#ffffff']:colores());
const textFor=(p,n)=>p.alt?.[n]||p.text||'';
/* guardado: en el motor si está encendido, en este navegador mientras tanto */
async function motor(a,d={},m=mt){if(!m)throw{message:'Primero enciende el motor en Conexiones.'};let r;
 try{r=await(await fetch(m.url,{method:'POST',body:JSON.stringify({k:m.k,a,...d})})).json()}catch{throw{message:'No pude hablar con el motor. Revisa tu conexión y que esté implementado para «Cualquier usuario».'}}
 if(!r.ok)throw{message:r.e};return r.v}
const COLS=['brands','posts','rivals','snips'];
const local=()=>store.get('datos')||{};
function absorb(d){for(const c of COLS)S[c]=Object.entries(d[c]||{}).map(([id,x])=>({...x,id}));S.brands.sort((a,z)=>(a.created||0)-(z.created||0));S.hist=Object.fromEntries(Object.entries(d.hist||{}).map(([k,v])=>[k,v.days||{}]));S.ready=true}
let gen=0;
const put1=(c,id,data)=>{gen++;S[c]=S[c].filter(x=>x.id!==id);if(data)S[c].push({...data,id});if(c==='brands')S.brands.sort((a,z)=>(a.created||0)-(z.created||0));if(!mt)guardaLocal();paint()};
const guardaLocal=()=>store.set('datos',{...Object.fromEntries(COLS.map(k=>[k,Object.fromEntries(S[k].map(x=>[x.id,strip(x)]))])),hist:Object.fromEntries(Object.entries(S.hist).map(([k,days])=>[k,{days}]))});
async function anota(b,n,f){const id=`${b.id}__${n}`,k=iso(new Date()).replaceAll('-',''),days={...S.hist[id],[k]:{...S.hist[id]?.[k],f}};if(mt)await motor('put',{col:'hist',id,data:{days}});gen++;S.hist={...S.hist,[id]:days};if(!mt)guardaLocal();paint()}
const save=async(col,id,data,x)=>{id=id||crypto.randomUUID();if(mt)await motor('put',{col,id,data,...x});put1(col,id,data);return id};
const erase=async(col,id)=>{if(mt)await motor('del',{col,id});put1(col,id,null)};
async function sync(){if(!mt)return absorb(local());const g=gen,d=await motor('load');if(g===gen){absorb(d);store.set('copia',{u:mt.url,d})}}
const strip=({id,prev,...o})=>JSON.parse(JSON.stringify(o));
const why=e=>e?.message||'Algo falló. Inténtalo otra vez.';
const fail=e=>toast('No se guardó. '+why(e));

/* ---------- mediciones ---------- */
const num=v=>v==null||v===''||isNaN(v)?null:Number(v);
const sum=a=>{const x=a.filter(v=>v!=null);return x.length?x.reduce((p,c)=>p+c,0):null};
// carga con estado: S.data[key]={v}|{e}
function load(key,fn){if(S.data[key]||S.busy[key])return;S.busy[key]=1;fn().then(v=>S.data[key]={v,at:Date.now()},e=>S.data[key]={e:why(e)}).finally(()=>{delete S.busy[key];paint()})}
const refresh=pre=>{for(const k in S.data)if(k.startsWith(pre))delete S.data[k];paint()};
const slug=s=>String(s).replace(/[^\w.-]/g,'_').slice(0,80);
const loadEvo=(b,n)=>load(`evo|${b.id}|${n}`,()=>motor('evo',{b:b.id,net:n}));
const series=(b,n)=>({...(S.hist[`${b.id}__${n}`]||{}),...(S.data[`evo|${b.id}|${n}`]?.v||{})});
function stats(b,n,days){const all=series(b,n),min=iso(add(new Date(),-days+1)).replaceAll('-',''),ks=Object.keys(all).filter(k=>k>=min).sort(),f=ks.map(k=>all[k].f).filter(v=>v!=null),o={ks,all,f:f.length?f.at(-1):null,df:f.length>1?f.at(-1)-f[0]:null};for(const k of['v','r','i','c'])o[k]=sum(ks.map(d=>all[d][k]));return o}
// mismo tramo inmediatamente anterior, solo si ambos están medidos casi todos los días
function antes(b,n,m,days){const all=series(b,n),k=i=>iso(add(new Date(),-i)).replaceAll('-',''),t=o=>Array.from({length:days},(_,i)=>all[k(i+o)]?.[m]).filter(v=>v!=null),a=t(0),z=t(days);if(a.length<days*.8||z.length<days*.8)return null;const x=sum(z);return x?(sum(a)-x)/x*100:null}
// cambio diario de seguidores: ganados y perdidos si la red los da; si no, la diferencia con la medición anterior
function balance(b,n){const all=series(b,n),ks=Object.keys(all).filter(k=>all[k].f!=null||all[k].g!=null).sort();return ks.map((k,i)=>all[k].g!=null?{k,g:all[k].g,p:all[k].p||0,v:all[k].g-(all[k].p||0)}:i&&all[ks[i-1]].f!=null&&all[k].f!=null?{k,v:all[k].f-all[ks[i-1]].f}:null).filter(Boolean)}
const parseD=s=>{s=String(s||'');if(/^\d{8}/.test(s))return `${s.slice(0,4)}-${s.slice(4,6)}-${s.slice(6,8)}`+(s.length>=12?`T${s.slice(8,10)}:${s.slice(10,12)}`:'');return s.slice(0,16)};
// fecha de la red a la hora local del perfil
const toTz=(d,tz)=>new Intl.DateTimeFormat('sv-SE',{timeZone:tz,dateStyle:'short',timeStyle:'medium'}).format(new Date(String(d).replace(/\+0000$/,'Z'))).replace(' ','T').slice(0,16);
const loadCont=(b,n)=>load(`cont|${b.id}|${n}`,async()=>{const min=iso(add(new Date(),-90));return(await motor('cont',{b:b.id,net:n})).map(x=>({...x,d:toTz(x.d,tzOf(b))})).filter(x=>x.d>=min).sort((a,z)=>z.d.localeCompare(a.d))});
const loadDemo=(b,n)=>load(`demo|${b.id}|${n}`,()=>motor('demo',{b:b.id,net:n}));
const loadRiv=(b,n)=>load(`riv|${b.id}|${n}`,async()=>Promise.all(S.rivals.filter(r=>r.brandId===b.id&&r.nets?.[n]).map(async r=>{try{const x=await motor('rival',{b:b.id,net:n,h:r.nets[n]});return{id:r.id,n:r.name,f:x.f,p:x.p,l:sum(x.posts.map(p=>p.l)),c:sum(x.posts.map(p=>p.c)),posts:x.posts.map(p=>({...p,o:r.name,d:toTz(p.d,tzOf(b))}))}}catch(e){return{id:r.id,n:r.name,e:why(e)}}})));
// mejores horas según publicaciones reales: cada una pesa frente al promedio de su cuenta
function best(b,n){const own=S.data[`cont|${b.id}|${n}`],riv=S.data[`riv|${b.id}|${n}`];if(!own||(RV.includes(n)&&!riv))return null;
 const g=[(own.v||[]).map(x=>({d:x.d,i:x.i||0})),...(riv?.v||[]).map(r=>(r.posts||[]).map(p=>({d:p.d,i:(p.l||0)+(p.c||0)})))],h={};let N=0;
 for(const l of g){const m=sum(l.map(x=>x.i))/l.length;if(!m)continue;for(const x of l){N++;const w=day(x.d).getDay()||7,H=+x.d.slice(11,13);for(const[o,k]of[[-1,.5],[0,1],[1,.5]]){const q=H+o;if(q<0||q>23)continue;h[w+'|'+q]=(h[w+'|'+q]||0)+x.i/m*k}}}
 return{N,all:Object.entries(h).map(([k,v])=>({d:+k.split('|')[0],h:+k.split('|')[1],v}))}}
const errBox=(e,pre)=>html`<p class="note err">${e} <button class="lnk" data-act="refresh" data-k="${pre}">Reintentar</button></p>`;

/* ---------- vistas ---------- */
const figura=(b,i)=>html`<button class="fig" data-act="pick" data-id="${b.id}" title="${dice(b)}" style="--i:${i}">${cara(b,animo(b))}<span>${b.name}</span></button>`;
const noBrand=()=>html`<section class="elige"><p>${S.brands.length?'Esta sección trabaja con un perfil a la vez. Elige con quién quieres trabajar.':'Todavía no hay perfiles.'}</p><div class="elenco">${S.brands.map(figura)}</div><div class="row"><button data-act="brand">Agregar perfil</button></div></section>`;
const head=(t,x)=>html`<div class="top"><div class="tit">${brand(S.brand)?cara(brand(S.brand),animo(brand(S.brand))):''}<h1>${t}</h1></div>${x}</div>`;
const due=p=>p.status==='listo'&&p.when&&p.when<=nowIn(tzOf(brand(p.brandId)));
const label=p=>due(p)?'Hora de publicar':ST[p.status];
const postRow=p=>html`<div class="item pub">${brand(p.brandId)?cara(brand(p.brandId)):html`<span></span>`}<div><p class="small muted">${dots(p.nets||[])}${brand(p.brandId)?.name||'Sin perfil'}${p.when?html` · ${cap(fecha(day(p.when),{weekday:'short',day:'numeric',month:'short'}))}, ${hora(p.when)}`:''} <span class="tag ${p.status} ${due(p)?'go':p.status==='error'?'err':''}">${label(p)}</span></p><p class="clip">${p.title||p.text||'Sin texto'}</p></div><button data-act="edit" data-id="${p.id}">Abrir</button></div>`;
const movable=p=>!Object.keys(p.done||{}).length&&!['publicado','error'].includes(p.status);
const thumb=f=>S.pic[f?.id]?html`<img src="${S.pic[f.id]}" alt="">`:'';
const pill=p=>html`<button class="pill ${p.status==='borrador'?'draft':''}" style="--c:${brand(p.brandId)?.color||'#7a1fe0'}" data-act="edit" data-id="${p.id}" title="${brand(p.brandId)?.name}" ${movable(p)?new Raw('draggable="true"'):''}><b>${hora(p.when)}</b> ${dots(p.nets||[])}<span>${p.title||p.text||'Sin texto'}</span></button>`;
const dayPosts=d=>mine(S.posts).filter(p=>p.when?.startsWith(d)&&p.status!=='idea').sort((a,z)=>a.when.localeCompare(z.when));
const dayCell=(d,m)=>{const k=iso(d);return html`<div class="day ${m!=null&&d.getMonth()!==m?'off':''} ${k===iso(new Date())?'today':''}" data-day="${k}"><button class="n" data-act="new" data-day="${k}" aria-label="Crear publicación el ${fecha(d,{day:'numeric',month:'long'})}">${d.getDate()}</button>${dayPosts(k).map(pill)}</div>`};
const DOW=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
const monday=d=>add(d,-((d.getDay()+6)%7));
const agenda=(a,n)=>{const l=Array.from({length:n},(_,i)=>add(a,i)).filter(d=>dayPosts(iso(d)).length||iso(d)===iso(new Date()));return html`<div class="agenda list">${l.length?l.map(d=>html`<div><div class="top"><h3>${cap(fecha(d,{weekday:'long',day:'numeric',month:'long'}))}</h3><button class="lnk" data-act="new" data-day="${iso(d)}">Agregar</button></div>${dayPosts(iso(d)).map(postRow)}</div>`):html`<p class="muted">No hay publicaciones en estas fechas.</p>`}</div>`};
const grid=(a,n,m)=>html`<div class="cal ${n===7?'week':''}">${DOW.map(x=>html`<div class="dow">${x}</div>`)}${Array.from({length:n},(_,i)=>dayCell(add(a,i),m))}</div>${agenda(a,n)}`;

// siguiente paso para dejar el gestor andando; desaparece cuando están todos
const ruta=()=>{const q=[['Crea tus perfiles','Uno por proyecto, con sus redes.',S.brands.length,html`<button class="pri" data-act="brand">Agregar perfil</button>`],
 ['Enciende el motor','Es gratis y publica aunque tu computador esté apagado.',mt,html`<a class="btn pri" href="#conectar">Encender</a>`],
 ['Conecta una red','Entras a tu cuenta, aceptas y listo.',S.brands.some(b=>b.auto?.length),html`<a class="btn pri" href="#marcas">Conectar</a>`],
 ['Programa la primera','Elige perfil, texto, imagen y hora.',S.posts.some(p=>['programado','publicado'].includes(p.status)),html`<button class="pri" data-act="new">Crear publicación</button>`]],k=q.findIndex(x=>!x[2]);
 return k<0?'':html`<div class="paso"><b>${k+1}<small>de 4</small></b><span><strong>${q[k][0]}</strong>${q[k][1]}</span>${q[k][3]}</div>`};
const letras=t=>{let i=0;return html`<h1 aria-label="${t}">${t.split(' ').map(w=>html`<i aria-hidden="true" style="--i:${i++}">${w}</i> `)}</h1>`};
// tres mundos con los mismos perfiles: cada carga trae uno distinto al anterior
const MUNDOS={revuelo:{h:'Publica y arma revuelo',s:'Toca una foto para entrar a ese proyecto.'},orbita:{h:'¿A qué mundo vamos hoy?',s:'Toca un planeta para entrar a ese proyecto.'},parche:{h:'Tu parche ya está listo',s:'Toca un muñeco para entrar a ese proyecto.'}};
let mundo;function ponMundo(k){mundo=k;store.set('mundo',k);document.documentElement.dataset.mundo=k}
{const o=Object.keys(MUNDOS).filter(k=>k!==store.get('mundo'));ponMundo(o[Math.random()*o.length|0])}
const escenario=()=>{const b=brand(S.brand),l=b?[b]:S.brands,hoy=p=>p.when.slice(0,10)===nowIn(tzOf(brand(p.brandId))).slice(0,10),e=l.flatMap(espera).length,s7=l.flatMap(pronto).sort((x,y)=>x.when.localeCompare(y.when)),h=s7.filter(hoy).length;
 const t=b?b.name:e?(e===1?'Una publicación te espera':`${e} publicaciones te esperan`):h?(h===1?'Hoy sale una publicación':`Hoy salen ${h} publicaciones`):MUNDOS[mundo].h;
 const d=b?dice(b).slice(b.name.length+2):l.length?MUNDOS[mundo].s:'Crea un perfil por cada proyecto y conecta sus redes.';
 const s=b?medidas(b).map(n=>{if(viva(b,n))loadEvo(b,n);return stats(b,n,30)}):[],f=sum(s.map(x=>x.f)),df=sum(s.map(x=>x.df));
 return html`<section class="hero ${b?'solo':''}" style="${b?`--r:${hex(b.color)}`:''}"><div class="izq">${b?html`<button class="volver" data-act="pick" data-id="*">Ver todos mis perfiles</button>`:''}${letras(t)}<p class="sub">${cap(d)}</p>
 ${b?html`<div class="datos">${f!=null?html`<div><b>${fmt(f)}</b>seguidores</div>${df!=null?html`<div><b>${signo(df)}</b>en 30 días</div>`:''}`:''}<a href="#marcas" class="susredes" aria-label="Redes de ${b.name}">${redesDe(b).map(n=>html`<span class="${b.nets?.[n]||auto(b,n)?'':'no'}">${red(n)}</span>`)}</a></div>`:''}
 <div class="acc"><button data-act="${l.length?'new':'brand'}">${ico('mas')}${l.length?'Crear publicación':'Crear mi primer perfil'}</button></div></div>
 <div class="hueco"></div>
 <div class="galeria ${b?'':'abierta'}">${S.brands.map(figura)}</div>
 <div class="pronto">${s7.length?html`<h2>${h?(h===1?'Hoy sale 1':`Hoy salen ${h}`):'Lo próximo'}</h2><div class="cola">${s7.slice(0,3).map((p,i)=>html`<button class="sale" data-act="edit" data-id="${p.id}" style="--i:${i}"><i class="car" style="background-image:url(${p.files?.[0]?.type?.startsWith('image')&&S.pic[p.files[0].id]||foto(brand(p.brandId))})"></i>${red(p.nets?.[0])}<span><b>${p.title||p.text||'Sin texto'}</b></span><time>${hoy(p)?'':cap(fecha(day(p.when),{weekday:'short'}))+' '}${hora(p.when)}</time></button>`)}</div>`:l.length?ruta():''}</div></section>`};
// piezas de analítica
const viva=(b,n)=>!!(mt&&EV[n]&&b.auto?.includes(n));
const medidas=b=>Object.keys(NETS).filter(n=>viva(b,n)||(b.nets?.[n]&&Object.keys(S.hist[`${b.id}__${n}`]||{}).length));
const signo=v=>v==null?'sin dato':(v>0?'+':'')+fmt(v);
const pct=v=>new Intl.NumberFormat('es-CO',{maximumFractionDigits:1}).format(v)+' %';
const media=(v,r)=>r.posts.length&&v!=null?v/r.posts.length:null;
const kpi=(t,v,x)=>html`<div><b>${typeof v==='string'?v:fmt(v)}</b><span>${t}</span>${x||''}</div>`;
const cambio=v=>v==null?'':html`<p class="small muted">${signo(v)} en el periodo</p>`;
const contra=v=>v==null?'':html`<p class="small muted">${v>0?'+':''}${pct(v)} frente al periodo anterior</p>`;
const hechas=(b,d)=>{const m=iso(add(new Date(),-d+1));return S.posts.filter(p=>p.brandId===b.id&&p.status==='publicado'&&p.when>=m).length};
const porque=(b,n)=>viva(b,n)?'La red todavía no ha entregado seguidores.':PUBL.includes(n)&&EV[n]?`Conecta ${NETS[n].n} para medirla sola, o anota los seguidores a mano.`:`${NETS[n].n} no se mide sola. Anota tus seguidores de vez en cuando y verás la curva.`;
const accion=(b,n)=>viva(b,n)?'':html`<button data-act="anotar" data-id="${b.id}" data-net="${n}">Anotar seguidores</button>`;

// quién te sigue: países, ciudades, edades y género
const PAIS=new Intl.DisplayNames(['es'],{type:'region'}),GEN={M:'Hombres',F:'Mujeres',U:'Sin dato',male:'Hombres',female:'Mujeres'};
function publico(b,n){const k=`demo|${b.id}|${n}`,d=S.data[k];if(!d)return html`<section><h2>Tu público</h2><p class="muted">Cargando tu público…</p></section>`;if(d.e)return html`<section><h2>Tu público</h2>${errBox(d.e,k)}</section>`;
 const nom=(q,x)=>{if(q==='genero')return GEN[x]||x;if(q==='paises'&&/^[A-Z]{2}$/.test(x))try{return PAIS.of(x)}catch{}return x};
 const l=[['edades','Edades'],['genero','Género'],['paises','Países'],['ciudades','Ciudades']].filter(([q])=>d.v?.[q]?.length);
 return html`<section><h2>Tu público</h2>${l.length?html`<div class="par">${l.map(([q,t])=>{const v=q==='edades'?[...d.v[q]].sort((a,z)=>String(a.n).localeCompare(String(z.n))):d.v[q].slice(0,6),tot=sum(d.v[q].map(x=>x.v))||1,mx=Math.max(...v.map(x=>x.v))||1;return html`<div class="bars"><h3>${t}</h3>${v.map(x=>html`<div class="me"><span>${nom(q,x.n)}</span><i style="width:${Math.max(1,x.v/mx*100)}%"></i><span class="num">${pct(x.v/tot*100)}</span></div>`)}</div>`})}</div><p class="small muted">Porcentajes sobre lo que entrega ${NETS[n].n}.</p>`:html`<p class="note">${NETS[n].n} todavía no entrega datos del público de esta cuenta.</p>`}</section>`}

const V={
resumen(){
 const bs=S.brand==='*'?S.brands:S.brands.filter(b=>b.id===S.brand),pend=mine(S.posts).filter(due),bad=mine(S.posts).filter(p=>p.status==='error');
 const rows=bs.flatMap(b=>medidas(b).map(n=>{if(viva(b,n))loadEvo(b,n);return{b,n,s:stats(b,n,30),k:`evo|${b.id}|${n}`}})),err=rows.map(r=>S.data[r.k]?.e).find(Boolean);
 return html`${escenario()}${pend.length||bad.length||rows.length||err?html`<div class="hoja">
 ${pend.length?html`<section class="aviso"><h2>Te toca publicar</h2><div class="list">${pend.map(p=>html`<div class="item"><div><p class="small muted">${dots(p.nets)}${brand(p.brandId)?.name} · ${hora(p.when)}</p><p class="clip">${p.text}</p></div><button class="pri" data-act="pub" data-id="${p.id}">Publicar</button></div>`)}</div></section>`:''}
 ${bad.length?html`<section><h2>No salieron completas</h2><div class="list">${bad.map(p=>html`<div class="item"><div><p class="clip">${p.title||p.text||'Sin texto'}</p>${Object.entries(p.errs||{}).map(([n,e])=>html`<p class="small err">${NETS[n]?.n}: ${e}</p>`)}</div><button data-act="edit" data-id="${p.id}">Revisar</button></div>`)}</div></section>`:''}
 <section><h2>Tus redes en 30 días</h2>${err?errBox(err,'evo'):''}${rows.length?html`<table class="stack"><thead><tr><th>Cuenta<th class="num">Seguidores<th class="num">Cambio<th class="num">Vistas<th class="num">Interacciones</thead><tbody>${rows.map(({b,n,s,k})=>html`<tr><td><span class="cta">${red(n)}<b>${NETS[n].n}</b> <span class="muted">${b.name}</span></span></td>${S.busy[k]&&!s.ks.length?html`<td class="num muted" colspan="4">Cargando…</td>`:html`<td class="num" data-l="Seguidores">${fmt(s.f)}</td><td class="num" data-l="Cambio">${s.df==null?'sin dato':(s.df>0?'+':'')+fmt(s.df)}</td><td class="num" data-l="Vistas">${fmt(s.v)}</td><td class="num" data-l="Interacciones">${fmt(s.i)}</td>`}</tr>`)}</tbody></table>`:''}</section></div>`:''}`},

calendario(){
 const c=S.cur,wk=S.mode==='semana',a=wk?monday(c):monday(new Date(c.getFullYear(),c.getMonth(),1)),last=new Date(c.getFullYear(),c.getMonth()+1,0),n=wk?7:Math.ceil(((last-a)/864e5+1)/7)*7;
 return html`${head(cap(fecha(c,wk?{day:'numeric',month:'long',year:'numeric'}:{month:'long',year:'numeric'})),html`<div class="row"><button data-act="nav" data-n="-1" aria-label="Anterior">Anterior</button><button data-act="nav" data-n="0">Hoy</button><button data-act="nav" data-n="1" aria-label="Siguiente">Siguiente</button><button data-act="mode">${wk?'Ver mes':'Ver semana'}</button><button data-act="ics">Llevar a mi calendario</button></div>`)}
 <section>${grid(a,n,wk?null:c.getMonth())}<p class="muted small">Toca un número para crear una publicación ese día. En computador puedes arrastrar una publicación a otro día.</p></section>`},

biblioteca(){
 const q=S.q.toLowerCase(),hit=x=>!q||JSON.stringify(x).toLowerCase().includes(q),ps=mine(S.posts).filter(p=>(S.st?p.status===S.st:p.status!=='publicado')&&hit(p)).sort((a,z)=>(z.up||0)-(a.up||0)),sn=(S.brand==='*'?S.snips:S.snips.filter(s=>!s.brandId||s.brandId===S.brand)).filter(hit);
 return html`${head('Ideas y textos',html`<div class="row"><button data-act="new" data-st="idea">Nueva idea</button><button data-act="snip">Guardar un texto</button></div>`)}
 <div class="row"><label class="sr" for="q">Buscar</label><input id="q" type="search" placeholder="Buscar" value="${S.q}"><label class="sr" for="fst">Estado</label><select id="fst"><option value="">Todo lo pendiente</option>${Object.entries(ST).map(([k,v])=>html`<option value="${k}" ${S.st===k?new Raw('selected'):''}>${v}</option>`)}</select></div>
 <div class="two"><section><h2>Publicaciones</h2><div class="list" id="libP">${ps.length?ps.map(postRow):html`${vacio(cur()||S.brands[0],'No hay nada aquí todavía. Guarda una idea suelta o pide un plan completo.',html`<div class="row"><button data-act="new" data-st="idea">Nueva idea</button><a class="btn" href="#crecimiento">Armar un plan</a></div>`)}`}</div></section>
 <section><h2>Hashtags y respuestas</h2><div class="list">${sn.length?sn.map(s=>html`<div><div class="top"><h3>${s.title}</h3><span><button class="lnk" data-act="cp" data-id="${s.id}">Copiar</button><button class="lnk" data-act="snip" data-id="${s.id}">Editar</button></span></div><p class="clip small">${s.text}</p></div>`):html`<p class="muted">Guarda grupos de hashtags, llamados a la acción o respuestas que repites.</p>`}</div></section></div>`},

analitica(){
 const b=cur(),sel=html`<label class="sr" for="range">Periodo</label><select id="range">${[7,30,90,365].map(x=>html`<option value="${x}" ${x===S.range?new Raw('selected'):''}>${x===365?'Un año':x+' días'}</option>`)}</select>`,pdf=html`<button data-act="informe">Informe en PDF</button>`;
 // todos los perfiles juntos
 if(!b){if(!S.brands.length)return html`${head('Analítica')}${noBrand()}`;
  const l=S.brands.map(b=>{const r=medidas(b).map(n=>{if(viva(b,n))loadEvo(b,n);return stats(b,n,S.range)});return{b,f:sum(r.map(x=>x.f)),df:sum(r.map(x=>x.df)),v:sum(r.map(x=>x.v)),i:sum(r.map(x=>x.i)),c:hechas(b,S.range)}}),mx=Math.max(1,...l.map(x=>x.f||0)),T=k=>sum(l.map(x=>x[k]));
  return html`${head('Analítica de todos',html`<div class="row">${sel}${pdf}</div>`)}<div class="kpis">${kpi('Seguidores en total',T('f'),cambio(T('df')))}${kpi('Vistas',T('v'))}${kpi('Interacciones',T('i'))}${kpi('Publicadas desde aquí',T('c'))}</div>
  <section><h2>Seguidores por perfil</h2>${T('f')==null?vacio(S.brands[0],'Todavía no hay mediciones. Conecta una red o anota tus seguidores a mano y aquí verás cuál proyecto crece más.',html`<a class="btn pri" href="#marcas">Ir a perfiles y redes</a>`):html`<div class="bars">${[...l].filter(x=>x.f!=null).sort((a,z)=>z.f-a.f).map(({b,f})=>html`<div class="me"><span class="cta">${cara(b)}${b.name}</span><i style="width:${Math.max(.5,f/mx*100)}%"></i><span class="num">${fmt(f)}</span></div>`)}</div>`}</section>
  <section><h2>Comparar perfiles</h2><table class="stack"><thead><tr><th>Perfil<th class="num">Seguidores<th class="num">Cambio<th class="num">Vistas<th class="num">Interacciones<th class="num">Publicadas</thead><tbody>${l.map(x=>html`<tr><td><button class="lnk cta" data-act="pick" data-id="${x.b.id}">${cara(x.b)}${x.b.name}</button></td><td class="num" data-l="Seguidores">${fmt(x.f)}</td><td class="num" data-l="Cambio">${signo(x.df)}</td><td class="num" data-l="Vistas">${fmt(x.v)}</td><td class="num" data-l="Interacciones">${fmt(x.i)}</td><td class="num" data-l="Publicadas">${fmt(x.c)}</td></tr>`)}</tbody></table></section>`}
 const ns=netsOf(b).concat((b.auto||[]).filter(n=>!netsOf(b).includes(n)));
 if(!ns.length)return html`${head('Analítica de '+b.name)}${vacio(b,`${b.name} todavía no tiene redes. Agrega la primera para empezar a medir.`,html`<button class="pri" data-act="red" data-id="${b.id}">Agregar una red</button>`)}`;
 const n=S.vista==='red'&&ns.includes(S.net)?S.net:null,tabs=html`<div class="tabs"><button data-act="vista" data-v="todo" aria-pressed="${!n}">Resumen</button>${ns.map(x=>html`<button data-act="net" data-n="${x}" aria-pressed="${x===n}">${red(x)}${NETS[x].n}</button>`)}</div>`;
 // resumen del perfil: una tarjeta por red, cada una con su propia escala
 if(!n){const l=ns.map(n=>{if(viva(b,n))loadEvo(b,n);return{n,s:stats(b,n,S.range)}}),T=k=>sum(l.map(x=>x.s[k])),err=ns.map(n=>S.data[`evo|${b.id}|${n}`]?.e).find(Boolean);
  return html`${head('Analítica de '+b.name,html`<div class="row">${sel}${pdf}</div>`)}${tabs}${err?errBox(err,'evo|'+b.id):''}<div class="kpis">${kpi('Seguidores en total',T('f'),cambio(T('df')))}${kpi('Vistas',T('v'))}${kpi('Interacciones',T('i'))}${kpi('Publicadas desde aquí',hechas(b,S.range))}</div>
  <section><h2>Crecimiento en cada red</h2><div class="mini">${l.map(({n,s})=>html`<article><div class="top"><button class="lnk cta" data-act="net" data-n="${n}">${red(n)}${NETS[n].n}</button><span class="small ${s.df>0?'ok':s.df<0?'err':'muted'}">${s.df==null?'':signo(s.df)}</span></div><b class="cifra">${fmt(s.f)}</b>${s.f==null?html`<p class="small muted">${porque(b,n)}</p>${accion(b,n)}`:html`<svg class="ch chica" role="img" aria-label="Seguidores de ${NETS[n].n}: ${fmt(s.f)}" data-b="${b.id}" data-n="${n}" data-m="f" data-t="linea"></svg>${viva(b,n)?'':accion(b,n)}`}</article>`)}</div></section>`}
 const vivo=viva(b,n),k=`evo|${b.id}|${n}`,kc=`cont|${b.id}|${n}`;if(vivo){loadEvo(b,n);loadCont(b,n);loadDemo(b,n)}
 const s=stats(b,n,S.range),d=S.data[k],c=S.data[kc],ms=[...(EV[n]||'f')].filter(x=>x!=='f'),m=ms.includes(S.metric)?S.metric:ms[0],min=iso(add(new Date(),-S.range+1)),ps=(c?.v||[]).filter(x=>x.d>=min),first=Object.keys(s.all).sort()[0],bal=balance(b,n).filter(x=>x.k>=min.replaceAll('-',''));
 const prom=sum(ps.map(x=>x.i)),al=ps.filter(x=>x.r),eng=al.length?sum(al.map(x=>x.i))/sum(al.map(x=>x.r))*100:null;
 const tipos=Object.entries(ps.reduce((o,x)=>{(o[x.k]=o[x.k]||[]).push(x);return o},{})).sort((a,z)=>z[1].length-a[1].length),mt_=Math.max(1,...tipos.map(x=>x[1].length));
 const cols=[['v','Vistas'],['r','Alcance'],['l','Me gusta'],['c','Comentarios'],['s','Guardados'],['sh','Compartidos'],['i','Interacciones']].filter(([k])=>ps.some(x=>x[k]!=null)),ord=cols.some(([k])=>k===S.orden)?S.orden:cols.at(-1)?.[0],rk=[...ps].sort((a,z)=>S.orden==='d'?z.d.localeCompare(a.d):(z[ord]??-1)-(a[ord]??-1));
 return html`${head(`${NETS[n].n} de ${b.name}`,html`<div class="row">${sel}${vivo?html`<button data-act="refresh" data-k="evo|${b.id}|${n}">Actualizar</button>`:accion(b,n)}<button data-act="csv" data-n="${n}">Descargar CSV</button>${pdf}</div>`)}${tabs}
 ${d?.e?errBox(d.e,k):''}
 ${vivo&&!d&&!s.ks.length?html`<p class="muted">Consultando la red…</p>`:html`<div class="kpis">${kpi('Seguidores',s.f,cambio(s.df))}${ms.map(x=>kpi(ML[x],s[x],contra(antes(b,n,x,S.range))))}${vivo&&c?.v?html`${kpi('Contenidos',ps.length)}${kpi('Interacciones por contenido',ps.length&&prom!=null?prom/ps.length:null)}${eng!=null?kpi('Interacción sobre alcance',pct(eng)):''}`:''}</div>
 <section><h2>Comunidad</h2>${s.f==null?vacio(b,porque(b,n),accion(b,n)):html`<div class="par"><figure><h3>Seguidores</h3><p class="lee small muted">Toca la gráfica para ver cada día.</p><svg class="ch" role="img" tabindex="0" aria-label="Seguidores por día" data-b="${b.id}" data-n="${n}" data-m="f" data-t="linea"></svg></figure><figure><h3>${vivo?'Balance diario':'Cambio entre mediciones'}</h3><p class="lee small muted">${bal.length?'Arriba los que ganaste, abajo los que perdiste.':'Se calcula desde la segunda medición.'}</p><svg class="ch" role="img" tabindex="0" aria-label="Seguidores ganados y perdidos por día" data-b="${b.id}" data-n="${n}" data-m="f" data-t="balance"></svg></figure></div><p class="small muted">${vivo?'El motor guarda una medición cada día. La red no entrega los seguidores de antes de conectarla':'Estos números los anotas tú'}${first?html` (primera medición: ${fecha(day(parseD(first)),{day:'numeric',month:'long',year:'numeric'})})`:''}.</p>`}</section>
 ${ms.length?html`<section><div class="top"><h2>${ML[m]} de la cuenta</h2>${ms.length>1?html`<div class="chips">${ms.map(x=>html`<button data-act="metric" data-m="${x}" aria-pressed="${x===m}">${ML[x]}</button>`)}</div>`:''}</div><figure><p class="lee small muted">Toca la gráfica para ver cada día.</p><svg class="ch" role="img" tabindex="0" aria-label="${ML[m]} por día" data-b="${b.id}" data-n="${n}" data-m="${m}" data-t="barras"></svg></figure></section>`:''}`}
 ${vivo?publico(b,n):''}
 ${!vivo?html`<section><h2>Contenido</h2><p class="note">${PUBL.includes(n)&&EV[n]?html`Conecta ${NETS[n].n} en <a href="#marcas">Perfiles y redes</a> para ver aquí tus publicaciones, su alcance y cuáles funcionan mejor.`:html`${NETS[n].n} no le entrega al gestor los datos de tus publicaciones, así que aquí solo llevas los seguidores.`}</p></section>`
 :!c?html`<section><h2>Contenido</h2><p class="muted">Cargando contenido…</p></section>`:c.e?html`<section><h2>Contenido</h2>${errBox(c.e,kc)}</section>`:!ps.length?html`<section><h2>Contenido</h2>${vacio(b,'No hay publicaciones en este periodo, sin contar historias.')}</section>`:html`
 <section><h2>Tipos de contenido</h2><div class="bars">${tipos.map(([t,l])=>html`<div class="me"><span>${t}</span><i style="width:${l.length/mt_*100}%"></i><span class="num">${l.length}</span><small class="muted">${fmt(Math.round((sum(l.map(x=>x.i))||0)/l.length))} interacciones en promedio</small></div>`)}</div></section>
 <section><div class="top"><h2>Lo que mejor funcionó</h2><div class="chips" role="group" aria-label="Ordenar por">${[['d','Fecha'],...cols].map(([k,t])=>html`<button data-act="orden" data-k="${k}" aria-pressed="${S.orden==='d'?k==='d':k===ord}">${t}</button>`)}</div></div>
 <table class="stack"><thead><tr><th>Contenido<th>Fecha${cols.map(([,t])=>html`<th class="num">${t}`)}</thead><tbody>${rk.map(x=>html`<tr><td>${safe(x.u)?html`<a class="clip" href="${x.u}" target="_blank" rel="noopener">${x.t||'Ver publicación'}</a>`:html`<span class="clip">${x.t||'Sin texto'}</span>`}<span class="small muted">${x.k}</span></td><td data-l="Fecha">${x.d?fecha(day(x.d),{day:'numeric',month:'short'}):''}</td>${cols.map(([k,t])=>html`<td class="num ${k===ord&&S.orden!=='d'?'fuerte':''}" data-l="${t}">${fmt(x[k])}</td>`)}</tr>`)}</tbody></table><p class="small muted">Se revisan tus últimas 25 publicaciones de los últimos 90 días como máximo.</p></section>`}`},


competencia(){
 const b=cur();if(!b)return html`${head('Competencia')}${noBrand()}`;
 const rs=S.rivals.filter(r=>r.brandId===b.id),allN=Object.keys(NETS).filter(k=>rs.some(r=>r.nets?.[k])),n=allN.includes(S.net)?S.net:allN[0];
 const live=n&&RV.includes(n)&&auto(b,n);if(live){loadEvo(b,n);loadRiv(b,n)}
 const d=live?S.data[`riv|${b.id}|${n}`]:null,ok=(d?.v||[]).filter(r=>!r.e),bad=(d?.v||[]).filter(r=>r.e),pp=ok.flatMap(r=>r.posts).sort((a,z)=>((z.l||0)+(z.c||0))-((a.l||0)+(a.c||0)));
 const last=r=>{const k=Object.keys(r.days||{}).filter(x=>r.days[x][n]!=null).sort();return k.length?{f:r.days[k.at(-1)][n],d:k.at(-1),df:k.length>1?r.days[k.at(-1)][n]-r.days[k[0]][n]:null}:null};
 const bars=n?[{n:b.name,f:stats(b,n,365).f,me:1},...rs.map(r=>({n:r.name,f:ok.find(x=>x.id===r.id)?.f??last(r)?.f}))].filter(x=>x.f!=null).sort((a,z)=>z.f-a.f):[],mx=Math.max(1,...bars.map(x=>x.f));
 return html`${head('Competencia de '+b.name,html`<button data-act="rival">Agregar competidor</button>`)}
 ${allN.length?html`<div class="tabs">${allN.map(x=>html`<button data-act="net" data-n="${x}" aria-pressed="${x===n}">${red(x)}${NETS[x].n}</button>`)}</div>`:''}
 ${n?html`<section><h2>Seguidores en ${NETS[n].n}</h2>${d?.e?errBox(d.e,`riv|${b.id}`):''}${live&&!d?html`<p class="muted">Consultando la red…</p>`:''}${bars.length?html`<div class="bars">${bars.map(x=>html`<div class="${x.me?'me':''}"><span>${x.n}</span><i style="width:${Math.max(.5,x.f/mx*100)}%"></i><span class="num">${fmt(x.f)}</span></div>`)}</div>`:html`<p class="muted">Aún no hay mediciones para comparar.</p>`}</section>`:''}
 ${bad.map(r=>html`<p class="small err">${r.n}: ${r.e}</p>`)}${ok.length?html`<section><div class="top"><h2>En este momento</h2><button data-act="refresh" data-k="riv|${b.id}">Medir otra vez</button></div><p class="small muted">Promedios de sus últimas publicaciones (hasta 25). Interacción es el promedio de me gusta y comentarios dividido por seguidores.</p><table class="stack"><thead><tr><th>Competidor<th class="num">Seguidores<th class="num">Contenidos<th class="num">Me gusta por pieza<th class="num">Comentarios por pieza<th class="num">Interacción</thead><tbody>${ok.map(r=>html`<tr><td>${r.n}</td><td class="num" data-l="Seguidores">${fmt(r.f)}</td><td class="num" data-l="Contenidos">${fmt(r.p)}</td><td class="num" data-l="Me gusta por pieza">${fmt(media(r.l,r))}</td><td class="num" data-l="Comentarios por pieza">${fmt(media(r.c,r))}</td><td class="num" data-l="Interacción">${r.f&&r.posts.length?pct(((r.l||0)+(r.c||0))/r.posts.length/r.f*100):'sin dato'}</td></tr>`)}</tbody></table></section>`:''}
 ${pp.length?html`<section><h2>Lo que mejor les funcionó</h2><div class="list">${pp.slice(0,12).map(x=>html`<div class="item"><div><p class="small muted">${x.o} · ${x.d?fecha(day(x.d),{day:'numeric',month:'short'}):''} · ${fmt(x.l)} me gusta, ${fmt(x.c)} comentarios</p><p class="clip">${x.t}</p></div><span>${safe(x.u)?html`<a href="${x.u}" target="_blank" rel="noopener">Ver</a> `:''}<button class="lnk" data-act="inspire" data-t="${String(x.t||'').slice(0,600)}">Guardar como idea</button></span></div>`)}</div></section>`:''}
 <section><h2>Tus fichas de competidores</h2>${rs.length?html`<div class="list">${rs.map(r=>html`<div><div class="top"><h3>${r.name}</h3><div class="row"><button data-act="measure" data-id="${r.id}">Registrar seguidores</button><button data-act="research" data-id="${r.id}" >Investigar con Claude</button><button data-act="rival" data-id="${r.id}">Editar</button></div></div><p class="small">${Object.entries(r.nets||{}).map(([k,u])=>html`<a href="${enlace(k,u)}" target="_blank" rel="noopener">${NETS[k].n}</a>${r.days&&Object.values(r.days).some(x=>x[k]!=null)?html` ${fmt(Object.keys(r.days).sort().map(q=>r.days[q][k]).filter(v=>v!=null).at(-1))}`:''} &nbsp; `)}</p>${r.notes?html`<p class="small muted">${r.notes}</p>`:''}</div>`)}</div>`:html`<p class="muted">Agrega a quién quieres seguir. Sus cuentas de Instagram y YouTube se miden solas cuando conectas las tuyas.</p>`}</section>
 <p class="note small">Instagram y YouTube permiten medir gratis otras cuentas; en Instagram deben ser de empresa o creador. Las demás redes no abren esos datos, así que ahí registras los seguidores a mano.</p>`},

crecimiento(){
 const b=cur();if(!b)return html`${head('Crecimiento')}${noBrand()}`;
 const ns=(b.auto||[]).filter(n=>mt&&EV[n]),n=ns.includes(S.net)?S.net:ns[0];let heat='';
 if(n){loadCont(b,n);if(RV.includes(n))loadRiv(b,n);const c=S.data[`cont|${b.id}|${n}`],d=best(b,n);
  if(c?.e)heat=errBox(c.e,`cont|${b.id}|${n}`);else if(!d)heat=html`<p class="muted">Calculando horas…</p>`;else if(d.N<8)heat=html`<p class="muted">Hay ${d.N} publicaciones para comparar y hacen falta al menos 8. Agrega competidores o sigue publicando.</p>`;else{
   const all=d.all,mx=Math.max(1,...all.map(x=>x.v)),top=[...all].sort((a,z)=>z.v-a.v),pick=[];for(const x of top)if(!pick.some(p=>p.d===x.d)&&pick.length<3)pick.push(x);
   const L=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'],hh=h=>`${h%12||12} ${h<12?'a. m.':'p. m.'}`;
   heat=html`<div class="row">${pick.map(x=>html`<button data-act="slot" data-d="${x.d}" data-h="${x.h}">${cap(L[x.d-1])}, ${hh(x.h)}</button>`)}</div><div class="scroll"><div class="heat"><span></span>${Array.from({length:24},(_,h)=>html`<span class="h">${h%3?'':h}</span>`)}${DOW.map((w,i)=>html`<span>${w}</span>${Array.from({length:24},(_,h)=>{const v=all.find(x=>x.d===i+1&&x.h===h)?.v||0;return html`<button style="--p:${Math.round(v/mx*100)}" data-act="slot" data-d="${i+1}" data-h="${h}" aria-label="${L[i]} ${hh(h)}, ${Math.round(v/mx*100)} de 100" title="${cap(L[i])}, ${hh(h)}"></button>`})}`)}</div></div><p class="small muted">Más oscuro es mejor. Sale de ${d.N} publicaciones reales, tuyas y de tus competidores. Toca una hora para programar ahí.</p>`}}
 const p=S.plan?.b===b.id?S.plan:null;
 return html`${head('Hacer crecer '+b.name)}
 <section><h2>Mejores horas para publicar</h2>${n?html`<div class="tabs">${ns.map(x=>html`<button data-act="net" data-n="${x}" aria-pressed="${x===n}">${red(x)}${NETS[x].n}</button>`)}</div>${heat}`:html`<p class="muted">Se calculan cuando conectes Instagram, Facebook o YouTube.</p>`}</section>
 <section><h2>Plan de contenido con Claude</h2><p class="muted">Te preparo la petición con los datos de este perfil. La pegas en Claude y traes aquí su respuesta.</p>${true?html`<div class="g2"><div class="f"><label for="pGoal">Qué quieres lograr</label><input id="pGoal" value="${store.get('meta')||''}" placeholder="Conseguir clientes para video corporativo"></div><div class="f"><label for="pNum">Publicaciones</label><select id="pNum"><option>3<option selected>5<option>7<option>10</select></div><div class="f"><label for="pDays">Repartidas en</label><select id="pDays"><option value="7">Una semana<option value="14" selected>Dos semanas<option value="30">Un mes</select></div></div><div class="row"><button class="pri" data-act="plan" >Preparar plan</button></div>`:''}
 ${p?.e?html`<p class="err">${p.e}</p>`:''}${p?.l?html`<div class="list">${p.l.map((x,i)=>html`<div class="item"><div><p class="small muted">${dots(x.nets)}${fecha(day(x.when),{weekday:'short',day:'numeric',month:'short'})}, ${hora(x.when)} · ${x.kind==='REEL'?'Video corto':x.kind==='STORY'?'Historia':'Publicación'}</p><h3>${x.title}</h3><p class="small">${x.text}</p>${x.notes?html`<p class="small muted">${x.notes}</p>`:''}</div><button class="lnk" data-act="planDel" data-i="${i}">Quitar</button></div>`)}</div><div class="row"><button class="pri" data-act="planSave">${p.l.length===1?'Guardar el borrador':`Guardar ${p.l.length} borradores`} en el calendario</button></div>`:''}</section>
 <section><h2>Diagnóstico</h2><p class="muted">Copia tus números de los últimos 30 días en una petición para que Claude te diga qué cambiar.</p><div class="row"><button data-act="diag">Preparar diagnóstico</button></div></section>`},

marcas(){
 const mode=(b,n)=>{if(auto(b,n)){const x=b.on?.[n]?.exp;return html`${x&&x<Date.now()+7*864e5?html`<span class="err">${x<Date.now()?'El permiso venció.':'El permiso vence pronto.'}</span> <button class="lnk" data-act="link" data-net="${n}" data-id="${b.id}">Renovar</button>`:html`<span class="ok">Conectada</span>`} <button class="lnk" data-act="unlink" data-net="${n}" data-id="${b.id}">Desconectar</button>`}
  const u=b.nets?.[n];return PUBL.includes(n)?html`<button data-act="link" data-net="${n}" data-id="${b.id}">Conectar</button>${BUF.includes(n)?html` ${u?html`<button class="lnk" data-act="anotar" data-net="${n}" data-id="${b.id}">Seguidores</button> `:''}<button class="lnk" data-act="user" data-net="${n}" data-id="${b.id}">${u?'Cambiar':'Agregar'} usuario</button>`:''}`:b.nets?.[n]?html`<span class="muted">Por ahora, a mano</span> <button class="lnk" data-act="anotar" data-net="${n}" data-id="${b.id}">Seguidores</button> <button class="lnk" data-act="user" data-net="${n}" data-id="${b.id}">Cambiar usuario</button>`:html`<button data-act="user" data-net="${n}" data-id="${b.id}">Agregar usuario</button>`};
 return html`${head('Perfiles y redes',html`<button class="pri" data-act="brand">Agregar perfil</button>`)}
 ${mt?'':html`<p class="note">Para conectar una red, primero <a href="#conectar">enciende el motor</a>.</p>`}
 ${S.brands.length?html`<div class="fichas">${S.brands.map((b,i)=>html`<article class="ficha" style="--c:${shade(b.color,0)};--r:${hex(b.color)};--i:${i}"><header>${cara(b)}<h2>${b.name}</h2><button class="claro" data-act="brand" data-id="${b.id}" aria-label="Editar ${b.name}">Editar</button></header><ul>${redesDe(b).map(n=>html`<li>${red(n)}<div>${b.nets?.[n]?html`<a href="${enlace(n,b.nets[n])}" target="_blank" rel="noopener">${NETS[n].n}</a>`:html`<b>${NETS[n].n}</b>`}<span class="small muted">${b.on?.[n]?.n||b.nets?.[n]||'sin cuenta'}</span></div><div class="mod">${mode(b,n)}</div></li>`)}</ul><button class="lnk mas" data-act="red" data-id="${b.id}">${ico('mas')}Agregar otra red</button></article>`)}<button class="nuevo" data-act="brand">${ico('mas')}<b>Nuevo perfil</b><span>Uno por cada proyecto, los que quieras.</span></button></div>`:html`<p class="muted">Agrega tu primer perfil.</p>`}`},

conectar(){
 const red=location.origin+location.pathname,has=n=>info_?.apps?.some(a=>a.n===n),cp=(t,l)=>html`<button data-act="cpT" data-t="${t}">${l}</button>`;
 const app=(n,t,why,steps,extra)=>html`<details ${has(n)?'':new Raw('open')}><summary><b>${t}</b> ${has(n)?html`<span class="ok">Listo</span> <span class="small muted">Cambiar datos</span>`:html`<span class="tag go">Falta configurarla</span>`}</summary><div class="stepb"><p class="muted">${why}</p><ol>${steps.map(x=>html`<li>${x}</li>`)}</ol><form data-app="${n}" class="g2"><div class="f"><label for="ai-${n}">Identificador</label><input id="ai-${n}" autocomplete="off" value="${info_?.apps?.find(a=>a.n===n)?.id||''}"></div><div class="f"><label for="as-${n}">Clave secreta</label><input id="as-${n}" class="sec" autocomplete="off" data-1p-ignore data-lpignore="true" spellcheck="false" placeholder="${has(n)?'Guardada en tu motor':''}"></div>${extra||''}<div class="f end2"><button class="pri">Guardar</button></div></form></div></details>`;
 return html`${head('Conexiones')}
 <section><h2>Motor de publicación</h2>
 ${mt?html`<p class="ok">Encendido en tu cuenta de Google.</p>${info_?.e?html`<p class="err">${info_.e}</p>`:info_&&!info_.reloj?html`<p class="err">El reloj está apagado. Abre el motor en Google y ejecuta la función «instalar».</p>`:info_?.visto?html`<p class="muted small">Última revisión: ${new Date(info_.visto).toLocaleString('es-CO')}. Revisa cada cinco minutos.</p>`:info_?html`<p class="muted small">Esperando su primera revisión.</p>`:''}<div class="row"><button data-act="pairLink">Copiar enlace para otro dispositivo</button><button data-act="unpair">Desconectar de este navegador</button></div>`
 :html`<p>Es un programa que vive en tu cuenta de Google y publica aunque tengas el computador apagado. Google Apps Script es gratis y no pide tarjeta.</p>
 <ol class="steps"><li><p>Abre un proyecto nuevo en Google.</p><a class="btn" href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">Abrir Google Apps Script</a></li>
 <li><p>Borra lo que aparece en «Código.gs», pega este código y guarda.</p><button data-act="cpMotor">Copiar código del motor</button></li>
 <li><p>En «Configuración del proyecto» activa «Mostrar el archivo de manifiesto appsscript.json». Ábrelo en el editor, reemplaza todo con esto y guarda.</p><button data-act="cpPerm">Copiar permisos</button></li>
 <li><p>Vuelve a «Código.gs», elige la función «instalar» y pulsa «Ejecutar». Acepta los permisos. Google avisará que no verificó la aplicación, porque es tuya: entra en «Configuración avanzada» y continúa.</p></li>
 <li><p>Pulsa «Implementar», «Nueva implementación», tipo «Aplicación web». Ejecutar como: tú. Acceso: cualquier usuario. Copia la dirección que termina en /exec.</p></li>
 <li><form id="pair" class="f"><label for="mUrl">Pega aquí esa dirección</label><input id="mUrl" type="url" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off"><div class="row"><button class="pri">Encender</button></div></form></li></ol>
 <p class="small muted">El código lleva una clave única que se creó en este navegador. No lo compartas.</p>`}</section>
 ${mt?html`<section><h2>Permiso de cada red</h2><p class="muted">Cada red pide registrar una aplicación gratuita a tu nombre. Se hace una sola vez y sirve para todos tus perfiles.</p>
 <div class="row"><span class="small muted">Dirección de regreso que te pedirán todas:</span><code>${red}</code>${cp(red,'Copiar')}</div>
 <div class="row"><span class="small muted">Política de privacidad:</span><code>${red}privacidad.html</code>${cp(red+'privacidad.html','Copiar')}</div>
 <div class="list">${app('meta','Instagram y Facebook','Una aplicación de Meta cubre las dos. Tu Instagram debe ser profesional y estar vinculado a una página de Facebook.',[html`Entra a <a href="https://developers.facebook.com/apps/" target="_blank" rel="noopener">Meta para desarrolladores</a> y crea una aplicación.`,'Elige los casos de uso para administrar páginas y para administrar contenido de Instagram, con inicio de sesión de Facebook.','En el inicio de sesión de Facebook, pega la dirección de regreso en «URI de redireccionamiento de OAuth válidos».','En la configuración básica, pega la política de privacidad y copia el identificador y la clave secreta.','Publica la aplicación (modo activo). Si queda en desarrollo, solo tú verás las publicaciones.'],html`<div class="f"><label for="ac-meta">ID de configuración (si Meta te lo da)</label><input id="ac-meta" autocomplete="off" value="${info_?.apps?.find(a=>a.n==='meta')?.config||''}"></div>`)}
 ${app('youtube','YouTube','Sirve para todos tus canales. Al conectar cada perfil eliges el canal.',[html`Entra a <a href="https://console.cloud.google.com/projectcreate" target="_blank" rel="noopener">Google Cloud</a> y crea un proyecto. No hace falta activar facturación.`,html`Activa <a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" target="_blank" rel="noopener">YouTube Data API v3</a> y <a href="https://console.cloud.google.com/apis/library/youtubeanalytics.googleapis.com" target="_blank" rel="noopener">YouTube Analytics API</a>.`,'En «Google Auth Platform» completa los datos, elige público externo y pulsa «Publicar aplicación» para que el permiso no venza cada semana.','Crea un cliente de tipo «Aplicación web» y pega la dirección de regreso en «URI de redireccionamiento autorizados».','Copia el ID de cliente y el secreto.'])}
 ${app('linkedin','LinkedIn','Publica en tu perfil personal. El permiso se renueva cada dos meses con un clic.',[html`Entra a <a href="https://www.linkedin.com/developers/apps/new" target="_blank" rel="noopener">LinkedIn para desarrolladores</a> y crea una aplicación. Pide asociar una página de empresa.`,'En «Products» agrega «Share on LinkedIn» y «Sign In with LinkedIn using OpenID Connect».','En «Auth» pega la dirección de regreso y copia el Client ID y el Client Secret.'])}
 ${app('tiktok','TikTok','Deja cada video como borrador en tu TikTok y tú lo publicas con un toque. En modo de prueba admite hasta 10 cuentas tuyas.',[html`Entra a <a href="https://developers.tiktok.com/apps/" target="_blank" rel="noopener">TikTok para desarrolladores</a>, crea una aplicación y dentro de ella un «Sandbox».`,'Agrega «Login Kit» con la dirección de regreso y «Content Posting API» con el permiso video.upload.','En la configuración del Sandbox agrega tus cuentas de TikTok.','Copia el Client key y el Client secret del Sandbox.'])}</div>
 <p>Después entra a <a href="#marcas">Perfiles y redes</a> y pulsa «Conectar» en cada una.</p></section>`:''}
 <section><h2>X</h2><p>Se conecta con el plan gratis de Buffer, que no pide tarjeta y permite tres cuentas en total entre todos tus perfiles. Las redes de arriba no gastan ese cupo.</p>${mt?html`<div class="row">${has('buffer')?html`<span class="ok">Listo</span> `:''}<button data-act="bufKey">${has('buffer')?'Cambiar la clave de Buffer':'Conectar Buffer'}</button></div>`:''}</section><p class="small muted"><a href="creditos.html">Autores de las fotos</a></p>`}
};

/* ---------- pintar ---------- */
let wait=false,entra=true;
// el color del perfil pinta la página; se ajusta hasta que el texto se lea
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lum=c=>c.map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
function shade(h,dark){let c=rgb(/^#[\da-f]{6}$/i.test(h)?h:'#7a1fe0');for(let i=0;i<40;i++){const l=lum(c);if(dark?(l+.05)/.057>=6:1.05/(l+.05)>=5)break;c=c.map(v=>dark?v+(255-v)*.08:v*.94)}return'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')}
const tint=()=>{const c=brand(S.brand)?.color||'#7a1fe0',r=document.documentElement.style;r.setProperty('--al',shade(c,0));r.setProperty('--ad',shade(c,1))};
function paint(force){
 const a=document.activeElement;
 if(!force&&a&&$('#main').contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){wait=true;return}wait=false;
 redesOtras();if(S.ready&&S.brand!=='*'&&!brand(S.brand))S.brand='*';tint();const sel=$('#brands'),o=html`<button data-act="pick" data-id="*" aria-pressed="${S.brand==='*'}"><i class="car todos">${S.brands.length||0}</i><span>Todos</span></button>${S.brands.map(b=>html`<button data-act="pick" data-id="${b.id}" aria-pressed="${b.id===S.brand}">${cara(b)}<span>${b.name}</span></button>`)}`.s;if(sel.dataset.o!==o){const ff=sel.contains(document.activeElement)&&document.activeElement.dataset.id;sel.innerHTML=o;sel.dataset.o=o;if(ff)$$('button',sel).find(x=>x.dataset.id===ff)?.focus()}
 const nv=$('#nav'),en=([k,t])=>`<a href="#${k}" ${k===S.view?'aria-current="page"':''}>${Vida.ICO[k]}<span>${t}</span></a>`;if(nv.dataset.v!==S.view){nv.dataset.v=S.view;nv.innerHTML=VIEWS.slice(0,4).map(en).join('')+`<details class="${VIEWS.findIndex(x=>x[0]===S.view)>3?'on':''}"><summary>${Vida.ICO.marcas}<span>Más</span></summary><div>${VIEWS.slice(4).map(en).join('')}<button data-act="tema">${Vida.ICO.tema}<span>${oscuro()?'Modo claro':'Modo oscuro'}</span></button></div></details>`}
 document.body.dataset.v=S.view;
 if(!S.ready){$('#main').innerHTML=S.loadErr?html`<h1>No pude abrir tus datos</h1><p class="note err">${S.loadErr}</p>`.s:html`<p class="muted">${S.late?'Tus datos están tardando más de lo normal. Sigo intentando.':'Abriendo tu gestor…'}</p>`.s;return}
 const keepV={};for(const id of['pGoal','pNum','pDays'])if($('#'+id))keepV[id]=$('#'+id).value;
 const f=a&&$('#main').contains(a)?{act:a.dataset.act,id:a.dataset.id,n:a.dataset.n,m:a.dataset.m,i:a.id}:null;
 const mn=$('#main');mn.innerHTML=S.view==='resumen'?V.resumen().s:`<div class="hoja">${V[S.view]().s}</div>`;mn.dataset.v=S.view;mn.classList.remove('in');if(entra){entra=false;void mn.offsetWidth;mn.classList.add('in')}escena();
 for(const id in keepV)if($('#'+id))$('#'+id).value=keepV[id];
 if(f){const x=f.i?$('#'+CSS.escape(f.i)):$$('#main [data-act]').find(e=>e.dataset.act===f.act&&e.dataset.id===f.id&&e.dataset.n===f.n&&e.dataset.m===f.m);x?.focus({preventScroll:true})}
 chart()}
// fotos en 3D: la página funciona igual si el navegador no puede mostrarlas
// el 3D pesa: se pide cuando la página ya se ve, y solo si se abre el inicio
let R3,pide;
function trae3d(){pide=new Promise((si,no)=>{const x=document.createElement('script');x.src='revuelo.js';x.onload=si;x.onerror=no;document.head.append(x)}).then(()=>{R3=Revuelo.monta($('#escena'),p=>p.id?setBrand(p.id):brandDlg(),mundo,()=>document.documentElement.classList.add('con3d'))}).catch(()=>{R3=null;document.documentElement.classList.add('sin3d')}).then(escena)}
const libre=f=>(window.requestIdleCallback||(g=>setTimeout(g,200)))(f,{timeout:900});
function escena(){if(R3===undefined){if(!pide&&S.view==='resumen'){pide=1;requestAnimationFrame(()=>setTimeout(()=>libre(trae3d)))}return}if(!R3)return;
 const rp=Vida.reparto(S.brands),mas={mas:1,n:'Nuevo perfil',c:'#2a0140'},CC=['#7a4dff','#ff4a94','#13b0ff','#ff8a2b','#00b894','#ffb800','#e23fd0','#2f6bff'];
 R3.pon(S.brands.length?[...S.brands.map(b=>({id:b.id,n:b.name,c:hex(b.color),foto:foto(b),tipo:rp[b.id]})),mas]:[...['fantasma','estrella','flor','camara','camion','globo','libro','actor'].map((k,i)=>({c:CC[i],tipo:k,foto:Vida.TIPOS[k].f})),mas],S.brand);R3.lugar($('.hueco'),S.view==='resumen')}
$('#main').addEventListener('focusout',()=>setTimeout(()=>wait&&paint(),0));
function ejes(lo,hi){const p=(hi-lo)/3||1,e=10**Math.floor(Math.log10(p)),q=[1,2,5,10].map(x=>x*e).find(x=>x>=p),st=Math.max(1,q),a=Math.floor(lo/st)*st,r=[];for(let v=a;v<hi+st;v+=st)r.push(v);return r.length>1?r:[a,a+st]}
function chart(){for(const s of $$('#main svg.ch'))dibuja(s)}
function dibuja(s){
 const b=brand(s.dataset.b),n=s.dataset.n,m=s.dataset.m,t=s.dataset.t,ch=s.classList.contains('chica'),W=s.clientWidth||600,H=ch?70:230,L=ch?6:58,R=ch?8:18,T=ch?8:16,B=ch?8:32;s.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const st=stats(b,n,S.range),d0=iso(add(new Date(),-S.range+1)),lim=[d0,iso(new Date())].map(x=>x.replaceAll('-',''));
 const pts=(t==='balance'?balance(b,n):st.ks.map(k=>({k,v:st.all[k][m]}))).filter(p=>p.v!=null&&p.k>=lim[0]&&p.k<=lim[1]).map(p=>({...p,x:+day(parseD(p.k))}));
 if(!pts.length){s.innerHTML=ch?'':`<text x="${W/2}" y="${H/2}" text-anchor="middle">Sin datos en este periodo</text>`;s.onpointermove=s.onpointerdown=s.onkeydown=null;return}
 const v=pts.flatMap(p=>p.g!=null?[p.g,-p.p]:[p.v]);let lo=Math.min(...v),hi=Math.max(...v);if(t!=='linea'){lo=Math.min(0,lo);hi=Math.max(0,hi)}
 const ys=ejes(lo,hi);lo=ch?lo-(hi-lo||1)*.1:ys[0];hi=ch?hi+(hi-lo||1)*.1:ys.at(-1);
 const x0=+day(d0),x1=+day(iso(new Date())),bw=Math.max(2,Math.min(24,(W-L-R)/S.range-2)),I=t==='linea'?0:bw/2+2,X=v=>L+I+(v-x0)/(x1-x0||1)*(W-L-R-2*I),Y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
 // barra con la punta redondeada y la base recta
 const col=(x,a,c)=>{const y0=Y(0),y=Y(a),h=Math.abs(y-y0),r=Math.min(4,bw/2,h),q=a>=0?1:-1;return h<.5?'':`<path fill="${c}" d="M${x-bw/2} ${y0}V${y+q*r}q0 ${-q*r} ${r} ${-q*r}h${bw-2*r}q${r} 0 ${r} ${q*r}V${y0}z"/>`};
 const li=pts.map(p=>X(p.x)+','+Y(p.v)).join(' '),u=pts.at(-1),dot=(p,r)=>`<circle cx="${X(p.x)}" cy="${Y(p.v)}" r="${r}" fill="var(--acc)" stroke="var(--sup)" stroke-width="2"/>`;
 s.innerHTML=(ch?'':ys.map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L-10}" y="${Y(v)+4}" text-anchor="end">${esc(fmt(v))}</text>`).join('')+[x0,(x0+x1)/2,x1].map((v,i)=>`<text x="${[L,(L+W-R)/2,W-R][i]}" y="${H-9}" text-anchor="${['start','middle','end'][i]}">${esc(fecha(new Date(v),{day:'numeric',month:'short'}))}</text>`).join(''))
 +(t==='linea'?`<polygon fill="var(--acc)" opacity=".1" points="${X(pts[0].x)},${H-B} ${li} ${X(u.x)},${H-B}"/><polyline fill="none" stroke="var(--acc)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${li}"/>`+(pts.length<12&&!ch?pts.map(p=>dot(p,4)).join(''):dot(u,5))
  :t==='balance'?pts.map(p=>p.g!=null?col(X(p.x),p.g,'var(--gana)')+col(X(p.x),-p.p,'var(--pierde)'):col(X(p.x),p.v,p.v<0?'var(--pierde)':'var(--gana)')).join('')+`<line x1="${L}" x2="${W-R}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--mut)"/>`
  :pts.map(p=>col(X(p.x),p.v,'var(--acc)')).join(''))+(ch?'':`<line class="guia" y1="${T}" y2="${H-B}" stroke="var(--mut)" visibility="hidden"/>`);
 if(ch)return;const lee=$('.lee',s.closest('figure'));let i=pts.length;
 const ver=k=>{i=k;const p=pts[k],g=$('.guia',s);g.setAttribute('x1',X(p.x));g.setAttribute('x2',X(p.x));g.setAttribute('visibility','visible');lee.classList.add('viva');lee.textContent=`${cap(fecha(new Date(p.x),{weekday:'long',day:'numeric',month:'long'}))}: ${t==='balance'?(p.g!=null?`${fmt(p.g)} ganados, ${fmt(p.p)} perdidos`:`${signo(p.v)} seguidores`):`${fmt(p.v)} ${ML[m].toLowerCase()}`}`};
 s.onpointermove=s.onpointerdown=e=>{const px=e.clientX-s.getBoundingClientRect().left;ver(pts.reduce((a,z,k)=>Math.abs(X(z.x)-px)<Math.abs(X(pts[a].x)-px)?k:a,0))};
 s.onkeydown=e=>{const q={ArrowLeft:-1,ArrowRight:1}[e.key];if(q){e.preventDefault();ver(Math.max(0,Math.min(pts.length-1,i+q)))}}}
addEventListener('resize',chart);

/* ---------- diálogos ---------- */
const D=$('#dlg');let E=null; // E: publicación en edición
const open=(h)=>{D.innerHTML=h.s;if(!D.open)D.showModal()};
const close=()=>{D.close()};
D.addEventListener('close',()=>{E=null;D.innerHTML=''});
const opt=(l,v)=>l.map(([k,t])=>html`<option value="${k}" ${k===v?new Raw('selected'):''}>${t}</option>`);

const stamp=(w,tz)=>+new Date(w+':00'+offset(w,tz));
const MEM=new Map,LIM=45e6; // archivos originales de esta sesión
const isV=f=>/^video\//.test(f.type);
function preview(){const p=E,b=brand(p.brandId),n=S.pv&&p.nets.includes(S.pv)?S.pv:p.nets[0],f=p.files?.[0],src=f&&S.pic[f.id];
 return n?html`<div class="tabs">${p.nets.map(x=>html`<button type="button" data-act="pv" data-n="${x}" aria-pressed="${x===n}">${red(x)}${NETS[x].n}</button>`)}</div><div class="phone ${['REEL','STORY'].includes(p.kind)?'tall':''}" style="--c:${shade(b.color,0)}"><p>${cara(b)}<b>${b.on?.[n]?.n||b.nets?.[n]||b.name}</b></p>${src?isV(f)?html`<video src="${src}" muted controls playsinline></video>`:html`<img src="${src}" alt="">`:f?html`<div class="ph">${f.name}</div>`:html`<div class="ph">${cara(b,'calma')}Sin archivo</div>`}${p.files.length>1?html`<p class="small muted">1 de ${p.files.length}</p>`:''}${p.title&&n==='youtube'?html`<b>${p.title}</b>`:''}<p class="out small">${textFor(p,n)||'Aquí verás tu texto.'}</p></div>`:html`<p class="muted small">Elige una red para ver cómo quedará.</p>`}
function editor(p){
 E=p;p.files=p.files||[];const b=brand(p.brandId),ns=pickable(b).concat(PUBL.filter(n=>auto(b,n)&&!netsOf(b).includes(n)&&netsOf(b).length)),out=p.status==='publicado',yt=p.done?.youtube;
 open(html`<form id="pf" novalidate><h2 id="dlgT">${out?(p.done?.tiktok?.b?'Enviada':'Publicada'):p.id?'Editar publicación':'Nueva publicación'}</h2>
 ${Object.entries(p.done||{}).map(([n,d])=>html`<p class="note small">${n==='youtube'&&!out?'El video ya está en YouTube con su hora. Los cambios de fecha o texto de ese video se hacen en YouTube Studio.':d.b?'TikTok: el borrador está en tu aplicación. Abre el aviso en TikTok, pega el texto'+(p.ia?', activa allí el reporte de IA':'')+' y publica.':NETS[n].n+': publicada.'} ${d.b&&textFor(p,n)?html`<button type="button" class="lnk" data-act="cpT" data-t="${textFor(p,n)}">Copiar el texto</button>`:''} ${safe(d.u)?html`<a href="${d.u}" target="_blank" rel="noopener">Ver</a>`:''}</p>`)}
 ${Object.entries(p.errs||{}).map(([n,e])=>html`<p class="note small err">${NETS[n]?.n}: ${e}</p>`)}
 <div class="ed"><div class="edl">
 <div class="g2"><div class="f"><label for="eB">Perfil</label><select id="eB" ${yt?new Raw('disabled'):''}>${opt(S.brands.map(x=>[x.id,x.name]),p.brandId)}</select></div><div class="f"><label for="eK">Formato</label><select id="eK">${opt([['POST','Publicación o carrusel'],['REEL','Reel o video corto'],['STORY','Historia'],['VIDEO','Video largo']],p.kind)}</select></div><div class="f"><label for="eW">Fecha y hora</label><input id="eW" type="datetime-local" value="${p.when||''}"></div></div>
 <div class="f"><span id="eNl">Redes</span><div class="chips" role="group" aria-labelledby="eNl">${ns.map(n=>html`<button type="button" data-act="eNet" data-n="${n}" aria-pressed="${p.nets.includes(n)}" ${p.done?.[n]?new Raw('disabled'):''}>${red(n)}${NETS[n].n}</button>`)}</div></div>
 <div class="f"><label for="eT">Texto</label><textarea id="eT" placeholder="Escribe el texto de la publicación">${p.text}</textarea><p class="small muted" id="eC"></p></div>
 <div class="row"><button type="button" data-act="eAI" data-k="write">Pedirle el texto a Claude</button>${S.snips.length?html`<label class="sr" for="eS">Insertar texto guardado</label><select id="eS"><option value="">Insertar guardado</option>${S.snips.filter(s=>!s.brandId||s.brandId===p.brandId).map(s=>html`<option value="${s.id}">${s.title}</option>`)}</select>`:''}</div>
 <div class="f"><label for="eFi">Imágenes o video</label><input id="eFi" type="file" accept="image/*,video/mp4,video/quicktime" multiple>${p.files.length?html`<ul class="files">${p.files.map(f=>html`<li>${isV(f)?'':thumb(f)}<span>${f.name}</span><button type="button" class="lnk" data-act="eFileDel" data-id="${f.id}" aria-label="Quitar ${f.name}">Quitar</button></li>`)}</ul>`:''}</div>
 
 <p id="eM" class="small" role="status"></p>
 <details ${Object.keys(p.alt||{}).length?new Raw('open'):''}><summary>Texto distinto por red</summary><div id="eAlt" class="g2">${p.nets.map(n=>html`<div class="f"><label for="alt-${n}">${NETS[n].n}</label><textarea id="alt-${n}" data-alt="${n}" placeholder="Usa el texto principal">${p.alt?.[n]||''}</textarea></div>`)}</div></details>
 <details ${p.title||p.notes||p.media?.length||p.ia||p.nets.includes('youtube')?new Raw('open'):''}><summary>Más opciones</summary><div class="g2"><div class="f"><label for="eTi">Título (YouTube y Pinterest)</label><input id="eTi" maxlength="100" value="${p.title||''}"></div><div class="f"><label for="eKi">Para niños (YouTube)</label><select id="eKi">${opt([['',`Como el perfil: ${b.kids?'sí':'no'}`],['1','Sí'],['0','No']],p.kids===true?'1':p.kids===false?'0':'')}</select></div><div class="f"><label for="eNo">Notas internas</label><input id="eNo" value="${p.notes||''}"></div></div><div class="f"><label for="eU">Enlaces de apoyo</label><textarea id="eU" style="min-height:60px" placeholder="Un enlace por línea, solo para ti">${(p.media||[]).join('\n')}</textarea></div><label class="ck"><input type="checkbox" id="eIA" ${p.ia?new Raw('checked'):''}> Reportar a la red que usa IA</label><p class="small muted">Es la casilla que piden las redes para video, voz o música que parecen reales. No agrega nada a tu pieza ni a tu texto.</p></details>
 </div><aside class="pv" id="pv" aria-label="Vista previa">${preview()}</aside></div>
 <footer>${out?'':html`<button type="button" class="pri" data-act="eSend">Programar</button><button type="button" data-act="eNow">Publicar ahora</button><button type="button" data-act="eSave" data-st="listo">La publico yo</button><button type="button" data-act="eSave" data-st="${p.status==='idea'?'idea':'borrador'}">Guardar ${p.status==='idea'?'idea':'borrador'}</button>`}${p.id?html`<button type="button" data-act="eDup">Duplicar</button><button type="button" class="danger" data-act="eDel">Eliminar</button>`:''}<button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`);
 count();p.files.forEach(f=>pic(f))}
function read(){if(!E||!$('#pf'))return;const v=i=>$('#'+i)?.value??'';E.brandId=v('eB');E.kind=v('eK');E.when=v('eW').slice(0,16);E.text=v('eT');E.media=v('eU').split('\n').map(s=>s.trim()).filter(Boolean);E.title=v('eTi').trim();E.notes=v('eNo').trim();$('#eIA')?.checked?E.ia=true:delete E.ia;v('eKi')?E.kids=v('eKi')==='1':delete E.kids;E.alt=E.alt||{};$$('[data-alt]',D).forEach(t=>{t.value.trim()?E.alt[t.dataset.alt]=t.value:delete E.alt[t.dataset.alt]})}
function count(){if(!E||!$('#eC'))return;const over=E.nets.filter(n=>textFor(E,n).length>NETS[n].max);$('#eC').innerHTML=E.nets.length?E.nets.map(n=>html`<span class="${over.includes(n)?'err':''}">${NETS[n].n} ${textFor(E,n).length}/${NETS[n].max}</span> &nbsp; `.s).join(''):'Elige al menos una red.'}
D.addEventListener('input',e=>{if(E&&$('#pf')&&e.target.type!=='file'){read();count();if(!$('#pv video'))$('#pv').innerHTML=preview().s;else $('#pv .out').textContent=textFor(E,S.pv&&E.nets.includes(S.pv)?S.pv:E.nets[0]);store.set('borrador',E)}});
D.addEventListener('change',e=>{if(!E)return;if(e.target.id==='eB'){read();const ns=pickable(brand(E.brandId));E.nets=E.nets.filter(n=>ns.includes(n)||auto(brand(E.brandId),n));editor(E)}if(e.target.id==='eK'){read();editor(E)}if(e.target.id==='eFi')addFiles([...e.target.files]);if(e.target.id==='eS'&&e.target.value){const s=S.snips.find(x=>x.id===e.target.value);$('#eT').value=($('#eT').value.trimEnd()+'\n\n'+s.text).trim();e.target.value='';read();count();store.set('borrador',E)}});
const msg=(t,bad)=>{const m=$('#eM');if(m){m.textContent=t;m.className='small '+(bad?'err':'');if(bad)m.scrollIntoView({block:'nearest'})}};
function blank(o={}){const b=cur()||S.brands[0],c=PUBL.filter(n=>auto(b,n));return{brandId:b.id,nets:c.length?c:netsOf(b).slice(0,4),kind:'POST',text:'',alt:{},media:[],files:[],when:'',status:'borrador',...o}}
/* archivos: los pequeños van a tu Drive; los videos grandes solo pasan a YouTube al programar */
async function jpeg(f){const i=await createImageBitmap(f),k=Math.min(1,1440/i.width),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));return{b,r:c.width/c.height}}
async function drive(b,name){const{token}=await motor('subir'),bd='gr'+crypto.randomUUID();const r=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'multipart/related; boundary='+bd},body:new Blob([`--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({name:'Gestor de redes: '+name})}\r\n--${bd}\r\nContent-Type: ${b.type}\r\n\r\n`,b,`\r\n--${bd}--`])});if(!r.ok)throw{message:'Google Drive no recibió el archivo ('+r.status+').'};return(await r.json()).id}
async function blobOf(f){if(MEM.has(f.id))return MEM.get(f.id);if(f.id.startsWith('mem-'))throw{message:`Vuelve a elegir «${f.name}»: no se guarda por su tamaño.`};const{token}=await motor('subir'),r=await fetch(`https://www.googleapis.com/drive/v3/files/${f.id}?alt=media`,{headers:{Authorization:'Bearer '+token}});if(!r.ok)throw{message:`No pude abrir «${f.name}» en tu Drive.`};const b=await r.blob();MEM.set(f.id,b);return b}
async function pic(f){if(S.pic[f.id]||S.pic[f.id]===0||(!MEM.has(f.id)&&(f.id.startsWith('mem-')||!mt)))return;S.pic[f.id]=0;try{S.pic[f.id]=URL.createObjectURL(await blobOf(f));if(E?.files.some(x=>x.id===f.id)&&$('#pf')){$('#pv').innerHTML=preview().s}}catch{}}
async function dlFile(d){try{const p=S.posts.find(p=>p.files?.some(f=>f.id===d.id)),f=p.files.find(f=>f.id===d.id);dlSave(f.name,await blobOf(f))}catch(e){toast(why(e))}}
async function addFiles(l){read();const p=E;if(!l.length)return;$('#eFi').disabled=true;let bad='';
 for(const x of l){try{let b=x,r=null,name=x.name;msg(`Preparando ${name}…`);if(!/^(image|video)\//.test(x.type))throw{message:`«${name}» no es una imagen ni un video.`};
  if(/^image\//.test(x.type)){const j=await jpeg(x).catch(()=>{throw{message:`No pude abrir «${name}».`}});b=j.b;r=j.r;name=name.replace(/\.\w+$/,'')+'.jpg'}
  const big=b.size>LIM,id=mt&&!big?(msg(`Subiendo ${name}…`),await drive(b,name)):'mem-'+crypto.randomUUID();MEM.set(id,b);S.pic[id]=URL.createObjectURL(b);p.files.push({id,name,type:b.type,size:b.size,...(r?{r}:{})})}catch(e){bad+=why(e)+' '}}
 if(E===p){store.set('borrador',p);editor(p);msg(bad||(p.files.some(f=>f.id.startsWith('mem-'))?(mt?'Los videos de más de 45 MB solo sirven para YouTube. No cierres hasta programar.':'Sin el motor encendido los archivos no quedan guardados.'):'Archivos listos.'),!!bad)}}
async function saveE(st){read();if(!E.text.trim()&&!E.title&&!E.files.length)return msg('Escribe un texto o un título antes de guardar.',1);if(st==='listo'&&(!E.when||!E.nets.length))return msg('Para dejarla lista elige fecha, hora y al menos una red.',1);const p=E;p.status=st;p.up=Date.now();const keep=p.files;p.files=keep.filter(f=>!f.id.startsWith('mem-'));try{p.id=await save('posts',p.id,strip(p));store.set('borrador',null);close();toast(st==='listo'?'Quedó lista. Te aparecerá en el resumen a su hora.':'Guardada')}catch(e){p.files=keep;fail(e)}}

/* programar */
const paraNinos=(p,b)=>typeof p.kids==='boolean'?p.kids:!!b.kids;
function check(p,b,now){const e=[],N=p.nets.filter(n=>!p.done?.[n]),F=p.files,v=F.filter(isV);
 if(!mt)return['Para programar, primero enciende el motor en Conexiones. Mientras tanto puedes usar «La publico yo».'];
 if(!N.length)e.push('Elige al menos una red.');const no=N.filter(n=>!auto(b,n));if(no.length)e.push(`${no.map(n=>NETS[n].n).join(', ')}: ${no.some(n=>PUBL.includes(n))?'falta conectarla en este perfil':'se publica a mano'}. Quítala o usa «La publico yo».`);
 if(!now&&(!p.when||p.when<=nowIn(tzOf(b))))e.push('Elige una hora futura.');
 if(v.length&&F.length>1)e.push('Usa un solo video, sin mezclarlo con imágenes.');
 if(['REEL','VIDEO'].includes(p.kind)&&!v.length)e.push('Este formato necesita un video.');
 if(p.kind==='STORY'&&F.length!==1)e.push('Una historia lleva un solo archivo.');
 if(N.some(n=>n!=='youtube')&&F.some(f=>f.id.startsWith('mem-')))e.push('Vuelve a agregar los archivos. Los videos de más de 45 MB solo pueden ir a YouTube.');
 if(N.includes('instagram')){if(!F.length)e.push('Instagram necesita una imagen o un video.');if(F.length>10)e.push('Instagram acepta hasta 10 imágenes.');if(p.kind!=='STORY'&&F.some(f=>f.r&&(f.r<.795||f.r>1.92)))e.push('Instagram acepta imágenes entre 4:5 (vertical) y 1.91:1 (horizontal). Recorta la que se pasa.')}
 if(N.includes('facebook')&&p.kind==='STORY'&&v.length)e.push('Las historias de Facebook con video se publican a mano.');
 if(N.includes('linkedin')){if(p.kind==='STORY')e.push('LinkedIn no tiene historias.');if(b.on?.linkedin?.exp<(now?Date.now():p.when?stamp(p.when,tzOf(b)):0))e.push('El permiso de LinkedIn vence antes de esa hora. Renuévalo en Perfiles y redes.')}
 if(N.includes('tiktok')&&!v.length)e.push('A TikTok solo se le pueden enviar videos.');if(N.includes('twitter')&&F.length>4)e.push('X acepta hasta 4 imágenes.');for(const n of BUF)if(N.includes(n)&&p.kind==='STORY')e.push(`${NETS[n].n} no recibe historias desde aquí.`);
 if(p.ia){if(!(info_?.v>=5))e.push('Falta actualizar tu motor para reportar el uso de IA.');if(p.kind==='STORY')e.push('Desde aquí no se puede reportar el uso de IA en una historia. Publícala a mano.');if(N.includes('facebook')&&p.kind!=='REEL')e.push('Facebook solo deja reportar el uso de IA en un reel.');const x=N.filter(n=>n==='linkedin'||n==='twitter');if(x.length)e.push(`Desde aquí no se puede reportar el uso de IA en ${x.map(n=>NETS[n].n).join(' ni en ')}.`)}
 if(N.includes('youtube')){if(!v.length)e.push('YouTube necesita un video.');if(!p.title)e.push('YouTube necesita un título (en Más opciones).');if(/[<>]/.test(p.title+textFor(p,'youtube')))e.push('YouTube no acepta los signos < y >.');if(p.kind==='STORY')e.push('YouTube no tiene historias.')}
 for(const n of N){if(textFor(p,n).length>NETS[n].max)e.push(`El texto pasa el límite de ${NETS[n].n}.`);if(['facebook','linkedin'].includes(n)&&!textFor(p,n).trim()&&!F.length)e.push(`Falta el texto para ${NETS[n].n}.`)}
 return e}
function askSend(now){now=now===1;read();const p=E,b=brand(p.brandId),e=check(p,b,now);if(e.length)return msg(e.join(' '),1);const N=p.nets.filter(n=>!p.done?.[n]);store.set('borrador',p);
 open(html`<form><h2 id="dlgT">${now?'¿Publicar ahora?':'¿Programar esta publicación?'}</h2><p>${now?'Saldrá en unos minutos':html`Saldrá sola el <b>${fecha(day(p.when),{weekday:'long',day:'numeric',month:'long'})} a las ${hora(p.when)}</b> (${tzOf(b).replaceAll('_',' ')}), con unos minutos de margen,`} en <b>${N.map(n=>NETS[n].n).join(', ')}</b> de ${b.name}.</p><p class="note clip">${p.title||p.text}</p>${N.includes('youtube')?html`<p class="small muted">El video se sube a YouTube ahora${now?' y queda público':', en privado, y YouTube lo publica a su hora'}. Quedará marcado como contenido que ${paraNinos(p,b)?'sí':'no'} es para niños.</p>`:''}${p.ia?html`<p class="small muted">Se le reportará a la red que usa IA. Tu pieza y tu texto no cambian, aunque la red puede mostrar su propia etiqueta.${N.includes('tiktok')?' En TikTok lo activas tú al publicar.':''}</p>`:''}${N.includes('tiktok')?html`<p class="small muted">A TikTok llega como borrador. Tú lo abres en la aplicación, pegas el texto y lo publicas.</p>`:''}<p id="eM" role="status" class="small"></p><footer><button type="button" class="pri" data-act="send" data-now="${now?1:''}">${now?'Publicar ahora':'Programar'}</button><button type="button" data-act="back">Volver a editar</button></footer></form>`)}
async function ytUp(p,b,now){const f=p.files.find(isV),blob=await blobOf(f),tk=await motor('ytoken',{b:b.id});
 const r=await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',{method:'POST',headers:{Authorization:'Bearer '+tk,'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':blob.type},body:JSON.stringify({snippet:{title:p.title,description:textFor(p,'youtube'),categoryId:'22'},status:{privacyStatus:now?'public':'private',...(now?{}:{publishAt:new Date(p.at).toISOString()}),selfDeclaredMadeForKids:paraNinos(p,b),...(p.ia?{containsSyntheticMedia:true}:{})}})});
 if(!r.ok)throw{message:'YouTube no aceptó el video: '+((await r.json().catch(()=>null))?.error?.message||r.status)};
 return new Promise((ok,no)=>{const x=new XMLHttpRequest;x.open('PUT',r.headers.get('Location'));x.upload.onprogress=e=>msg(`Subiendo a YouTube: ${Math.round(e.loaded/e.total*100)} %. No cierres la página.`);x.onload=()=>{try{if(x.status>=300)throw 0;ok({u:'https://www.youtube.com/watch?v='+JSON.parse(x.responseText).id,at:Date.now()})}catch{no({message:'YouTube no terminó de recibir el video.'})}};x.onerror=()=>no({message:'Se cortó la subida a YouTube. Revisa en YouTube Studio antes de reintentar.'});x.send(blob)})}
async function send(btn,now){const p=E,b=brand(p.brandId);btn.disabled=true;$('[data-act=back]',D).disabled=true;msg('Guardando…');
 try{p.at=now?Date.now():stamp(p.when,tzOf(b));if(now)p.when=nowIn(tzOf(b));
  if(p.nets.includes('youtube')&&!p.done?.youtube){p.done={...p.done,youtube:await ytUp(p,b,now)};store.set('borrador',p)}
  p.files=p.files.filter(f=>!f.id.startsWith('mem-'));p.status='programado';p.errs={};p.up=Date.now();
  p.id=await save('posts',p.id,strip(p),{retry:true});store.set('borrador',null);close();toast(now?'Va en camino. En unos minutos verás aquí el resultado.':'Programada');festeja(b);
  if(now)motor('ya').then(sync).then(paint).catch(e=>toast(why(e)))
 }catch(e){btn.disabled=false;const k=$('[data-act=back]',D);if(k)k.disabled=false;msg(why(e)+(p.done?.youtube?' El video ya quedó en YouTube y no se subirá otra vez.':''),1)}}
D.addEventListener('cancel',e=>{if($('[data-act=send]:disabled',D))e.preventDefault()});

function publish(p){const b=brand(p.brandId);open(html`<form><h2 id="dlgT">Publicar en ${b?.name}</h2>${p.files?.length?html`<p class="small">${p.files.map(f=>html`<button type="button" data-act="dlFile" data-id="${f.id}" data-n="${f.name}">Descargar ${f.name}</button> `)}</p>`:''}${p.media?.length?html`<p class="small">Enlaces: ${p.media.filter(safe).map((u,i)=>html`<a href="${u}" target="_blank" rel="noopener">Abrir enlace ${i+1}</a> `)}</p>`:''}<div class="list">${p.nets.map(n=>html`<div><div class="top"><h3>${NETS[n].n}</h3><div class="row"><button type="button" data-act="cpNet" data-id="${p.id}" data-n="${n}">Copiar texto</button><a href="${NETS[n].go(textFor(p,n))}" target="_blank" rel="noopener">Abrir ${NETS[n].n}</a></div></div><p class="clip small">${textFor(p,n)}</p></div>`)}</div><footer><button type="button" class="pri" data-act="done" data-id="${p.id}">Ya la publiqué</button><button type="button" data-act="edit" data-id="${p.id}">Editar</button><button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`)}
let miFoto='';
function brandDlg(b){miFoto=propia(b?.foto);const x=b||{name:'',color:'#7a1fe0',nets:{},tz:'America/Bogota'};open(html`<form id="bf" data-id="${b?.id||''}"><h2 id="dlgT">${b?'Editar '+b.name:'Agregar perfil'}</h2><div class="g2"><div class="f"><label for="bN">Nombre</label><input id="bN" required value="${x.name}"></div><div class="f"><label for="bT">Zona horaria</label><select id="bT">${opt([...new Set([tzOf(x),...TZS])].map(t=>[t,t.replaceAll('_',' ')]),tzOf(x))}</select></div><div class="f"><label for="bC">Color en el calendario</label><input id="bC" type="color" value="${x.color}"></div></div><div class="sufoto"><i class="car" style="background-image:url(${foto(x)})"></i><div class="f"><label for="bFi">Su foto</label><p class="small muted">Sale sola de la red que conectes. Si prefieres otra, súbela aquí.</p><input id="bFi" type="file" accept="image/*"><button type="button" class="lnk" data-act="sinFoto" ${miFoto?'':new Raw('hidden')}>Quitar la foto que subí</button></div></div><div class="f"><label for="bA">Qué hace y a quién le habla</label><textarea id="bA" placeholder="Sirve para escribir con la voz de este perfil">${x.about||''}</textarea></div><label class="ck"><input type="checkbox" id="bK" ${x.kids?new Raw('checked'):''}> El contenido es para niños (YouTube obliga a declararlo)</label><fieldset class="usa"><legend>Redes que maneja</legend>${BASE.map(n=>html`<label class="ck"><input type="checkbox" name="bR" value="${n}" ${!x.solo?.length||x.solo.includes(n)?new Raw('checked'):''}> ${NETS[n].n}</label>`)}</fieldset><div class="g2">${Object.entries(NETS).map(([n,v])=>html`<div class="f"><label for="bn-${n}">${v.n}${auto(x,n)?' (conectada)':''}</label><input id="bn-${n}" data-net="${n}" placeholder="usuario, sin @" autocapitalize="off" value="${x.nets?.[n]||''}"></div>`)}</div><p id="eM" class="small" role="status"></p><footer><button class="pri">Guardar perfil</button>${b?html`<button type="button" class="danger" data-act="bDel" data-id="${b.id}">Eliminar perfil</button>`:''}<button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`)}
function redDlg(b,n){const l=Object.keys(NETS).filter(k=>!b.nets?.[k]);open(html`<form id="nf" data-id="${b.id}"><h2 id="dlgT">Agregar una red a ${b.name}</h2><div class="f"><label for="nN">Red</label><select id="nN">${opt([...l.map(k=>[k,NETS[k].n]),['','Otra red que no está en la lista']],n||l[0]||'')}</select></div><div class="f" id="nO" hidden><label for="nT">Nombre de la red</label><input id="nT" maxlength="30" placeholder="Twitch"></div><div class="f"><label for="nU" id="nL">Usuario o enlace</label><input id="nU" autocapitalize="off" autocomplete="off"></div><p class="small muted" id="nP"></p><p id="eM" class="small" role="status"></p><footer><button class="pri">Agregar red</button><button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`);redAyuda()}
function redAyuda(){const n=$('#nN').value,o=!n||NETS[n].otra;$('#nO').hidden=!!n;$('#nL').textContent=o?'Enlace de tu cuenta':'Usuario o enlace';$('#nU').placeholder=o?'https://…':'usuario, sin @';$('#nP').textContent=PUBL.includes(n)?'Después pulsa «Conectar» en el perfil para que publique sola y se mida.':'En esta red el gestor te prepara el texto y el enlace a su hora, y tú publicas. Sus seguidores los anotas a mano.'}
D.addEventListener('change',e=>{if(e.target.id==='nN')redAyuda()});
function anotarDlg(b,n){open(html`<form id="hf" data-id="${b.id}" data-n="${n}"><h2 id="dlgT">Seguidores de ${b.name} en ${NETS[n].n}</h2><p class="muted">Abre tu cuenta, mira el número y escríbelo. Con dos fechas o más verás la curva de crecimiento.</p><div class="f"><label for="hV">Seguidores hoy</label><input id="hV" type="number" min="0" step="1" required inputmode="numeric"></div>${b.nets?.[n]?html`<a href="${enlace(n,b.nets[n])}" target="_blank" rel="noopener">Abrir la cuenta</a>`:''}<footer><button class="pri">Guardar</button><button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`)}
function userDlg(b,n){open(html`<form id="uf" data-id="${b.id}"><h2 id="dlgT">${NETS[n].n} de ${b.name}</h2><div class="f"><label for="uN">Usuario</label><input id="uN" data-net="${n}" placeholder="usuario, sin @" autocapitalize="off" autocomplete="off" value="${b.nets?.[n]||''}"></div><p class="small muted">Para que publique sola, pulsa después «Conectar» en el perfil.</p><footer><button class="pri">Guardar usuario</button><button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`)}
function rivalDlg(r){const x=r||{name:'',nets:{}};open(html`<form id="rf" data-id="${r?.id||''}"><h2 id="dlgT">${r?'Editar '+r.name:'Agregar competidor'}</h2><div class="f"><label for="rN">Nombre</label><input id="rN" required value="${x.name}"></div><div class="g2">${Object.entries(NETS).map(([n,v])=>html`<div class="f"><label for="rn-${n}">${v.n}</label><input id="rn-${n}" data-net="${n}" placeholder="usuario, sin @" autocapitalize="off" value="${x.nets?.[n]||''}"></div>`)}</div><div class="f"><label for="rO">Notas</label><textarea id="rO">${x.notes||''}</textarea></div><footer><button class="pri">Guardar competidor</button>${r?html`<button type="button" class="danger" data-act="rDel" data-id="${r.id}">Eliminar</button>`:''}<button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`)}
function measureDlg(r){open(html`<form id="mf" data-id="${r.id}"><h2 id="dlgT">Seguidores de ${r.name} hoy</h2><p class="muted">Abre cada perfil y copia el número. Con varias fechas verás su crecimiento.</p><div class="g2">${Object.entries(r.nets||{}).map(([n,u])=>html`<div class="f"><label for="mm-${n}">${NETS[n].n} <a href="${enlace(n,u)}" target="_blank" rel="noopener">abrir</a></label><input id="mm-${n}" data-net="${n}" type="number" min="0" inputmode="numeric"></div>`)}</div><footer><button class="pri">Guardar medición</button><button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`)}
function snipDlg(s){const x=s||{title:'',text:'',brandId:cur()?.id||''};open(html`<form id="sf" data-id="${s?.id||''}"><h2 id="dlgT">${s?'Editar texto':'Guardar un texto'}</h2><div class="g2"><div class="f"><label for="sT">Nombre</label><input id="sT" required value="${x.title}"></div><div class="f"><label for="sB">Perfil</label><select id="sB">${opt([['','Todos'],...S.brands.map(b=>[b.id,b.name])],x.brandId||'')}</select></div></div><div class="f"><label for="sX">Texto</label><textarea id="sX" required>${x.text}</textarea></div><footer><button class="pri">Guardar texto</button>${s?html`<button type="button" class="danger" data-act="sDel" data-id="${s.id}">Eliminar</button>`:''}<button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`)}
// la foto se recorta en cuadrado y se reduce antes de guardarla
D.addEventListener('change',async e=>{if(e.target.id!=='bFi'||!e.target.files[0])return;try{miFoto=cuadra(await createImageBitmap(e.target.files[0]),440);$('.sufoto .car').style.backgroundImage=`url(${miFoto})`;$('[data-act=sinFoto]').hidden=false}catch{msg('No pude abrir esa imagen. Prueba con una foto JPG o PNG.',1)}});
// acepta usuario o enlace pegado
const handle=(v,n)=>{v=v.trim();if(NETS[n]?.otra)return v;const u=v.match(/^(?:https?:\/\/)?(?:[\w-]+\.)*(?:instagram|facebook|tiktok|youtube|linkedin|x|twitter|threads|pinterest|bsky)\.(?:com|net|app)\/(.+)$/i);if(u){v=u[1].split(/[?#]/)[0].replace(/\/+$/,'').replace(/^(channel|c|user|profile)\//,'');if(n!=='linkedin')v=v.split('/')[0]}return v.replace(/^@/,'')};
const netVals=f=>Object.fromEntries($$('[data-net]',f).map(i=>[i.dataset.net,handle(i.value,i.dataset.net)]).filter(x=>x[1]));
D.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,id=f.dataset.id||null,v=i=>$('#'+i).value.trim();try{
 if(f.id==='kf'){const l=(await motor('buffer',{key:$('#kK').value.trim()})).canales;await hola();toast('Buffer quedó conectado');return f.dataset.n?canalDlg(f.dataset.id,f.dataset.n,l):close()}
 if(f.id==='bf'){const o=id?strip(brand(id)):{created:Date.now(),auto:[]};const nets=netVals(f);await save('brands',id,{...o,name:v('bN'),color:v('bC'),tz:v('bT'),about:v('bA'),kids:$('#bK').checked,nets,solo:(l=>l.length&&l.length<BASE.length?l:undefined)($$('[name=bR]:checked',f).map(i=>i.value)),foto:miFoto||undefined,auto:o.auto||[]})}
 else if(f.id==='hf')await anota(brand(id),f.dataset.n,+$('#hV').value);
 else if(f.id==='nf'){const o=strip(brand(id));let n=v('nN');const u=v('nU');if(!u)return msg('Escribe tu usuario o el enlace de la cuenta.',1);if(!n){const t=v('nT'),q=t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(!q)return msg('Escribe el nombre de la red.',1);const y=Object.keys(NETS).find(k=>NETS[k].n.toLowerCase()===t.toLowerCase());n=y||'otra-'+q;if(!y||NETS[y].otra)o.extra={...o.extra,[n]:{n:t}}}else if(NETS[n].otra)o.extra={...o.extra,[n]:{n:NETS[n].n}};
  if(/^otra-/.test(n)&&!safe(u))return msg('Pega el enlace completo, que empieza por https://.',1);if(o.nets?.[n])return msg('Este perfil ya tiene esa red.',1);await save('brands',id,{...o,nets:{...o.nets,[n]:handle(u,n)}})}
 else if(f.id==='uf'){const o=strip(brand(id)),n=$('#uN').dataset.net,nets={...o.nets};delete nets[n];await save('brands',id,{...o,nets:{...nets,...netVals(f)}})}
 else if(f.id==='rf'){const o=id?strip(S.rivals.find(r=>r.id===id)):{brandId:cur().id,days:{}};await save('rivals',id,{...o,name:v('rN'),nets:netVals(f),notes:v('rO')})}
 else if(f.id==='mf'){const r=strip(S.rivals.find(x=>x.id===id)),m=Object.fromEntries($$('[data-net]',f).filter(i=>i.value!=='').map(i=>[i.dataset.net,+i.value]));if(!Object.keys(m).length)return toast('Escribe al menos un número.');const k=iso(new Date()).replaceAll('-','');r.days={...r.days,[k]:{...r.days?.[k],...m}};await save('rivals',id,r)}
 else if(f.id==='sf')await save('snips',id,{title:v('sT'),text:v('sX'),brandId:v('sB')});else return;
 close();toast('Guardado')}catch(x){fail(x)}});

/* ---------- Claude ---------- */
const who=b=>`Marca: ${b.name}. ${b.about?'Sobre la marca: '+b.about:'No hay descripción de la marca; no inventes datos concretos sobre ella.'} Redes: ${netsOf(b).map(n=>NETS[n].n).join(', ')||'ninguna'}. País e idioma: Colombia, español.`;
const RULES='Escribe en español latino natural, con frases completas y concretas. No inventes cifras, clientes, premios, precios ni testimonios. Sin emojis salvo que el texto original los tenga.';
// sin servicio de IA de pago: se copia la petición y se abre Claude
function ask(t,q,back){open(html`<form id="${back?'pp':'aq'}"><h2 id="dlgT">${t}</h2><ol><li>Copia la petición y pégala en una conversación de Claude.</li>${back?html`<li>Copia su respuesta y pégala abajo.</li>`:''}</ol><div class="row"><button type="button" class="pri" data-act="cpAsk">Copiar petición</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Abrir Claude</a></div><details><summary>Ver la petición</summary><p class="out small" id="askT">${q}</p></details>${back?html`<div class="f"><label for="ppT">Respuesta de Claude</label><textarea id="ppT"></textarea></div>`:''}<p id="eM" class="small" role="status"></p><footer>${back?html`<button type="button" data-act="planPaste">Ver el plan</button>`:''}${E?html`<button type="button" data-act="back">Volver a la publicación</button>`:''}<button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`)}
function eAI(){read();const p=E,b=brand(p.brandId);if(!p.text.trim()&&!p.title&&!p.notes)return msg('Escribe de qué trata en el cuadro de texto.',1);store.set('borrador',p);ask('Pedirle el texto a Claude',`${RULES}\n${who(b)}\nFormato: ${p.kind}. Título o tema: ${p.title||'-'}. Notas: ${p.notes||'-'}.\nTexto actual:\n"""${p.text}"""\nEscribe el texto final de la publicación: primera línea que detenga el scroll, desarrollo breve y un llamado a la acción. Dame una versión para cada red, respetando su límite: ${p.nets.map(n=>`${NETS[n].n} (${NETS[n].max})`).join(', ')}.`)}
function plan(){const b=cur(),goal=$('#pGoal').value.trim()||'crecer en seguidores y alcance',N=+$('#pNum').value,days=+$('#pDays').value;store.set('meta',goal);S.plan={b:b.id};
 const ns=pickable(b),hs=ns.filter(n=>auto(b,n)&&EV[n]).map(n=>{const d=best(b,n);return d&&d.N>=8?`${n}: ${d.all.sort((a,z)=>z.v-a.v).slice(0,6).map(x=>`${DOW[x.d-1]} ${x.h}h`).join(', ')}`:''}).filter(Boolean).join('; '),st=add(new Date(),1);
 ask('Plan de contenido',`${RULES}\n${who(b)}\nObjetivo: ${goal}.\nHoy es ${iso(new Date())}. Crea ${N} publicaciones entre ${iso(st)} y ${iso(add(st,days-1))}, bien repartidas y variadas (educar, mostrar proceso, prueba, conversación, oferta). ${hs?'Mejores horas medidas: '+hs+'.':'Usa horas razonables.'}\nResponde solo JSON, una lista: [{"when":"YYYY-MM-DDTHH:MM","nets":["${ns.join('","')}"],"kind":"POST|REEL|STORY","title":"tema en 3 a 8 palabras","text":"texto final listo para publicar","notes":"qué grabar o diseñar"}]. En nets usa solo las redes adecuadas para esa pieza, de esa lista.`,1)}
function planPaste(){const b=brand(S.plan?.b)||cur(),ns=pickable(b),t=$('#ppT').value;let r;try{r=JSON.parse(t.slice(t.indexOf('['),t.lastIndexOf(']')+1))}catch{}
 const l=(Array.isArray(r)?r:[]).filter(x=>/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(x?.when)&&x.text).map(x=>({when:x.when.slice(0,16),nets:(Array.isArray(x.nets)?x.nets:[]).filter(n=>ns.includes(n)),kind:['POST','REEL','STORY'].includes(x.kind)?x.kind:'POST',title:String(x.title||'').slice(0,100),text:String(x.text),notes:String(x.notes||'')}));
 if(!l.length)return msg('No encontré un plan en ese texto. Pega la respuesta completa de Claude.',1);S.plan={b:b.id,l};close();paint(true)}
function diag(){const b=cur(),ns=(b.auto||[]).filter(n=>mt&&EV[n]);if(!ns.length)return toast('Conecta primero Instagram, Facebook o YouTube en este perfil.');ns.forEach(n=>{loadEvo(b,n);loadCont(b,n)});if(Object.keys(S.busy).some(k=>/^(evo|cont)\|/.test(k)))return toast('Estoy leyendo tus números. Pulsa otra vez en unos segundos.');
 const data=ns.map(n=>{const s=stats(b,n,30);return{red:n,seguidores:s.f,cambio:s.df,vistas:s.v,interacciones:s.i,contenido:(S.data[`cont|${b.id}|${n}`]?.v||[]).slice(0,15).map(x=>({fecha:x.d,tipo:x.k,texto:String(x.t||'').slice(0,100),vistas:x.v,interacciones:x.i}))}});
 ask('Diagnóstico de tus redes',`${RULES}\n${who(b)}\nDatos reales de los últimos 30 días (null significa que no hay dato, no que sea cero): ${JSON.stringify(data)}\nHaz un diagnóstico corto: qué está pasando, la causa más probable según los datos y las tres acciones de mayor impacto para las próximas dos semanas, cada una con una cantidad medible. Si faltan datos, dilo.`)}
const research=r=>ask('Investigar a '+r.name,`Investiga en la web la presencia pública en redes de esta empresa o creador: ${r.name}. Usuarios: ${Object.entries(r.nets||{}).map(([n,u])=>NETS[n].n+' '+u).join(', ')||'desconocidos'}. En español y en menos de 250 palabras: qué ofrece, qué temas y formatos publica, con qué frecuencia si se puede comprobar, qué hace bien y qué espacio deja libre. Da cifras solo si salen de una fuente y di su fecha.`);

/* ---------- conexiones ---------- */
const RED=location.origin+location.pathname;
const b64=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),unb=t=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
const EXEC=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
const hola=()=>motor('hola').then(v=>info_=v,e=>info_={e:why(e)}).then(()=>{paint();libre(traeCaras)});
async function pair(m){const v=await motor('hola',{},m);const d=local(),l=[...COLS,'hist'].flatMap(c=>Object.entries(d[c]||{}).map(([id,data])=>({col:c,id,data})));if(l.length)await motor('puts',{l},m);mt=m;info_=v;store.set('motor',m);store.set('datos',null);store.set('nueva',null);await sync();paint(true)}
const setNets=async(b,on)=>{const o=strip(brand(b));o.on={...o.on,...on};o.auto=[...new Set([...(o.auto||[]),...Object.keys(on)])];o.nets={...o.nets};for(const n in on){if(n==='instagram'||n==='twitter')o.nets[n]=on[n].n;else if(on[n].id)o.nets[n]=on[n].id}await save('brands',b,o);libre(traeCaras)};
function pagesDlg(b,l){open(html`<form><h2 id="dlgT">¿Qué página es de ${brand(b).name}?</h2>${l.length?html`<div class="list">${l.map(p=>html`<div class="item"><div><h3>${p.n}</h3><p class="small muted">${p.ig?'Instagram: '+p.ig:'Sin Instagram profesional vinculado'}</p></div><button type="button" class="pri" data-act="choose" data-id="${b}" data-p="${p.id}">Usar esta</button></div>`)}</div>`:html`<p>Facebook no mostró ninguna página. Vuelve a entrar y marca las páginas que quieres usar.</p>`}<p id="eM" class="small" role="status"></p><footer><button type="button" data-act="login" data-net="instagram" data-id="${b}">Entrar otra vez con Facebook</button><button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`)}
/* TikTok y X: Buffer gratis */
function bufDlg(b,n){open(html`<form id="kf" data-id="${b||''}" data-n="${n||''}"><h2 id="dlgT">${n?`Conectar ${NETS[n].n}`:'Conectar Buffer'}</h2><p>Buffer es quien habla con X. Usa su plan gratis: no pide tarjeta y permite tres cuentas en total. Esto se hace una sola vez.</p><ol class="pasos">
 <li><a href="https://publish.buffer.com/channels" target="_blank" rel="noopener">Entra a Buffer</a>, crea tu cuenta gratis y conecta allí tu X. Entras con su ventana oficial.</li>
 <li><a href="https://publish.buffer.com/settings/api" target="_blank" rel="noopener">Crea una clave</a> y pégala aquí.</li></ol>
 <div class="f"><label for="kK">Clave de Buffer</label><input id="kK" class="sec" required autocomplete="off" data-1p-ignore data-lpignore="true" spellcheck="false"></div><p class="small muted">Se guarda en tu motor, dentro de tu cuenta de Google.</p><footer><button class="pri">Guardar y seguir</button><button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`)}
function canalDlg(b,n,l){const c=l.filter(x=>x.net===n),x=brand(b);open(html`<form><h2 id="dlgT">¿Qué cuenta de ${NETS[n].n} es de ${x.name}?</h2>${c.length?html`<div class="list">${c.map(k=>html`<div class="item"><div><h3>${k.n}</h3>${k.ok?'':html`<p class="small err">Vuelve a conectarla en Buffer.</p>`}</div>${k.ok?html`<button type="button" class="pri" data-act="canal" data-id="${b}" data-net="${n}" data-ch="${k.id}">Usar esta</button>`:''}</div>`)}</div>`:html`<p>Todavía no hay ninguna cuenta de ${NETS[n].n} en tu Buffer. Conéctala allí y vuelve.</p>`}<p class="small muted">Usas ${l.length} de las 3 cuentas gratis.</p><footer><a class="btn" href="https://publish.buffer.com/channels" target="_blank" rel="noopener">Abrir Buffer</a><button type="button" data-act="link" data-net="${n}" data-id="${b}">Buscar otra vez</button><button type="button" class="lnk end" data-act="close">Cerrar</button></footer></form>`)}
function login(net,id){const a=APP[net],k=info_?.apps?.find(x=>x.n===a);if(!k){location.hash='conectar';setTimeout(()=>$(`[data-app=${a}]`)?.closest('details').scrollIntoView({block:'center'}),250);return toast(`Primero configura ${NETS[net].n} aquí. Se hace una sola vez para todos tus perfiles.`)}
 const st=crypto.randomUUID();store.set('oauth',{st,net:a,b:id,t:Date.now()});const q={client_id:k.id,redirect_uri:RED,state:st,response_type:'code',...(a==='tiktok'?{client_key:k.id}:{})};
 const u={meta:['https://www.facebook.com/dialog/oauth',k.config?{config_id:k.config,override_default_response_type:'true'}:{scope:'pages_show_list,pages_read_engagement,pages_manage_posts,instagram_basic,instagram_content_publish,instagram_manage_insights,business_management'}],youtube:['https://accounts.google.com/o/oauth2/v2/auth',{scope:'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly',access_type:'offline',prompt:'consent select_account'}],linkedin:['https://www.linkedin.com/oauth/v2/authorization',{scope:'openid profile w_member_social'}],tiktok:['https://www.tiktok.com/v2/auth/authorize/',{scope:'user.info.basic,video.upload',disable_auto_auth:'1'}]}[a];
 location.href=u[0]+'?'+new URLSearchParams({...q,...u[1]})}
// vuelve de la red con un código de un solo uso
async function back(){const q=new URLSearchParams(location.search);if(!q.has('state'))return;const o=store.get('oauth');store.set('oauth',null);history.replaceState(null,'',RED+'#marcas');route();
 if(!o||o.st!==q.get('state')||Date.now()-o.t>9e5||!brand(o.b))return toast('Esa conexión ya no es válida. Pulsa «Conectar» otra vez.');if(!q.get('code'))return toast('No se dio el permiso: '+(q.get('error_description')||q.get('error')||'cancelado').slice(0,200));
 toast('Terminando la conexión…');try{const r=await motor('link',{net:o.net,b:o.b,code:q.get('code'),redirect:RED});if(r.pages)pagesDlg(o.b,r.pages);else{await setNets(o.b,r);toast('Red conectada');festeja(brand(o.b))}}catch(e){toast(why(e))}}
async function gsCode(){const t=await(await fetch('motor.txt')).text();let k=store.get('nueva');if(!k){k=[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,'0')).join('');store.set('nueva',k)}return t.replace("'__CLAVE__'",`'${k}'`)}
// Safari exige pedir el portapapeles dentro del clic
const copyLate=p=>{if(window.ClipboardItem&&navigator.clipboard?.write)return navigator.clipboard.write([new ClipboardItem({'text/plain':p.then(t=>new Blob([t],{type:'text/plain'}))})]).then(()=>toast('Copiado'),()=>p.then(copy));return p.then(copy)};
const X={cpT(d){copy(d.t)},cpAsk(){copy($('#askT').textContent)},pv(d){S.pv=d.n;read();$('#pv').innerHTML=preview().s},
 cpMotor(){copyLate(gsCode())},cpPerm(){copyLate(fetch('motor-permisos.json').then(r=>r.text()))},
 pairLink(){copy(RED+'#motor='+b64(mt));toast('Enlace copiado. Da acceso total a tu gestor: envíatelo solo a ti.')},
 unpair(d,b){if(b.dataset.sure){mt=null;info_=null;store.set('motor',null);store.set('copia',null);caras={};store.set('caras',null);sync().then(()=>paint(true))}else{b.dataset.sure=1;b.textContent='Confirmar. Tus datos siguen en Google'}},
 bufKey(){bufDlg()},
 async canal(d,b){b.disabled=true;try{await setNets(d.id,await motor('canal',{b:d.id,net:d.net,ch:d.ch}));close();toast('Red conectada');festeja(brand(d.id))}catch(e){b.disabled=false;msg(why(e),1)}},
 async link(d){if(!mt){location.hash='conectar';return}if(d.net==='twitter'){if(!(info_?.v>=3))await hola();if(!(info_?.v>=3))return toast('Falta actualizar tu motor para conectar X.');if(!info_.apps?.some(a=>a.n==='buffer'))return bufDlg(d.id,d.net);try{return canalDlg(d.id,d.net,(await motor('canales')).canales)}catch(e){return toast(why(e))}}if(APP[d.net]==='meta'){try{return pagesDlg(d.id,(await motor('pages')).pages)}catch{}}login(d.net,d.id)},login(d){login(d.net,d.id)},
 async choose(d,b){b.disabled=true;try{await setNets(d.id,await motor('choose',{b:d.id,page:d.p}));close();toast('Red conectada');festeja(brand(d.id))}catch(e){b.disabled=false;msg(why(e),1)}},
 sinFoto(d,b){miFoto='';b.hidden=true;$('#bFi').value='';$('.sufoto .car').style.backgroundImage=`url(${foto({...(brand($('#bf').dataset.id)||{name:$('#bN').value,color:$('#bC').value}),foto:''})})`},
 async unlink(d,b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=APP[d.net]==='meta'?'Confirmar (Instagram y Facebook)':'Confirmar';return}try{await motor('unlink',{b:d.id,net:APP[d.net]});const o=strip(brand(d.id)),g=Object.keys(APP).filter(n=>APP[n]===APP[d.net]);o.auto=o.auto.filter(n=>!g.includes(n));g.forEach(n=>delete o.on?.[n]);await save('brands',d.id,o);toast('Desconectada')}catch(e){toast(why(e))}},
 async seedOk(d,b){b.disabled=true;try{for(const x of S.seed){const{id,...o}=x;if(!brand(id))await save('brands',id,{color:'#7a1fe0',about:'',nets:{},auto:[],tz:'America/Bogota',created:Date.now(),...o})}close();toast('Perfiles agregados');festeja()}catch(e){fail(e);b.disabled=false}},
 tema(){store.set('tema',oscuro()?'light':'dark');tema()},async motorOk(d,b){b.disabled=true;try{await pair(S.nm);close();toast('Conectado')}catch(e){msg(why(e),1);b.disabled=false}}};

/* ---------- descargas ---------- */
function dlSave(filename,data){const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
function csv(n){const b=cur(),s=stats(b,n,S.range),ms=[...(EV[n]||'f')],q=v=>`"${String(v??'').replaceAll('"','""').replace(/^([=+\-@])/,"'$1")}"`;const c=S.data[`cont|${b.id}|${n}`]?.v||[];
 dlSave(`${slug(b.name)}-${n}-${iso(new Date())}.csv`,'\ufeff'+['Fecha,'+ms.map(m=>ML[m]).join(','),...s.ks.map(k=>[parseD(k),...ms.map(m=>s.all[k][m]??'')].join(',')),'','Fecha,Tipo,Contenido,Vistas,Alcance,Interacciones,Enlace',...c.map(x=>[x.d,x.k,q(x.t),x.v??'',x.r??'',x.i??'',q(x.u)].join(','))].join('\r\n'))}
function ics(){const l=mine(S.posts).filter(p=>p.when&&['listo','borrador'].includes(p.status)&&p.when>nowIn(tzOf(brand(p.brandId))));if(!l.length)return toast('No hay publicaciones futuras por publicar a mano.');const t=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&'),u=d=>d.toISOString().replace(/[-:]|\.\d+/g,'');
 dlSave('publicaciones.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Gestor de redes//ES',...l.flatMap(p=>{const b=brand(p.brandId),d=new Date(p.when+':00'+offset(p.when,tzOf(b)));return['BEGIN:VEVENT','UID:'+p.id+'@gestor-de-redes','DTSTAMP:'+u(new Date()),'DTSTART:'+u(d),'DTEND:'+u(new Date(+d+9e5)),'SUMMARY:'+t(`Publicar ${b?.name||''}: ${(p.title||p.text).slice(0,60)}`),'DESCRIPTION:'+t(p.text),'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Publicar','END:VALARM','END:VEVENT']}),'END:VCALENDAR'].join('\r\n'))}

/* ---------- acciones ---------- */
const twice=(b,t)=>{if(b.dataset.sure)return true;b.dataset.sure=1;b.textContent=t;setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Eliminar'}},5000);return false};
const del=async(c,id)=>{try{await erase(c,id);close();toast('Eliminado')}catch(e){fail(e)}};
const post=id=>S.posts.find(p=>p.id===id),copyP=p=>JSON.parse(JSON.stringify({alt:{},media:[],nets:[],text:'',kind:'POST',...p}));
const A={
 new(d){if(!S.brands.length){location.hash='marcas';return brandDlg()}const w=d.day?d.day+'T10:00':'';editor(blank({when:w,status:d.st||'borrador'}))},
 edit(d){editor(copyP(post(d.id)))},close(){store.set('borrador',null);close()},
 pub(d){publish(post(d.id))},cpNet(d){copy(textFor(post(d.id),d.n))},cp(d){copy(S.snips.find(s=>s.id===d.id).text)},
 async done(d){try{const p=strip(post(d.id));p.status='publicado';p.up=Date.now();await save('posts',d.id,p);if(D.open)close();toast('Marcada como publicada');festeja(brand(p.brandId))}catch(e){fail(e)}},
 eNet(d){read();const i=E.nets.indexOf(d.n);i<0?E.nets.push(d.n):E.nets.splice(i,1);const y=D.scrollTop;editor(E);D.scrollTop=y;$(`[data-act=eNet][data-n=${d.n}]`,D)?.focus({preventScroll:true})},
 eSave(d){saveE(d.st)},eFileDel(d){read();E.files=E.files.filter(f=>f.id!==d.id);editor(E)},dlFile,eSend:askSend,eUndo(){$('#eT').value=E.prev;read();count();msg('Recuperé el texto anterior.')},back(){editor(E)},send(d,b){send(b,d.now)},eNow(){askSend(1)},eAI(d){eAI(d.k)},planPaste,...X,
 eDup(){read();const{id,done,job,errs,at,files,...p}=copyP(E);editor({...p,status:'borrador'});msg('Es una copia. Cambia la fecha y guárdala.')},
 eDel(d,b){if(twice(b,E.done?.youtube&&E.status==='programado'?'Eliminar (el video sigue en YouTube)':'Confirmar eliminación')){store.set('borrador',null);del('posts',E.id)}},
 brand(d){brandDlg(brand(d.id))},user(d){userDlg(brand(d.id),d.net)},red(d){redDlg(brand(d.id),d.net)},anotar(d){anotarDlg(brand(d.id),d.net)},vista(d){S.vista=d.v;paint(true)},orden(d){S.orden=d.k;paint()},informe(){print()},rival(d){if(cur())rivalDlg(S.rivals.find(r=>r.id===d.id))},measure(d){measureDlg(S.rivals.find(r=>r.id===d.id))},snip(d){snipDlg(S.snips.find(s=>s.id===d.id))},
 bDel(d,b){if(S.posts.some(p=>p.brandId===d.id&&p.status!=='publicado'))return toast('Este perfil tiene publicaciones pendientes. Elimínalas primero.');if(twice(b,'Confirmar eliminación'))del('brands',d.id)},
 rDel(d,b){if(twice(b,'Confirmar eliminación'))del('rivals',d.id)},sDel(d,b){if(twice(b,'Confirmar eliminación'))del('snips',d.id)},
 pick(d){setBrand(d.id)},net(d){S.net=d.n;S.vista='red';paint(true)},metric(d){S.metric=d.m;paint(true)},refresh(d){refresh(d.k)},
 nav(d){const n=+d.n;S.cur=!n?new Date():S.mode==='semana'?add(S.cur,7*n):new Date(S.cur.getFullYear(),S.cur.getMonth()+n,1);paint()},mode(){S.mode=S.mode==='mes'?'semana':'mes';store.set('modoCal',S.mode);paint()},
 slot(d){const b=cur();let x=day(nowIn(tzOf(b)));while((x.getDay()||7)!=d.d||`${iso(x)}T${pad(d.h)}:00`<=nowIn(tzOf(b)))x=add(x,1);editor(blank({when:`${iso(x)}T${pad(d.h)}:00`}))},
 async inspire(d){try{await save('posts',null,strip(blank({status:'idea',text:'',title:'Inspirada en un competidor',notes:'Referencia: '+d.t,up:Date.now()})));toast('Guardada en Ideas')}catch(e){fail(e)}},
 plan,diag,research(d){research(S.rivals.find(r=>r.id===d.id))},
 planDel(d){S.plan.l.splice(+d.i,1);if(!S.plan.l.length)S.plan=null;paint()},
 async planSave(d,b){b.disabled=true;const pl=S.plan;try{while(pl.l.length){const x=pl.l[0];await save('posts',null,strip({...blank(),...x,brandId:pl.b,status:'borrador',up:Date.now()}));pl.l.shift()}S.plan=null;toast('Borradores guardados en el calendario');location.hash='calendario'}catch(e){fail(e);paint()}},
 csv(d){csv(d.n)},ics};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&A[b.dataset.act]){e.preventDefault();A[b.dataset.act](b.dataset,b)}});
$('#newPost').addEventListener('click',()=>{const d=store.get('borrador');if(d&&d.text!==undefined&&brand(d.brandId)&&(!d.id||post(d.id))){editor(copyP(d));msg('Recuperé lo que no habías guardado. «Cerrar» lo descarta.')}else A.new({})});
const setBrand=v=>{S.brand=v;entra=true;store.set('marca',v);paint(true)};
$('#main').addEventListener('change',e=>{if(e.target.id==='range'){S.range=+e.target.value;paint(true)}if(e.target.id==='fst'){S.st=e.target.value;paint(true)}});
$('#main').addEventListener('input',e=>{if(e.target.id==='q'){S.q=e.target.value;const p=e.target.selectionStart;paint(true);const q=$('#q');q.focus();q.setSelectionRange(p,p)}});
let drag=null;const M=$('#main');
M.addEventListener('dragstart',e=>{drag=e.target.closest?.('.pill')?.dataset.id});
M.addEventListener('dragover',e=>{const d=e.target.closest('.day');$$('.drop').forEach(x=>x!==d&&x.classList.remove('drop'));if(d&&drag){e.preventDefault();d.classList.add('drop')}});
M.addEventListener('dragend',()=>{drag=null;$$('.drop').forEach(x=>x.classList.remove('drop'))});
M.addEventListener('drop',async e=>{const d=e.target.closest('.day'),p=post(drag);drag=null;if(!d||!p||!movable(p))return;e.preventDefault();try{const o=strip(p);o.when=d.dataset.day+p.when.slice(10);if(o.status==='programado'){o.at=stamp(o.when,tzOf(brand(o.brandId)));if(o.at<Date.now())return toast('Ese día ya pasó.')}await save('posts',p.id,o);toast('Movida al '+fecha(day(o.when),{day:'numeric',month:'long'}))}catch(x){fail(x)}});
const route=()=>{const h=location.hash.slice(1);S.view=V[h]?h:'resumen';entra=true;paint(true);scrollTo(0,0)};
addEventListener('hashchange',route);
const oscuro=()=>(store.get('tema')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))==='dark';
const tema=()=>{const t=store.get('tema');if(t)document.documentElement.dataset.theme=t;const e=$('#nav [data-act=tema] span');if(e)e.textContent=oscuro()?'Modo claro':'Modo oscuro'};
$('#mundo').addEventListener('click',()=>{const l=Object.keys(MUNDOS);ponMundo(l[(l.indexOf(mundo)+1)%l.length]);R3?.cambia(mundo);if(S.view==='resumen'){entra=true;paint(true)}});
tema();
document.addEventListener('click',e=>{const m=$('#nav details');if(m?.open&&!e.target.closest('#nav summary'))m.open=false});addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav details'))$('#nav details').open=false});

/* ---------- arranque ---------- */
$('#main').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,b=$('button.pri',f);b.disabled=true;try{
 if(f.id==='pair'){const u=$('#mUrl').value.trim(),k=store.get('nueva');if(!EXEC.test(u))throw{message:'La dirección debe empezar por https://script.google.com/macros/s/ y terminar en /exec.'};if(!k)throw{message:'Copia primero el código del motor desde esta página.'};await pair({url:u,k});toast('Motor encendido');festeja();return}
 if(f.dataset.app){const n=f.dataset.app;await motor('app',{net:n,id:$('#ai-'+n).value.trim(),secret:$('#as-'+n).value.trim(),config:$('#ac-'+n)?.value.trim()});document.activeElement?.blur();await hola();toast('Guardada en tu motor')}
}catch(x){toast(why(x))}b.disabled=false});
function gift(){const m=location.hash.match(/^#(perfiles|motor)=([\w-]+)$/);if(!m)return;history.replaceState(null,'',RED);let v;try{v=unb(m[2])}catch{return toast('El enlace está incompleto.')}
 if(m[1]==='perfiles'&&Array.isArray(v)){S.seed=v.filter(x=>x&&/^[\w-]+$/.test(x.id)&&x.name&&!brand(x.id));if(S.seed.length)open(html`<form><h2 id="dlgT">¿Agregar estos ${S.seed.length} perfiles?</h2><div class="who">${S.seed.map(b=>html`<span>${cara(b)}${b.name}</span>`)}</div><footer><button type="button" class="pri" data-act="seedOk">Agregar perfiles</button><button type="button" class="lnk end" data-act="close">Cancelar</button></footer></form>`)}
 if(m[1]==='motor'){if(!EXEC.test(v?.url)||!v.k)return toast('El enlace no es válido.');if(mt)return toast('Este navegador ya tiene un motor.');S.nm={url:v.url,k:v.k};open(html`<form><h2 id="dlgT">¿Usar tu motor en este navegador?</h2><p>Continúa solo si este enlace lo copiaste tú desde tu gestor.</p><p id="eM" class="small" role="status"></p><footer><button type="button" class="pri" data-act="motorOk">Usar mi motor</button><button type="button" class="lnk end" data-act="close">Cancelar</button></footer></form>`)}}
addEventListener('hashchange',gift);
async function start(){
 if(!/^#(perfiles|motor)=/.test(location.hash))route();else paint(true);const t=setTimeout(()=>{S.late=true;paint()},10000);
 const c=mt&&store.get('copia');if(c&&c.u===mt.url){absorb(c.d);paint(true)}
 try{await sync()}catch(e){clearTimeout(t);if(!S.ready){S.loadErr=why(e);return paint(true)}toast('Estás viendo lo último que se guardó. '+why(e))}clearTimeout(t);paint(!c);gift();
 if(mt)await hola();await back();
 setInterval(()=>{if(document.hidden||D.open||drag)return;mt?sync().then(()=>paint(),()=>{}):S.view==='resumen'&&paint()},60000)}
start();
}
