
"use strict";
/* ===== v2: solid 3D shelves, shelf-to-shelf dragging, cover focus, reflow, fantasy details ===== */
const SEG=22,PT=.12,RM=R-.8,ROWS=[2,3,1,4,0,5],tmp=new THREE.Object3D();
let dBook=null,dragging=false,flow=false,birds=[],ff=null,fl=null,dec=false,planeProp=null;const tc={};
const _mc=mkCover;mkCover=b=>{const k=b.id+'|'+b.title+'|'+(b.cover?b.cover.length:0);return tc[k]||(tc[k]=_mc(b))};
const note=s=>{$('#title').textContent=s;$('#title').style.opacity=1;clearTimeout(note.t);note.t=setTimeout(()=>{if(!focus)$('#title').style.opacity=0},2200)};
cvs.style.touchAction='none';
function woodTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#8a5c34';x.fillRect(0,0,128,128);for(let i=0;i<60;i++){x.strokeStyle='rgba(40,20,5,'+Math.random()*.25+')';const y=Math.random()*128;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(40,y+4,80,y-4,128,y);x.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function inst(geo,mat,arr){const m=new THREE.InstancedMesh(geo,mat,arr.length),o=new THREE.Object3D();arr.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.y=a[3];o.scale.set(a[4],1,1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});shelfRoot.add(m)}
function buildShelves(){const secs=lib.sections,arc=Math.PI*2/secs,sg=arc*.94/SEG,wt=woodTex();
 const mat=new THREE.MeshStandardMaterial({color:0xb07a48,map:wt,roughness:.7}),dark=new THREE.MeshStandardMaterial({color:0x2a1a0c,roughness:1});
 const P=[],B=[],K=[],L=[];const full=SHELVES*1.18;
 for(let s=0;s<secs;s++){for(let i=0;i<SEG;i++){const th=s*arc+arc*.03+(i+.5)*sg,sn=Math.sin(th),cs=Math.cos(th);
  for(let r=0;r<=SHELVES;r++)P.push([sn*(R-.7),1.3+r*1.18,cs*(R-.7),th,2*(R-.7)*Math.sin(sg/2)*1.05]);
  B.push([sn*(R-.12),1.3+full/2,cs*(R-.12),th,2*R*Math.sin(sg/2)*1.05]);K.push([sn*(R-.6),.62,cs*(R-.6),th,2*(R-.6)*Math.sin(sg/2)*1.05]);
  L.push([sn*(R-.6),1.3+full+.25,cs*(R-.6),th,2*(R-.6)*Math.sin(sg/2)*1.08])}
  const a=s*arc;L.push([Math.sin(a)*(R-.5),1.3+full/2+.1,Math.cos(a)*(R-.5),a,1]);
  const lamp=new THREE.PointLight(0xffb55a,.8,9);lamp.position.set(Math.sin(a+arc/2)*(R-2.5),H*.7,Math.cos(a+arc/2)*(R-2.5));shelfRoot.add(lamp);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.12,8,8),new THREE.MeshBasicMaterial({color:0xffd08a}));bulb.position.copy(lamp.position);shelfRoot.add(bulb)}
 inst(new THREE.BoxGeometry(1,PT,1.1),mat,P);inst(new THREE.BoxGeometry(1,full+.2,.15),dark,B);inst(new THREE.BoxGeometry(1,1.2,.35),mat,K);
 const pil=L.splice(0).filter((a,i)=>true);/* cornice + pilasters */
 const cor=pil.filter(a=>a[4]!==1),pl=pil.filter(a=>a[4]===1);
 inst(new THREE.BoxGeometry(1,.4,1.4),mat,cor);inst(new THREE.BoxGeometry(.5,full+.9,.9),mat,pl)}
function rebuildShelves(){while(shelfRoot.children.length)shelfRoot.remove(shelfRoot.children[0]);buildShelves();placeAll()}
function layout(){const secs=lib.sections,arc=Math.PI*2/secs,cap=arc*RM*.9,grp={};
 lib.books.forEach(b=>{if(b.s==null||b.w<.35||b.d>.45||b.s>=secs){if(b.w<.35||b.d>.45){const h=.75+Math.random()*.23;b.h=h;b.w=h*.66;b.d=.22+Math.random()*.08}b.s=-1}});
 lib.books.filter(b=>b.s>=0).forEach(b=>(grp[b.s+'_'+b.row]=grp[b.s+'_'+b.row]||[]).push(b));
 const used=k=>(grp[k]||[]).reduce((a,b)=>a+b.w+.04,0);
 lib.books.filter(b=>b.s<0).sort((a,b)=>a.pos-b.pos).forEach(b=>{b.o=1e9;search:for(let s=0;s<secs;s++)for(const r of ROWS){const k=s+'_'+r;if(used(k)+b.w+.04<=cap){b.s=s;b.row=r;(grp[k]=grp[k]||[]).push(b);break search}}
  if(b.s<0){b.s=secs-1;b.row=ROWS[5];(grp[b.s+'_'+b.row]=grp[b.s+'_'+b.row]||[]).push(b)}});
 for(const k in grp){const [s,r]=k.split('_').map(Number);let u=0;grp[k].sort((a,b)=>a.o-b.o).forEach(b=>{const th=s*arc+arc*.05+(u+b.w/2)/RM;u+=b.w+.04;b.o=th;b.th=th;b.s=s;b.row=r})}}
