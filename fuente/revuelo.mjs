/* Escena de Revuelo. Tres mundos con los mismos perfiles: tarjetas, planetas y muñecos.
   Compilar: npx esbuild fuente/revuelo.mjs --bundle --minify --charset=utf8 --outfile=revuelo.js (con three 0.180.0) */
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {T,quieto,conEnv} from './comun.mjs';
import revuelo from './tarjetas.mjs';
import orbita from './orbita.mjs';
import parche from './parche.mjs';
const MUNDOS={revuelo,orbita,parche};

function monta(canvas,toca,cual){
 const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.95;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 conEnv(new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture);
 const hechos={},ray=new T.Raycaster;let m=null,L=[],id=null,P=[];
 let mx=0,my=0,tx=0,ty=0,ang=0,vel=0,arr=null,mov=false,tm=0,casa=true,sucio=true,hueco=null,sobre=null,W=1,H=1,cal=1,lento=0,cuenta=0,ult=0,D=16;
 const ensucia=()=>sucio=true;
 function llena(){const f=JSON.stringify(L.map(p=>[p.id,p.n,p.c,p.tipo,p.foto?.length,p.foto?.slice(-40)]));if(f!==m.firma){m.firma=f;m.P=m.pon(L);sobre=null}P=m.P;m.elige(P.find(r=>r.p.id!=null&&r.p.id===id)||null);sucio=true}
 function cambia(k){m=hechos[k]||(hechos[k]=MUNDOS[k](ensucia));sobre=null;ang=vel=0;if(L.length)llena();mide()}
 function mide(){W=innerWidth;H=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,1.75)*(casa?cal:.45));R.setSize(W,H,false);m.cam.aspect=W/H;m.cam.updateProjectionMatrix();m.bg.material.uniforms.a.value=W/H;sucio=true}
 function encuadra(){const b=hueco?.isConnected&&hueco.getBoundingClientRect();if(!b||!b.width)return;const c=m.cam,q=m.marco(W<761),k=2*Math.tan(c.fov*Math.PI/360);D=Math.max(q.w*H/(b.width*k),q.h*H/(b.height*k))+q.mas;c.setViewOffset(W,H,W/2-(b.left+b.width/2),H/2-(b.top+b.height/2),W,H)}
 const dar=e=>{ray.setFromCamera({x:e.clientX/W*2-1,y:1-e.clientY/H*2},m.cam);return ray.intersectObjects(m.pick,false).find(h=>h.object.visible&&h.object.material.opacity>.3)?.object.userData.r||null};
 addEventListener('resize',mide);
 addEventListener('pointermove',e=>{tx=e.clientX/W*2-1;ty=1-e.clientY/H*2;if(arr!=null){const d=e.clientX-arr;if(Math.abs(d)>3)mov=true;vel=d*.006;ang+=vel;arr=e.clientX}else if(casa){sobre=e.target===canvas&&e.pointerType!=='touch'?dar(e):null;canvas.style.cursor=sobre?'pointer':'grab'}},{passive:true});
 canvas.addEventListener('pointerdown',e=>{if(casa){arr=e.clientX;mov=false}});addEventListener('pointercancel',()=>arr=null);
 addEventListener('pointerup',e=>{if(arr!=null&&!mov&&e.target===canvas){const r=dar(e);if(r)toca(r.p)}arr=null});

 function mueve(dt){tm+=dt;mx+=(tx-mx)*.06;my+=(ty-my)*.06;const U=m.bg.material.uniforms;U.t.value=tm;U.m.value.set(mx,my);U.o.value+=((casa?1:.62)-U.o.value)*.08;m.vivo.visible=casa;if(casa&&arr==null){vel*=.94;ang+=vel}
  if(casa||m.flojo)m.mueve({dt,tm,mx,my,ang,sobre,D,H,casa,est:W<761})}
 function cuadro(ts){requestAnimationFrame(cuadro);if(document.hidden)return;const ms=ts-ult;if(!casa&&ms<45||casa&&hueco?.isConnected&&hueco.getBoundingClientRect().bottom<-40&&ms<90)return;ult=ts;
  if(quieto&&!sucio&&arr==null&&Math.abs(vel)<1e-4)return;const dt=Math.min(.05,ms/1e3);if(casa)encuadra();if(quieto){tm=8;for(let i=0;i<(sucio?90:1);i++)mueve(0)}else mueve(dt);sucio=false;R.render(m.s,m.cam);
  // si el equipo va lento, baja la nitidez antes que la fluidez
  if(casa&&!quieto&&ms<400){cuenta++;lento+=ms;if(cuenta===30){if(lento/30>42&&cal>.4){cal*=.7;if(cal<.6)hechos.parche?.flojo();mide()}cuenta=lento=0}}}
 cambia(cual);requestAnimationFrame(cuadro);
 return{cambia,pon(l,i){L=l;id=i;llena()},lugar(h,c){hueco=h;if(casa!==c){casa=c;mide()}sucio=true}}}
window.Revuelo={monta};
