
"use strict";
const $=s=>document.querySelector(s);
/* ---------- storage: IndexedDB (PDFs + metadata + layout) ---------- */
let db;const idb=new Promise(r=>{const q=indexedDB.open('enchanted-lib',1);q.onupgradeneeded=()=>{q.result.createObjectStore('kv')};q.onsuccess=()=>{db=q.result;r()};q.onerror=()=>r()});
const kv=(m,k,v)=>new Promise(r=>{try{const t=db.transaction('kv',m==='get'?'readonly':'readwrite').objectStore('kv');const q=m==='get'?t.get(k):t.put(v,k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()}catch(e){r()}});
let lib={books:[],sections:2};/* book:{id,title,author,cover(dataURL),w,h,d,hue,pos,page} */
const save=()=>kv('set','lib',lib);

/* ---------- three scene ---------- */
const cvs=$('#c');let ren,scene,cam,fallback=false;
try{ren=new THREE.WebGLRenderer({canvas:cvs,antialias:true});}catch(e){fallback=true}
const R=15,H=9,SHELVES=6,BOOKS_PER_SECTION_ROW=26;/* radius, height */
if(fallback){$('#ld').textContent='3D is unavailable on this device — reading mode still works.';}
const books3d=[];let hover=null,rig={yaw:0,vel:0,pitch:-.05,tYaw:0};
function slots(){/* ring slots across sections*/const a=[];const secs=lib.sections;
 for(let s=0;s<secs;s++)for(let row=SHELVES-1;row>=0;row--)for(let i=0;i<BOOKS_PER_SECTION_ROW;i++)a.push({s,row,i});return a}
/* shelf geometry: each section spans arc of 2π/ (sections) */
function slotXform(sl){const secs=lib.sections,arc=Math.PI*2/secs;
 const th=sl.s*arc+(.06+.88*(sl.i+.5)/BOOKS_PER_SECTION_ROW)*arc;
 return{th,y:1.4+sl.row*1.18}}
function mkCover(b){const c=document.createElement('canvas');c.width=256;c.height=384;const x=c.getContext('2d');
 const draw=img=>{if(img)x.drawImage(img,0,0,256,384);else{const g=x.createLinearGradient(0,0,256,384);g.addColorStop(0,`hsl(${b.hue},45%,28%)`);g.addColorStop(1,`hsl(${(b.hue+40)%360},50%,14%)`);x.fillStyle=g;x.fillRect(0,0,256,384);
  x.strokeStyle='#e8b85a';x.lineWidth=3;x.strokeRect(14,14,228,356);x.strokeRect(22,22,212,340);
  x.fillStyle='#f3e6c4';x.textAlign='center';x.font='600 26px Georgia';wrap(x,b.title,128,150,200,30);x.font='italic 18px Georgia';x.fillStyle='#e8b85a';x.fillText(b.author||'',128,330);
  x.beginPath();x.arc(128,80,22,0,7);x.strokeStyle='#e8b85a';x.stroke();}};
 const t=new THREE.CanvasTexture(c);if(b.cover){const im=new Image();im.onload=()=>{draw(im);t.needsUpdate=true};im.src=b.cover}else draw();return t}
function wrap(x,t,cx,y,mw,lh){const w=t.split(' ');let l='',lines=[];for(const s of w){if(x.measureText(l+s).width>mw&&l){lines.push(l);l=''}l+=s+' '}lines.push(l);lines.slice(0,5).forEach((s,i)=>x.fillText(s.trim(),cx,y+i*lh))}
function mkBook(b){const g=new THREE.Group();const tex=mkCover(b);
 const spine=new THREE.MeshStandardMaterial({color:new THREE.Color(`hsl(${b.hue},40%,24%)`),roughness:.8});
 const pages=new THREE.MeshStandardMaterial({color:0xeadfc2,roughness:.95});
 const front=new THREE.MeshStandardMaterial({map:tex,roughness:.7});
 /* faces: +x,-x,+y,-y,+z(front toward center),-z */
 const m=new THREE.Mesh(new THREE.BoxGeometry(b.w,b.h,b.d),[pages,spine,pages,pages,front,spine]);
 m.castShadow=false;g.add(m);g.userData={b,m};return g}
function placeAll(){if(!scene)return;books3d.forEach(g=>shelfRoot.remove(g));books3d.length=0;
 const sl=slots();const secs=lib.sections;const cursor={};
 const sorted=lib.books.slice().sort((a,b)=>a.pos-b.pos);
 sorted.forEach((b,idx)=>{/* pack sequentially per row by width */
  const arc=Math.PI*2/secs;const L=arc*R*.88;/* usable length */
  const key=Math.floor(idx/ (1));void key});
 /* simple packing: walk rows/sections, fill by width */
 let s=0,row=SHELVES-1,used=0;const arcLen=Math.PI*2*R/secs*.88;
 sorted.forEach((b,idx)=>{if(used+b.w>arcLen){used=0;row--;if(row<0){row=SHELVES-1;s++}}
  const arc=Math.PI*2/secs;const th=s*arc+.06*arc+(used+b.w/2)/(R*1)*1;used+=b.w+.02;
  const g=mkBook(b);const rr=R-.9;g.position.set(Math.sin(th)*rr,1.4+row*1.18+b.h/2,Math.cos(th)*rr);g.rotation.y=th+Math.PI;
  g.userData.home=g.position.clone();g.userData.th=th;shelfRoot.add(g);books3d.push(g)});}
let shelfRoot,dust,leaves,sun;
function build(){scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x100c06,.022);
 scene.background=new THREE.Color(0x160f07);
 cam=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,.1,200);cam.position.set(0,3.6,0);
 ren.setPixelRatio(Math.min(devicePixelRatio,1.6));ren.setSize(innerWidth,innerHeight);ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.6;
 window.setLibraryQuality=(mode)=>{const cap=mode==='high'?2:mode==='balanced'?1.5:1;ren.setPixelRatio(Math.min(window.devicePixelRatio||1,cap));ren.setSize(window.innerWidth,window.innerHeight);ren.toneMappingExposure=mode==='low'?.52:mode==='high'?.68:.6};
 scene.add(new THREE.HemisphereLight(0xe8d6a0,0x1a2410,.32));
 sun=new THREE.DirectionalLight(0xffc860,1.3);sun.position.set(8,24,6);scene.add(sun);
 const warm=new THREE.PointLight(0xffb45a,.8,30);warm.position.set(0,6,0);scene.add(warm);
 /* floor: grass + cobbled centre */
 const fl=document.createElement('canvas');fl.width=fl.height=512;const f=fl.getContext('2d');f.fillStyle='#4f6b2a';f.fillRect(0,0,512,512);
 for(let i=0;i<4000;i++){f.fillStyle=`hsla(${70+Math.random()*40},55%,${25+Math.random()*25}%,.5)`;f.fillRect(Math.random()*512,Math.random()*512,2,6)}
 f.fillStyle='#8a7b5c';for(let y=0;y<512;y+=32)for(let x=0;x<512;x+=48){if(Math.hypot(x-256,y-256)<210&&Math.random()>.18){f.fillStyle=`hsl(40,${15+Math.random()*10}%,${40+Math.random()*14}%)`;f.fillRect(x+(y/32%2)*24,y,44,28)}}
 const ft=new THREE.CanvasTexture(fl);const floor=new THREE.Mesh(new THREE.CircleGeometry(R,64),new THREE.MeshStandardMaterial({map:ft,roughness:1}));floor.rotation.x=-Math.PI/2;scene.add(floor);
 /* pool of glowing water */
 const pool=new THREE.Mesh(new THREE.CircleGeometry(4.4,48),new THREE.MeshStandardMaterial({color:0x35e0c8,emissive:0x0f6e66,emissiveIntensity:.8,roughness:.1,metalness:.3,transparent:true,opacity:.75}));pool.rotation.x=-Math.PI/2;pool.position.y=.03;scene.add(pool);
 /* wall: wooden ring + shelves */
 const wood=new THREE.MeshStandardMaterial({color:0x5a3a1c,roughness:.8});
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(R+.6,R+.6,H*1.7,72,1,true),new THREE.MeshStandardMaterial({color:0x2e1d0e,side:THREE.BackSide,roughness:1}));wall.position.y=H*.85;scene.add(wall);
 shelfRoot=new THREE.Group();scene.add(shelfRoot);
 buildShelves(wood);
 /* balcony ring + windows */
 const bal=new THREE.Mesh(new THREE.TorusGeometry(R-.3,.22,8,96),wood);bal.rotation.x=Math.PI/2;bal.position.y=H+.2;scene.add(bal);
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2;const w=new THREE.Mesh(new THREE.PlaneGeometry(2.2,4.4),new THREE.MeshBasicMaterial({color:0xfff2b0,fog:false}));w.position.set(Math.sin(a)*(R+.5),H+3.6,Math.cos(a)*(R+.5));w.lookAt(0,H+3.6,0);scene.add(w)}
 /* tree */
 const tree=new THREE.Group();
 const bark=new THREE.MeshStandardMaterial({color:0x5b4026,roughness:1});
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(1.3,2.6,H+2,14,8),bark);const tp=trunk.geometry.attributes.position;
 for(let i=0;i<tp.count;i++){const y=tp.getY(i),a=Math.atan2(tp.getZ(i),tp.getX(i));const k=1+.12*Math.sin(a*7+y*.5);tp.setX(i,tp.getX(i)*k+Math.sin(y*.35)*.5);tp.setZ(i,tp.getZ(i)*k)}trunk.geometry.computeVertexNormals();trunk.position.y=(H+2)/2;tree.add(trunk);
 for(let i=0;i<7;i++){const a=i/7*6.28;const r=new THREE.Mesh(new THREE.CylinderGeometry(.2,.55,3.4,6),bark);r.position.set(Math.cos(a)*2.4,.4,Math.sin(a)*2.4);r.rotation.set(Math.sin(a)*.9,0,-Math.cos(a)*.9);tree.add(r)}
 for(let i=0;i<6;i++){const a=i/6*6.28+.4;const br=new THREE.Mesh(new THREE.CylinderGeometry(.25,.7,7,7),bark);br.position.set(Math.cos(a)*2.6,H+2.6,Math.sin(a)*2.6);br.rotation.set(Math.sin(a)*1.0,0,-Math.cos(a)*1.0);tree.add(br)}
 scene.add(tree);
 /* canopy: instanced leaf quads */
 const lc=document.createElement('canvas');lc.width=lc.height=64;const l=lc.getContext('2d');l.fillStyle='#8fc93a';l.beginPath();l.ellipse(32,32,16,28,0,0,7);l.fill();l.strokeStyle='#4d7a1b';l.lineWidth=2;l.beginPath();l.moveTo(32,6);l.lineTo(32,58);l.stroke();
 const N=2600;leaves=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5,1.9),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(lc),alphaTest:.4,side:THREE.DoubleSide,roughness:.9,emissive:0x2d4a0a,emissiveIntensity:.5}),N);
 const o=new THREE.Object3D(),col=new THREE.Color();
 for(let i=0;i<N;i++){const a=Math.random()*6.28,rad=Math.pow(Math.random(),.6)*(R-2.5),y=H+3.5+Math.sqrt(Math.max(0,1-Math.pow(rad/(R-2),2)))*5+Math.random()*2.5-Math.random()*1.5;
  o.position.set(Math.cos(a)*rad,y,Math.sin(a)*rad);o.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);o.scale.setScalar(.8+Math.random()*.9);o.updateMatrix();leaves.setMatrixAt(i,o.matrix);
  col.setHSL(.2+Math.random()*.08,.6,.35+Math.random()*.25);leaves.setColorAt(i,col)}scene.add(leaves);
 /* light shafts */
 for(let i=0;i<9;i++){const a=i/9*6.28+.3;const s=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.8,H*1.4,12,1,true),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.045,blendFunction:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
  s.position.set(Math.sin(a)*8,H*.6,Math.cos(a)*8);s.rotation.set(Math.cos(a)*.35,0,-Math.sin(a)*.35);scene.add(s)}
 /* bushes + grass tufts + reading nooks */
 const bush=new THREE.MeshStandardMaterial({color:0x4a8a2a,roughness:1});
 for(let i=0;i<22;i++){const a=Math.random()*6.28,r=6+Math.random()*7;const b=new THREE.Mesh(new THREE.IcosahedronGeometry(.5+Math.random()*.7,1),bush);b.position.set(Math.sin(a)*r,.4,Math.cos(a)*r);b.scale.y=.7;scene.add(b)}
 for(const a of [.8,2.6,4.4]){const c=new THREE.Group();const rug=new THREE.Mesh(new THREE.CircleGeometry(1.6,24),new THREE.MeshStandardMaterial({color:0x8b2f2f,roughness:1}));rug.rotation.x=-Math.PI/2;rug.position.y=.04;c.add(rug);
  const ch=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,.9),new THREE.MeshStandardMaterial({color:0x6a4a8a,roughness:.9}));ch.position.set(0,.45,0);c.add(ch);c.position.set(Math.sin(a)*9,0,Math.cos(a)*9);scene.add(c)}
 /* dust motes + fireflies */
 const n=700,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos.set([(Math.random()-.5)*2*R,Math.random()*H*1.3,(Math.random()-.5)*2*R],i*3)}
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
 dust=new THREE.Points(pg,new THREE.PointsMaterial({color:0xffe9a8,size:.09,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(dust);
 placeAll();}
function buildShelves(wood){/* frames + planks per section (empty shelves look intentional: warm wood + lantern glow) */
 const secs=lib.sections,arc=Math.PI*2/secs;
 for(let s=0;s<secs;s++){
  for(let row=0;row<=SHELVES;row++){const p=new THREE.Mesh(new THREE.CylinderGeometry(R-.2,R-.2,.1,24,1,true,s*arc+.03,arc*.94),wood.clone());p.material.side=THREE.DoubleSide;p.position.y=1.3+row*1.18;shelfRoot.add(p);
   const lip=new THREE.Mesh(new THREE.CylinderGeometry(R-.75,R-.75,.1,24,1,true,s*arc+.03,arc*.94),wood.clone());lip.position.y=1.3+row*1.18;lip.material.side=THREE.DoubleSide;shelfRoot.add(lip)}
  const back=new THREE.Mesh(new THREE.CylinderGeometry(R+.1,R+.1,SHELVES*1.18+.2,24,1,true,s*arc+.03,arc*.94),new THREE.MeshStandardMaterial({color:0x2a1a0c,side:THREE.BackSide,roughness:1}));back.position.y=1.3+SHELVES*.59;shelfRoot.add(back);
  /* pilasters */
  const pil=new THREE.Mesh(new THREE.BoxGeometry(.45,SHELVES*1.18+.5,.6),wood);const a=s*arc;pil.position.set(Math.sin(a)*(R-.3),1.3+SHELVES*.59,Math.cos(a)*(R-.3));pil.rotation.y=a;shelfRoot.add(pil);
  const lamp=new THREE.PointLight(0xffb55a,.8,9);lamp.position.set(Math.sin(a+arc/2)*(R-2.5),H*.7,Math.cos(a+arc/2)*(R-2.5));shelfRoot.add(lamp);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),new THREE.MeshBasicMaterial({color:0xffd08a}));bulb.position.copy(lamp.position);shelfRoot.add(bulb)}}