function rehome(snap){layout();books3d.forEach(g=>{const b=g.userData.b,th=b.th,rr=R-.35-b.d/2,y=1.3+b.row*1.18+PT/2+b.h/2;
 const p=new THREE.Vector3(Math.sin(th)*rr,y,Math.cos(th)*rr),q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),th+Math.PI);
 Object.assign(g.userData,{home:p,homeQ:q,th});if(snap){g.position.copy(p);g.quaternion.copy(q)}})}
function placeAll(){if(!scene)return;decorate();books3d.forEach(g=>shelfRoot.remove(g));books3d.length=0;lib.books.forEach(b=>{const g=mkBook(b);shelfRoot.add(g);books3d.push(g)});rehome(true);save()}
/* fantasy details: doves, fireflies, vines, crashed plane, piano, glowing flowers, round dust */
function decorate(){if(dec)return;dec=true;
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.4,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const ct=new THREE.CanvasTexture(c);
 dust.material.map=ct;dust.material.size=.2;dust.material.alphaTest=.01;dust.material.needsUpdate=true;
 const n=220,pos=new Float32Array(n*3),col=new Float32Array(n*3),cc=new THREE.Color();for(let i=0;i<n;i++){const a=Math.random()*6.28,r=2+Math.random()*(R-3);pos.set([Math.cos(a)*r,.4+Math.random()*H,Math.sin(a)*r],i*3);cc.setHSL([.5,.9,.13,.76][i%4]+Math.random()*.05,.9,.65);col.set([cc.r,cc.g,cc.b],i*3)}
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(pos,3));fg.setAttribute('color',new THREE.BufferAttribute(col,3));
 ff=new THREE.Points(fg,new THREE.PointsMaterial({size:.34,map:ct,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,alphaTest:.01}));scene.add(ff);
 scene.add(cam);fl=new THREE.PointLight(0xfff2cc,0,9);cam.add(fl);
 const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,0,.45,0,.15,.12,0,-.16]),3));wg.computeVertexNormals();const wm=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
 for(let i=0;i<26;i++){const b=new THREE.Group(),r=new THREE.Mesh(wg,wm),l=new THREE.Mesh(wg,wm);l.scale.x=-1;b.add(r,l);b.userData={r,l,a:Math.random()*6.28,rad:3.5+Math.random()*7,y:5+Math.random()*9,sp:.25+Math.random()*.25,ph:Math.random()*6};b.scale.setScalar(1.3);scene.add(b);birds.push(b)}
 const moss=new THREE.MeshStandardMaterial({color:0x9fb7a2,roughness:1}),gr=new THREE.MeshStandardMaterial({color:0x4d8a2c,roughness:1}),W=new THREE.Group();
 const fus=new THREE.Mesh(new THREE.CylinderGeometry(.75,.3,5.4,12),moss);fus.rotation.z=1.25;W.add(fus);const wing=new THREE.Mesh(new THREE.BoxGeometry(3.9,.14,1.55),moss);wing.position.set(.3,.5,.8);wing.rotation.set(.1,.4,.35);W.add(wing);
 const tailWing=new THREE.Mesh(new THREE.BoxGeometry(1.65,.12,.72),moss);tailWing.position.set(-2.05,1.55,.55);tailWing.rotation.y=.35;W.add(tailWing);const fin=new THREE.Mesh(new THREE.BoxGeometry(.14,.92,.72),moss);fin.position.set(-2.12,1.95,.55);fin.rotation.z=-.18;W.add(fin);
 const cockpit=new THREE.Mesh(new THREE.SphereGeometry(.48,12,8),new THREE.MeshStandardMaterial({color:0x173b3b,metalness:.55,roughness:.18,transparent:true,opacity:.88}));cockpit.scale.set(.7,.45,1.25);cockpit.position.set(.55,1.08,.78);W.add(cockpit);
 planeProp=new THREE.Group();const hub=new THREE.Mesh(new THREE.SphereGeometry(.13,8,8),new THREE.MeshStandardMaterial({color:0x9b8052,metalness:.7}));planeProp.add(hub);for(let j=0;j<3;j++){const blade=new THREE.Mesh(new THREE.BoxGeometry(.1,1.35,.12),new THREE.MeshStandardMaterial({color:0x382d20,roughness:.55}));blade.rotation.z=j*Math.PI*2/3;blade.position.y=.66;planeProp.add(blade)}planeProp.position.set(2.62,.15,0);planeProp.rotation.z=1.25;W.add(planeProp);
 for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.35+Math.random()*.4,1),gr);m.position.set(-2+Math.random()*4,.2+Math.random()*.8,Math.random()*1.4-.5);m.scale.y=.5;W.add(m)}
 W.position.set(-4.6,.9,3.2);W.rotation.y=.5;scene.add(W);
 const pi=new THREE.Group(),bl=new THREE.MeshStandardMaterial({color:0x14110f,roughness:.3,metalness:.3}),pb=new THREE.Mesh(new THREE.BoxGeometry(1.8,.18,1.1),bl);pb.position.y=.95;pi.add(pb);
 const lid=new THREE.Mesh(new THREE.BoxGeometry(1.7,.06,1.0),bl);lid.position.set(-.1,1.45,0);lid.rotation.z=.75;pi.add(lid);for(const[a,b2]of[[-.75,-.4],[.75,-.4],[0,.4]]){const lg=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.9,6),bl);lg.position.set(a,.45,b2);pi.add(lg)}
 pi.position.set(4,0,1.6);pi.rotation.y=-1.1;scene.add(pi);
 for(const[cx,cz,hx]of[[3.2,2.4,0xc9a4ff],[-1,5.5,0x35e0c8]]){const pl=new THREE.PointLight(hx,1.6,10);pl.position.set(cx,2.4,cz);scene.add(pl)}
 for(let i=0;i<14;i++){const a=Math.random()*6.28,r=3+Math.random()*9,v=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.5+Math.random()*3,5),gr);v.position.set(Math.sin(a)*(R-.5),H-.5,Math.cos(a)*(R-.5));scene.add(v)}
 for(let i=0;i<46;i++){const a=Math.random()*6.28,r=3+Math.random()*10.5,m=new THREE.Mesh(new THREE.SphereGeometry(.09+Math.random()*.1,8,8),new THREE.MeshBasicMaterial({color:new THREE.Color().setHSL(Math.random(),.9,.7)}));m.position.set(Math.sin(a)*r,.12,Math.cos(a)*r);scene.add(m)}}
