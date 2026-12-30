/* Swami Gold: the jewellery models and their materials, shared by the hero and the product pages.
   Each category is models/<category>.json, a glTF 2.0 file (Y up) with its buffer embedded, or in the .bin parts it lists. Save the real design under the same name and it appears everywhere. */
import * as THREE from 'three';
import {GLTFLoader} from './vendor/three/GLTFLoader.js';
const bytes=s=>{ const b=atob(s), o=new Uint8Array(b.length); for (let i=0;i<b.length;i++) o[i]=b.charCodeAt(i); return o; }, json=u=>fetch(u).then(r=>{ if (!r.ok) throw Error(u); return r.json(); });
/* the embedded buffer is unpacked here, so the loader never has to fetch a data: address */
async function model(u) { const j=await json(u), B=j.buffers[0], bin=B.uri?bytes(B.uri.split(',')[1]):new Uint8Array(await new Blob(await Promise.all(B.extras.parts.map(p=>fetch('models/'+p).then(r=>{ if (!r.ok) throw Error(p); return r.blob(); })))).arrayBuffer()); delete B.uri; delete B.extras; let t=new TextEncoder().encode(JSON.stringify(j)); const a=t.length+3&~3, b=bin.length+3&~3, o=new Uint8Array(28+a+b).fill(32,20,20+a), v=new DataView(o.buffer); [0x46546C67,2,o.length,a,0x4E4F534A].forEach((x,i)=>v.setUint32(i*4,x,true)); o.set(t,20); v.setUint32(20+a,b,true); v.setUint32(24+a,0x004E4942,true); o.set(bin,28+a); return new GLTFLoader().parseAsync(o.buffer,''); }
async function studio(u) { const j=await json(u), s=bytes(j.rgbe), n=j.width*j.height, d=new Uint16Array(n*4), H=THREE.DataUtils.toHalfFloat; for (let i=0;i<n;i++) { const k=2**(s[i*4+3]-136); for (let c=0;c<3;c++) d[i*4+c]=H(Math.min(65000,s[i*4+c]*k)); d[i*4+3]=H(1); } const t=new THREE.DataTexture(d,j.width,j.height,THREE.RGBAFormat,THREE.HalfFloatType); t.minFilter=t.magFilter=THREE.LinearFilter; t.needsUpdate=true; return t; }
const cache={};
export const studioMap=()=>cache.s??=studio('models/studio.json');
/* A photographer's light tent: crisp softboxes and dark gaps, so polished gold shows the bright and dark bands it has in a real product shot. */
const tents=new WeakMap();
export function jewelEnv(R) { if (tents.has(R)) return tents.get(R); const s=new THREE.Scene(), box=new THREE.Mesh(new THREE.SphereGeometry(20,32,16),new THREE.MeshBasicMaterial({color:0x070301,side:THREE.BackSide})); s.add(box);
  const card=(w,h,c,k,p,look)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide})); m.position.set(...p); m.lookAt(...(look||[0,0,0])); s.add(m); };
  card(9,5,0xfff1dc,2.0,[0,9,1]);            // big overhead box
  card(1.6,11,0xffe6c4,2.6,[-8,1,3]);           // tall strip, left
  card(1.1,10,0xffd9a8,1.6,[8,1.5,-2]);       // tall strip, right
  card(10,1.2,0xffcf94,1.1,[0,2.2,-9]);       // warm rim strip behind
  card(7,1,0xfff4e4,.8,[1,.6,8.5]);          // low card in front
  card(3,3,0xffffff,6,[-4,6,5]);             // small hot spot for the sparkle
  card(30,30,0x8a5428,.12,[0,-6,0]);          // warm bounce from the counter
  const pm=new THREE.PMREMGenerator(R), t=pm.fromScene(s,.012).texture; pm.dispose(); tents.set(R,t); return t; }
const GOLD={gold:[.09,1],satin:[.2,.97],matte:[.32,.93],foil:[.12,1.03]};
export async function jewel(type,env,{low=false}={}) { const o=(await (cache[type]??=model(`models/${type}.json`))).scene.clone(true);
  o.traverse(m=>{ if (!m.isMesh) return; m.castShadow=m.receiveShadow=true; const old=m.material, n=old.name, vc=!!m.geometry.attributes.color; let x;
    if (GOLD[n]) { const [r,k]=GOLD[n]; x=new THREE.MeshPhysicalMaterial({name:n,vertexColors:vc,metalness:1,roughness:r,envMapIntensity:1.05}); x.color.setRGB(1*k,.72*k,.33*k); x.specularColor.setRGB(1,.92,.75); }  // 22-carat yellow, a touch warmer than pure gold
    else if (n==='diamond') x=low?new THREE.MeshPhysicalMaterial({name:n,color:0xffffff,metalness:.95,roughness:0,envMapIntensity:2.6}):new THREE.MeshPhysicalMaterial({name:n,color:0xffffff,metalness:0,roughness:0,transmission:1,thickness:.4,ior:2.42,dispersion:5,specularIntensity:1,envMapIntensity:1.6});
    else if (n==='ruby'||n==='emerald') { const c={ruby:[0xd0102a,0x5a0008],emerald:[0x0e9a55,0x00321a]}[n]; x=low?new THREE.MeshPhysicalMaterial({name:n,color:c[1],metalness:.85,roughness:.02,clearcoat:1,clearcoatRoughness:0,envMapIntensity:1.6,emissive:c[1],emissiveIntensity:.5}):new THREE.MeshPhysicalMaterial({name:n,color:c[0],metalness:0,roughness:.02,transmission:.8,thickness:.35,ior:n==='ruby'?1.77:1.58,attenuationColor:new THREE.Color(c[0]),attenuationDistance:.025,specularIntensity:1,clearcoat:1,clearcoatRoughness:0,envMapIntensity:1.8}); }
    else if (n==='pearl') x=new THREE.MeshPhysicalMaterial({name:n,color:0xdccdba,roughness:.24,clearcoat:1,clearcoatRoughness:.05,sheen:.4,sheenColor:new THREE.Color(0xffe2d0),iridescence:.45,iridescenceIOR:1.4,iridescenceThicknessRange:[180,420],envMapIntensity:.7});
    else if (n==='velvet') x=new THREE.MeshPhysicalMaterial({name:n,color:0x0e0402,roughness:.95,sheen:.2,sheenRoughness:.45,sheenColor:new THREE.Color(0x7a4a35),envMapIntensity:.25});
    else x=old.clone();
    if (env) x.envMap=env; m.material=x; }); return o; }
