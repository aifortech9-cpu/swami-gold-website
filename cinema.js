/* Swami Gold: the opening, the 3D stage and everything that moves with the scroll. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], B=document.body, SG=window.SG, {calm}=SG;
SG.cinema=true; gsap.registerPlugin(ScrollTrigger); const fine=matchMedia('(hover:hover) and (pointer:fine)').matches, small=innerWidth<820;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), wait=ms=>new Promise(r=>setTimeout(r,ms));
let seen=false;

/* ---------- 3D stage, or a still of it where 3D would struggle ---------- */
const glTest=()=>{ try { const c=document.createElement('canvas'), g=c.getContext('webgl2'); if (!g) return false; const d=g.getExtension('WEBGL_debug_renderer_info'), n=d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):''; g.getExtension('WEBGL_lose_context')?.loseContext(); return !/swiftshader|llvmpipe|software|basic render/i.test(n)||!!localStorage.getItem('sg-force3d'); } catch { return false; } };
const forced=(()=>{ try { return localStorage.getItem('sg-force3d'); } catch {} })();
let hasGL=false; try { if (localStorage.getItem('sg-force3d')) hasGL=glTest(); } catch {} Object.defineProperty(SG,'gl',{configurable:true,get(){ return SG._gl??(SG._gl=glTest()); },set(v){ SG._gl=v; }}); let stage=null;
/* the hero: real photographs, one per category, with a slow camera drift and a light sweep (CSS only, no 3D engine) */
const PH={bangles:['bang-ruby','50% 58%'],pendants:['pend-amber','50% 55%'],rings:['ring-royal','60% 50%'],earrings:['ear-jhumka','50% 50%'],chains:['chain-curb','50% 45%']};
const flat=()=>{ B.classList.add('flat'); stage?.pause(); stage=SG.stage=null; if (!$('#stage3 .ph')) { const K=SG.SHOTS, box=$('#stage3'); $('#c3')?.remove();
  box.insertAdjacentHTML('beforeend',K.map((k,i)=>`<div class="ph"><img ${i?'data-':''}src="img/${PH[k][0]}.jpg" alt="" decoding="async" ${i?'':'fetchpriority="high"'} style="object-position:${PH[k][1]}"></div>`).join('')); const V=$$('.ph',box); let cur=-1,tm=0;
  const go=i=>{ i=(i+K.length)%K.length; if (i===cur) return; const o=V[cur]; if (o) { o.classList.replace('on','was'); setTimeout(()=>o.classList.contains('on')||o.classList.remove('was'),1400); } const v=V[i], im=$('img',v); if (im.dataset.src) { im.src=im.dataset.src; delete im.dataset.src; } v.classList.remove('was'); void v.offsetWidth; v.classList.add('on'); cur=i; SG.caption(i); clearTimeout(tm); tm=setTimeout(()=>go(cur+1),B.classList.contains("intro")?11000:6500); };
  SG.stage={go,get shot(){return Math.max(0,cur)},pause(){},resume(){}}; go(0); $('#hcap').hidden=$('.hctl').hidden=false; } ScrollTrigger.refresh(); };
async function load3D() { if (!forced||!hasGL) throw 0; const {createStage}=await import('./showroom.js'); const s=createStage($('#c3'),{low:small,onSlow:()=>{}}); await s.ready();
  if (!forced) { const t=()=>{ const t0=performance.now(); s.still(0); const px=new Uint8Array(4), g=s.R.getContext(); g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px); return performance.now()-t0; }, no=()=>{ SG.gl=false; $$('[data-three]').forEach(b=>b.hidden=true); s.R.dispose(); throw 1; }, best=()=>{ if (t()>700) no(); t(); return Math.min(t(),t(),t()); };
    if (best()>40) { s.lite(); if (best()>150) no(); } } return s; }