/* picking, dragging between shelves */
function shelfHit(){ray.setFromCamera(mouse,cam);const c=cam.position,d=ray.ray.direction,a=d.x*d.x+d.z*d.z;if(a<1e-6)return null;const bb=2*(c.x*d.x+c.z*d.z),cc=c.x*c.x+c.z*c.z-RM*RM,t=(-bb+Math.sqrt(bb*bb-4*a*cc))/(2*a),p=c.clone().addScaledVector(d,t);return{p,th:(Math.atan2(p.x,p.z)+Math.PI*2)%(Math.PI*2)}}
function drop(g){const b=g.userData.b,h=shelfHit();if(!h)return rehome();const secs=lib.sections,arc=Math.PI*2/secs,cap=arc*RM*.9,s=Math.min(secs-1,Math.floor(h.th/arc)),row=Math.max(0,Math.min(SHELVES-1,Math.floor((h.p.y-1.3)/1.18)));
 const load=lib.books.filter(x=>x!==b&&x.s===s&&x.row===row).reduce((a,x)=>a+x.w+.04,0);if(load+b.w+.04>cap){note('That shelf is full');return rehome()}
 b.s=s;b.row=row;b.o=h.th;rehome();save()}
function unfocus(){focus=null;$('#title').style.opacity=0;$('#hint').style.opacity=0}
function choose(g){focus=g;const b=g.userData.b;$('#title').textContent=b.title+(b.author?' — '+b.author:'');$('#title').style.opacity=1;$('#hint').textContent='Tap the cover to open the book · tap anywhere else to put it back';$('#hint').style.opacity=.8}
cvs.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};moved=0;cvs.setPointerCapture(e.pointerId);$('#menu').style.display='none';mouse.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);dragging=false;dBook=focus?null:pick()});
cvs.addEventListener('pointermove',e=>{mouse.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;moved+=Math.abs(dx)+Math.abs(dy);
 if(dBook){if(moved>8&&!dragging){dragging=true;$('#title').style.opacity=0}}else{rig.tYaw-=dx*.0045;rig.pitch=Math.max(-.5,Math.min(.6,rig.pitch-dy*.003))}drag={x:e.clientX,y:e.clientY}}});
