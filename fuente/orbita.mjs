/* Mundo "orbita": cada perfil es un planeta con su foto */
import {T,TAU,h1,claro,mat,M,esf,RUIDO,fondo,tira,foto,rotulo,mide} from './comun.mjs';
const LETRA='800 30px Unbounded,sans-serif',RAD=k=>2.9+k*1.7;
const brillo=(c,s)=>{const k=document.createElement('canvas');k.width=k.height=128;const x=k.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,c);g.addColorStop(.3,c+'88');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,128,128);const p=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(k),blending:T.AdditiveBlending,depthWrite:false}));p.scale.setScalar(s);return p};
const signo=()=>{const k=document.createElement('canvas');k.width=k.height=256;const x=k.getContext('2d');x.fillStyle='#5a2db4';x.fillRect(0,0,256,256);x.strokeStyle='#ffd23f';x.lineWidth=26;x.lineCap='round';x.beginPath();x.moveTo(128,78);x.lineTo(128,178);x.moveTo(78,128);x.lineTo(178,128);x.stroke();const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;return t};
export default function orbita(ensucia){
 const s=new T.Scene,cam=new T.PerspectiveCamera(42,1,.1,200),bg=fondo('void main(){vec2 p=(u-.5)*vec2(a,1.)*2.2+m*.12;float q=fb(p*1.3+t*.03),r=fb(p*1.6+q*2.2-t*.045);vec3 c=mix(vec3(.05,.015,.17),vec3(.34,.05,.62),smoothstep(.2,.65,r));c=mix(c,vec3(1.,.16,.5),smoothstep(.45,.85,q*r*2.3)*.85);c=mix(c,vec3(1.,.55,.16),smoothstep(.6,1.,q*r*2.5)*.8);c+=vec3(.05,.45,.75)*smoothstep(.5,.8,fb(p*1.1-t*.025+4.))*.6;gl_FragColor=vec4(c*o,1.);}');s.add(bg);
 const g=new T.Group,vivo=g;s.add(g);g.rotation.x=.36;s.add(new T.AmbientLight('#c9b6ff',1.1));const pl=new T.PointLight('#ffd9a0',14,0,1.4);g.add(pl);const l=new T.DirectionalLight('#fff',1.5);l.position.set(6,5,8);s.add(l);
 const sol=new T.Mesh(esf(1.35,40),new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec3 p,q;void main(){p=position;q=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p,q;uniform float t;'+RUIDO+'void main(){float f=fb(p.xy*2.4+p.z*1.7+t*.25),k=fb(p.yz*3.+f*3.-t*.3);vec3 c=mix(vec3(1.,.28,.35),vec3(1.,.78,.15),smoothstep(.25,.7,k));c=mix(c,vec3(1.,.98,.75),smoothstep(.6,.85,k));c+=pow(1.-max(q.z,0.),2.5)*vec3(1.,.45,.6);gl_FragColor=vec4(c,1.);}'}));g.add(sol,brillo('#ff8a4f',7.5));
 const st=new Float32Array(1050);for(let i=0;i<350;i++){const v=new T.Vector3().randomDirection().multiplyScalar(30+Math.random()*50);st.set([v.x,v.y,-Math.abs(v.z)],i*3)}const sg=new T.BufferGeometry;sg.setAttribute('position',new T.BufferAttribute(st,3));const es=new T.Points(sg,new T.PointsMaterial({color:'#fff',size:.22,transparent:true,opacity:.9}));s.add(es);
 const sis=new T.Group;g.add(sis);let P=[],pick=[],RM=6.3,sel=null;const mir=new T.Vector3,obj=new T.Vector3,w=new T.Vector3,v=new T.Vector3,des=new T.Vector3;cam.position.set(0,9,30);
 return{s,cam,bg,vivo,get pick(){return pick},
 pon(l){for(const o of[...sis.children])tira(o);pick=[];const an=[];for(let q=l.length,k=0;q>0;k++){const c=Math.min(q,[2,4,5][k]||k*2+1);an.push(c);q-=c}RM=RAD(an.length-1);
  for(let k=0;k<an.length;k++){const q=[];for(let i=0;i<=96;i++)q.push(new T.Vector3(Math.cos(i/96*TAU)*RAD(k),0,Math.sin(i/96*TAU)*RAD(k)));sis.add(new T.Line(new T.BufferGeometry().setFromPoints(q),new T.LineBasicMaterial({color:'#ffc9f0',transparent:true,opacity:.45})))}
  let k=0,j=0;P=l.map((p,i)=>{if(j===an[k]){k++;j=0}const rad=RAD(k),r=Math.min(.7+k*.16,1.02)*(1+(i%3)*.07),o=new T.Group,c=p.mas?'#ffd23f':claro(p.c,.25);
   // la foto se proyecta de frente: el planeta entero es la foto redonda
   const tx=p.mas?signo():foto(p.foto,360,360,(x,im)=>x.drawImage(im,0,0,360,360),ensucia),ge=esf(r,36);if(!p.mas){const q=ge.attributes.position,u=ge.attributes.uv;for(let i=0;i<q.count;i++)u.setXY(i,.5+q.getX(i)/r*.49,.5+q.getY(i)/r*.49)}
   if(p.mas){tx.wrapS=T.MirroredRepeatWrapping;tx.repeat.x=2}
   const b=M(ge,mat('#777',{map:tx,emissiveMap:tx,emissive:'#fff',emissiveIntensity:.72,roughness:.12,envMapIntensity:.35}));o.add(b);
   o.add(new T.Mesh(esf(r*1.09,32),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(c)}},vertexShader:'varying vec3 q,e;void main(){q=normalize(normalMatrix*normal);vec4 v=modelViewMatrix*vec4(position,1.);e=normalize(-v.xyz);gl_Position=projectionMatrix*v;}',fragmentShader:'varying vec3 q,e;uniform vec3 c;void main(){float f=1.-max(dot(q,e),0.);gl_FragColor=vec4(c*1.6,smoothstep(.35,.8,f)*smoothstep(1.,.86,f));}'})));
   if(i%4===0){const a=new T.Mesh(new T.RingGeometry(r*1.35,r*1.85,72),new T.MeshBasicMaterial({color:claro(p.c,.45),transparent:true,opacity:.75,side:T.DoubleSide}));a.rotation.set(1.25,.3,0);o.add(a)}
   const n=p.n?rotulo(p.n,LETRA,'#1b0b45e8',p.mas?'#ffd23f':'#fff',ensucia):null,z={p,o,b,n,r,rad,i,a:j++*TAU/an[k]+k*.9,v:.17/(1+k*.6)};if(n){n.position.y=-r*1.45;o.add(n);n.userData.r=z;pick.push(n)}b.userData.r=z;pick.push(b);sis.add(o);return z});return P},
 elige(r){sel=r},marco:est=>sel?{w:sel.r*4.4,h:sel.r*3.9,mas:0}:{w:RM*2+(est?.4:1.6),h:RM*1.2+1.4,mas:RM*.35},
 mueve(e){const{dt,tm,mx,my}=e;sol.material.uniforms.t.value=tm;es.rotation.z=tm*.006;g.rotation.y=e.ang*.5;
  if(sel){g.updateMatrixWorld();sel.o.getWorldPosition(obj)}
  for(const p of P){const en=e.sobre===p;if(!en&&!sel)p.a+=p.v*dt;p.o.position.set(Math.cos(p.a)*p.rad,Math.sin(p.a*2+p.i)*.2,Math.sin(p.a)*p.rad);p.b.rotation.y=-g.rotation.y+Math.sin(tm*.45+p.i)*(sel===p?.12:.27);p.b.rotation.x=sel===p?-.4:-.62;
   let z=en&&!sel?1.22:1;if(sel&&p!==sel){p.o.getWorldPosition(w);if(w.z>obj.z-.4&&Math.abs(w.x-obj.x)<sel.r*4+p.r)z=.001}
   p.o.scale.lerp(w.set(z,z,z),.12);
   if(p.n){p.n.material.opacity=sel?0:1;mide(p.n,en?30:e.est?18:23,cam,e.H,v,p.o.scale.x)}}
  if(sel){mir.lerp(obj,.07);cam.position.lerp(des.set(obj.x+mx*.3,obj.y+.4+my*.2,obj.z+e.D),.06)}else{mir.lerp(w.set(0,0,0),.06);cam.position.lerp(des.set(mx*1.2,e.D*.26+my*.9,e.D*.966),.06)}cam.lookAt(mir)}}}