/* ---------- the logo flies from centre stage to its place in the bar ---------- */
const nav=$('#top .brand svg'), fl=$('#flogo');
const place=(x,y,s)=>gsap.set(fl,{x:x-s/2,y:y-s/2,width:s,height:s,scale:1,transformOrigin:'0 0'});
const fly=(tl,at,d=1.2)=>tl.add(()=>{ const a=fl.getBoundingClientRect(), b=nav.getBoundingClientRect(); gsap.to(fl,{duration:d,ease:'power3.inOut',x:b.left,y:b.top,scale:b.width/a.width,onComplete:()=>{ B.classList.remove('intro'); gsap.set(fl,{autoAlpha:0}); }}); },at);

let done=false; const finish=()=>{ if (done) return; done=true; SG.tl?.kill(); gsap.killTweensOf(fl); gsap.set(fl,{autoAlpha:0}); if (stage) { gsap.killTweensOf(stage.st); Object.assign(stage.st,{enter:1,wire:0,draw:1,tail:1,morph:1,sweep:1}); stage.reset(); } SG.enter(); B.classList.remove('intro'); $('#intro').classList.add('out'); };
$('#skip').addEventListener('click',finish);

function opening3D() { const s=stage.st, tl=SG.tl=gsap.timeline(); Object.assign(s,{enter:0,wire:1}); stage.auto=false; $('#intro').classList.add('clear');
  tl.to(s,{draw:1,duration:3.0,ease:'sine.inOut'},.1).to(s,{tail:1,duration:1.7,ease:'power1.inOut'},.95)
    .to(s,{hold:1,duration:.6,ease:'sine.out'},2.95).to(s,{sweep:1,duration:1.15,ease:'sine.inOut'},3.25).to(s,{morph:1,duration:1.05,ease:'power1.inOut'},4.25)
    .add(()=>{ const r=stage.logoRect(); place(r.x,r.y,r.s); },5.2).fromTo(fl,{autoAlpha:0},{autoAlpha:1,duration:.3},5.2).to(s,{wire:0,duration:.35},5.35);
  fly(tl,5.5); tl.to(s,{enter:1,duration:2.0,ease:'sine.inOut'},5.4).add(()=>{ SG.enter(); $('#intro').classList.add('out'); },5.95).add(()=>{ done=true; stage.auto=true; stage.reset2?.(); },7.5); return tl; }
function opening2D(quick,css) { const tl=SG.tl=gsap.timeline(), p=$$('.wire2d path'), S=Math.min(innerWidth*.5,innerHeight*.46,380);
  if (!quick) (css?tl:tl.fromTo(p,{strokeDashoffset:1},{strokeDashoffset:0,duration:3,ease:'sine.inOut'},.1)).to('.wire2d path.g',{strokeOpacity:.75,duration:.5,yoyo:true,repeat:1},3.2).to('.wire2d',{autoAlpha:0,duration:.6},4.2); else gsap.set('.wire2d',{autoAlpha:0});
  const t=quick?.1:4.3; place(innerWidth/2,innerHeight/2,S); tl.fromTo(fl,{autoAlpha:0,y:'+=14'},{autoAlpha:1,y:'-=14',duration:quick?.55:.9,ease:'sine.out'},t); fly(tl,t+(quick?.7:1.15),quick?.85:1.2); tl.add(()=>{ if (stage) { stage.st.enter=.25; gsap.to(stage.st,{enter:1,duration:1.5,ease:'sine.out'}); } SG.enter(); $('#intro').classList.add('out'); done=true; },t+(quick?.8:1.5)); return tl; }

/* ---------- run ---------- */
const inView=()=>SG.view==='home'&&scrollY<innerHeight*1.95&&!document.hidden;
SG.scrolled=()=>{ B.classList.toggle('athero',SG.view==='home'&&scrollY<innerHeight*.35); const p=clamp(scrollY/(innerHeight*.95),0,1);
  if (!stage) { if (!B.classList.contains('flat')||SG.view!=='home'||calm) return; const k=p*p*(3-2*p); $('#stage3').style.transform=`scale(${1+k*.9}) translateZ(0)`; $('.htext').style.opacity=clamp(1-p*2.4,0,1); $('#hcap').style.opacity=$('.hctl').style.opacity=clamp(1-p*3,0,1); $('#veil').style.opacity=clamp((p-.62)/.3,0,1); return; }
  stage.st.push=p; $('.htext').style.cssText=p?`opacity:${clamp(1-p*2.4,0,1)};transform:translate3d(0,${-p*60}px,0) scale(${1+p*.12});visibility:${p>.45?'hidden':'visible'}`:''; $('#hcap').style.opacity=$('.hctl').style.opacity=clamp(1-p*3,0,1); $('.pin').style.setProperty('--sh',clamp(1-p*1.5,0,1)); $('#veil').style.opacity=clamp((p-.8)/.18,0,1); inView()?stage.resume():stage.pause(); };
