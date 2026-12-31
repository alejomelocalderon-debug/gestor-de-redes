/* Mundo "parche": cada perfil es un muñeco sobre una tarima */
import {T,TAU,h1,oscuro,claro,mat,M,caja,esf,caps,cil,fondo,tira,foto,redonda,rotulo,mide} from './comun.mjs';
const vivaz=c=>{const h={},k=new T.Color(c);k.getHSL(h);return'#'+k.setHSL(h.h,Math.max(h.s,.6),Math.min(.66,Math.max(h.l,.52))).getHexString()};
const LETRA='800 34px Rubik,sans-serif';
export default function parche(ensucia){
const NEG=mat('#1b1030',{roughness:.12}),BLA=mat('#ffffff',{roughness:.2});
/* ojos de bola que miran al cursor */
const OJOS=[];
function cara(g,y,z,sep=.3,r=.2,b=1){for(const s of[-1,1]){const o=new T.Group;o.position.set(s*sep,y,z);o.add(M(esf(r,24),BLA));const p=new T.Group;p.add(M(esf(r*.6,20),NEG,[0,0,r*.55]));p.add(M(esf(r*.17,10),new T.MeshBasicMaterial({color:'#fff'}),[r*.2,r*.24,r*1.08]));o.add(p);g.add(o);OJOS.push({o,p,t:Math.random()*5})}
 if(b)g.add(M(new T.TorusGeometry(r*.75,r*.17,10,24,Math.PI),NEG,[0,y-r*1.25,z+r*.35],[0,0,Math.PI]))}
const oscuro=(c,k=.65)=>'#'+new T.Color(c).multiplyScalar(k).getHexString(),claro=(c,k=.6)=>'#'+new T.Color(c).lerp(new T.Color('#fff'),k).getHexString();
/* muñecos */
const TOY={
 arco(g,c){g.add(M(caps(.62,.75),mat(c),[0,1,0]));cara(g,1.25,.52)},
 camara(g,c){g.add(M(caja(1.35,1.05,.85,.22),mat(c),[-.1,.62,0]));g.add(M(cil(.24,.42,.42),mat(oscuro(c)),[.75,.62,0],[0,0,Math.PI/2]));for(const[x,r]of[[-.42,.36],[.25,.3]]){g.add(M(cil(r,r,.3),mat(oscuro(c)),[x,1.42,0],[Math.PI/2,0,0]));g.add(M(cil(r*.4,r*.4,.34),mat('#ffd23f'),[x,1.42,0],[Math.PI/2,0,0]))}cara(g,.76,.42,.27,.19)},
 actor(g,c){g.add(M(caps(.56,.6),mat(c),[0,.88,0]));g.add(M(cil(.78,.78,.09),NEG,[0,1.62,0]));g.add(M(cil(.5,.46,.62),NEG,[0,1.95,0]));g.add(M(cil(.51,.5,.14),mat('#ffd23f'),[0,1.74,0]));cara(g,1.22,.45,.26,.18);for(const s of[-1,1])g.add(M(new T.ConeGeometry(.16,.3,20),mat('#ffd23f'),[s*.16,.55,.58],[0,0,s*Math.PI/2]))},
 camion(g,c){g.add(M(caja(1.35,1.25,1,.16),mat(c),[-.38,.98,0]));g.add(M(caja(.72,.85,.95,.18),mat(claro(c,.3)),[.68,.75,0]));g.add(M(caja(.5,.36,.98,.08),NEG,[.74,.94,0]));for(const x of[-.7,.62])for(const z of[-.42,.42]){g.add(M(new T.TorusGeometry(.2,.13,14,28),NEG,[x,.3,z]));g.add(M(cil(.12,.12,.16),mat('#ffd23f'),[x,.3,z],[Math.PI/2,0,0]))}cara(g,1.15,.48,.29,.2)},
 fuerte(g,c){g.add(M(caps(.55,.55),mat(c),[0,.85,0]));g.add(M(new T.TorusGeometry(.53,.09,14,40),mat('#ffffff'),[0,1.45,0],[Math.PI/2,0,0]));for(const s of[-1,1]){g.add(M(caps(.17,.35),mat(c),[s*.78,.95,0],[0,0,s*1.2]));g.add(M(caps(.16,.35),mat(c),[s*1,1.32,0]));g.add(M(esf(.23),mat(c),[s*1,1.65,0]))}cara(g,1.12,.46,.25,.18)},
 gota(g,c){const p=[];for(let i=0;i<=30;i++){const t=i/30*Math.PI;p.push(new T.Vector2(.74*Math.sin(t)*Math.pow(Math.sin(t/2),.9)+.001,.95+Math.cos(t)*.95))}g.add(M(new T.LatheGeometry(p.reverse(),40),mat(c,{roughness:.08,side:T.DoubleSide})));cara(g,.72,.56,.25,.19)},
 globo(g,c){g.add(M(caja(1.5,1.1,.6,.28),mat(c),[0,1.12,0]));g.add(M(new T.ConeGeometry(.28,.65,24),mat(c),[-.38,.42,0],[Math.PI,0,.35]));cara(g,1.24,.27,.3,.2)},
 libro(g,c){for(const s of[-1,1]){const h=new T.Group;h.rotation.y=-s*.38;h.add(M(caja(.86,1.25,.16,.07),mat(c),[s*.42,.75,0]));h.add(M(caja(.78,1.15,.14,.04),mat('#fff4dc',{clearcoat:.2}),[s*.41,.76,.09]));g.add(h)}cara(g,.92,.3,.34,.19);for(const s of[-1,1])g.add(M(new T.TorusGeometry(.26,.04,12,32),NEG,[s*.34,.92,.46]))},
 tarjetas(g,c){g.add(M(caja(.95,1.3,.12,.06),mat('#ffd23f'),[.22,.82,-.2],[0,0,-.3]));g.add(M(caja(.95,1.3,.12,.06),mat('#37c8ff'),[-.2,.82,-.02],[0,0,.24]));g.add(M(caja(1,1.35,.16,.07),mat(c),[0,.78,.17]));cara(g,.98,.26,.24,.18)},
 flor(g,c){g.add(M(cil(.09,.09,.7),mat('#2fbf5b'),[0,.35,0]));for(let i=0;i<9;i++){const a=i/9*TAU;g.add(M(esf(.31,24),mat(i%2?c:claro(c,.25)),[Math.cos(a)*.6,1.22+Math.sin(a)*.6,-.05],[0,0,0],[1,1,.6]))}g.add(M(esf(.56),mat('#fff1c9'),[0,1.22,.05],[0,0,0],[1,1,.62]));cara(g,1.32,.34,.21,.16)},
 fantasma(g,c){const p=[[.001,0],[.68,.02],[.66,.4],[.62,1]].map(a=>new T.Vector2(...a));for(let i=0;i<=14;i++){const t=i/14*Math.PI/2;p.push(new T.Vector2(.62*Math.cos(t)+.001,1+.62*Math.sin(t)))}const q=new T.LatheGeometry(p,48),a=q.attributes.position;for(let i=0;i<a.count;i++)if(a.getY(i)<.1)a.setY(i,-.02+.16*Math.sin(Math.atan2(a.getZ(i),a.getX(i))*7));q.computeVertexNormals();g.add(M(q,mat(c)));cara(g,1.15,.52,.26,.21,0);g.add(M(esf(.2),NEG,[0,.76,.56],[0,0,0],[1,.7,.35]));for(const s of[-1,1])g.add(M(new T.ConeGeometry(.045,.12,12),BLA,[s*.08,.82,.65],[Math.PI,0,0]))}};
const nada=0,pulso=(t,a,b)=>t<a||t>b?0:Math.sin((t-a)/(b-a)*Math.PI);
Object.assign(TOY,{
 estrella(g,c){const f=new T.Shape;for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.5:.95;f[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}f.closePath();const e=new T.ExtrudeGeometry(f,{depth:.3,bevelEnabled:true,bevelSize:.14,bevelThickness:.14,bevelSegments:6});e.center();g.add(M(e,mat(c),[0,.95,0]));cara(g,1.02,.3,.22,.17)},
 montana(g,c){g.add(M(new T.ConeGeometry(.95,1.7,6),mat(c,{flatShading:true}),[0,.85,0]));g.add(M(new T.ConeGeometry(.42,.72,6),mat('#fff',{flatShading:true}),[0,1.38,0]));cara(g,.72,.58,.27,.19)},
 nubes(g,c){[[-.6,.6,.45],[.6,.6,.45],[0,.95,.62],[-.3,.5,.45],[.3,.5,.45]].forEach(([x,y,r])=>g.add(M(esf(r),mat(claro(c,.45)),[x,y,0])));cara(g,.98,.52,.25,.18)},
 lapices(g,c){g.add(M(cil(.42,.42,1.15),mat(c),[0,.72,0]));g.add(M(cil(.43,.43,.2),mat('#ff8fb8'),[0,.1,0]));g.add(M(new T.ConeGeometry(.42,.6,40),mat('#ffe2b0'),[0,1.6,0]));g.add(M(new T.ConeGeometry(.15,.22,24),NEG,[0,1.8,0]));cara(g,.98,.35,.2,.16)},
 mas(g){g.add(M(caja(1.35,1.35,1.1,.3),mat('#ffcf24'),[0,.72,0]));g.add(M(caja(.2,.7,.12,.05),mat('#fff'),[0,.72,.56]),M(caja(.7,.2,.12,.05),mat('#fff'),[0,.72,.56]))}});
const IGUAL={lente:'camara',fuegos:'estrella',maquina:'libro',gotas:'gota'};
 const s=new T.Scene,cam=new T.PerspectiveCamera(34,1,.1,140),bg=fondo('void main(){vec3 c=mix(vec3(1.,.55,.78),vec3(.42,.80,1.),smoothstep(.12,.5,u.y));c=mix(c,vec3(.03,.50,1.),smoothstep(.45,1.1,u.y));gl_FragColor=vec4(c*mix(.94,1.,o),1.);}');s.add(bg);
 s.add(new T.HemisphereLight('#fff','#ff8ac8',.75));const l=new T.DirectionalLight('#fff2d6',2.1);l.position.set(5,9,7);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.radius=6;l.shadow.bias=-.0004;l.shadow.normalBias=.05;s.add(l);
 const vivo=new T.Group,g=new T.Group;s.add(vivo);vivo.add(g);
 const nub=[];for(let i=0;i<5;i++){const n=new T.Group;for(let j=0;j<5;j++)n.add(M(esf(.5+h1(i*9+j)*.45,20),new T.MeshStandardMaterial({color:'#fff',roughness:1,emissive:'#eaf6ff',emissiveIntensity:.55}),[(j-2)*.62,h1(i+j*4)*.4,0]));n.traverse(m=>m.castShadow=m.receiveShadow=false);n.position.set(-15+i*7.3,1+h1(i*3)*5.5,-8-h1(i)*5);n.scale.setScalar(.8+h1(i*5)*.6);s.add(n);nub.push(n)}
 let P=[],pick=[],est=null,RP=3.35,sel=null,giro=0;const v=new T.Vector3,w=new T.Vector3,q0=new T.Vector3;
 return{s,cam,bg,vivo,get pick(){return pick},flojo(){l.castShadow=false},
 pon(lst){for(const o of[...g.children])tira(o);OJOS.length=0;pick=[];const N=lst.length;RP=Math.max(3.35,N*1.91/TAU);const K=RP+1.95;Object.assign(l.shadow.camera,{left:-K-2.7,right:K+2.7,top:K+2.7,bottom:-K});l.shadow.camera.updateProjectionMatrix();
  [[K,'#ff5fa2',-.35],[K-.4,'#ffd23f',-.02],[K-.8,'#fff3f9',.18]].forEach(([r,c,y])=>g.add(M(cil(r,r+.1,.4),mat(c,{roughness:.35}),[0,y-.2,0])));const nb=Math.round(K*3.4),lu=new T.InstancedMesh(esf(.13,12),mat('#fff'),nb),mx4=new T.Matrix4;for(let i=0;i<nb;i++){const a=i/nb*TAU;lu.setMatrixAt(i,mx4.makeTranslation(Math.cos(a)*(K+.03),-.38,Math.sin(a)*(K+.03)))}g.add(lu);
  P=lst.map((p,i)=>{const o=new T.Group,q=new T.Group,ini=OJOS.length;(TOY[p.mas?'mas':IGUAL[p.tipo]||p.tipo]||TOY.arco)(q,vivaz(p.c));o.add(q);
   // su foto, como un letrero redondo encima
   if(p.id&&p.foto){const f=new T.Sprite(new T.SpriteMaterial({map:foto(p.foto,256,256,(x,im)=>{x.fillStyle='#fff';x.beginPath();x.arc(128,128,127,0,TAU);x.fill();redonda(x,im,128,128,112)},ensucia),transparent:true,alphaTest:.05,toneMapped:false}));f.position.y=new T.Box3().setFromObject(q).max.y+.62;f.scale.setScalar(1.15);q.add(f)}
   const a=i/N*TAU;o.position.set(Math.sin(a)*RP,.18,Math.cos(a)*RP);o.rotation.y=a;g.add(o);const n=p.n?rotulo(p.n,LETRA,p.mas?'#ffcf24':'#fff','#3b1150',ensucia):null,r={p,o,q,n,a,i,j:-9,sig:1+i*.55,oj:OJOS.slice(ini)};q.traverse(m=>{m.userData.r=r;if(m.isMesh)pick.push(m)});if(n){n.position.set(0,-.22,.95);o.add(n);n.userData.r=r;pick.push(n)}return r});
  const e=new T.Group;TOY.estrella(e,'#ffc81f');e.children.slice(1).forEach(c=>e.remove(c));OJOS.splice(-2);est=e;est.position.y=2.2;g.add(M(cil(.12,.2,2.4),mat('#fff'),[0,1.2,0]),est);
  return P},
 elige(r){if(r&&r!==sel)r.j=performance.now()/1e3;sel=r},marco:est=>({w:(RP+(est?1.1:2))*2,h:RP*1.3+2.6,mas:RP*.9}),
 mueve(e){const{dt,tm,mx,my}=e,now=performance.now()/1e3;nub.forEach((n,i)=>{n.position.x+=dt*(.18+i*.02);if(n.position.x>18)n.position.x=-18});cam.position.set(mx*.8,e.D*.21+my*.6+.4,e.D*.98);cam.lookAt(0,1.35,0);if(!e.casa)return;
  if(sel){const d=-sel.a-giro-e.ang,q=Math.atan2(Math.sin(d),Math.cos(d));giro+=q*.07}else giro+=dt*(e.sobre?.03:.16);g.rotation.y=giro+e.ang;est.rotation.y=-g.rotation.y+Math.sin(tm*1.3)*.6;est.position.y=2.5+Math.sin(tm*2)*.12;
  for(const p of P){if(e.sobre===p&&!p.en&&now-p.j>1)p.j=now;p.en=e.sobre===p;if(dt&&tm>p.sig){p.sig=tm+4+h1(tm+p.i)*7;p.j=now}const t=dt?now-p.j:9,al=pulso(t,.12,.62),ap=pulso(t,0,.14)+pulso(t,.6,.82),y=1+Math.sin(tm*3+p.i)*.025+al*.12-ap*.24;
   p.q.position.y=al*1.15;p.q.scale.set(1/Math.sqrt(y),y,1/Math.sqrt(y));p.q.rotation.y=sel===p?Math.min(1,Math.max(0,(t-.12)/.5))*TAU:0;p.q.rotation.z=Math.sin(tm*1.7+p.i*2)*.05;const z=sel===p?1.5:p.en?1.25:1.12;p.o.scale.lerp(w.set(z,z,z),.1);
   const de=Math.cos(p.a+g.rotation.y);if(p.n){p.n.material.opacity=sel?0:Math.min(1,Math.max(0,(de-.15)*4));mide(p.n,p.en?31:e.est?19:25,cam,e.H,v,p.o.scale.x)}
   const cie=(tm*.7+h1(p.i)*5)%4<.12?.1:1;for(const k of p.oj){k.o.scale.y+=(cie-k.o.scale.y)*.5;if(de>.25)k.p.lookAt(q0.set(cam.position.x+mx*9,cam.position.y+my*6-1,cam.position.z*.6));else k.p.rotation.set(0,0,0)}}}}}
