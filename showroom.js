/* Swami Gold: the golden-thread opening and the live 3D showroom. The jewellery itself is loaded from models/ through jewels.js. */
import * as THREE from 'three';
import {OUTLINE, LOGO} from './paths.js';
import {jewel, jewelEnv} from './jewels.js';
import {EffectComposer} from './vendor/three/EffectComposer.js';
import {RenderPass} from './vendor/three/RenderPass.js';
import {UnrealBloomPass} from './vendor/three/UnrealBloomPass.js';
import {OutputPass} from './vendor/three/OutputPass.js';
import {Pass, FullScreenQuad} from './vendor/three/Pass.js';
/* lens depth of field and a soft vignette, like a photograph: the piece in focus, the showroom melting behind it */
class Lens extends Pass { constructor(cam) { super(); this.cam=cam; this.q=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:null},tDepth:{value:null},near:{value:.1},far:{value:60},focus:{value:4},amt:{value:1},px:{value:new THREE.Vector2()},asp:{value:1}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse,tDepth;uniform float near,far,focus,amt,asp;uniform vec2 px;varying vec2 v;
  float lin(vec2 u){float d=texture2D(tDepth,u).x*2.-1.;return 2.*near*far/(far+near-d*(far-near));}
  float coc(float z){float d=z-focus;return clamp((d>0.?d:-d*.25)/max(z,.001)*2.6,0.,1.)*amt;}
  void main(){float z=lin(v),c=coc(z);vec3 s=texture2D(tDiffuse,v).rgb;vec4 acc=vec4(s,1.);
    if(c>.02){for(int i=1;i<28;i++){float f=float(i),r=sqrt(f/27.)*c,a=f*2.39996;vec2 u=v+vec2(cos(a),sin(a))*r*px*11.;float zt=lin(u),w=zt+.3<z?coc(zt):1.;w=max(w,.02);acc+=vec4(texture2D(tDiffuse,u).rgb*w,w);}}
    vec3 o=acc.rgb/acc.a;vec2 d=(v-.5)*vec2(asp,1.);o*=1.-.38*smoothstep(.35,1.05,length(d)*1.15);gl_FragColor=vec4(o,1.);}`})); }
  render(R,w,rd) { const u=this.q.material.uniforms; u.tDiffuse.value=rd.texture; u.tDepth.value=rd.depthTexture; u.near.value=this.cam.near; u.far.value=this.cam.far; u.px.value.set(rd.height/rd.width/360*1.75*Math.min(2,R.getPixelRatio())/1.75,1/360); u.asp.value=rd.width/rd.height; R.setRenderTarget(this.renderToScreen?null:w); this.q.render(R); } }

const V = (x,y,z) => new THREE.Vector3(x,y,z), {PI, sin, cos, sqrt, max, min, exp} = Math, TAU = PI*2;
const lerp = (a,b,t) => a+(b-a)*t, clamp = (x,a=0,b=1) => max(a,min(b,x)), smooth = t => { t = clamp(t); return t*t*t*(t*(t*6-15)+10); };

/* ---------- studio light for reflections: warm softboxes in a walnut room ---------- */
function studio(renderer) {
  const s = new THREE.Scene(), add = (w,h,x,y,z,c,i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i), side:2})); m.position.set(x,y,z); m.lookAt(0,0,0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.BoxGeometry(22,14,22), new THREE.MeshBasicMaterial({color:new THREE.Color(0x4a2a17).multiplyScalar(.55), side:1})));
  add(22,22,0,-6.9,0,0xc9a27a,.42);
  add(9,3.2,2,6.4,3,0xffe9c8,9); add(2.2,8,-9.5,1,3,0xffdcae,6); add(3,7,9.5,1.5,2,0xfff0d8,7.5); add(7,1.2,0,3.2,10,0xffe2b8,5); add(7,1.6,0,2,-10,0xffcf94,4);
  for (let i=0;i<7;i++) add(.5,9,-6+i*2,0,9.6,0x120803,.5);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s,.018).texture; g.dispose(); return t;
}

/* ---------- materials ---------- */
function mats() {
  const L = new THREE.TextureLoader(), tex = (n,rx,ry) => { const t = L.load(`img/${n}.jpg`); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; };
  const gold = new THREE.MeshStandardMaterial({metalness:1, roughness:.17, envMapIntensity:1.25}); gold.color.setRGB(1,.66,.25);
  const satin = gold.clone(); satin.roughness=.38; satin.color.setRGB(.96,.6,.21);
  const gem = (c,e) => new THREE.MeshPhysicalMaterial({color:c, emissive:e, emissiveIntensity:.12, metalness:.25, roughness:.06, clearcoat:1, clearcoatRoughness:.03, envMapIntensity:1.5, flatShading:false});
  return {gold, satin, ruby:gem(0x5e0410,0x7a0014), emerald:gem(0x023a20,0x035a30), pearl:new THREE.MeshPhysicalMaterial({color:0xfff1dc,roughness:.22,clearcoat:.8,sheen:.6,sheenColor:new THREE.Color(0xffd9c2)}),
    velvet:new THREE.MeshPhysicalMaterial({color:0x1c0d08,roughness:.95,sheen:.7,sheenRoughness:.5,sheenColor:new THREE.Color(0x6b4632),envMapIntensity:.35}),
    marble:new THREE.MeshPhysicalMaterial({map:tex('marble',1,1),roughness:.2,clearcoat:.7,clearcoatRoughness:.08,envMapIntensity:.55}),
    counter:new THREE.MeshPhysicalMaterial({color:0x0b0503,roughness:.22,metalness:0,specularIntensity:.18,clearcoat:.25,clearcoatRoughness:.1,envMapIntensity:.12,transparent:true,opacity:.8}), lacquer:new THREE.MeshPhysicalMaterial({color:0x140904,roughness:.3,clearcoat:.8,clearcoatRoughness:.1,envMapIntensity:.5}),
    walnut:(()=>{ const t=tex('walnut',1,1); return new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:2.2,roughness:.42,envMapIntensity:.7}); })(), white:new THREE.MeshPhysicalMaterial({color:0xf6e9d6,roughness:.32,clearcoat:.5,clearcoatRoughness:.18,envMapIntensity:.7}),
    glow:new THREE.MeshBasicMaterial({color:new THREE.Color(0xffe3b4).multiplyScalar(2.4)}), goldJ:(()=>{ const g=new THREE.MeshPhysicalMaterial({metalness:1,roughness:.1,envMapIntensity:1.1}); g.color.setRGB(1,.72,.33); return g; })(), rubyJ:new THREE.MeshPhysicalMaterial({color:0x6a0010,metalness:.8,roughness:.02,clearcoat:1,clearcoatRoughness:0,envMapIntensity:1.6,emissive:0x3a0006}), emeraldJ:new THREE.MeshPhysicalMaterial({color:0x004a26,metalness:.8,roughness:.02,clearcoat:1,clearcoatRoughness:0,envMapIntensity:1.6,emissive:0x00200f}), pearlJ:new THREE.MeshPhysicalMaterial({color:0xe6d8c6,roughness:.22,clearcoat:1,clearcoatRoughness:.05,iridescence:.4,envMapIntensity:.9}), lamp:new THREE.MeshBasicMaterial({color:new THREE.Color(0xffdcaa).multiplyScalar(1.55)}), bronze:new THREE.MeshStandardMaterial({color:0x8a5a34,metalness:1,roughness:.3})};
}

/* ---------- small builders ---------- */
const mesh = (g,m,p) => { const o = new THREE.Mesh(g,m); o.castShadow=o.receiveShadow=true; if (p) o.position.set(...p); return o; };
const ball = new THREE.SphereGeometry(1,14,10), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler();
function many(g,m,list) { const o = new THREE.InstancedMesh(g,m,list.length); list.forEach(([p,s,r],i) => { Q.setFromEuler(E3.set(...(r||[0,0,0]))); o.setMatrixAt(i,M4.compose(p,Q,typeof s==='number'?V(s,s,s):V(...s))); }); o.castShadow=o.receiveShadow=true; return o; }
const around = (n,r,y,s,o=0) => Array.from({length:n},(_,i) => { const a=(i+o)/n*TAU; return [V(cos(a)*r,y,sin(a)*r),s,[0,-a,0]]; });
const lathe = (pts,m,n=96) => mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n),m);
function petalGeo() { const g = new THREE.SphereGeometry(1,18,12), p=g.attributes.position; for (let i=0;i<p.count;i++) { const x=p.getX(i), t=(x+1)/2; p.setZ(i,p.getZ(i)*sqrt(max(.02,1-t*t*.97))*1.15); p.setY(i,p.getY(i)*.28+t*t*.32); } g.computeVertexNormals(); return g; }
const PET = petalGeo();
function flower(m,r,rings=2,centre=m.ruby) { const g = new THREE.Group();
  for (let k=0;k<rings;k++) { const n=[12,10,8][k], R=r*(1-.3*k), l=[]; for (let i=0;i<n;i++) { const a=(i+k*.5)/n*TAU; l.push([V(cos(a)*R*.6,.05*r+k*.13*r,sin(a)*R*.6),[R*.44,R*.4,R*.27],[0,-a,0]]); } g.add(many(PET,k%2?m.gold:m.satin,l)); }
  g.add(many(ball,m.gold,around(16,r*.36,r*.3,r*.052))); const c = mesh(ball,centre,[0,r*.3,0]); c.scale.set(r*.28,r*.2,r*.28); g.add(c); g.add(lathe([[0,-r*.1],[r*.78,-r*.08],[r*.82,-r*.02],[r*.78,r*.03],[0,r*.05]],m.satin,64),many(ball,m.gold,around(40,r*.83,-r*.02,r*.042))); return g; }
function along(pts,n) { const c=new THREE.CatmullRomCurve3(pts,false,'centripetal'); return Array.from({length:n},(_,i)=>{ const t=i/(n-1); return [c.getPointAt(t),c.getTangentAt(t)]; }); }
function links(m,pts,step,geo,twist) { const len=new THREE.CatmullRomCurve3(pts,false,'centripetal').getLength(), P=along(pts,max(4,Math.round(len/step))), o=new THREE.InstancedMesh(geo,m,P.length), up=V(0,0,1), A=V(), B=V();
  P.forEach(([p,t],i)=>{ A.crossVectors(up,t).normalize(); B.crossVectors(t,A); M4.makeBasis(t,A,B); Q.setFromRotationMatrix(M4); Q.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),twist(i))); o.setMatrixAt(i,M4.compose(p,Q,V(1,1,1))); }); o.castShadow=o.receiveShadow=true; return o; }
const linkGeo = (l,w,t) => { const g=new THREE.TorusGeometry(w,t,10,26); g.scale(l/w,1,.8); return g; };

/* ---------- velvet bust, as in the shop window ---------- */
const bw = y => y<.12?.62:y<1.5?lerp(.56,1.0,smooth((y-.12)/1.3)):y<2.05?lerp(1.0,.4,smooth((y-1.42)/.62)):.4+.05*smooth((y-2.05)/.5), bd = y => .16+.3*smooth(y/1.4)*(1-.35*smooth((y-1.5)/.6));
function bust(m) { const H=2.55,n=44,k=48,pos=[],uv=[],ix=[]; for (let j=0;j<=n;j++) { const y=j/n*H; for (let i=0;i<=k;i++) { const a=i/k*TAU; pos.push(cos(a)*bw(y),y,sin(a)*bd(y)); uv.push(i/k,j/n); if (j<n&&i<k) { const q=j*(k+1)+i; ix.push(q,q+k+1,q+1,q+1,q+k+1,q+k+2); } } }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ix); g.computeVertexNormals();
  const o=new THREE.Group(); o.add(mesh(g,m.velvet)); const cap=mesh(new THREE.CircleGeometry(1,40),m.velvet,[0,H,0]); cap.rotation.x=-PI/2; cap.scale.set(.45,bd(H),1); o.add(cap,mesh(new THREE.BoxGeometry(1.5,.07,.8),m.walnut,[0,.0,0])); return o; }
const onBust = (x,y,o=.035) => { const w=bw(y); return V(x,y,bd(y)*sqrt(max(0,1-(x/w)**2))+o); };
const drape = (low,wide,n=15,o) => Array.from({length:n},(_,i)=>{ const u=i/(n-1)*2-1, a=Math.abs(u), y=low+(2.14-low)*(1-cos(a*PI*.5))**.82, x=a<.62?wide*sin(a/.62*PI/2):lerp(wide,.4,smooth((a-.62)/.38)); return onBust(Math.sign(u)*min(x,bw(y)*.975),y,o); });

/* ---------- how each piece sits on its plinth ---------- */
const SET = {
  bangles(j) { const g=new THREE.Group(); g.add(j); g.scale.setScalar(.67); return g; },
  rings(j) { const g=new THREE.Group(), o=new THREE.Group(); j.position.y=-.835; o.add(j); o.rotation.set(.42,.5,-.12); o.position.y=.80; g.add(o); g.scale.setScalar(.76); return g; },
  earrings(j,m) { const g=new THREE.Group(), sw=[]; for (const s of [-1,1]) { const p=new THREE.Group(), k=s<0?j:j.clone(); k.scale.setScalar(.80); k.position.y=-2.06*.80; p.add(k); p.position.set(s*.60,2.1,.05); p.rotation.y=s*.12; g.add(p); sw.push(p); }
    const bar=mesh(new THREE.CylinderGeometry(.028,.028,1.9,20),m.bronze,[0,2.1,-.07]); bar.rotation.z=PI/2; g.add(bar,mesh(new THREE.CylinderGeometry(.03,.03,2.1,20),m.bronze,[0,1.05,-.09]),lathe([[.44,0],[.44,.015],[.40,.03],[.14,.04],[.08,.065],[0,.07]],m.bronze,64),many(ball,m.bronze,[[V(-.96,2.1,-.07),.055],[V(.96,2.1,-.07),.055],[V(0,2.14,-.08),.055]])); g.userData.swing=sw; g.scale.setScalar(.66); return g; },
  pendants(j) { const g=new THREE.Group(); g.add(j); j.position.y=.05; g.scale.setScalar(.82); return g; },
  chains(j) { const g=new THREE.Group(); g.add(j); j.position.y=.05; g.scale.setScalar(.82); return g; }
};

/* ---------- the room ---------- */
const X = {bangles:0, pendants:4.2, rings:8.4, earrings:12.6, chains:16.8}; export const ORDER = Object.keys(X);
function room(m,low) { const r=new THREE.Group();
  const x0=-13,n=185,slat=new THREE.CylinderGeometry(.1,.1,9,low?6:10,1,true,0,PI); slat.rotateY(-PI/2); slat.scale(1,1,.62); const wl=[]; for (let i=0;i<n;i++) wl.push([V(x0+i*.205,3,-3.2),1]); const W=many(slat,m.walnut,wl); W.castShadow=false; for (let i=0;i<n;i++) { const k=.82+.3*((i*7919%97)/97); W.setColorAt(i,new THREE.Color(k,k*.97,k*.94)); } r.add(W);
  const back=mesh(new THREE.PlaneGeometry(40,9),new THREE.MeshStandardMaterial({color:0x1d0d06,roughness:1}),[8,3,-3.21]); r.add(back);
  const win=(cx,w)=>{ const g=new THREE.Group(),h=2.1,f=.14; const sh=new THREE.Shape([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(p=>new THREE.Vector2(...p))); const s=.27,R=.092; let row=0; for (let y=-h/2+.2;y<h/2-.12;y+=s*.866,row++) for (let x=-w/2+.2+(row%2)*s/2;x<w/2-.12;x+=s) { const c=new THREE.Path(); c.absarc(x,y,R,0,TAU,true); sh.holes.push(c); }
    const p=mesh(new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:false,curveSegments:low?8:14}),m.white,[0,0,-.12]); g.add(p,new THREE.Mesh(new THREE.PlaneGeometry(w,h),m.glow)); g.children[1].position.z=-.2;
    for (const [a,b,c,d] of [[w+f*2,f,0,h/2+f/2],[w+f*2,f,0,-h/2-f/2],[f,h,-w/2-f/2,0],[f,h,w/2+f/2,0]]) g.add(mesh(new THREE.BoxGeometry(a,b,.62),m.white,[c,d,.08]));
    const k=Math.round(w/1.75); for (let i=0;i<k;i++) { const b=bust(m); b.scale.setScalar(.5); b.position.set((i-(k-1)/2)*1.6,-h/2+.03,.16); b.add(necklace(m,i%3)); g.add(b); }
    g.position.set(cx,2.55,-2.85); return g; }; const ws=[win(2.1,7),win(12.6,7)]; r.add(...ws); r.userData.wins=ws;
  const top=mesh(new THREE.BoxGeometry(40,.16,6),m.counter,[8,-.08,-1]); top.castShadow=false; const fr=mesh(new THREE.BoxGeometry(40,3,3.7),m.lacquer,[8,-1.95,-.25]), gl=mesh(new THREE.BoxGeometry(40,.03,.02),m.gold,[8,-.2,2.0]); for (const o of [top,fr,gl]) o.userData.keep=true; r.add(top,fr,gl);
  /* petal-ring chandelier from the showroom ceiling */
  for (const cx of [2.1,12.6]) { const c=new THREE.Group(); for (let i=0;i<6;i++) { const a=i/6*TAU, t=new THREE.Mesh(new THREE.TorusGeometry(.36,.032,12,64),m.lamp), e1=new THREE.Mesh(new THREE.TorusGeometry(.405,.011,8,64),m.goldJ), e2=new THREE.Mesh(new THREE.TorusGeometry(.315,.009,8,64),m.goldJ); for (const o of [t,e1,e2]) { o.scale.set(1.35,.85,1); o.position.x=.82; } e1.position.z=e2.position.z=.012; const g=new THREE.Group(); g.add(t,e1,e2); g.rotation.z=a; c.add(g); const u=new THREE.Mesh(new THREE.TorusGeometry(.2,.014,8,40),m.goldJ); u.position.set(cos(a+.5)*.34,sin(a+.5)*.34,.14); c.add(u); } c.rotation.x=-PI/2+.5; c.rotation.order='YXZ'; c.position.set(cx,5.35,-1.1); r.add(c); const pl=new THREE.PointLight(0xffd29a,0,6,1.6); pl.position.set(cx,5.0,-1.0); pl.userData.chand=true; r.add(pl); r.userData.chand=(r.userData.chand||[]).concat(pl); }
  return r; }
/* a twisted rope chain and a small set pendant, for the busts in the window */
function necklace(m,v) { const g=new THREE.Group(), base=drape(1.0,.46,40,.03), C=new THREE.CatmullRomCurve3(base), N=320, F=C.computeFrenetFrames(N,false);
  for (let s=0;s<2;s++) { const pts=[]; for (let i=0;i<=N;i++) { const u=i/N, p=C.getPointAt(u), a=u*TAU*90+s*PI; pts.push(p.clone().addScaledVector(F.normals[i],cos(a)*.011).addScaledVector(F.binormals[i],sin(a)*.011)); } g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),N*3,.0105,6),m.goldJ)); }
  const q=onBust(0,.9,.07), P=new THREE.Group(); P.position.copy(q); const R=[.085,.075,.065][v];
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(R,R,.018,40),m.goldJ); disc.rotation.x=PI/2; const rim=new THREE.Mesh(new THREE.TorusGeometry(R,.009,8,48),m.goldJ);
  const st=new THREE.Mesh(new THREE.SphereGeometry(R*.45,24,16),[m.rubyJ,m.emeraldJ,m.rubyJ][v]); st.scale.z=.55; st.position.z=.012;
  P.add(disc,rim,st); for (let i=0;i<12;i++) { const a=i/12*TAU, b=mesh(ball,m.goldJ,[cos(a)*R*.72,sin(a)*R*.72,.012]); b.scale.setScalar(.011); P.add(b); }
  for (let i=-2;i<=2;i++) { const d=mesh(ball,m.pearlJ,[i*.03,-R-.03-(2-Math.abs(i))*.008,0]); d.scale.setScalar(.014); P.add(d); }
  const bail=new THREE.Mesh(new THREE.TorusGeometry(.018,.005,8,20),m.goldJ); bail.position.y=R+.016; P.add(bail); g.add(P); return g; }
function plinth(m,h=.16,r=1.05) { const g=lathe([[0,0],[r,0],[r,h-.03],[r-.03,h],[0,h]],m.marble,80); const t=mesh(new THREE.TorusGeometry(r+.004,.012,8,100),m.gold,[0,h*.35,0]); t.rotation.x=PI/2; const o=new THREE.Group(); o.add(g,t); return o; }

/* ---------- a fine gold wire whose path can change every frame ---------- */
function wireMat(m) { const g=m.gold.clone(); g.roughness=.2; g.envMapIntensity=1.5; g.emissive=new THREE.Color(0x6b3a08); g.emissiveIntensity=.55; g.userData.u={value:-9};
  g.onBeforeCompile=s=>{ s.uniforms.uS=g.userData.u; s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uS;').replace('#include <opaque_fragment>','float bnd=exp(-pow((vW.x+vW.y*.32-uS)/.2,2.));float edge=.25+.75*pow(clamp(normalize(normal).y*.6+.5,0.,1.),2.);outgoingLight+=vec3(1.,.83,.52)*bnd*edge*3.2;\n#include <opaque_fragment>'); }; return g; }
const glowMat = () => new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{a:{value:.16}},vertexShader:'varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=abs(dot(n,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying float f;uniform float a;void main(){gl_FragColor=vec4(vec3(1.,.62,.24)*pow(f,2.6)*a,1.);}'});
class Wire { constructor(n,mat,breaks=[]) { this.n=n; this.k=8; const k=this.k,ix=[]; const br=new Set(breaks); for (let i=0;i<n-1;i++) { for (let j=0;j<k;j++) { const a=i*k+j,b=i*k+(j+1)%k,c=a+k,d=b+k; br.has(i+1)?ix.push(a,a,a,a,a,a):ix.push(a,b,c,b,d,c); } } this.br=br;
    const mk=m=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*k*3),3).setUsage(35048)); g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*k*3),3).setUsage(35048)); g.setIndex(ix); const o=new THREE.Mesh(g,m); o.frustumCulled=false; return o; };
    this.core=mk(mat); this.core.castShadow=true; this.halo=mk(glowMat()); this.obj=new THREE.Group(); this.obj.add(this.core,this.halo); }
  set(P,r,hr) { const {n,k,br}=this; for (const [o,R] of [[this.core,r],[this.halo,hr]]) { const p=o.geometry.attributes.position,q=o.geometry.attributes.normal,a=p.array,b=q.array; for (let i=0;i<n;i++) { const s=br.has(i)?i:max(0,i-1), e=br.has(i+1)?i:min(n-1,i+1); let tx=P[e*3]-P[s*3],ty=P[e*3+1]-P[s*3+1],tz=P[e*3+2]-P[s*3+2],l=Math.hypot(tx,ty,tz)||1; tx/=l;ty/=l;tz/=l; let nx=ty,ny=-tx,nz=0; l=Math.hypot(nx,ny)||1; nx/=l;ny/=l; const bx=ty*nz-tz*ny,by=tz*nx-tx*nz,bz=tx*ny-ty*nx, rr=typeof R==='function'?R(i):R; for (let j=0;j<k;j++) { const c=cos(j/k*TAU),d=sin(j/k*TAU),x=(i*k+j)*3,u=nx*c+bx*d,v=ny*c+by*d,w=nz*c+bz*d; b[x]=u;b[x+1]=v;b[x+2]=w;a[x]=P[i*3]+u*rr;a[x+1]=P[i*3+1]+v*rr;a[x+2]=P[i*3+2]+w*rr; } } p.needsUpdate=q.needsUpdate=true; } }
  range(a,b) { const f=this.k*6; for (const o of [this.core,this.halo]) o.geometry.setDrawRange(Math.floor(a)*f,max(0,Math.floor(b)-Math.floor(a))*f); } }

function base(canvas,low,alpha=false) { const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha,powerPreference:'high-performance'}); r.toneMapping=THREE.ACESFilmicToneMapping; r.toneMappingExposure=1; r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap; const s=new THREE.Scene(); s.environment=studio(r); return [r,s,mats()]; }
function spot(s,c,i,p,t,ang=.5,size=1024) { const l=new THREE.SpotLight(c,i,0,ang,.8,1.6); l.position.set(...p); l.target.position.set(...t); l.castShadow=true; l.shadow.mapSize.set(size,size); l.shadow.radius=6; l.shadow.bias=-.0004; l.shadow.normalBias=.02; l.shadow.camera.near=1; l.shadow.camera.far=18; s.add(l,l.target); return l; }

/* ======================= opening + hero ======================= */
export function createStage(canvas,{low=false,onSlow}={}) {
  const [R,S,m]=base(canvas,low); S.background=new THREE.Color(0x160a05); S.fog=new THREE.Fog(0x1c0d06,9,24); let pr=min(devicePixelRatio||1,low?1.75:1.5); R.setPixelRatio(pr);
  const hemi=new THREE.HemisphereLight(0xffe2bd,0x5a3018,.55); const rm=room(m,low); S.add(rm); S.add(hemi);
  /* studio backdrop, as in a jewellery shoot: a warm pool of light behind each piece on a dark seamless sweep, with soft out-of-focus lights. It takes over from the 3D room once the opening is done. */
  const bc=document.createElement('canvas'); bc.width=4096; bc.height=1024; const bx=bc.getContext('2d'), U=4096/38, ux=x=>(x+10)*U, uy=y=>(6-y)*1024/8;
  { const g=bx.createLinearGradient(0,0,0,1024); g.addColorStop(0,'#0b0502'); g.addColorStop(.55,'#1d0d05'); g.addColorStop(1,'#120803'); bx.fillStyle=g; bx.fillRect(0,0,4096,1024); }
  for (const x of Object.values(X)) { const g=bx.createRadialGradient(ux(x),uy(1.7),10,ux(x),uy(1.7),U*3.4); g.addColorStop(0,'rgba(196,128,62,.9)'); g.addColorStop(.35,'rgba(130,72,30,.55)'); g.addColorStop(1,'rgba(40,18,6,0)'); bx.fillStyle=g; bx.fillRect(0,0,4096,1024); }
  let sd=7; const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647; bx.globalCompositeOperation='lighter';
  for (let i=0;i<150;i++) { const x=rnd()*4096, y=uy(3.4+rnd()*2.4), rr=8+rnd()*34, a=.05+rnd()*.13, g=bx.createRadialGradient(x,y,rr*.55,x,y,rr); g.addColorStop(0,`rgba(255,${190+rnd()*40|0},120,${a})`); g.addColorStop(.85,`rgba(255,200,130,${a*.8})`); g.addColorStop(1,'rgba(255,200,130,0)'); bx.fillStyle=g; bx.beginPath(); bx.arc(x,y,rr,0,TAU); bx.fill(); }
  bx.globalCompositeOperation='source-over'; const id=bx.getImageData(0,0,4096,1024), d=id.data; for (let i=0;i<d.length;i+=4) { const n=(rnd()-.5)*7; d[i]+=n; d[i+1]+=n; d[i+2]+=n; } bx.putImageData(id,0,0);
  const stex=new THREE.CanvasTexture(bc); stex.colorSpace=THREE.SRGBColorSpace; stex.anisotropy=8;
  const smat=new THREE.MeshBasicMaterial({map:stex,transparent:true,opacity:0,fog:false,depthWrite:false}); const store=new THREE.Group();
  { const p=new THREE.Mesh(new THREE.PlaneGeometry(38,8,1,1),smat); p.position.set(9,2,-3.4); p.renderOrder=-1; store.add(p); } S.add(store);
  const key=spot(S,0xffdfb0,95,[3,5.6,4.2],[0,.6,0],.42,low?1024:2048), rim=new THREE.SpotLight(0xffb765,50,0,.6,.9,1.6); S.add(rim,rim.target);
  const wash=[]; for (const x of [-7.6,-.6,4.8,10,15.4]) { const l=new THREE.PointLight(0xffc27c,9,7,1.7); l.position.set(x,4.7,-1.9); S.add(l); wash.push(l); if (low&&wash.length>2) l.visible=false; }
  const pieces=ORDER.map(k=>{ const g=new THREE.Group(); g.add(plinth(m)); g.position.x=X[k]; S.add(g); return g; }), FOCUS={bangles:[0,.62,.07],pendants:[0,.82,.37],rings:[.02,.94,.1],earrings:[.0,.91,.08],chains:[0,.82,.29]}; let jenv=null;
  const bring=async i=>{ const k=ORDER[i], g=pieces[i]; if (g.userData.o) return; if (!jenv) { jenv=jewelEnv(R); for (const k of ['goldJ','rubyJ','emeraldJ','pearlJ']) { m[k].envMap=jenv; m[k].needsUpdate=true; } } const o=SET[k]((await jewel(k,jenv,{low:true})),m); o.position.y=.16; try { const tmp=new THREE.Group(); tmp.add(o); await R.compileAsync(tmp,cam,S); } catch {} const swing=o.userData.swing; o.userData={}; g.add(o); if (!low) { const c=g.clone(); c.scale.y=-1; c.position.y=-.002; c.traverse(q=>{q.castShadow=false}); S.add(c); g.userData.mirror=c; } o.userData.swing=swing; g.userData.o=o; if (lite) { lite=false; goLite(); } };
  const fl=[]; for (let i=0;i<26;i++) fl.push([V(-1.5+i*.78,.9+((i*37)%23)/10,-1.4+((i*53)%31)/11),.022+((i*29)%10)/330]); 
  const cam=new THREE.PerspectiveCamera(30,1,.1,60);
  const rt=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(2,2,THREE.UnsignedIntType)}), fx=new EffectComposer(R,rt), bloom=new UnrealBloomPass(new THREE.Vector2(2,2),.22,.35,2.4), lens=new Lens(cam); fx.addPass(new RenderPass(S,cam)); fx.addPass(lens); fx.addPass(bloom); fx.addPass(new OutputPass()); const draw=()=>fx.render();

  /* opening: wire geometry */
  const C=V(-7.6,2.35,-2.05), SC=2.5, wm=wireMat(m), wm1=wireMat(m), lead=130;
  const oz=(x,y)=>.1*sin(x*2.1+.4)+.14*max(0,-y)*(.5+x*.35);
  const body=OUTLINE.map(([x,y])=>[x*SC,y*SC,oz(x,y)*SC*.5]); body.push(body[0]);
  const b0=V(...body[0]), bt=V(...body[3]).sub(b0).normalize(); const lc=new THREE.CatmullRomCurve3([V(-5.5,1.6,5.4),V(-3.4,2.3,3.2),V(.6,1.5,2.3),V(2.0,.1,1.5),V(.9,-1.35,1.1),V(-1.2,-1.75,.7),V(-2.1,-1.45,.25),b0.clone().addScaledVector(bt,-.16),b0],false,'centripetal');
  const path=[...lc.getSpacedPoints(lead-1).map(p=>p.toArray()),...body.slice(1)], N=path.length, w1=new Wire(N,wm1), P1=new Float32Array(path.flat());
  const cnt=LOGO.map(s=>s.length), tot=cnt.reduce((a,b)=>a+b), br=[]; cnt.reduce((a,b)=>{br.push(a+b);return a+b},0); br.pop(); const w2=new Wire(tot,wm,br), LS=2.15, to=LOGO.flat().map(([x,y])=>[x*LS,y*LS,0]).flat(), P2=new Float32Array(to);
  const wires=new THREE.Group(); wires.position.copy(C); wires.add(w1.obj,w2.obj); S.add(wires); w1.set(P1,.0185,.1); w1.range(0,0); w2.set(P2,.03,.1); w2.obj.visible=false;
  const tipT=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,236,196,1)'); g.addColorStop(.25,'rgba(255,190,96,.55)'); g.addColorStop(1,'rgba(255,150,40,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })();
  const tip=new THREE.Sprite(new THREE.SpriteMaterial({map:tipT,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})); tip.scale.setScalar(.34); wires.add(tip); const tl=new THREE.PointLight(0xffb45c,5,3.2,1.8); wires.add(tl); const back=new THREE.PointLight(0xff9d42,0,6,1.5); back.position.set(0,.1,-.25); wires.add(back);
  const ik=spot(S,0xffd9a0,60,[C.x+.9,C.y+1.6,5.2],[C.x,C.y,C.z],.46,1024);

  /* state driven from outside (GSAP) */
  const st={draw:0,tail:0,hold:0,sweep:0,morph:0,wire:1,enter:1,intro:0,push:0,text:1,shot:0,mixT:0,t0:0}, mouse={x:0,y:0,sx:0,sy:0};
  let W=1,H=1,run=true,time=0,last=0,port=false,auto=0,fr=0,ac=0,lowN=0;
  const fit=()=>{ const r=canvas.parentElement.getBoundingClientRect(); W=max(1,r.width); H=max(1,r.height); port=W/H<.95; R.setSize(W,H,false); fx.setPixelRatio(R.getPixelRatio()); fx.setSize(W,H); cam.aspect=W/H; cam.fov=port?38:30; };
  const fitDist=(w,h)=>max(h,w/(W/H))/(2*Math.tan(cam.fov*PI/360));
  /* camera shots: [start offset, end offset] around each piece's focus */
  const SH={bangles:[[-1.5,.85,4.7],[.95,.2,2.35]],pendants:[[1.5,.5,5.3],[-.55,.12,2.5]],rings:[[-1.1,1.0,4.1],[.65,.38,2.0]],earrings:[[1.3,.35,4.9],[-.65,-.05,2.35]],chains:[[-1.4,.55,5.2],[.6,.1,2.6]]};
  const pose=(i,t)=>{ const k=ORDER[i],f=V(...FOCUS[k]).add(V(X[k],.16,0)),[a,b]=SH[k],e=t*t*(3-2*t)*(port?.55:.66),z=port?1.75:max(1,1.72/(W/H)); return [V(lerp(a[0],b[0],e)*z,lerp(a[1],b[1],e),lerp(a[2],b[2],e)*z).add(f),f]; };
  const LEN=7.5,MIX=1.9; let cur=0,tS=0,prev=null,pt=0; const jump=i=>{ i=(i+ORDER.length)%ORDER.length; if (i===cur) return; if (!pieces[i].userData.o) { bring(i).then(()=>jump(i)); tS=time-LEN*.2; return; } prev=cur; pt=min(1,(time-tS)/LEN); cur=(i+ORDER.length)%ORDER.length; tS=time; api.onshot?.(cur); };
  const tmp=V(),look=V(), q=V();
  function frame(now) { if (!run) return; requestAnimationFrame(frame); const dt=min(.05,(now-last)/1000||.016); if (last) { ac+=now-last; if (++fr>=45) { const av=ac/fr; fr=ac=0; if (av>(low?36:30)&&pr>(low?1.35:1)) { pr=max(low?1.35:1,pr*.85); R.setPixelRatio(pr); fit(); if (++lowN>2) onSlow?.(); } else if (av>34&&!lite) goLite(); } } last=now; step(dt); draw(); }
  function step(dt) { time+=dt; const inHero=st.enter;
    if (st.intro===0&&inHero>=1&&time-tS>LEN&&st.push<.05&&api.auto) jump(cur+1);
    const loc=min(1.15,(time-tS)/LEN); let [p,l]=pose(cur,loc); if (prev!==null) { const k=smooth((time-tS)/MIX); if (k>=1) prev=null; else { const [p0,l0]=pose(prev,pt); p=p0.lerp(p,k); l=l0.lerp(l,k); p.z+=sin(k*PI)*1.5; p.y+=sin(k*PI)*.3; } }
    /* opening camera: slow drift around the wire, then the dolly into the room */
    if (inHero<1) { const d=fitDist(port?3.0:3.3,port?3.4:3.35), a=lerp(-.34,0,smooth(min(1,st.draw*1.05))); tmp.set(C.x+sin(a)*d,C.y+.1*cos(st.draw*3),C.z+cos(a)*d); const k=smooth(inHero); p.lerpVectors(tmp,p,k); l.lerpVectors(C,l,k); p.z+=sin(k*PI)*.9; }
    /* scrolling walks towards and through the lit jali window */
    if (st.push>0) { const q=st.push, wx=X[ORDER[cur]]<7?2.1:12.6, A=smooth(min(1,q/.45)), Bk=smooth(Math.max(0,min(1,(q-.48)/.38)));
      const ch=V(wx,5.32,-1.1), pa=V(wx-.25,2.35,.9).sub(V(wx,5.32,-1.1)).multiplyScalar(port?1.75:1).add(V(wx,5.32,-1.1)), pb=V(wx+.135,2.62,-2.2), la=ch, lb=V(wx+.135,2.62,-4);
      tmp.copy(pa).lerp(pb,Bk); look.copy(la).lerp(lb,Bk); p.lerp(tmp,A); l.lerp(look,A); }
    mouse.sx+=(mouse.x-mouse.sx)*min(1,dt*3); mouse.sy+=(mouse.y-mouse.sy)*min(1,dt*3); const mk=inHero*(1-st.push); p.x+=mouse.sx*.42*mk+mouse.sx*.16*(1-inHero); p.y-=mouse.sy*.2*mk; p.y+=sin(time*.5)*.018*mk;
    cam.position.copy(p); cam.lookAt(l); lens.q.material.uniforms.focus.value=p.distanceTo(l); lens.q.material.uniforms.amt.value=lerp(.35,1,smooth(inHero))*(port?.6:1)*(1-.8*smooth(Math.max(0,st.push-.35)*1.8)); const off=inHero*(1-smooth(st.push*1.6)); port?cam.setViewOffset(W,H,0,H*.215*off,W,H):cam.setViewOffset(W,H,-W*(W/H<1.5?.235:.215)*off,-H*.01*off,W,H); cam.updateProjectionMatrix();
    /* pieces */
    pieces.forEach((g,i)=>{ const on=(low?i===cur:Math.abs(i-cur)<2)||prev===i; g.visible=on; if (!on||!g.userData.o) { if (g.userData.mirror) g.userData.mirror.visible=false; return; } const o=g.userData.o,k=ORDER[i],s=k==='bangles'||k==='rings'?time*.22:sin(time*.35)*.3; o.rotation.y=s; o.userData.swing?.forEach((j,n)=>{ j.rotation.z=sin(time*1.1+n)*.025; }); const c=g.userData.mirror; if (c) { c.visible=true; c.children[1].rotation.y=s; } });
    const tx=l.x; key.position.set(tx+2.6,5.4,4.2); key.target.position.set(tx,.6,0); rim.position.set(tx-3.6,2.6,-1.6); rim.target.position.set(tx,.8,0); 
    /* wire */
    const on=st.wire>0&&inHero<.6; wires.visible=on; ik.visible=on; ik.intensity=30*st.wire*(1-inHero);
    if (on) { const a=st.tail*(lead-1), b=lerp(0,N-1,st.draw), k=smooth(st.morph/.55); w1.range(a,b); w1.obj.visible=k<1; wm1.opacity=1-k; w1.obj.position.z=k*.3; w1.core.castShadow=k<.4; const i=min(N-1,Math.floor(b))*3; tip.position.set(P1[i],P1[i+1],P1[i+2]+.02); tip.material.opacity=clamp(st.draw*30)*(1-clamp((st.draw-.985)*80)); tl.position.copy(tip.position); tl.intensity=5*tip.material.opacity;
      w2.obj.visible=st.morph>0; if (st.morph>0) w2.range(0,(tot-1)*smooth((st.morph-.12)/.88));
      wm1.transparent=true; wm1.userData.u.value=C.x+lerp(-2.6,2.6,st.sweep); wm.userData.u.value=C.x+lerp(-2,2.2,clamp(st.morph*1.1-.1)); const h=.12+.1*st.hold+.1*sin(st.sweep*PI); w1.halo.material.uniforms.a.value=h*st.wire*(1-k)*(1+2*k); w2.halo.material.uniforms.a.value=h*st.wire; back.intensity=(2.2+3*st.hold)*clamp(st.draw*1.4-.2)*st.wire; }
    S.environmentRotation.y=(1-inHero)*(st.sweep*1.9-.4)+sin(time*.12)*.12*inHero;
    smat.opacity=smooth(min(1,inHero*1.25))*(1-smooth(min(1,st.push*4))); { const v=smat.opacity<.99; for (const o of rm.children) if (!o.userData.keep) o.visible=v; } for (const pl of rm.userData.chand) pl.intensity=14*smooth(min(1,st.push*2.5)); const ex=lerp(.72,1,smooth(inHero)); R.toneMappingExposure=ex*(1+st.push*.5); S.environmentIntensity=lerp(.5,1,inHero); hemi.intensity=lerp(.1,.55,inHero); wash.forEach((l2,i)=>{ l2.intensity=i?9*smooth(inHero*1.4-.15):lerp(.8,6,inHero); }); m.glow.color.set(0xffe3b4).multiplyScalar(lerp(.12,2.3,smooth(inHero))); }
  let lite=false; const goLite=()=>{ if (lite) return; lite=true; bloom.enabled=lens.enabled=false; pr=min(pr,1); R.setPixelRatio(pr); fit(); for (const g of pieces) g.traverse(o=>{ const x=o.material; if (x?.transmission>0) { x.transmission=0; x.metalness=.85; x.needsUpdate=true; } }); };
  const api={st,mouse,ORDER,auto:true,lite:goLite,get isLite(){return lite},go:jump,get shot(){return cur},
    start(){ run=true; last=0; requestAnimationFrame(frame); }, pause(){ run=false; }, resume(){ if (!run) { run=true; last=0; requestAnimationFrame(frame); } },
    resize:fit, reset(){ tS=time; cur=0; prev=null; }, async ready(){ fit(); bring(0); step(0); try { await R.compileAsync(S,cam); } catch {} draw(); }, async rest(){ for (let i=1;i<ORDER.length;i++) { await bring(i); await new Promise(r=>setTimeout(r,600)); } },
    /* where the finished 3D logo sits on screen, so the page logo can take over exactly */
    logoRect(){ const c=C.clone().project(cam), e=q.copy(C).add(V(0,LS/2,0)).project(cam), y=(1-c.y)/2*H, s=Math.abs((1-e.y)/2*H-y)*2; return {x:(c.x+1)/2*W,y,s}; },
    still(t=0){ step(t); draw(); }, seek(i,t){ cur=i; prev=null; tS=time-t*LEN; }, R,S,cam };
  return api;
}