(async()=>{ const home=SG.view==='home', hash=location.hash.slice(1), top=home&&(!hash||hash==='home'); if (top) scrollTo(0,0);
  const p=load3D().then(s=>{ stage=SG.stage=s; stage.onshot=SG.caption; SG.caption(0); s.st.wire=0; B.classList.add('has3d'); return s; },()=>null);
  if (!top||calm) { finish(); flat(); return extras(); }
  /* no dark wait: the golden thread starts drawing at once, and the 3D picks up from the same point when it is ready */
  const el=()=>Math.max(0,performance.now()/1000-.45), stopCss=()=>{ const q=$('.wire2d path'); q.style.strokeDashoffset=getComputedStyle(q).strokeDashoffset; q.style.animation='none'; };
  flat(); const s=null; const later=()=>{ const f=()=>{ $$('#stage3 img[data-src]').forEach(i=>{ i.src=i.dataset.src; delete i.dataset.src; }); extras(); }; 'requestIdleCallback' in window?requestIdleCallback(f,{timeout:1500}):setTimeout(f,300); };
  if (s) { arm(); if (seen) opening2D(true); else { const k=el(); opening3D(); SG.tl.time(Math.min(k,2.4)); } } else { opening2D(seen,!seen); if (!seen) SG.tl.time(Math.min(el(),2.9)); }
  if (!B.classList.contains('intro')) later(); else { const mo=new MutationObserver(()=>{ if (!B.classList.contains('intro')) { mo.disconnect(); later(); } }); mo.observe(B,{attributes:true,attributeFilter:['class']}); } })();
function arm() { setTimeout(()=>{ const go=()=>stage?.rest(); 'requestIdleCallback' in window?requestIdleCallback(go,{timeout:2500}):go(); },done?600:7800); $('#hcap').hidden=$('.hctl').hidden=false; stage.start(); addEventListener('pointermove',e=>{ if (stage) { stage.mouse.x=e.clientX/innerWidth*2-1; stage.mouse.y=e.clientY/innerHeight*2-1; } },{passive:true}); addEventListener('resize',()=>stage?.resize()); document.addEventListener('visibilitychange',SG.scrolled); addEventListener('hashchange',()=>setTimeout(SG.scrolled,60)); $('#c3').addEventListener('webglcontextlost',e=>{ e.preventDefault(); flat(); }); SG.scrolled(); }

/* ---------- model viewer on product pages ---------- */
let viewer=null; SG.close3d=()=>{ $('#v3')?.classList.remove('ready'); viewer?.dispose(); viewer=null; const v=$('#v3'); if (v) v.innerHTML=''; };
SG.view3d=async(box,cat)=>{ SG.close3d(); box.innerHTML='<img class="v3p" src="img/case-'+cat+'.jpg" alt=""><canvas></canvas><div class="vz"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button></div><p>Drag to turn, pinch or scroll to zoom. Representative design for this category.</p>'; const [zi,zo]=$$('.vz button',box); zi.onclick=()=>viewer?.zoom(.78); zo.onclick=()=>viewer?.zoom(1.28);
  try { const {createViewer}=await import('./viewer.js'), c=$('canvas',box), v=await createViewer(c,cat,{low:small}); if (!c.isConnected) return v.dispose(); SG.viewer=viewer=v; v.start(); box.classList.add('ready'); } catch (e) { console.warn('3D view unavailable',e); $('.vz',box)?.remove(); $('p',box)?.remove(); } };