function rebuildShelves(){while(shelfRoot.children.length)shelfRoot.remove(shelfRoot.children[0]);buildShelves(new THREE.MeshStandardMaterial({color:0x5a3a1c,roughness:.8}));placeAll()}

/* ---------- interaction ---------- */
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2(9,9);let drag=null,moved=0,focus=null,ctxBook=null;
cvs.addEventListener('xpd',e=>{drag={x:e.clientX,y:e.clientY};moved=0;cvs.setPointerCapture(e.pointerId);$('#menu').style.display='none'});
cvs.addEventListener('xpm',e=>{mouse.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);
 if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved+=Math.abs(dx)+Math.abs(dy);rig.tYaw-=dx*.0045;rig.pitch=Math.max(-.5,Math.min(.6,rig.pitch-dy*.003));drag={x:e.clientX,y:e.clientY}}});
cvs.addEventListener('xpu',e=>{drag=null;if(moved<6){const g=pick();if(g)choose(g)}});
cvs.addEventListener('wheel',e=>{e.preventDefault();rig.tYaw+=e.deltaY*.0014+e.deltaX*.0014},{passive:false});
cvs.addEventListener('contextmenu',e=>{e.preventDefault();const g=pick();if(g){ctxBook=g.userData.b;const m=$('#menu');m.style.left=Math.min(e.clientX,innerWidth-170)+'px';m.style.top=e.clientY+'px';m.style.display='block'}});
function pick(){if(!cam)return;ray.setFromCamera(mouse,cam);const h=ray.intersectObjects(books3d.map(g=>g.userData.m));return h.length?h[0].object.parent:null}
function choose(g){if(focus===g){openBook(g.userData.b);return}focus=g;$('#title').textContent=g.userData.b.title+(g.userData.b.author?' — '+g.userData.b.author:'');$('#title').style.opacity=1;$('#hint').style.opacity=0}
addEventListener('keydown',e=>{if(!cam||$('#read').style.display==='block')return;if(e.key==='ArrowLeft')rig.tYaw-=.15;if(e.key==='ArrowRight')rig.tYaw+=.15;if(e.key==='Escape'){focus=null;$('#title').style.opacity=0}});
$('#m-del').onclick=async()=>{lib.books=lib.books.filter(b=>b!==ctxBook);await kv('set','pdf:'+ctxBook.id,null);save();focus=null;$('#title').style.opacity=0;placeAll();$('#menu').style.display='none'};
$('#m-edit').onclick=()=>{const t=prompt('Title',ctxBook.title);if(t===null)return;const a=prompt('Author',ctxBook.author||'');ctxBook.title=t||ctxBook.title;ctxBook.author=a||'';save();placeAll();$('#menu').style.display='none'};
$('#m-cover').onclick=()=>{$('#cv').click();$('#menu').style.display='none'};
$('#cv').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=256;c.height=384;c.getContext('2d').drawImage(im,0,0,256,384);ctxBook.cover=c.toDataURL('image/jpeg',.8);save();placeAll()};im.src=r.result};r.readAsDataURL(f);e.target.value=''};
$('#mc').onclick=()=>{lib.sections=Math.min(lib.sections+1,6);save();rebuildShelves();$('#title').textContent='A new shelf section was added';$('#title').style.opacity=1};
$('#sb').onclick=()=>{const q=$('#q');q.classList.toggle('on');if(q.classList.contains('on'))q.focus();else{q.value='';filter('')}};
$('#q').oninput=e=>filter(e.target.value);
function filter(v){v=v.toLowerCase();const hit=lib.books.find(b=>v&&(b.title+' '+(b.author||'')).toLowerCase().includes(v));books3d.forEach(g=>{const b=g.userData.b;const ok=!v||(b.title+' '+(b.author||'')).toLowerCase().includes(v);g.userData.m.material.forEach(m=>{m.transparent=true;m.opacity=ok?1:.18})});
 if(hit){const g=books3d.find(g=>g.userData.b===hit);rig.tYaw=g.userData.th-Math.PI+Math.PI;rig.tYaw=Math.atan2(g.position.x,g.position.z);}}

