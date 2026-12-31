/* Piezas que comparten los tres mundos */
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {T,RoundedBoxGeometry};
export const TAU=Math.PI*2,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,h1=n=>{const x=Math.sin(n*12.9898)*43758.5453;return x-Math.floor(x)};
export const oscuro=(c,k=.65)=>'#'+new T.Color(c).multiplyScalar(k).getHexString(),claro=(c,k=.6)=>'#'+new T.Color(c).lerp(new T.Color('#fff'),k).getHexString();
let env,haz;export const conEnv=f=>haz=f;
/* los reflejos se calculan solo si el mundo los usa */
export const mat=(c,o={})=>(env||=haz(),new T.MeshPhysicalMaterial({color:c,roughness:.28,clearcoat:1,clearcoatRoughness:.12,envMap:env,envMapIntensity:.5,...o}));
export const M=(g,m,p=[0,0,0],r=[0,0,0],s=1)=>{const x=new T.Mesh(g,m);x.position.set(...p);x.rotation.set(...r);x.scale.set(...(Array.isArray(s)?s:[s,s,s]));x.castShadow=x.receiveShadow=true;return x};
export const caja=(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,4,r),esf=(r,n=24)=>new T.SphereGeometry(r,n,n),caps=(r,h)=>new T.CapsuleGeometry(r,h,8,24),cil=(a,b,h)=>new T.CylinderGeometry(a,b,h,32);
export const RUIDO=`float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return v;}`;
export const fondo=f=>{const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:0},a:{value:1},m:{value:new T.Vector2},o:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'varying vec2 u;uniform float t,a,o;uniform vec2 m;'+RUIDO+f}));m.frustumCulled=false;m.renderOrder=-9;return m};
export const tira=o=>{o.removeFromParent();o.traverse(m=>{m.geometry?.dispose();for(const x of[].concat(m.material||[])){x.map?.dispose();x.dispose()}})};
/* foto en un lienzo: pinta(x,im) decide cómo queda */
export const foto=(u,w,h,pinta,ok)=>{const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d'),t=new T.CanvasTexture(k),im=new Image;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;im.onload=()=>{pinta(x,im);t.needsUpdate=true;ok()};im.src=u;return t};
export const redonda=(x,im,cx,cy,r)=>{x.save();x.beginPath();x.arc(cx,cy,r,0,TAU);x.clip();x.drawImage(im,cx-r,cy-r,r*2,r*2);x.restore()};
/* letrero con el nombre, siempre de frente y del mismo tamaño en pantalla */
export function rotulo(n,letra,bg,fg,listo){const cv=document.createElement('canvas'),x=cv.getContext('2d'),t=new T.CanvasTexture(cv),s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,depthWrite:false,toneMapped:false,transparent:true}));t.colorSpace=T.SRGBColorSpace;s.renderOrder=9;s.userData.asp=4;s.visible=false;
 document.fonts.load(letra).catch(()=>{}).then(()=>{x.font=letra;const w=Math.ceil(x.measureText(n).width)+52;cv.width=w;cv.height=72;x.font=letra;x.fillStyle=bg;x.beginPath();x.roundRect(0,0,w,72,36);x.fill();x.fillStyle=fg;x.textBaseline='middle';x.fillText(n,26,38);t.needsUpdate=true;s.userData.asp=w/72;s.visible=true;listo()});return s}
export const mide=(s,px,cam,H,v,esc=1)=>{s.getWorldPosition(v);const h=px*v.distanceTo(cam.position)*2*Math.tan(cam.fov*Math.PI/360)/H/esc;s.scale.set(h*s.userData.asp,h,1)};
