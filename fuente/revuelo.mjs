/* Escena de Revuelo: fondo líquido, fotos de los perfiles en 3D y logos de las redes.
   Compilar: npx esbuild fuente/revuelo.mjs --bundle --minify --charset=utf8 --outfile=revuelo.js (con three 0.180.0) */
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {GLIFOS} from './glifos.js';

const TAU=Math.PI*2,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,h1=n=>{const x=Math.sin(n*12.9898)*43758.5453;return x-Math.floor(x)};
const REDC={instagram:'#e1306c',facebook:'#1877f2',youtube:'#ff2020',linkedin:'#0a7bd6',tiktok:'#14101f',twitter:'#14101f'};
const oscuro=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();

function monta(canvas,toca){
 const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.95;
 const env=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
 const s=new T.Scene,cam=new T.PerspectiveCamera(46,1,.1,120);
 const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:0},a:{value:1},m:{value:new T.Vector2},o:{value:1}},
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 u;uniform float t,a,o;uniform vec2 m;
   float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return v;}
   void main(){vec2 p=(u-.5)*vec2(a,1.)*1.7;p+=m*.18;float q=fb(p+t*.09),r=fb(p*1.4+vec2(q*2.8,-t*.12)),z=fb(p*1.1+r*2.4+t*.07),d=smoothstep(.1,.6,u.x);
    vec3 c=mix(vec3(1.,.13,.42),vec3(1.,.42,.08),smoothstep(.3,.62,r)*mix(.55,1.,d));c=mix(c,vec3(.5,.05,.85),smoothstep(.42,.72,z));c=mix(c,vec3(.05,.62,.95),smoothstep(.55,.78,q)*.85);c=mix(c,vec3(1.,.82,.2),smoothstep(.6,.8,r*z*1.9)*.8*d);
    gl_FragColor=vec4(c*mix(.74,1.,d)*o,1.);}`}));
 bg.frustumCulled=false;bg.renderOrder=-9;s.add(bg);
 const vivo=new T.Group;s.add(vivo);
 s.add(new T.HemisphereLight('#fff','#c400ff',1.1));const sol=new T.DirectionalLight('#fff',1.9);sol.position.set(4,8,5);s.add(sol);const pl=new T.PointLight('#3df0ff',60,30);s.add(pl);
 const mat=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.28,clearcoat:1,clearcoatRoughness:.12,envMap:env,envMapIntensity:.5,...o});

 // logos que vuelan alrededor
 const ks=Object.keys(REDC),logo=k=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');x.fillStyle=REDC[k];x.fillRect(0,0,256,256);if(k==='instagram'){const q=x.createLinearGradient(0,256,256,0);[[0,'#fdb833'],[.4,'#f0453a'],[.72,'#c62ba0'],[1,'#6f3fd6']].forEach(a=>q.addColorStop(...a));x.fillStyle=q;x.fillRect(0,0,256,256)}x.fillStyle='#fff';x.translate(56,56);x.scale(6,6);x.fill(new Path2D(GLIFOS[k]));const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
 const gc=new RoundedBoxGeometry(1,1,.34,5,.17),gp=new T.PlaneGeometry(.72,.72),mats=Object.fromEntries(ks.map(k=>[k,[mat(REDC[k]),mat('#fff',{map:logo(k),roughness:.2})]]));
 const logos=Array.from({length:18},(_,i)=>{const k=ks[i%6],o=new T.Group;o.add(new T.Mesh(gc,mats[k][0]));for(const q of[1,-1]){const c=new T.Mesh(gp,mats[k][1]);c.position.z=q*.176;c.rotation.y=q<0?Math.PI:0;o.add(c)}vivo.add(o);return{o,z:.5+h1(i*3)*.4,f:i/18*TAU,i}});

 // fotos de los perfiles sobre un cilindro que gira
 const cinta=new T.Group;vivo.add(cinta);let P=[],RR=5.1,geo=null,pick=[],paso=1,vuelta=true;
 function carta(p){
  const cv=document.createElement('canvas');cv.width=480;cv.height=640;const x=cv.getContext('2d'),f=new T.CanvasTexture(cv);f.colorSpace=T.SRGBColorSpace;f.anisotropy=8;const d=new T.CanvasTexture(cv);d.colorSpace=T.SRGBColorSpace;d.anisotropy=8;d.wrapS=T.RepeatWrapping;d.repeat.x=-1;d.offset.x=1;
  const pinta=im=>{x.clearRect(0,0,480,640);x.beginPath();x.roundRect(0,0,480,640,[40,110,40,110]);x.fillStyle=p.mas?'#fff04d':'#fff';x.fill();x.save();x.beginPath();x.roundRect(12,12,456,616,[30,100,30,100]);x.clip();x.fillStyle=p.mas?'#2a0140':oscuro(p.c,.6);x.fillRect(0,0,480,640);
   if(im){const w=Math.min(im.width,im.height*.74),h=w/.74;x.drawImage(im,(im.width-w)/2,(im.height-h)/2,w,h,12,12,456,616)}
   if(p.mas){x.strokeStyle='#fff04d';x.lineWidth=26;x.lineCap='round';x.beginPath();x.moveTo(240,170);x.lineTo(240,370);x.moveTo(140,270);x.lineTo(340,270);x.stroke()}
   else if(p.n){const g=x.createLinearGradient(0,340,0,628);g.addColorStop(0,oscuro(p.c,.4)+'00');g.addColorStop(.72,oscuro(p.c,.4)+'f0');x.fillStyle=g;x.fillRect(12,340,456,290)}
   if(p.n){x.fillStyle='#fff';let z=48,L;do{x.font=`900 ${z}px Anybody,sans-serif`;L=[''];for(const w of p.n.split(/\s+/)){const q=L.at(-1);if(q&&x.measureText(q+' '+w).width>350)L.push(w);else L[L.length-1]=(q+' '+w).trim()}z-=4}while(z>24&&(L.length>3||L.some(l=>x.measureText(l).width>380)));L.forEach((l,j)=>x.fillText(l,42,586-(L.length-1-j)*(z+5)))}
   x.restore();f.needsUpdate=d.needsUpdate=true;sucio=true};
  const o=new T.Group,g=new T.Group,M=(t,side)=>new T.Mesh(geo,new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.4,side,toneMapped:false}));g.add(M(f,T.FrontSide),M(d,T.BackSide));g.position.z=RR;o.add(g);cinta.add(o);
  const ya=im=>document.fonts.load('900 44px Anybody').then(()=>pinta(im),()=>pinta(im));ya(null);if(p.foto){const im=new Image;im.onload=()=>ya(im);im.src=p.foto}
  const r={o,g,p};for(const m of g.children){m.userData.r=r;pick.push(m)}return r}
 let firma='',sel=null,giro=0,sobre=null;
 function pon(l,id){const n=JSON.stringify(l.map(p=>[p.id,p.n,p.c,p.foto?.length,p.foto?.slice(-40)]));
  if(n!==firma){firma=n;for(const r of P){cinta.remove(r.o);for(const m of r.g.children){m.material.map.dispose();m.material.dispose()}}geo?.dispose();pick=[];RR=Math.max(5.1,l.length*2.75/TAU);paso=TAU/Math.max(l.length,11);vuelta=l.length>8;
   geo=new T.PlaneGeometry(2.62,3.5,24,1);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/RR;p.setX(i,Math.sin(a)*RR);p.setZ(i,Math.cos(a)*RR-RR)}
   P=l.map((q,i)=>Object.assign(carta(q),{a:(i-(l.length-1)/2)*paso}))}
  sel=P.find(r=>r.p.id!=null&&r.p.id===id)||null;sucio=true}

 let mx=0,my=0,tx=0,ty=0,ang=0,vel=0,arr=null,mov=false,tm=0,casa=true,pausa=false,sucio=true,hueco=null,W=1,H=1,cal=1,lento=0,cuenta=0,ult=0,D=16;
 const v3=new T.Vector3,ray=new T.Raycaster;
 function mide(){W=innerWidth;H=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,1.75)*(casa?cal:.45));R.setSize(W,H,false);cam.aspect=W/H;bg.material.uniforms.a.value=W/H;sucio=true}
 function encuadra(){const b=hueco?.isConnected&&hueco.getBoundingClientRect();if(!b||!b.width)return;const ex=RR-5.1,k=2*Math.tan(cam.fov*Math.PI/360),ancho=(W<761?8.4:11.2)+ex*2;D=Math.max(ancho*H/(b.width*k),6.6*H/(b.height*k))+RR*.42;cam.setViewOffset(W,H,W/2-(b.left+b.width/2),H/2-(b.top+b.height/2),W,H)}
 const dar=e=>{ray.setFromCamera({x:e.clientX/W*2-1,y:1-e.clientY/H*2},cam);return ray.intersectObjects(pick,false)[0]?.object.userData.r||null};
 addEventListener('resize',mide);
 addEventListener('pointermove',e=>{tx=e.clientX/W*2-1;ty=1-e.clientY/H*2;if(arr!=null){const d=e.clientX-arr;if(Math.abs(d)>3)mov=true;vel=d*.006;ang+=vel;arr=e.clientX}else if(casa){sobre=e.target===canvas&&e.pointerType!=='touch'?dar(e):null;canvas.style.cursor=sobre?'pointer':'grab'}},{passive:true});
 canvas.addEventListener('pointerdown',e=>{if(casa){arr=e.clientX;mov=false}});addEventListener('pointercancel',()=>arr=null);
 addEventListener('pointerup',e=>{if(arr!=null&&!mov&&e.target===canvas){const r=dar(e);if(r)toca(r.p)}arr=null});

 function mueve(dt){tm+=dt;mx+=(tx-mx)*.06;my+=(ty-my)*.06;const U=bg.material.uniforms;U.t.value=tm;U.m.value.set(mx,my);U.o.value+=((casa?1:.62)-U.o.value)*.08;vivo.visible=casa;if(!casa)return;
  if(arr==null){vel*=.94;ang+=vel}
  if(sel){const d=-sel.a-giro-ang,q=Math.atan2(Math.sin(d),Math.cos(d));giro+=q*(quieto?1:.08)}else if(vuelta)giro+=dt*(sobre?.02:.13);else{const lim=Math.max(0,(P.length-1)/2*paso-.3);giro+=(Math.sin(tm*.3)*lim-giro)*.02}
  cinta.rotation.set(.13-my*.05,giro+ang,Math.sin(tm*.35)*.05);
  for(const p of P){p.o.rotation.y=p.a;const on=p===sobre||p===sel,z=on?1.1:1,g=p.g;g.position.y+=((on?.3:0)+Math.sin(tm*1.1+p.a*2)*(p===sel?.12:.45)-g.position.y)*.12;g.position.z+=(RR+(p===sel?1.1:on?.75:0)-g.position.z)*.12;g.rotation.z=Math.sin(tm*.9+p.a*3)*.05;g.scale.lerp(v3.set(z,z,z),.12)}
  cam.position.set(mx*1.1,1.9+my*.8,D);cam.lookAt(0,0,0);pl.position.set(mx*6,my*4+1,7);const izq=-RR*.86;
  for(const l of logos){const a=l.f-tm*.22,q=RR+.6+h1(l.i)*.7;l.o.position.set(Math.sin(a)*q,(l.i%2?2.8:-2.5)+Math.sin(a*2+l.i)*.6+Math.sin(tm*1.4+l.i)*.2,Math.cos(a)*q*.72);l.o.rotation.set(Math.sin(tm*1.1+l.i)*.35,Math.sin(tm*.8+l.i)*.7,Math.sin(tm*.6+l.i)*.3);l.o.scale.setScalar(l.z*(W<761?1:Math.min(1,Math.max(.001,(l.o.position.x-izq)*1.3))))}}
 function cuadro(ts){requestAnimationFrame(cuadro);if(document.hidden||pausa&&!sucio)return;const ms=ts-ult;if(!casa&&ms<45||casa&&hueco?.isConnected&&hueco.getBoundingClientRect().bottom<-40&&ms<90)return;ult=ts;
  if(quieto&&!sucio&&arr==null&&Math.abs(vel)<1e-4)return;const dt=Math.min(.05,ms/1e3);if(casa)encuadra();if(quieto){tm=8;for(let i=0;i<(sucio?60:1);i++)mueve(0)}else mueve(dt);sucio=false;R.render(s,cam);
  // si el equipo va lento, baja la nitidez antes que la fluidez
  if(casa&&!quieto&&ms<400){cuenta++;lento+=ms;if(cuenta===30){if(lento/30>42&&cal>.4){cal*=.7;mide()}cuenta=lento=0}}}
 mide();requestAnimationFrame(cuadro);
 return{pon,lugar(h,c){hueco=h;if(casa!==c){casa=c;mide()}sucio=true},pausa(p){pausa=p}}}
window.Revuelo={monta};