cvs.addEventListener('pointerup',()=>{const was=dragging,db2=dBook;drag=null;dBook=null;dragging=false;if(was&&db2){drop(db2);return}
 if(moved<6){const g=pick();if(focus){if(g===focus)openBook(focus.userData.b);else{unfocus();if(g)choose(g)}}else if(g)choose(g)}});
function loop(t){requestAnimationFrame(loop);if(!ren||$('#read').style.display==='block')return;const dt=Math.min(.05,(t-t0)/1000);t0=t;
 if(!drag&&!focus)rig.tYaw+=dt*.02;if(dragging&&Math.abs(mouse.x)>.8)rig.tYaw-=Math.sign(mouse.x)*.025;
 rig.yaw+=(rig.tYaw-rig.yaw)*Math.min(1,dt*5);cam.rotation.order='YXZ';cam.rotation.set(rig.pitch,rig.yaw+Math.PI,0);cam.position.y=3.6+Math.sin(t*.0004)*.05;cam.updateMatrixWorld();
 hover=null;if(!focus&&!dragging){ray.setFromCamera(mouse,cam);const hh=ray.intersectObjects(books3d.map(g=>g.userData.m));if(hh.length)hover=hh[0].object.parent}cvs.style.cursor=hover?'pointer':'';
 const fwd=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion),sh=dragging&&dBook?shelfHit():null;
 for(const g of books3d){const u=g.userData,home=u.home;let tp,sc=1,k=.15;
  if(g===focus){tp=cam.position.clone().addScaledVector(fwd,2.3);tp.y-=.05;sc=2.3;k=.12;g.quaternion.slerp(cam.quaternion,.2)}
  else if(g===dBook&&sh){tp=sh.p.clone();tp.x*=.84;tp.z*=.84;sc=1.15;k=.35;tmp.position.copy(g.position);tmp.lookAt(cam.position);g.quaternion.slerp(tmp.quaternion,.2)}
  else{const dir=new THREE.Vector3(-home.x,0,-home.z).normalize();tp=home.clone().addScaledVector(dir,g===hover?.16:0);g.quaternion.slerp(u.homeQ,.15)}
  g.position.lerp(tp,k);g.scale.setScalar(g.scale.x+(sc-g.scale.x)*.15)}
 if(fl)fl.intensity+=((focus?.12:0)-fl.intensity)*.1;
 leaves.rotation.y=Math.sin(t*.0002)*.02;const p=dust.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)+dt*.12;if(y>H*1.3)y=0;p.setY(i,y);p.setX(i,p.getX(i)+Math.sin(t*.0004+i)*.002)}p.needsUpdate=true;
 if(ff){const q=ff.geometry.attributes.position;for(let i=0;i<q.count;i++){q.setY(i,q.getY(i)+Math.sin(t*.001+i)*.004);q.setX(i,q.getX(i)+Math.cos(t*.0007+i*2)*.004)}q.needsUpdate=true;ff.material.opacity=.7+Math.sin(t*.003)*.3}
 for(const b of birds){const u=b.userData,a=u.a+t*.001*u.sp;b.position.set(Math.cos(a)*u.rad,u.y+Math.sin(t*.0007+u.ph)*.8,Math.sin(a)*u.rad);b.rotation.y=-a;const f=Math.sin(t*.011+u.ph)*.7;u.r.rotation.z=f;u.l.rotation.z=-f}if(planeProp)planeProp.rotation.y+=dt*2.8;
 sun.intensity=1.2+Math.sin(t*.0006)*.1;ren.render(scene,cam)}