/* ---------- scroll, thread, showcases ---------- */
function extras() { cases(); if (calm) return; tilt(); setTimeout(thread,400);
  $$('.colls a').forEach(a=>{ gsap.fromTo(a,{clipPath:'inset(14% 10% 14% 10%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:a,start:'top 96%',end:'top 48%',scrub:.6}}); gsap.fromTo($('.t',a),{y:46,z:-60},{y:0,z:0,ease:'none',scrollTrigger:{trigger:a,start:'top 80%',end:'top 35%',scrub:.8}}); });
  $$('#v-home .hd h2,#v-home .split h2').forEach(h=>gsap.fromTo(h,{scale:.9,z:-80,transformOrigin:getComputedStyle(h).textAlign==='center'?'50% 100%':'0 100%'},{scale:1,z:0,ease:'none',scrollTrigger:{trigger:h,start:'top 98%',end:'top 60%',scrub:.5}}));
  gsap.fromTo('.newg .stage',{rotateY:-7,z:-90,transformPerspective:1400},{rotateY:0,z:0,ease:'none',scrollTrigger:{trigger:'.newg',start:'top 95%',end:'top 35%',scrub:.6}});
  gsap.fromTo('.book',{rotateY:26,rotateX:8,y:60,transformPerspective:1300},{rotateY:0,rotateX:0,y:0,ease:'none',scrollTrigger:{trigger:'.book',start:'top 95%',end:'top 35%',scrub:.6}});
  $$('.room figure').forEach((f,i)=>gsap.fromTo(f,{y:[70,120,170][i]},{y:[-20,-50,-80][i],ease:'none',scrollTrigger:{trigger:'.room',start:'top bottom',end:'bottom top',scrub:.7}}));
  $$('.rate').forEach((f,i)=>gsap.fromTo(f,{rotateX:24,y:50,transformPerspective:900},{rotateX:0,y:0,ease:'none',scrollTrigger:{trigger:'.rates',start:`top ${98-i*3}%`,end:`top ${62-i*3}%`,scrub:.5}}));
  new ResizeObserver(()=>{ clearTimeout(extras.t); extras.t=setTimeout(()=>ScrollTrigger.refresh(),250); }).observe($('#v-home')); }

/* showcase films: play when seen, lean towards the pointer */
function cases() { const io=new IntersectionObserver(es=>es.forEach(e=>{ const v=$('video',e.target); if (!v) return; if (e.isIntersecting&&!calm) { if (!v.src) v.src=v.dataset.src; v.play().then(()=>v.classList.add('on')).catch(()=>{}); } else v.pause(); }),{threshold:.3});
  $$('.case').forEach(c=>{ io.observe(c); if (!fine||calm) return; const f=$('.f',c);
    c.addEventListener('pointermove',e=>{ const r=f.getBoundingClientRect(), x=clamp((e.clientX-r.left)/r.width,0,1), y=clamp((e.clientY-r.top)/r.height,0,1); f.style.setProperty('--rx',(.5-y)*7+'deg'); f.style.setProperty('--ry',(x-.5)*10+'deg'); f.style.setProperty('--gx',x*100+'%'); f.style.setProperty('--gy',y*100+'%'); });
    c.addEventListener('pointerleave',()=>{ f.style.setProperty('--rx','0deg'); f.style.setProperty('--ry','0deg'); }); }); }
/* product cards lean gently towards the pointer */
function tilt() { if (!fine) return; let cur=null; document.addEventListener('pointermove',e=>{ const c=e.target.closest?.('.pc'); if (cur&&cur!==c) { cur.style.setProperty('--rx','0deg'); cur.style.setProperty('--ry','0deg'); } cur=c; if (!c) return; const r=c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height; c.style.setProperty('--rx',(.5-y)*6+'deg'); c.style.setProperty('--ry',(x-.5)*8+'deg'); c.style.setProperty('--gx',x*100+'%'); c.style.setProperty('--gy',y*100+'%'); },{passive:true}); }

/* one golden thread runs through the page, drawn as you scroll */
function thread() { const svg=$('#thread'), P=$$('path',svg), [g,d]=$$('circle',svg), home=$('#v-home'); let len=0,table=[],pts=[],cur=0,H=0;
  const build=()=>{ if (home.hidden) return; const W=home.clientWidth; H=home.offsetHeight; svg.setAttribute('viewBox',`0 0 ${W} ${H}`); svg.style.height=H+'px'; const m=W<760?9:Math.max(16,W*.022), L=m, R=W-m, hb=home.getBoundingClientRect().top; let side=1, s=`M${W*.5} ${$('#collections').offsetTop-40}C${W*.5} ${$('#collections').offsetTop+30} ${R} ${$('#collections').offsetTop+10} ${R} ${$('#collections').offsetTop+150}`;
    const secs=$$(':scope > section',home).filter(x=>x.id!=='home'); secs.forEach((x,i)=>{ const b=x.getBoundingClientRect().bottom-hb, from=side>0?R:L, to=side>0?L:R; if (i===secs.length-1) { s+=`L${from} ${b-160}C${from} ${b-40} ${W*.5+60} ${b-70} ${W*.5} ${b-14}`; return; } const q=W<760?38:70, mx=W/2, dir=side>0?-1:1, r=W<760?11:20; s+=`L${from} ${b-q*1.6}C${from} ${b-q*.3} ${from+dir*q*.8} ${b} ${mx-dir*r*2.2} ${b}C${mx+dir*r*1.4} ${b} ${mx+dir*r*1.5} ${b-r*2} ${mx} ${b-r*2}C${mx-dir*r*1.5} ${b-r*2} ${mx-dir*r*1.4} ${b} ${mx+dir*r*2.2} ${b}C${to-dir*q*.8} ${b} ${to} ${b+q*.3} ${to} ${b+q*1.6}`; side=-side; });
    P.forEach(p=>p.setAttribute('d',s)); /* measure the path in JS: getPointAtLength is very slow on phones */
    const nums=s.match(/[MLC]|-?[\d.]+(?:e-?\d+)?/g); const fx=[],fy=[]; let k=0,x=0,y=0; while (k<nums.length) { const t=nums[k++]; if (t==='M'||t==='L') { x=+nums[k++]; y=+nums[k++]; fx.push(x); fy.push(y); } else if (t==='C') { const a=nums.slice(k,k+6).map(Number); k+=6; for (let j=1;j<=24;j++) { const u=j/24, v=1-u, b0=v*v*v, b1=3*v*v*u, b2=3*v*u*u, b3=u*u*u; fx.push(b0*x+b1*a[0]+b2*a[2]+b3*a[4]); fy.push(b0*y+b1*a[1]+b2*a[3]+b3*a[5]); } x=a[4]; y=a[5]; } }
    const cum=[0]; for (let j=1;j<fx.length;j++) cum.push(cum[j-1]+Math.hypot(fx[j]-fx[j-1],fy[j]-fy[j-1])); len=cum[cum.length-1]; table=[]; pts=[]; let my=0, j=0;
    for (let i=0;i<=240;i++) { const L=len*i/240; while (j<cum.length-2&&cum[j+1]<L) j++; const t=(L-cum[j])/((cum[j+1]-cum[j])||1), qx=fx[j]+(fx[j+1]-fx[j])*t, qy=fy[j]+(fy[j+1]-fy[j])*t; pts.push(qx,qy); my=Math.max(my,qy); table.push(my); } P.forEach(p=>{ p.style.strokeDasharray=len; }); draw(); };
  const target=()=>{ const y=scrollY-home.offsetTop+innerHeight*.66; let i=table.findIndex(v=>v>=y); if (i<0) i=240; return len*i/240; };
  const draw=()=>{ P.forEach(p=>p.style.strokeDashoffset=len-cur); const f=clamp(cur/len*240,0,240), i=Math.min(239,f|0), t=f-i, x=pts[2*i]+(pts[2*i+2]-pts[2*i])*t, y=pts[2*i+1]+(pts[2*i+3]-pts[2*i+1])*t; for (const c of [g,d]) { c.setAttribute('cx',x); c.setAttribute('cy',y); } };
  gsap.ticker.add(()=>{ if (home.hidden||!len) return; const t=target(), k=t-cur; if (Math.abs(k)<.5) return; cur+=k*.09; draw(); }); new ResizeObserver(()=>{ clearTimeout(thread.t); thread.t=setTimeout(build,200); }).observe(home); build(); }