/* ---------- upload ---------- */
$('#up').onchange=async e=>{for(const f of e.target.files)await addPDF(f);e.target.value=''};
async function addPDF(f){const buf=await f.arrayBuffer();const id='b'+Date.now()+Math.random().toString(36).slice(2,6);
 let title=f.name.replace(/\.pdf$/i,'').replace(/[_-]+/g,' '),author='',cover=null;
 try{const pdf=await pdfjsLib.getDocument({data:buf.slice(0)}).promise;const m=await pdf.getMetadata().catch(()=>null);
  if(m&&m.info){if(m.info.Title&&m.info.Title.trim().length>2)title=m.info.Title.trim();if(m.info.Author)author=m.info.Author.trim()}
  const pg=await pdf.getPage(1);const v=pg.getViewport({scale:1});const sc=384/v.height;const vv=pg.getViewport({scale:sc});const c=document.createElement('canvas');c.width=256;c.height=384;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,256,384);
  const t=document.createElement('canvas');t.width=vv.width;t.height=vv.height;await pg.render({canvasContext:t.getContext('2d'),viewport:vv}).promise;x.drawImage(t,0,0,256,384);
  /* use first page as cover only if it looks like artwork (not mostly white text) */
  const d=x.getImageData(0,0,256,384).data;let w=0;for(let i=0;i<d.length;i+=40)if(d[i]>235&&d[i+1]>235&&d[i+2]>235)w++;if(w/(d.length/40)<.55)cover=c.toDataURL('image/jpeg',.8);
 }catch(err){console.warn(err)}
 const h=.75+Math.random()*.23,b={id,title,author,cover,w:h*.66,h:h,d:.22+Math.random()*.08,hue:Math.floor(Math.random()*360),pos:Date.now(),page:0,s:-1};
 await kv('set','pdf:'+id,buf);lib.books.push(b);await save();placeAll();
 const g=books3d.find(g=>g.userData.b===b);if(g){rig.tYaw=Math.atan2(g.position.x,g.position.z);$('#title').textContent='“'+title+'” joined the shelves';$('#title').style.opacity=1}}

