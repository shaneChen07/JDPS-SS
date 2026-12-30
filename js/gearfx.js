'use strict'
// 強化光芒：Lv.2 金光、Lv.3 碧藍光、Lv.4 紫晶光、Lv.5 日冕光。
// 1. 道具：貼著外形的發光邊（光殼）＋閃爍星光；Lv.4 起有光圈、Lv.5 有放射光。
// 2. 角色：身上最高等級的裝備決定全身的發光邊和腳下的光環、光點；Lv.3 起有光柱，Lv.5 有背後的大放射光。
// 3. 強化成功的瞬間：一圈光往外擴散＋星星爆開。
const GearFX=(()=>{
 const COL=[0,0,0xFFC83D,0x2FE6FF,0xB46BFF,0xFF9F1C]
 const HOT=[0,0,0xFFF1B8,0xD8FFFF,0xF2E2FF,0xFFF6CF]
 let TEX=null
 function tex(){
  if(TEX)return TEX
  const mk=(f,S=128)=>{const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');f(g,S,S/2);return new THREE.CanvasTexture(c)}
  TEX={
   glow:mk((g,S,h)=>{const r=g.createRadialGradient(h,h,0,h,h,h);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.22,'rgba(255,255,255,.6)');r.addColorStop(.55,'rgba(255,255,255,.16)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,S,S)}),
   star:mk((g,S,h)=>{
    const r=g.createRadialGradient(h,h,0,h,h,h*.42);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,S,S)
    for(const a of [0,Math.PI/2,Math.PI/4,-Math.PI/4]){const long=a%(Math.PI/2)===0;g.save();g.translate(h,h);g.rotate(a);const L=long?h:h*.55,w=long?h*.1:h*.06
     const lg=g.createLinearGradient(-L,0,L,0);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(.5,'rgba(255,255,255,1)');lg.addColorStop(1,'rgba(255,255,255,0)')
     g.fillStyle=lg;g.beginPath();g.ellipse(0,0,L,w,0,0,Math.PI*2);g.fill();g.restore()}
   }),
   ring:mk((g,S,h)=>{const r=g.createRadialGradient(h,h,h*.5,h,h,h);r.addColorStop(0,'rgba(255,255,255,0)');r.addColorStop(.55,'rgba(255,255,255,.15)');r.addColorStop(.72,'rgba(255,255,255,1)');r.addColorStop(.8,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,S,S)},256),
   rays:mk((g,S,h)=>{g.translate(h,h);for(let k=0;k<16;k++){g.rotate(Math.PI/8);const w=k%2?h*.05:h*.09,L=k%2?h*.7:h
     const lg=g.createLinearGradient(0,0,0,-L);lg.addColorStop(0,'rgba(255,255,255,.9)');lg.addColorStop(1,'rgba(255,255,255,0)')
     g.fillStyle=lg;g.beginPath();g.moveTo(-w,0);g.lineTo(0,-L);g.lineTo(w,0);g.fill()}},256),
   column:mk((g,S)=>{const lg=g.createLinearGradient(0,S,0,0);lg.addColorStop(0,'rgba(255,255,255,.95)');lg.addColorStop(.35,'rgba(255,255,255,.35)');lg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=lg;g.fillRect(0,0,S,S)},64),
   rune:mk((g,S,h)=>{g.translate(h,h);g.strokeStyle='rgba(255,255,255,1)';g.lineWidth=S*.018
     for(const r of [.92,.74]){g.beginPath();g.arc(0,0,h*r,0,Math.PI*2);g.stroke()}
     for(let k=0;k<12;k++){g.save();g.rotate(k*Math.PI/6);g.beginPath();g.moveTo(0,-h*.74);g.lineTo(h*.06,-h*.83);g.lineTo(0,-h*.92);g.lineTo(-h*.06,-h*.83);g.closePath();g.stroke();g.restore()}
     g.lineWidth=S*.01;for(let k=0;k<6;k++){g.save();g.rotate(k*Math.PI/3);g.beginPath();g.moveTo(0,-h*.6);g.lineTo(h*.52,h*.3);g.stroke();g.restore()}},256)
  }
  return TEX
 }
 const add=THREE.AdditiveBlending,normal=THREE.NormalBlending
 function sprite(map,color,opacity,size,blend){
  const m=new THREE.SpriteMaterial({map,color,transparent:true,opacity,depthWrite:false,blending:blend||add})
  const s=new THREE.Sprite(m);s.scale.set(size,size,size);s.userData.o=opacity;return s
 }
 function flat(map,color,opacity,size,y,blend){
  const m=new THREE.MeshBasicMaterial({map,color,transparent:true,opacity,depthWrite:false,blending:blend||add,side:THREE.DoubleSide})
  const p=new THREE.Mesh(new THREE.PlaneGeometry(size,size),m);p.rotation.x=-Math.PI/2;p.position.y=y||.02;p.userData.o=opacity;p.renderOrder=2;return p
 }
 // 只算模型本身的大小（光芒、光環不算），鏡頭和縮圖才不會被光撐大
 function box(obj){
  obj.updateMatrixWorld(true)
  const out=new THREE.Box3(),walk=o=>{if(o.userData&&(o.userData.fx||o.userData.fxShell))return;if(o.isMesh&&o.geometry){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);if(!b.isEmpty())out.union(b)}for(const c of o.children)walk(c)}
  walk(obj);if(out.isEmpty())out.setFromObject(obj);return out
 }
 function bounds(obj,host){
  obj.updateMatrixWorld(true);host.updateMatrixWorld(true)
  const bb=box(obj);if(bb.isEmpty())return null
  const sp=bb.getBoundingSphere(new THREE.Sphere()),c=host.worldToLocal(sp.center.clone()),ws=host.getWorldScale(new THREE.Vector3())
  return {c,r:Math.max(.04,sp.radius/(ws.x||1))}
 }
 // ── 光殼：同一個節點底下的網格合成一個，往外長一點點，越靠邊越亮（每個節點只多一次繪製）
 const SHELLS={}
 function shellMat(L,alpha,grow,power){
  power=power||1.5
  const key=L+'|'+alpha+'|'+grow+'|'+power
  if(SHELLS[key])return SHELLS[key]
  const m=new THREE.ShaderMaterial({
   uniforms:{color:{value:new THREE.Color(COL[L])},alpha:{value:alpha},grow:{value:grow},power:{value:power}},
   vertexShader:'uniform float grow;varying float vF;void main(){vec3 p=position+normal*grow;vec4 mv=modelViewMatrix*vec4(p,1.0);vec3 n=normalize(normalMatrix*normal);vF=1.0-abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform vec3 color;uniform float alpha,power;varying float vF;void main(){float a=clamp(pow(vF,power)*alpha,0.0,1.0);gl_FragColor=vec4(mix(color,vec3(1.0),pow(vF,5.0)*.45),a);}',
   transparent:true,depthWrite:false,blending:normal})
  m.userData.base=alpha;SHELLS[key]=m;return m
 }
 function mergeGeos(list){
  let nv=0,ni=0
  for(const {g} of list){const n=g.attributes.position.count;nv+=n;ni+=g.index?g.index.count:n}
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni)
  const v=new THREE.Vector3(),nm=new THREE.Matrix3();let vo=0,io=0
  for(const {g,m} of list){
   const P=g.attributes.position,N=g.attributes.normal;nm.getNormalMatrix(m)
   for(let i=0;i<P.count;i++){const j=(vo+i)*3
    v.fromBufferAttribute(P,i).applyMatrix4(m);pos[j]=v.x;pos[j+1]=v.y;pos[j+2]=v.z
    v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor[j]=v.x;nor[j+1]=v.y;nor[j+2]=v.z}
   if(g.index){const I=g.index.array;for(let i=0;i<I.length;i++)idx[io+i]=I[i]+vo;io+=I.length}
   else{for(let i=0;i<P.count;i++)idx[io+i]=vo+i;io+=P.count}
   vo+=P.count
  }
  const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('normal',new THREE.BufferAttribute(nor,3))
  out.setIndex(new THREE.BufferAttribute(idx,1));out.computeBoundingSphere();return out
 }
 const SKIP=/^(eye[LR]|eyesHappy|mouthIdle|mouthCheer)$/
 function shells(root,L,alpha,grow,power,scale){
  const groups=new Map()
  const walk=o=>{
   for(const c of o.children){
    if(c.userData&&(c.userData.fx||c.userData.fxShell))continue
    if(SKIP.test(c.name||''))continue
    if(c.isMesh&&c.geometry&&c.geometry.attributes.normal&&c.geometry.attributes.position&&!(c.material&&c.material.transparent)){
     let a=groups.get(o);if(!a)groups.set(o,a=[]);c.updateMatrix();a.push({g:c.geometry,m:c.matrix.clone()})}
    walk(c)
   }
  }
  walk(root)
  const out=[]
  for(const [parent,list] of groups){const k=scale?scale(parent):1;if(!(k>0))continue;const s=new THREE.Mesh(mergeGeos(list),shellMat(L,Math.round(alpha*k*100)/100,grow,power));s.userData.fxShell=true;s.renderOrder=4;s.raycast=()=>{};parent.add(s);out.push(s)}
  return out
 }
 const ITEMA=[0,0,.7,.85,.95,1.05],BODYA=[0,0,.32,.42,.52,.64],SPARK=[0,0,4,6,8,11]
 // 一件道具的光
 function item(obj,level,anims,host,few,head){
  if(!(level>=2)||!obj)return null
  host=host||obj;const b=bounds(obj,host);if(!b)return null
  tex();const L=Math.min(5,level),R=Math.min(b.r,.5),g=new THREE.Group();g.name='gearfx';g.position.copy(b.c);g.userData.keep=true;g.userData.fx=true
  shells(obj,L,ITEMA[L],.012+.003*L)
  host.add(g)
  // 戴在頭上的道具：不放大光暈和光圈，免得蓋住臉
  const core=sprite(TEX.glow,COL[L],head?0:[0,0,.18,.24,.3,.38][L],R*(L>=5?2.3:1.9));g.add(core)
  const spin=new THREE.Group();g.add(spin)
  const n=Math.max(2,Math.round(SPARK[L]*(few||1))),stars=[]
  for(let k=0;k<n;k++){
   const u=(k+.5)/n,phi=Math.acos(1-2*u),th=k*2.39996,rr=R*(1+.3*((k*37)%10)/10)
   const s=sprite(TEX.star,k%3?COL[L]:HOT[L],1,R*(.3+.18*((k*53)%10)/10)+.04)
   s.position.set(Math.sin(phi)*Math.cos(th)*rr,Math.cos(phi)*rr*.8,Math.sin(phi)*Math.sin(th)*rr);s.userData.ph=k*1.7;spin.add(s);stars.push(s)
  }
  let ring=null,rays=null
  if(L>=4&&!head){ring=sprite(TEX.ring,COL[L],.38,R*2,normal);g.add(ring)}
  if(L>=5){rays=sprite(TEX.rays,HOT[L],head?.2:.34,R*3,add);if(head)rays.position.set(0,R*.3,-R*.6);g.add(rays)}
  anims&&anims.push(t=>{
   core.material.opacity=core.userData.o*(.82+.18*Math.sin(t*3.1))
   spin.rotation.y=t*(.5+L*.12)
   for(const s of stars){const q=Math.max(0,Math.sin(t*(2.2+L*.3)+s.userData.ph));s.material.opacity=.2+.8*q;const z=s.userData.z||(s.userData.z=s.scale.x);s.scale.setScalar(z*(.5+.6*q))}
   if(ring){ring.material.rotation=t*.6;ring.material.opacity=.28+.12*Math.sin(t*2)}
   if(rays){rays.material.rotation=-t*.35;rays.material.opacity=.26+.12*Math.sin(t*2.6)}
  })
  return g
 }
 // 會動的夥伴（飄、繞圈、上下跳）：光跟著會動的那一層走；繞圈的螢火蟲每一隻各自發光
 const MOVE=/^(bob|hover|orbit|sway|flap|spin|tail|pulse|flicker)/
 const verts=o=>{let k=0;o.traverse(m=>{if(m.isMesh&&m.geometry&&m.geometry.attributes.position)k+=m.geometry.attributes.position.count});return k}
 function auto(obj,level,anims,head){
  if(!obj)return
  const total=verts(obj);let best=null,bn=0
  for(const c of obj.children){if(!MOVE.test(c.name||''))continue;const k=verts(c);if(k>bn){bn=k;best=c}}
  const h=best&&bn>total*.55?best:obj
  if(h!==obj&&/^orbit/.test(h.name)){for(const c of [...h.children])if(verts(c))item(c,level,anims,c,.4);return}
  item(h,level,anims,h,1,head)
 }
 // 角色全身的發光邊（在裝上道具之前呼叫，道具另外發光）
 // 頭上的發光邊淡一點，臉才看得清楚
 function body(K,level){if(level>=2)shells(K,Math.min(5,level),BODYA[Math.min(5,level)],.016,2.3,p=>p.name==='head'?.35:/^(hair|hat)/.test(p.name)?.75:1)}
 // 角色腳下：光環、符文圈、往上飄的光點；Lv.3 起有光柱，Lv.5 有大放射光
 function hero(K,level,anims,count){
  if(!(level>=2))return null
  tex();const L=Math.min(5,level),g=new THREE.Group();g.name='herofx';g.userData.keep=true;g.userData.fx=true;K.add(g)
  const k=Math.min(1,.6+.12*(count||1))
  const disc=flat(TEX.glow,COL[L],.3*k,2);g.add(disc)
  const ring=flat(TEX.ring,COL[L],.85*k,1.72,.03,normal);g.add(ring)
  const rune=L>=3?flat(TEX.rune,COL[L],.6*k,1.38,.035,normal):null;if(rune)g.add(rune)
  const back=sprite(TEX.glow,COL[L],(.06+.03*L)*k,2.4);back.position.set(0,1.05,-.4);g.add(back)
  let col=null
  if(L>=3){
   const m=new THREE.MeshBasicMaterial({map:TEX.column,color:COL[L],transparent:true,opacity:[0,0,0,.14,.2,.28][L]*k,depthWrite:false,blending:add,side:THREE.DoubleSide})
   col=new THREE.Mesh(new THREE.CylinderGeometry(.8,.84,2.1,32,1,true),m);col.position.y=1.05;col.userData.o=m.opacity;col.renderOrder=3;g.add(col)
  }
  let rays=null
  if(L>=5){rays=sprite(TEX.rays,HOT[L],.3,3.1);rays.position.set(0,1.05,-.45);g.add(rays)}
  const motes=[]
  for(let i=0;i<[0,0,5,7,9,12][L];i++){
   const s=sprite(i%2?TEX.star:TEX.glow,i%3?COL[L]:HOT[L],1,.08+.04*(i%3));const a=i*2.39996,r=.52+.26*((i*7)%5)/5
   s.userData.a=a;s.userData.r=r;s.userData.ph=(i*.37)%1;g.add(s);motes.push(s)
  }
  anims&&anims.push(t=>{
   ring.material.opacity=ring.userData.o*(.75+.25*Math.sin(t*2.4));ring.rotation.z=t*.4
   disc.material.opacity=disc.userData.o*(.8+.2*Math.sin(t*1.7))
   if(rune){rune.rotation.z=-t*.5;rune.material.opacity=rune.userData.o*(.7+.3*Math.sin(t*3))}
   if(col)col.material.opacity=col.userData.o*(.75+.25*Math.sin(t*1.9))
   if(rays){rays.material.rotation=t*.25;rays.material.opacity=.22+.1*Math.sin(t*2.2)}
   back.material.opacity=back.userData.o*(.8+.2*Math.sin(t*1.3))
   for(const s of motes){const f=(t*(.22+.05*L)+s.userData.ph)%1,a=s.userData.a+t*.6;s.position.set(Math.cos(a)*s.userData.r,.05+f*1.9,Math.sin(a)*s.userData.r);s.material.opacity=Math.sin(f*Math.PI)}
  })
  return g
 }
 // 光殼一起呼吸
 function pulse(anims){anims&&anims.push(t=>{for(const key in SHELLS){const m=SHELLS[key];m.uniforms.alpha.value=m.userData.base*(.75+.25*Math.sin(t*2.6+key.length))}})}
 // 強化成功的瞬間（只在動畫跑起來時出現，縮圖不會拍到）
 let fresh=null
 const mark=(id,level)=>{fresh={id,level,t:Date.now()}}
 const isFresh=id=>!!(fresh&&fresh.id===id&&Date.now()-fresh.t<2500)
 function burst(obj,level,anims,host){
  if(!anims||!obj)return
  host=host||obj;const b=bounds(obj,host);if(!b)return
  tex();const L=Math.max(2,Math.min(5,level)),R=Math.min(b.r,.6),g=new THREE.Group();g.position.copy(b.c);g.visible=false;g.userData.keep=true;g.userData.fx=true;host.add(g)
  const flash=sprite(TEX.glow,0xFFFFFF,1,R*2);g.add(flash)
  const wave=sprite(TEX.ring,COL[L],1,R*2,normal);g.add(wave)
  const parts=[]
  for(let k=0;k<18;k++){const s=sprite(TEX.star,k%2?COL[L]:HOT[L],1,R*.6);const a=k*2.39996,e=(k%6)/6-.4;s.userData.d=new THREE.Vector3(Math.cos(a)*Math.cos(e),Math.sin(e)+.3,Math.sin(a)*Math.cos(e));g.add(s);parts.push(s)}
  let t0=null
  anims.push(t=>{
   if(t0===null)t0=t;const f=(t-t0)/1.6
   if(f>1){g.visible=false;return}
   g.visible=true
   flash.material.opacity=Math.max(0,1-f*3);flash.scale.setScalar(R*(2+f*4))
   wave.material.opacity=Math.max(0,1-f);wave.scale.setScalar(R*(2+f*9))
   for(const s of parts){s.position.copy(s.userData.d).multiplyScalar(R*(.5+f*4));s.material.opacity=Math.max(0,1-f*1.2)}
  })
 }
 return {COL,item,auto,hero,body,burst,mark,isFresh,tex,box,pulse,shells}
})()
