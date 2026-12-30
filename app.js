/* Swami Gold: behaviour. No backend; enquiries are sent by the visitor through WhatsApp. */
{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const ico=n=>`<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const byId=Object.fromEntries(PRODUCTS.map(p=>[p.id,p]));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const src=n=>`img/${n}.jpg`;
document.documentElement.classList.add('js');

/* ---------- storage (falls back to memory) ---------- */
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let wish=store.get('sg-wishlist',[]).filter(id=>byId[id]);

/* ---------- toast + dialogs ---------- */
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3000)};
const open=id=>{$$('dialog[open]').forEach(d=>d.close());const d=$(id);d.classList.remove('bye');d.showModal();d.scrollTop=0};
const close=d=>{if(calm||!d.open)return d.close();d.classList.add('bye');setTimeout(()=>{d.close();d.classList.remove('bye')},240)};
$$('dialog').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close(d)}});d.addEventListener('cancel',e=>{e.preventDefault();close(d)})});

/* ---------- product card ---------- */
const card=p=>`<article class="pc"><a class="im" href="#${p.id}" tabindex="-1" aria-hidden="true"><img src="${src(p.img)}" alt="" loading="lazy" style="object-position:${p.pos}"></a>
${p.trend?'<span class="bd">Trending</span>':p.isNew?'<span class="bd n">New arrival</span>':''}${heart(p)}
<div class="tx"><h3><a href="#${p.id}">${p.name}</a></h3><p class="code">${p.code}</p><p class="sp"><span><b>${p.k}K</b> gold</span><span>approx. <b>${p.g} g</b></span></p>
<div class="ac"><a class="btn sm" href="#${p.id}">View Details</a><button class="q" data-wa="${p.id}" aria-label="Enquire about ${p.name} on WhatsApp">${ico('wa')}</button></div></div></article>`;
const heart=p=>`<button class="ht" data-heart="${p.id}" aria-pressed="${wish.includes(p.id)}" aria-label="Save ${p.name} to wishlist">${ico('heart')}</button>`;

/* ---------- home sections ---------- */
$('#cats').innerHTML=Object.entries(CATS).map(([k,c])=>`<a class="rv case" href="#gold-${k}" data-case="${k}"><div class="f"><i class="bk" aria-hidden="true"></i><div class="p"><img src="img/${({bangles:"bang-ruby",earrings:"ear-jhumka",rings:"ring-royal",chains:"chain-curb",pendants:"pend-amber"})[k]}.jpg" alt="${c.name}" loading="lazy" style="object-position:${({bangles:"50% 55%",earrings:"50% 50%",rings:"58% 50%",chains:"50% 45%",pendants:"52% 60%"})[k]}"><i class="gl" aria-hidden="true"></i></div><svg class="af" aria-hidden="true"><use href="#i-arch"/></svg></div><h3>${c.name}</h3><p>${c.line}</p><span class="go">Explore Collection</span></a>`).join('');
$('#tr').innerHTML=PRODUCTS.filter(p=>p.trend).map(card).join('');
$('#colls').innerHTML=Object.entries(COLLS).map(([k,c])=>`<a class="rv" href="#${k}-collection"><div class="px"><img src="${src(c.img)}" alt="" loading="lazy" style="object-position:${c.pos}"></div><div class="t"><h3>${c.name}</h3><p>${c.line}</p></div></a>`).join('');
$('#tech').innerHTML=TECH.map(([n,d,i,o,s])=>`<div class="k rv"><div class="c"><img src="${src(i)}" alt="Close view of ${n.toLowerCase()} work" loading="lazy" style="object-position:${o};transform:scale(${s});transform-origin:${o}"></div><h3>${n}</h3><p>${d}</p></div>`).join('');
$('#cimg').innerHTML=CRAFT.map(([n,,i,o],x)=>`<img src="${src(i)}" alt="" loading="lazy" class="${x?'':'on'}" style="object-position:${o}">`).join('');
$('#csteps').innerHTML=CRAFT.map(([n,d,i,o])=>`<div class="st"><img src="${src(i)}" alt="Goldsmith at work" loading="lazy" style="object-position:${o}"><h3>${n}</h3><p>${d}</p></div>`).join('');
$('#vals').innerHTML=VALUES.map(([n,d,i])=>`<div class="rv">${ico(i)}<h3>${n}</h3><p>${d}</p></div>`).join('');
$('#acc').innerHTML=FAQ.map(([q,a,to,l])=>`<details name="faq"><summary>${q}</summary><div class="a"><p>${a}</p>${to==='wholesale'?`<button class="txt" data-enq="Wholesale enquiry"><u>${l}</u></button>`:to==='catalogue'?`<button class="txt" data-enq="Catalogue request"><u>${l}</u></button>`:`<a class="txt" href="${to[0]==='#'?to:'#'+to}">${l}</a>`}</div></details>`).join('');
$$('[data-soc]').forEach(s=>s.innerHTML=`<a class="ic" href="https://www.facebook.com/profile.php?id=61598243311336" target="_blank" rel="noopener" aria-label="Facebook">${ico('f')}</a>`);

const news=PRODUCTS.filter(p=>p.isNew).sort((a,b)=>(b.id==='sg-b003')-(a.id==='sg-b003')).slice(0,6);
$('#nlist').innerHTML=news.map((p,i)=>`<button data-new="${p.id}" aria-pressed="${!i}"><img src="${src(p.img)}" alt="" loading="lazy" style="object-position:${p.pos}"><div><b>${p.name}</b><span>${CATS[p.cat].one}, ${p.k}K, approx. ${p.g} g</span></div><i aria-hidden="true"></i></button>`).join('');
const stage=p=>{$('#nstage').innerHTML=`<img src="${src(p.img)}" alt="${p.name}" style="object-position:${p.pos}"><span class="bd n" style="z-index:2">New arrival</span>${heart(p).replace('class="ht"','class="ht" style="z-index:3"')}<div class="t"><h3>${p.name}</h3><p>${p.desc}</p><div class="row"><a class="btn" href="#${p.id}">View Details</a><button class="btn line" data-wa="${p.id}">${ico('wa')}Enquire</button></div></div>`;$$('[data-new]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.new===p.id))};
stage(news[0]);


/* ---------- hero (the 3D stage itself lives in cinema.js) ---------- */
const SHOTS=['bangles','pendants','rings','earrings','chains'];
$('#hdots').innerHTML=SHOTS.map((k,i)=>`<button data-dot="${i}" aria-label="${CATS[k].name}" aria-current="${!i}"></button>`).join('');
const caption=i=>{const k=SHOTS[i],l=$('#hlink');l.href='#gold-'+k;l.textContent=CATS[k].name;$$('[data-dot]').forEach((b,x)=>b.setAttribute('aria-current',x===i))};
const hero=i=>window.SG.stage?.go((i+5)%5);

/* ---------- wishlist ---------- */
const syncWish=()=>{store.set('sg-wishlist',wish);const c=$('#wcount');c.textContent=wish.length;c.hidden=!wish.length;$$('[data-heart]').forEach(b=>b.setAttribute('aria-pressed',wish.includes(b.dataset.heart)));
 const wb=$('#wbtn');if(wb)wb.lastChild.textContent=wish.includes(wb.dataset.heart2)?'Saved to Wishlist':'Add to Wishlist';
 $('#wlist').innerHTML=wish.length?wish.map(id=>{const p=byId[id];return`<div class="wi"><img src="${src(p.img)}" alt="" style="object-position:${p.pos}"><div><a href="#${id}">${p.name}</a><span>${p.code}, ${p.k}K, approx. ${p.g} g</span></div><button class="ic" data-rm="${id}" aria-label="Remove ${p.name}">${ico('x')}</button></div>`}).join('')+`<button class="btn" data-act="wishwa">${ico('wa')}Enquire about ${wish.length===1?'this design':'these '+wish.length+' designs'}</button>`:`<p class="lead">Nothing saved yet.</p><p>Tap the heart on any design to keep it here, then enquire about your selection in one message.</p><a class="btn" href="#all-jewellery">Browse jewellery</a>`};
const toggle=id=>{const had=wish.includes(id);wish=had?wish.filter(x=>x!==id):[...wish,id];syncWish();toast(had?'Removed from wishlist':`${byId[id].name} saved to wishlist`)};

/* ---------- WhatsApp ---------- */
const wa=msg=>{$('#wamsg').textContent=msg;$('#walink').href=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;open('#d-wa')};
const waProduct=p=>wa(WA[LANG].one(p));
const waWish=()=>wa(WA[LANG].many(wish.map((id,i)=>{const p=byId[id];return`${i+1}. ${T(p.name)} (${p.code}), ${p.k}K`}).join('\n')));
const waGeneral=()=>{const p=byId[location.hash.slice(1)];p?waProduct(p):wa(WA[LANG].any)};

/* ---------- gallery + filters ---------- */
const F0=()=>({cat:'',k:'',w:'',style:'',coll:'',trend:false,isNew:false});let F=F0();
const WT={a:['Under 5 g',0,5],b:['5 to 15 g',5,15],c:['15 to 30 g',15,30],d:['Over 30 g',30,1e9]};
const chip=(k,v,l)=>`<button data-f="${k}" data-v="${v}" aria-pressed="${String(F[k])===String(v)}">${l}</button>`;
const drawFilters=()=>$('#filters').innerHTML=`<h3>Category</h3><div class="chips">${Object.entries(CATS).map(([k,c])=>chip('cat',k,c.name.slice(5))).join('')}</div>
<h3>Gold purity</h3><div class="chips">${chip('k',18,'18K')}${chip('k',22,'22K')}</div><h3>Weight</h3><div class="chips">${Object.entries(WT).map(([k,w])=>chip('w',k,w[0])).join('')}</div>
<h3>Design</h3><div class="chips">${chip('style','traditional','Traditional')}${chip('style','modern','Modern')}</div><h3>Show</h3><div class="chips">${chip('trend',true,'Trending')}${chip('isNew',true,'New arrivals')}</div>
<h3>Collection</h3><div class="chips">${Object.entries(COLLS).map(([k,c])=>chip('coll',k,c.name.split(' ')[0])).join('')}</div><button class="txt" data-act="clear"><u>Clear all filters</u></button>`;
const drawGrid=()=>{const q=$('#q').value.trim().toLowerCase(),w=WT[F.w],s=$('#sort').value;
 const r=PRODUCTS.filter(p=>(!F.cat||p.cat===F.cat)&&(!F.k||p.k===+F.k)&&(!w||(p.g>=w[1]&&p.g<w[2]))&&(!F.style||p.style===F.style)&&(!F.coll||p.colls.includes(F.coll))&&(!F.trend||p.trend)&&(!F.isNew||p.isNew)&&(!q||q.split(/\s+/).every(t=>(p.name+' '+p.code+' '+p.code.replace('-','')+' '+CATS[p.cat].name+' '+[p.name,CATS[p.cat].name].map(n=>DICT.mr[n]+' '+DICT.hi[n]).join(' ')).toLowerCase().includes(t))));
 if(s!=='f')r.sort({lo:(a,b)=>a.g-b.g,hi:(a,b)=>b.g-a.g,az:(a,b)=>a.name.localeCompare(b.name)}[s]);
 $('#cnt').textContent=`${r.length} ${r.length===1?'design':'designs'}`;
 $('#grid').innerHTML=r.map(card).join('')||`<div class="empty"><h3>No designs match</h3><p>Try a different name or code, or remove a filter.</p><button class="btn dline" data-act="clear">Clear all filters</button></div>`};
const ROUTES={'all-jewellery':['All jewellery','Search and filter the full range.','bang-carved','0% 45%',{}],
 'trending-designs':['Trending designs','The pieces marked as trending.','pend-surya','40% 60%',{trend:true}],
 'new-designs':['New arrivals','The latest additions to the range.','bang-ruby','50% 50%',{isNew:true}]};
for(const[k,c]of Object.entries(CATS))ROUTES['gold-'+k]=[c.name,c.line+'.',c.img,c.pos,{cat:k}];
for(const[k,c]of Object.entries(COLLS))ROUTES[k+'-collection']=[c.name,c.line,c.img,c.pos,{coll:k}];
const shop=id=>{const[t,d,i,o,f]=ROUTES[id];F={...F0(),...f};$('#q').value='';$('#sort').value='f';$('#shead').innerHTML=`<img src="${src(i)}" alt="" style="object-position:${o}"><div class="wrap"><p class="crumb"><a href="#home">Home</a> / ${t}</p><h2>${t}</h2><p>${d}</p></div>`;drawFilters();drawGrid()};

/* ---------- product page ---------- */
const product=p=>{const v=[[p.img,p.pos,1,p.pos],[p.img,p.pos,1.9,p.det],[p.img2||p.img,p.img2?'50% 50%':p.pos,p.img2?1:2.8,p.img2?'50% 50%':p.det],[p.img,p.pos,1.4,'50% 85%']];
 const im=([i,o,s,t],a='')=>`<img src="${src(i)}" alt="${a}" style="object-position:${o};transform:scale(${s});transform-origin:${t}">`;
 const rel=PRODUCTS.filter(x=>x!==p).map(x=>[(x.cat===p.cat)*3+x.colls.filter(c=>p.colls.includes(c)).length+(x.style===p.style),x]).sort((a,b)=>b[0]-a[0]).slice(0,4).map(x=>x[1]);
 $('#pd').innerHTML=`<p class="crumb"><a href="#home">Home</a> / <a href="#gold-${p.cat}">${CATS[p.cat].name}</a> / ${p.name}</p><div class="pg2"> <div><div class="gal"><button class="zoom" id="zoom" aria-label="Zoom image of ${p.name}">${im(v[0],p.name)}<span class="z">${ico('zoom')}Hover or tap to zoom</span></button><div class="v3" id="v3" hidden></div></div><button class="btn dline b3" data-act="v3d" data-three hidden>View in 3D</button><div class="th">${v.map((x,i)=>`<button data-v="${i}" aria-pressed="${!i}" aria-label="View ${i+1}">${im(x)}</button>`).join('')}</div></div>
 <div class="pi"><h1>${p.name}</h1><p class="code">${p.code}</p><p class="lead">${p.desc}</p><dl><div><dt>Category</dt><dd>${CATS[p.cat].name}</dd></div><div><dt>Gold purity</dt><dd>${p.k}K</dd></div><div><dt>Approximate weight</dt><dd>${p.g} g</dd></div><div><dt>Design</dt><dd>${p.style[0].toUpperCase()+p.style.slice(1)}</dd></div><div><dt>Availability</dt><dd class="av ${p.g>30?'o':''}">${p.avail}</dd></div></dl>
 <div class="row"><button class="btn" data-wa="${p.id}">${ico('wa')}Enquire on WhatsApp</button><button class="btn dline" id="wbtn" data-heart2="${p.id}">${ico('heart')}<span>Add to Wishlist</span></button></div><p class="fine">Shown for reference. Exact specifications and wholesale prices are shared on enquiry.</p></div></div>
 <div class="rel"><h2>Related designs</h2><div class="grid">${rel.map(card).join('')}</div></div>`;
 let cur=v[0];const z=$('#zoom'),zi=()=>$('img',z);let on=false;
 const reset=()=>{on=false;zi().style.transform=`scale(${cur[2]})`;zi().style.transformOrigin=cur[3]};
 const move=e=>{const r=z.getBoundingClientRect();zi().style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;zi().style.transform=`scale(${Math.max(2.4,cur[2]*1.5)})`};
 z.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||on)move(e)});z.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')reset()});
 z.addEventListener('click',e=>{if(e.pointerType==='mouse')return;if(on)reset();else{on=true;e.clientX?move(e):zi().style.transform='scale(2.4)'}});
 $$('[data-v]',$('.th')).forEach(b=>b.addEventListener('click',()=>{cur=v[b.dataset.v];$$('[data-v]',$('.th')).forEach(x=>x.setAttribute('aria-pressed',x===b));zi().src=src(cur[0]);zi().style.objectPosition=cur[1];reset()}));
 $$('[data-three]').forEach(b=>b.hidden=!window.SG?.gl);syncWish()};

const burger=o=>{const b=$('.burger');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Menu');$('use',b).setAttribute('href',o?'#i-x':'#i-menu')};

/* ---------- router ---------- */
let view='home';
const show=(v,fn)=>{const go=()=>{fn?.();$$('.view').forEach(x=>x.hidden=x.id!=='v-'+v);view=v;onScroll()};return go()};
const route=first=>{window.SG?.close3d?.();const h=decodeURIComponent(location.hash.slice(1));document.body.classList.remove('menu');burger(false);$$('dialog[open]').forEach(d=>d.close());
 let v='home',fn;if(byId[h]){v='product';fn=()=>product(byId[h])}else if(ROUTES[h]){v='shop';fn=()=>shop(h)}
 const el=v==='home'&&h?document.getElementById(h):null,ok=el&&$('#v-home').contains(el);
 const apply=()=>{const ch=v!=='home'||view!=='home';show(v,fn);if(v!=='home')scrollTo({top:0,behavior:'instant'});else if(ok)el.scrollIntoView({behavior:ch||first?'instant':'smooth'});else if(ch)scrollTo({top:0,behavior:'instant'});watch()};
 const swap=v!=='home'||view!=='home';if(swap&&!first&&!calm&&document.startViewTransition){const t=document.startViewTransition(apply);t.ready.catch(()=>{});t.finished.catch(()=>{})}else apply();
 $$('#nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+(h||'home')));
 document.title=T(v==='product'?byId[h].name+' | Swami Gold':v==='shop'?ROUTES[h][0]+' | Swami Gold':'Swami Gold | Wholesale gold jewellery, Raviwar Peth, Pune')};
addEventListener('hashchange',()=>route());

/* ---------- scroll effects ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
const watch=()=>$$('.rv:not(.in)').forEach(e=>io.observe(e));
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const i=$$('.st').indexOf(e.target);$$('.st').forEach((s,x)=>s.classList.toggle('on',x===i));$$('#cimg img').forEach((s,x)=>s.classList.toggle('on',x===i))}}),{rootMargin:'-48% 0px -48% 0px'});
$$('.st').forEach(s=>cio.observe(s));
let tick=false;const px=$$('.px');
function onScroll(){tick=false;$('#top').classList.toggle('solid',scrollY>(view==='home'&&innerWidth>900?innerHeight*.62:60)||view==='product');$('.top').hidden=scrollY<900;window.SG?.scrolled?.();if(view==='home'&&!calm)px.forEach(p=>{const r=p.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)p.style.transform=`translateY(${((r.top+r.height/2)/innerHeight-.5)*-7}%)`})}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});

/* ---------- enquiry forms ---------- */
const LAB={'Catalogue request':['Request the catalogue','Anything specific you want included'],'Bulk order':['Bulk order enquiry','Designs, quantities and timeline'],'Business partnership':['Business partnership','Tell us about your business'],'Custom design enquiry':['Custom design enquiry','Describe the design you have in mind'],'Wholesale enquiry':['Wholesale enquiry','Your requirement']};
const setType=t=>{$('#ent').textContent=LAB[t][0];$('#e-msgl').textContent=LAB[t][1]};
const enquire=t=>{$('#e-type').value=t;setType(t);$('#eform .done').hidden=true;open('#d-enq')};
$('#e-type').addEventListener('change',e=>setType(e.target.value));
const check=i=>{const v=i.value.trim();let m='';if(i.required&&!v)m=i.tagName==='SELECT'?'Choose an enquiry type':'This is needed';else if(v&&i.type==='tel'&&!/^\+?[\d\s-]{10,16}$/.test(v)||(i.type==='tel'&&v&&v.replace(/\D/g,'').length<10))m='Enter a phone number with at least 10 digits';else if(v&&i.type==='email'&&!/^\S+@\S+\.\S{2,}$/.test(v))m='Enter an email like name@company.com';
 let e=i.parentElement.querySelector('.er');if(m&&!e){e=document.createElement('span');e.className='er';e.id=i.id+'-er';i.after(e);i.setAttribute('aria-describedby',e.id)}if(e){if(m)e.textContent=m;else e.remove()}i.classList.toggle('bad',!!m);i.setAttribute('aria-invalid',!!m);return!m};
for(const f of[$('#cform'),$('#eform')]){f.addEventListener('submit',e=>{e.preventDefault();const el=$$('input,select,textarea',f),bad=el.filter(i=>!check(i));if(bad.length)return bad[0].focus();
  const d=new FormData(f),o=$('.done',f);const L=[['Name','name'],['Business','business'],['Phone','phone'],['Email','email'],['City','city'],['Enquiry','type'],['Category','category'],['Message','message']].filter(([,k])=>String(d.get(k)||'').trim()).map(([l,k])=>l+': '+String(d.get(k)).trim());
  f.reset();if(f.id==='eform')setType('Wholesale enquiry');o.textContent='Your enquiry is ready. Press Open WhatsApp to send it to us.';o.hidden=false;wa('Hello Swami Gold, I have an enquiry.\n\n'+L.join('\n'))});
 f.addEventListener('input',e=>{if(e.target.classList.contains('bad'))check(e.target)})}

/* ---------- catalogue ---------- */
const COVER=`<div class="cover"><svg class="bt2"><rect width="100%" height="100%" fill="url(#buti)"/></svg><svg class="mk"><use href="#i-logo"/></svg><span class="w">Swami Gold</span><span class="s">Wholesale Catalogue</span><img src="${src('set-nakshi')}" alt=""><span class="e">Reference designs</span></div>`;
$('#cpages').innerHTML=`<div class="cp cv">${COVER}</div>`+Object.entries(CATS).map(([k,c])=>`<div class="cp"><h3>${c.name}</h3><p>${c.line}</p><ul>${PRODUCTS.filter(p=>p.cat===k).slice(0,4).map(p=>`<li><img src="${src(p.img)}" alt="" loading="lazy" style="object-position:${p.pos}"><b>${p.name}</b>${p.code}, ${p.k}K, approx. ${p.g} g</li>`).join('')}</ul></div>`).join('');
const loadImg=n=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=src(n)});
const loadJs=u=>new Promise((r,j)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=j;document.head.append(s)});
const fit=(c,i,x,y,w,h,pos)=>{const[a,b]=pos.split(' ').map(v=>parseFloat(v)/100),s=Math.max(w/i.width,h/i.height),sw=w/s,sh=h/s;c.drawImage(i,(i.width-sw)*a,(i.height-sh)*b,sw,sh,x,y,w,h)};
let dl=null;const inClaude=!!window.claude;
if(inClaude)(async()=>{try{dl=await window.claude.use('downloads')}catch{}})();
let busy=false;
const pdf=async()=>{if(inClaude&&!dl){open('#d-cat');return toast('Download is not available in this view. Here is the catalogue to browse.')}if(busy)return;busy=true;toast('Preparing the catalogue');
 try{if(!window.jspdf)await loadJs('vendor/jspdf.umd.min.js');await document.fonts.ready;if(LANG!=='en')await Promise.all(['84px "Tiro Devanagari"','32px Mukta'].map(f=>document.fonts.load(f,'अ')));
 const W=1240,H=1754,doc=new jspdf.jsPDF({unit:'px',format:[W,H],compress:true});const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.textAlign='center';
 const cover=await loadImg('set-nakshi');c.fillStyle='#600D20';c.fillRect(0,0,W,H);fit(c,cover,120,620,W-240,820,'8% 30%');c.strokeStyle='#C5A059';c.lineWidth=3;c.strokeRect(50,50,W-100,H-100);c.strokeRect(120,620,W-240,820);c.fillStyle='#ecd6a4';c.save();c.translate(W/2-404*.24,86-108*.24);c.scale(.24,.24);c.fill(new Path2D($('#logo-path').getAttribute('d')));c.restore();c.font='500 100px Cinzel,serif';c.fillText('Swami Gold',W/2,400);c.fillStyle='#FFF8E7';c.font='italic 500 60px "Cormorant Garamond","Tiro Devanagari",serif';c.fillText(T('Wholesale Catalogue'),W/2,490);c.font='400 32px Jost,Mukta,sans-serif';c.fillText(T('Designs for reference'),W/2,1560);
 doc.addImage(cv.toDataURL('image/jpeg',.86),'JPEG',0,0,W,H);
 for(const[k,ct]of Object.entries(CATS)){c.fillStyle='#FFF8E7';c.fillRect(0,0,W,H);c.fillStyle='#600D20';c.fillRect(0,0,W,210);c.fillStyle='#ecd6a4';c.font='500 84px "Cormorant Garamond","Tiro Devanagari",serif';c.fillText(T(ct.name),W/2,135);const ps=PRODUCTS.filter(p=>p.cat===k).slice(0,4);
  for(const[i,p]of ps.entries()){const x=80+(i%2)*560,y=270+(i>>1)*700;fit(c,await loadImg(p.img),x,y,520,520,p.pos);c.strokeStyle='#C5A059';c.strokeRect(x,y,520,520);c.fillStyle='#2a1d15';c.font='600 42px "Cormorant Garamond","Tiro Devanagari",serif';c.fillText(T(p.name),x+260,y+575);c.font='400 28px Jost,Mukta,sans-serif';c.fillText(T(`${p.code}, ${p.k}K, approx. ${p.g} g`),x+260,y+618)}
  c.font='400 24px Jost,Mukta,sans-serif';c.fillText(T('Reference designs. Weights are approximate.'),W/2,H-34);doc.addPage([W,H]);doc.addImage(cv.toDataURL('image/jpeg',.86),'JPEG',0,0,W,H)}
 const b=doc.output('blob'),name='Swami-Gold-catalogue.pdf';
 if(dl)await dl.save({filename:name,data:b});else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}toast('Catalogue ready')}
 catch(e){console.warn(e);toast('The catalogue was not saved. You can still browse it here.')}busy=false};

/* ---------- assistant (prepared replies) ---------- */
const QS=['Explore jewellery collections','View trending products','What gold purities are available?','Request wholesale catalogue','How can I place a bulk order?','Connect on WhatsApp'];
const REPLY=[[/trend|popular|ट्रेंड|लोकप्रिय/i,'These are the designs marked as trending. Open one to see purity, weight and close-up views.',[['See trending designs','#trending-designs']]],
 [/new|latest|arrival|नवीन|नव्या|नया|नए|नई/i,'The newest designs are gathered in one place.',[['See new arrivals','#new-designs']]],
 [/whats|connect|call|phone|contact|address|email|व्हॉट्स|व्हाट्स|संपर्क|फोन|फ़ोन|पत्ता|पता/i,'Call or WhatsApp us on +91 86687 19160, or visit Shop No. 7A, 491 Raviwar Peth, Pune. I can prepare a WhatsApp message for you.',[['Prepare WhatsApp message','wa'],['Open contact form','#contact']]],
 [/catalog|brochure|pdf|कॅटलॉग|कैटलॉग/i,'You can browse the catalogue now, or request the full wholesale catalogue with a short form.',[['Browse catalogue','cat'],['Request catalogue','enq:Catalogue request']]],
 [/bulk|order|wholesale|quantity|partner|retail|minimum|घाऊक|थोक|ऑर्डर|होलसेल|भागीदार|साझेदार/i,'Share the designs, purity and quantities you need, and the team can confirm availability, timelines and terms.',[['Start a bulk enquiry','enq:Bulk order'],['About partnerships','#wholesale']]],
 [/custom|own design|कस्टम/i,'Send a short brief of the design you have in mind and the team can discuss it with you.',[['Custom design enquiry','enq:Custom design enquiry']]],
 [/rate|price|cost|rupee|(^|\s)दर|भाव|किंमत|किमत|कीमत|रेट/i,'This site does not list prices. Wholesale prices depend on the day\'s gold rate and are shared on enquiry.',[['Ask for a price','wa']]],
 [/pur|karat|carat|\b(18|22|24)\s?k?\b|hallmark|शुद्धता|कॅरेट|कैरेट|हॉलमार्क/i,'The range shown includes 18K and 22K designs. For certification details on a specific piece, please ask the team with its product code.',[['All jewellery','#all-jewellery'],['Ask the team','#contact']]],
 ...Object.entries(CATS).map(([k,c])=>[new RegExp(k.slice(0,-1)+({rings:'|अंगठ|अंगूठ',pendants:'|पेंड',chains:'|चेन|साखळी',earrings:'|jhumka|stud|झुमक|कर्णभूषण|कानातल|बाली|बालियाँ',bangles:'|kada|bracelet|बांगड|चूड|चूड़|कडे|कड़'}[k]),'i'),`Here are the ${c.name.toLowerCase()} in the range.`,[[`See ${c.name}`,'#gold-'+k]]]).sort((a,b)=>b[1].includes('earr')-a[1].includes('earr')),
 [/collect|explore|jewel|categor|bridal|design|कलेक्शन|दागिन|आभूषण|गहन|डिझाइन|डिज़ाइन/i,'There are five categories and five collections. Where would you like to begin?',[['Rings','#gold-rings'],['Earrings','#gold-earrings'],['Bangles','#gold-bangles'],['Bridal','#bridal-collection'],['Everything','#all-jewellery']]],
 [/hello|hi\b|namaste|hey|नमस्/i,'Namaste! What would you like to see?',QS.slice(0,4).map(q=>[q,'q:'+q])]];
const say=(t,me,bt)=>{const l=$('#log'),m=document.createElement('div');m.className='m'+(me?' me':'');m.textContent=t;l.append(m);if(bt){const r=document.createElement('div');r.className='qr';bt.forEach(([n,a])=>{const b=document.createElement('button');b.textContent=n;b.dataset.go=a;r.append(b)});l.append(r)}l.scrollTop=1e6};
const ask=(t,typed)=>{say(t,true);if(typed)$('#log').lastChild.dataset.raw='';setTimeout(()=>{const r=REPLY.find(([x])=>x.test(t));r?say(r[1],false,r[2]):say('I can help with the topics below, or the team can answer you directly on WhatsApp.',false,[...QS.slice(0,3).map(q=>[q,'q:'+q]),['Connect on WhatsApp','wa']])},calm?0:450)};
const chat=f=>{const c=$('#chat'),s=f??c.hidden;c.hidden=!s;$('.bot').setAttribute('aria-expanded',s);if(s&&!$('#log').children.length)say('Namaste! Welcome to Swami Gold. How may I assist you today?',false,QS.map(q=>[q,'q:'+q]));if(s&&innerWidth>760)$('#chat-in').focus()};
$('#chatf').addEventListener('submit',e=>{e.preventDefault();const i=$('#chat-in'),t=i.value.trim();if(t){i.value='';ask(t,true)}});
const chatGo=a=>{if(a.startsWith('q:'))return ask(a.slice(2));if(innerWidth<=760)chat(false);if(a==='wa')waGeneral();else if(a==='cat')open('#d-cat');else if(a.startsWith('enq:'))enquire(a.slice(4));else go(a)};
const go=h=>{if(location.hash===h)route();else location.hash=h};

/* ---------- one click handler for the page ---------- */
const langMenu=o=>{$('#langs').hidden=!o;$('[data-act=lang]').setAttribute('aria-expanded',o)};
const ACT={v3d(b){const on=$('#v3').hidden;$('#v3').hidden=!on;$('#zoom').style.visibility=on?'hidden':'';b.textContent=on?'Back to photographs':'View in 3D';on?window.SG.view3d?.($('#v3'),byId[location.hash.slice(1)].cat):window.SG.close3d?.()},lang(){langMenu($('#langs').hidden)},search(){go('#all-jewellery');setTimeout(()=>$('#q').focus({preventScroll:false}),500)},wish(){syncWish();open('#d-wish')},wa:waGeneral,wishwa:waWish,cat(){open('#d-cat')},pdf,chat:()=>chat(),
 top(){scrollTo({top:0,behavior:calm?'instant':'smooth'})},menu(){const m=document.body.classList.toggle('menu');burger(m);$('.burger').setAttribute('aria-expanded',m)},
 filters(e){e.setAttribute('aria-expanded',$('#filters').classList.toggle('open'))},clear(){F=F0();$('#q').value='';drawFilters();drawGrid()},
 async copy(){try{await navigator.clipboard.writeText($('#wamsg').textContent);toast('Message copied')}catch{const r=document.createRange();r.selectNodeContents($('#wamsg'));const s=getSelection();s.removeAllRanges();s.addRange(r);toast('Message selected. Copy it from here.')}}};
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!e.target.closest('.lang'))langMenu(false);if(!b)return;const d=b.dataset;
 if(b.tagName==='A'&&b.hash&&b.hash===location.hash&&b.getAttribute('href')[0]==='#'){e.preventDefault();route()}
 if(d.lang){setLang(d.lang);langMenu(false);drawGrid();document.title=T(document.title)}else if(d.act)ACT[d.act](b);else if(d.enq)enquire(d.enq);else if(d.wa)waProduct(byId[d.wa]);else if(d.heart||d.heart2)toggle(d.heart||d.heart2);else if(d.rm)toggle(d.rm);
 else if('close'in d)close(b.closest('dialog'));else if(d.hero)hero((window.SG.stage?.shot??0)+ +d.hero);else if(d.dot)hero(+d.dot);else if(d.new)stage(byId[d.new]);else if(d.go)chatGo(d.go);
 else if(d.car){const c=$('#'+d.car);c.scrollBy({left:d.d*(c.firstElementChild.offsetWidth+20)*(d.car==='tr'?2:1),behavior:calm?'instant':'smooth'})}
 else if(d.f){F[d.f]=b.getAttribute('aria-pressed')==='true'?F0()[d.f]:(d.v==='true'||d.v);drawFilters();drawGrid()}});
$('#nlist').addEventListener('pointerover',e=>{const b=e.target.closest('[data-new]');if(b&&e.pointerType==='mouse'&&b.getAttribute('aria-pressed')!=='true')stage(byId[b.dataset.new])});
$('#q').addEventListener('input',drawGrid);$('#sort').addEventListener('change',drawGrid);
addEventListener('keydown',e=>{if(e.key==='Escape'){document.body.classList.remove('menu');burger(false);chat(false);langMenu(false)}});
for(const id of['tr','cpages'])$('#'+id).addEventListener('keydown',e=>{const s={ArrowRight:1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();e.currentTarget.scrollBy({left:s*e.currentTarget.firstElementChild.offsetWidth,behavior:'smooth'})}});

/* ---------- start ---------- */
setLang(LANG);syncWish();route(true);
/* cinema.js calls enter() when the opening is done. If it never loads, the site opens by itself. */
const enter=()=>{if(!document.body.classList.contains('loading'))return;document.body.classList.remove('loading');onScroll()};
window.SG={...window.SG,enter,caption,calm,SHOTS,get view(){return view}};
setTimeout(()=>{if(!window.SG.cinema){enter();document.body.classList.remove('intro');$('#intro').classList.add('out')}},9000);
}