/* ---------- reader ---------- */
let cur=null,fontScale=1,themes=['light','sepia','dark'],ti=Math.max(0,['light','sepia','dark'].indexOf(localStorage.getItem('enchanted-reader-theme')||'light')),hideT;
async function openBook(b){const buf=await kv('get','pdf:'+b.id);if(!buf){alert('The file for this book is missing.');return}
 const rd=$('#read'),box=$('#pages');box.innerHTML='';rd.style.display='block';$('#bar').style.display='flex';cur=b;rd.className=themes[ti];
 const pdf=await pdfjsLib.getDocument({data:buf.slice(0)}).promise;const els=[];
 for(let i=1;i<=pdf.numPages;i++){const d=document.createElement('div');d.style.cssText='min-height:900px;width:100%;display:flex;justify-content:center';d.dataset.p=i;box.appendChild(d);els.push(d)}
 const done=new Set();const io=new IntersectionObserver(es=>es.forEach(async en=>{if(en.isIntersecting&&!done.has(en.target.dataset.p)){const n=+en.target.dataset.p;done.add(en.target.dataset.p);await renderP(pdf,n,en.target)}}),{root:rd,rootMargin:'1200px'});els.forEach(e=>io.observe(e));
 cur.io=io;cur.pdf=pdf;cur.els=els;
 setTimeout(()=>{const p=els[Math.max(0,(b.page||1)-1)];if(p)rd.scrollTop=p.offsetTop-60},250);showBar()}