/* reader: reflow */
const sty=document.createElement('style');sty.textContent='.flow{width:100%;font:calc(20px*var(--fs,1))/1.75 "Cormorant Garamond",Georgia,serif;color:var(--fg)}.flow p{margin:0 0 1.1em}.flow h1,.flow h2,.flow h3{font-weight:600;line-height:1.25;margin:1.8em 0 .7em}.flow h1{font-size:2em}.flow h2{font-size:1.55em}.flow h3{font-size:1.25em}';document.head.appendChild(sty);
async function extract(pdf){const lines=[];
 for(let n=1;n<=pdf.numPages;n++){const tc2=await(await pdf.getPage(n)).getTextContent(),rows=[];
  for(const it of tc2.items){if(!it.str||!it.str.trim())continue;const y=it.transform[5],sz=Math.hypot(it.transform[2],it.transform[3])||it.height;let r=rows.find(r=>Math.abs(r.y-y)<sz*.4);if(!r){r={y,its:[]};rows.push(r)}r.its.push({s:it.str,x:it.transform[4],w:it.width,sz})}
  rows.sort((a,b)=>b.y-a.y).forEach(r=>{r.its.sort((a,b)=>a.x-b.x);let t='',px=null,big=0,len=0;r.its.forEach(i=>{if(px!==null&&i.x-px>i.sz*.15&&!/\s$/.test(t)&&!/^\s/.test(i.s))t+=' ';t+=i.s;px=i.x+i.w;if(i.s.length>len){len=i.s.length;big=i.sz}});t=t.replace(/\s+/g,' ').trim();
   if(!t||/^\d{1,4}$/.test(t))return;lines.push({t,size:big,y:r.y,pg:n,w:px-r.its[0].x})})}
 if(!lines.length)return[];
 const hist={};lines.forEach(l=>{const k=Math.round(l.size*2)/2;hist[k]=(hist[k]||0)+l.t.length});const body=+Object.keys(hist).sort((a,b)=>hist[b]-hist[a])[0];
 const ws=lines.filter(l=>l.size/body<1.2).map(l=>l.w).sort((a,b)=>a-b),maxW=ws[Math.floor(ws.length*.9)]||1;
 const out=[];let cur=null,prev=null;const flush=()=>{if(cur){out.push(cur);cur=null}};
 for(const L of lines){const ra=L.size/body;
  if(ra>=1.2){const lv=ra>=1.7?1:ra>=1.4?2:3;if(cur&&cur.h===lv&&prev&&prev.hd&&prev.pg===L.pg&&Math.abs(prev.y-L.y)<L.size*2)cur.t+=' '+L.t;else{flush();cur={h:lv,t:L.t}}prev={hd:1,pg:L.pg,y:L.y};continue}
  if(cur&&cur.h)flush();
  const same=prev&&prev.pg===L.pg&&!prev.hd,gap=same?prev.y-L.y:0;
  const np=!cur||(same&&gap>body*1.7)||(prev&&!prev.hd&&prev.endS&&(same?prev.w<maxW*.75:true));
  if(np){flush();cur={t:L.t}}else if(/[A-Za-z]-$/.test(cur.t)&&/^[a-z]/.test(L.t))cur.t=cur.t.slice(0,-1)+L.t;else cur.t+=' '+L.t;
  prev={hd:0,pg:L.pg,y:L.y,w:L.w,endS:/[.!?:"”’)]$/.test(L.t)}}
 flush();return out}
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
async function doReflow(){if(!cur)return;const box=$('#pages'),rd=$('#read');cur.keep=cur.page||1;box.innerHTML='<div class="flow"><p>Reflowing text…</p></div>';if(cur.io)cur.io.disconnect();cur.els=[];flow=true;
 const out=await extract(cur.pdf);if(!out.length){flow=false;cur.reflow=false;alert('No selectable text found (the PDF may be scanned), so it cannot be reflowed.');await _ob(cur);return}
 box.innerHTML='<div class="flow">'+out.map(o=>o.h?'<h'+o.h+'>'+esc(o.t)+'</h'+o.h+'>':'<p>'+esc(o.t)+'</p>').join('')+'</div>';box.style.setProperty('--fs',fontScale);
 cur.reflow=true;save();setTimeout(()=>{rd.scrollTop=(cur.fr||0)*(rd.scrollHeight-rd.clientHeight)},450)}
const _ob=openBook;openBook=async function(b){await _ob(b);if(b.reflow)doReflow()};
$('#rf').onclick=()=>{if(!cur)return;if(flow){flow=false;cur.reflow=false;cur.page=cur.keep;_ob(cur)}else doReflow()};
$('#ap').onclick=()=>{fontScale=Math.min(2.2,fontScale+.15);flow?$('#pages').style.setProperty('--fs',fontScale):rerender()};
$('#am').onclick=()=>{fontScale=Math.max(.6,fontScale-.15);flow?$('#pages').style.setProperty('--fs',fontScale):rerender()};
$('#read').addEventListener('scroll',()=>{if(flow&&cur){const r=$('#read');cur.page=cur.keep;cur.fr=r.scrollTop/Math.max(1,r.scrollHeight-r.clientHeight)}});
$('#x').addEventListener('click',()=>{flow=false});
