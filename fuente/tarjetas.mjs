/* Mundo "revuelo": fondo líquido, fotos que giran en 3D */
import {T,TAU,quieto,oscuro,fondo} from './comun.mjs';
export default function tarjetas(ensucia){
 const s=new T.Scene,cam=new T.PerspectiveCamera(46,1,.1,120),bg=fondo(`void main(){vec2 p=(u-.5)*vec2(a,1.)*1.7;p+=m*.18;float q=fb(p+t*.09),r=fb(p*1.4+vec2(q*2.8,-t*.12)),z=fb(p*1.1+r*2.4+t*.07),d=smoothstep(.1,.6,u.x);
    vec3 c=mix(vec3(1.,.13,.42),vec3(1.,.42,.08),smoothstep(.3,.62,r)*mix(.55,1.,d));c=mix(c,vec3(.5,.05,.85),smoothstep(.42,.72,z));c=mix(c,vec3(.05,.62,.95),smoothstep(.55,.78,q)*.85);c=mix(c,vec3(1.,.82,.2),smoothstep(.6,.8,r*z*1.9)*.8*d);
    gl_FragColor=vec4(c*mix(.74,1.,d)*o,1.);}`);s.add(bg);
 const vivo=new T.Group;s.add(vivo);

 // fotos de los perfiles sobre un cilindro que gira
 const cinta=new T.Group;vivo.add(cinta);let P=[],RR=5.1,geo=null,pick=[],paso=1,vuelta=true;
 function carta(p){
  const cv=document.createElement('canvas');cv.width=480;cv.height=640;const x=cv.getContext('2d'),f=new T.CanvasTexture(cv);f.colorSpace=T.SRGBColorSpace;f.anisotropy=8;const d=new T.CanvasTexture(cv);d.colorSpace=T.SRGBColorSpace;d.anisotropy=8;d.wrapS=T.RepeatWrapping;d.repeat.x=-1;d.offset.x=1;
  const pinta=im=>{x.clearRect(0,0,480,640);x.beginPath();x.roundRect(0,0,480,640,[40,110,40,110]);x.fillStyle=p.mas?'#fff04d':'#fff';x.fill();x.save();x.beginPath();x.roundRect(12,12,456,616,[30,100,30,100]);x.clip();x.fillStyle=p.mas?'#2a0140':oscuro(p.c,.6);x.fillRect(0,0,480,640);
   if(im){const w=Math.min(im.width,im.height*.74),h=w/.74;x.drawImage(im,(im.width-w)/2,(im.height-h)/2,w,h,12,12,456,616)}
   if(p.mas){x.strokeStyle='#fff04d';x.lineWidth=26;x.lineCap='round';x.beginPath();x.moveTo(240,170);x.lineTo(240,370);x.moveTo(140,270);x.lineTo(340,270);x.stroke()}
   else if(p.n){const g=x.createLinearGradient(0,340,0,628);g.addColorStop(0,oscuro(p.c,.4)+'00');g.addColorStop(.72,oscuro(p.c,.4)+'f0');x.fillStyle=g;x.fillRect(12,340,456,290)}
   if(p.n){x.fillStyle='#fff';let z=48,L;do{x.font=`900 ${z}px Anybody,sans-serif`;L=[''];for(const w of p.n.split(/\s+/)){const q=L.at(-1);if(q&&x.measureText(q+' '+w).width>350)L.push(w);else L[L.length-1]=(q+' '+w).trim()}z-=4}while(z>24&&(L.length>3||L.some(l=>x.measureText(l).width>380)));L.forEach((l,j)=>x.fillText(l,42,586-(L.length-1-j)*(z+5)))}
   x.restore();f.needsUpdate=d.needsUpdate=true;ensucia()};
  const o=new T.Group,g=new T.Group,M=(t,side)=>new T.Mesh(geo,new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.4,side,toneMapped:false}));g.add(M(f,T.FrontSide),M(d,T.BackSide));g.position.z=RR;o.add(g);cinta.add(o);
  const ya=im=>document.fonts.load('900 44px Anybody').then(()=>pinta(im),()=>pinta(im));ya(null);if(p.foto){const im=new Image;im.onload=()=>ya(im);im.src=p.foto}
  const r={o,g,p};for(const m of g.children){m.userData.r=r;pick.push(m)}return r}
 let sel=null,giro=0;const v3=new T.Vector3;
 return{s,cam,bg,vivo,get pick(){return pick},
 pon(l){for(const r of P){cinta.remove(r.o);for(const m of r.g.children){m.material.map.dispose();m.material.dispose()}}geo?.dispose();pick=[];RR=Math.max(5.1,l.length*2.75/TAU);paso=TAU/Math.max(l.length,11);vuelta=l.length>8;
  geo=new T.PlaneGeometry(2.62,3.5,24,1);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)/RR;p.setX(i,Math.sin(a)*RR);p.setZ(i,Math.cos(a)*RR-RR)}
  P=l.map((q,i)=>Object.assign(carta(q),{a:(i-(l.length-1)/2)*paso}));return P},
 elige(r){sel=r},marco:est=>({w:(est?8.4:11.2)+(RR-5.1)*2,h:6.6,mas:RR*.42}),
 mueve(e){const{dt,tm,mx,my}=e;
  if(sel){const d=-sel.a-giro-e.ang,q=Math.atan2(Math.sin(d),Math.cos(d));giro+=q*(quieto?1:.08)}else if(vuelta)giro+=dt*(e.sobre?.02:.13);else{const lim=Math.max(0,(P.length-1)/2*paso-.3);giro+=(Math.sin(tm*.3)*lim-giro)*.02}
  cinta.rotation.set(.13-my*.05,giro+e.ang,Math.sin(tm*.35)*.05);
  for(const p of P){p.o.rotation.y=p.a;const on=p===e.sobre||p===sel,z=on?1.1:1,g=p.g;g.position.y+=((on?.3:0)+Math.sin(tm*1.1+p.a*2)*(p===sel?.12:.45)-g.position.y)*.12;g.position.z+=(RR+(p===sel?1.1:on?.75:0)-g.position.z)*.12;g.rotation.z=Math.sin(tm*.9+p.a*3)*.05;g.scale.lerp(v3.set(z,z,z),.12)}
  cam.position.set(mx*1.1,1.9+my*.8,e.D);cam.lookAt(0,0,0);}}
}