async function renderP(pdf,n,el){const pg=await pdf.getPage(n);const w=Math.min($('#pages').clientWidth-32,1400);const v0=pg.getViewport({scale:1});const sc=(w/v0.width)*fontScale*(devicePixelRatio>1?1.5:1.2);const v=pg.getViewport({scale:sc});
 const c=document.createElement('canvas');c.width=v.width;c.height=v.height;c.style.width=(v.width/(devicePixelRatio>1?1.5:1.2))+'px';c.style.maxWidth='100%';await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;el.innerHTML='';el.style.minHeight='';el.appendChild(c)}
function rerender(){if(!cur)return;$('#pages').querySelectorAll('div[data-p]').forEach(d=>{d.innerHTML='';d.style.minHeight='900px'});cur.io.disconnect();const done=new Set();const rd=$('#read');
 const io=new IntersectionObserver(es=>es.forEach(async en=>{if(en.isIntersecting&&!done.has(en.target.dataset.p)){done.add(en.target.dataset.p);await renderP(cur.pdf,+en.target.dataset.p,en.target)}}),{root:rd,rootMargin:'1200px'});cur.els.forEach(e=>io.observe(e));cur.io=io}
$('#read').addEventListener('scroll',()=>{if(!cur)return;const rd=$('#read');let p=1;for(const e of cur.els){if(e.offsetTop-rd.scrollTop>rd.clientHeight*.4)break;p=+e.dataset.p}cur.page=p;clearTimeout(cur.st);cur.st=setTimeout(save,500)});
$('#x').onclick=()=>{save();$('#read').style.display='none';$('#bar').style.display='none';if(document.fullscreenElement)document.exitFullscreen();if(cur){cur.io.disconnect();cur=null}$('#title').style.opacity=0;focus=null};
$('#ap').onclick=()=>{fontScale=Math.min(2.2,fontScale+.15);rerender()};$('#am').onclick=()=>{fontScale=Math.max(.6,fontScale-.15);rerender()};
$('#wd').oninput=e=>{$('#pages').style.setProperty('--w',e.target.value+'px');clearTimeout(hideT);hideT=setTimeout(rerender,350)};
function applyReaderTheme(){const theme=themes[ti];$('#read').className=theme;$('#th').textContent=theme==='dark'?'☀':theme==='sepia'?'◐':'☾';$('#th').title='Reading theme: '+theme+' (click to change)';$('#th').setAttribute('aria-label','Reading theme: '+theme+'. Click to change.');$('#th').setAttribute('aria-pressed',String(theme==='dark'));localStorage.setItem('enchanted-reader-theme',theme)}
$('#th').onclick=()=>{ti=(ti+1)%themes.length;applyReaderTheme()};
applyReaderTheme();
addEventListener('keydown',e=>{if($('#read').style.display==='block'&&e.key.toLowerCase()==='d'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ti=themes.indexOf('dark')===ti?0:2;applyReaderTheme()}});
$('#fs').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})};
function showBar(){const b=$('#bar');b.style.opacity=1;clearTimeout(showBar.t);showBar.t=setTimeout(()=>{if(!b.matches(':hover'))b.style.opacity=0},2600)}
['mousemove','touchstart','keydown'].forEach(ev=>addEventListener(ev,()=>{if($('#read').style.display==='block')showBar()}));
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#read').style.display==='block')$('#x').click()});

