/* Escena de Revuelo. Tres mundos con los mismos perfiles: tarjetas, planetas y muñecos.
   Compilar: npx esbuild fuente/revuelo.mjs --bundle --minify --charset=utf8 --outfile=revuelo.js (con three 0.180.0) */
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {T,quieto,conEnv} from './comun.mjs';
import revuelo from './tarjetas.mjs';
import orbita from './orbita.mjs';
import parche from './parche.mjs';
const MUNDOS={revuelo,orbita,parche};

function monta(canvas,toca,cual,listo){let visto=false;
 const R=new T.WebGLRenderer({canvas,antialias:devicePixelRatio<2,powerPreference:'high-performance'});
 R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.95;R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;R.shadowMap.type=T.PCFShadowMap;
 conEnv(()=>{const g=new T.PMREMGenerator(R),t=g.fromScene(new RoomEnvironment(),.04,.1,100,{size:128}).texture;g.dispose();return t});
 // el fondo se pinta pequeño y pocas veces por segundo; estirado se ve igual y cuesta casi nada
 const mini=new T.WebGLRenderTarget(16,16,{depthBuffer:false}),ojo=new T.Camera,lienzo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{f:{value:mini.texture}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D f;void main(){gl_FragColor=vec4(texture2D(f,u).rgb,1.);}'}));lienzo.frustumCulled=false;lienzo.renderOrder=-9;let nf=0;
 const hechos={},ray=new T.Raycaster;let m=null,L=[],id=null,P=[];
 let mx=0,my=0,tx=0,ty=0,ang=0,vel=0,arr=null,mov=false,tm=0,casa=true,sucio=true,hueco=null,sobre=null,W=1,H=1,cal=1,lento=0,cuenta=0,ult=0,D=16,act=0;
 const ensucia=()=>sucio=true;
 function llena(){const f=JSON.stringify(L.map(p=>[p.id,p.n,p.c,p.tipo,p.foto?.length,p.foto?.slice(-40)]));if(f!==m.firma){m.firma=f;m.P=m.pon(L);sobre=null}P=m.P;m.elige(P.find(r=>r.p.id!=null&&r.p.id===id)||null);sucio=true}
 function cambia(k){if(!hechos[k]){hechos[k]=MUNDOS[k](ensucia);hechos[k].bg.removeFromParent()}m=hechos[k];m.s.add(lienzo);nf=0;sobre=null;ang=vel=0;if(L.length)llena();mide()}
 function mide(){W=innerWidth;H=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,1.5)*cal);R.setSize(W,H,false);{const e=k=>Math.max(8,Math.round(k/7));mini.setSize(e(W),e(H))}nf=0;m.cam.aspect=W/H;m.cam.updateProjectionMatrix();m.bg.material.uniforms.a.value=W/H;sucio=true}
 function encuadra(){const b=hueco?.isConnected&&hueco.getBoundingClientRect();if(!b||!b.width)return;const c=m.cam,q=m.marco(W<761),k=2*Math.tan(c.fov*Math.PI/360);D=Math.max(q.w*H/(b.width*k),q.h*H/(b.height*k))+q.mas;c.setViewOffset(W,H,W/2-(b.left+b.width/2),H/2-(b.top+b.height/2),W,H)}
 const dar=e=>{ray.setFromCamera({x:e.clientX/W*2-1,y:1-e.clientY/H*2},m.cam);return ray.intersectObjects(m.pick,false).find(h=>h.object.visible&&h.object.material.opacity>.3)?.object.userData.r||null};
 addEventListener('resize',mide);
 addEventListener('pointermove',e=>{tx=e.clientX/W*2-1;ty=1-e.clientY/H*2;if(arr!=null){const d=e.clientX-arr;if(Math.abs(d)>3)mov=true;vel=d*.006;ang+=vel;arr=e.clientX}else if(casa){sobre=e.target===canvas&&e.pointerType!=='touch'?dar(e):null;canvas.style.cursor=sobre?'pointer':'grab'}},{passive:true});
 for(const v of['pointermove','pointerdown'])addEventListener(v,()=>act=performance.now(),{passive:true});
 canvas.addEventListener('pointerdown',e=>{if(casa){arr=e.clientX;mov=false}});addEventListener('pointercancel',()=>arr=null);
 addEventListener('pointerup',e=>{if(arr!=null&&!mov&&e.target===canvas){const r=dar(e);if(r)toca(r.p)}arr=null});

 function mueve(dt){tm+=dt;mx+=(tx-mx)*.06;my+=(ty-my)*.06;const U=m.bg.material.uniforms;U.t.value=tm;U.m.value.set(mx,my);if(casa&&arr==null){vel*=.94;ang+=vel}
  m.mueve({dt,tm,mx,my,ang,sobre,D,H,casa,est:W<761})}
 function cuadro(ts){requestAnimationFrame(cuadro);if(document.hidden||!casa)return;const ms=ts-ult,fuera=hueco?.isConnected&&hueco.getBoundingClientRect().bottom<-40;if(fuera||ms<(ts-act<1200?12:30))return;ult=ts;
  if(quieto&&!sucio&&arr==null&&Math.abs(vel)<1e-4)return;const dt=Math.min(.05,ms/1e3);encuadra();if(quieto){tm=8;for(let i=0;i<(sucio?90:1);i++)mueve(0)}else{const n=ms>25?2:1;for(let i=0;i<n;i++)mueve(dt/n)}sucio=false;
  if(nf++%3===0){R.setRenderTarget(mini);R.render(m.bg,ojo);R.setRenderTarget(null)}R.shadowMap.needsUpdate=nf%2===1;R.render(m.s,m.cam);if(!visto){visto=true;listo?.()}
  // si el equipo va lento, baja la nitidez antes que la fluidez
  if(!quieto&&ms<400){cuenta++;lento+=ms;if(cuenta===30){if(lento/30>46&&cal>.4){cal*=.7;if(cal<.6)hechos.parche?.flojo();mide()}cuenta=lento=0}}}
 cambia(cual);requestAnimationFrame(cuadro);
 return{cambia,pon(l,i){L=l;id=i;llena()},lugar(h,c){hueco=h;if(casa!==c){casa=c;mide()}sucio=true}}}
window.Revuelo={monta};