/* ---------- loop ---------- */
let t0=performance.now();
function loop(t){requestAnimationFrame(loop);if(!ren||$('#read').style.display==='block')return;const dt=Math.min(.05,(t-t0)/1000);t0=t;
 if(!drag&&!focus)rig.tYaw+=dt*.02;/* slow drift reveals the room */
 rig.yaw+=(rig.tYaw-rig.yaw)*Math.min(1,dt*5);
 const fg=focus;let fov=68,tgt=new THREE.Vector3();
 if(fg){rig.tYaw+=(Math.atan2(fg.userData.home.x,fg.userData.home.z)-rig.tYaw)*.0;}
 cam.rotation.set(rig.pitch,0,0);cam.rotation.order='YXZ';cam.rotation.y=rig.yaw+Math.PI;
 cam.position.y=3.6+Math.sin(t*.0004)*.05;
 cam.fov+=((fg?46:68)-cam.fov)*.06;cam.updateProjectionMatrix();
 hover=null;ray.setFromCamera(mouse,cam);const hh=ray.intersectObjects(books3d.map(g=>g.userData.m));if(hh.length)hover=hh[0].object.parent;
 for(const g of books3d){const home=g.userData.home;const out=g===hover?.14:0,sel=g===fg?.55:0;const dir=new THREE.Vector3(-home.x,0,-home.z).normalize();
  const tp=home.clone().addScaledVector(dir,out+sel);g.position.lerp(tp,.15);if(g===fg)g.position.y+=(home.y+.25-g.position.y)*.1}
 leaves.rotation.y=Math.sin(t*.0002)*.02;
 const p=dust.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)+dt*.12;if(y>H*1.3)y=0;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(t*.0004+i)*.002)}p.needsUpdate=true;
 sun.intensity=2.1+Math.sin(t*.0006)*.15;
 ren.render(scene,cam)}
addEventListener('resize',()=>{if(!ren)return;ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});
(async()=>{await idb;const s=await kv('get','lib');if(s)lib=s;lib.books.forEach(b=>{b.page=b.page||0});
 if(!fallback){build();requestAnimationFrame(loop)}
 else{/* graceful fallback: a plain shelf list so books remain reachable */const d=document.createElement('div');d.style.cssText='position:fixed;inset:80px 20px;overflow:auto;font-size:22px;line-height:1.8';cvs.replaceWith(d);const draw=()=>{d.innerHTML='';lib.books.forEach(b=>{const a=document.createElement('div');a.textContent=b.title;a.style.cursor='pointer';a.onclick=()=>openBook(b);d.appendChild(a)})};draw()}
 setTimeout(()=>{$('#ld').style.opacity=0;setTimeout(()=>$('#ld').remove(),1300)},700);
 setTimeout(()=>$('#hint').style.opacity=0,9000)})();
