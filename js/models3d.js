'use strict'
// 島嶼小公民探險隊：Blender 模型（models-data.js 由 Blender 匯出）
// 位置是 12 位元量化後的差分整數（x、y、z 分三段），索引也是差分；法線在這裡算。
// 名稱規則：spinX/spinY/spinZ/bob/sway/flap/pulse/flicker/orbit/hover:… 會動；@N、@N-M 表示強化等級 N（到 M）才出現。
const JDM=(()=>{
 const Q=4095,GEO=new Map()
 let D=null,ok=false
 // Apps Script 版的模型資料從 GitHub 載入：載到之後呼叫 reload()，遊戲再把角色重畫一次
 function load(){D=window.JD_MODELS||null;ok=!!(D&&D.v===2&&D.models&&window.THREE);GEO.clear()}
 load()
 function reload(){const was=ok;load();if(ok&&!was&&typeof window.onJDModels==='function')try{window.onJDModels()}catch(e){}}
 const has=name=>ok&&!!D.models[name]
 // 強化外觀：Lv.2 金砂、Lv.3 碧浪、Lv.4 紫晶、Lv.5 日冕
 const GEM=[0,0x9FB4C0,0x9FB4C0,0x3FD9EA,0xB37BFF,0xFFB347]
 // 金邊：Lv.2 金、Lv.3 金帶藍光、Lv.4 金帶紫光、Lv.5 發亮的日冕金
 const TRIM=[0,0,0xF0BE4A,0xF3C75A,0xF0C45E,0xFFD36B],TRIMGLOW=[0,0,0x8A5A10,0x1E8FA8,0x7A3FC0,0xFF9E2C]
 function decode(p){
  const n=p.v.length/3,pos=new Float32Array(n*3),b=p.b
  let x=0,y=0,z=0
  // 第 2 版：先全部 x、再全部 y、再全部 z，各自差分
  for(let i=0;i<n;i++){x+=p.v[i];y+=p.v[n+i];z+=p.v[2*n+i];pos[3*i]=b[0]+x/Q*b[3];pos[3*i+1]=b[1]+y/Q*b[4];pos[3*i+2]=b[2]+z/Q*b[5]}
  const m=p.i.length,idx=n>65535?new Uint32Array(m):new Uint16Array(m)
  let k=0;for(let i=0;i<m;i++){k+=p.i[i];idx[i]=k}
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.BufferAttribute(pos,3))
  g.setIndex(new THREE.BufferAttribute(idx,1))
  if(p.a){
   const col=new Float32Array(n*3);let a=0
   for(let i=0;i<n;i++){a+=p.a[i];const v=.46+.54*Math.pow(Math.max(0,Math.min(1,a/63)),.85);col[3*i]=col[3*i+1]=col[3*i+2]=v}
   g.setAttribute('color',new THREE.BufferAttribute(col,3))
  }
  g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
 function material(i,level,ao){
  const d=D.mats[i];let c=d.c
  const o={roughness:d.r,metalness:d.m}
  if(d.e!=null){o.emissive=d.e;o.emissiveIntensity=d.ek}
  if(d.o!=null&&d.o<1){o.transparent=true;o.opacity=d.o;o.depthWrite=false}
  if(d.ds)o.side=THREE.DoubleSide
  if(d.flat)o.flatShading=true
  if(d.role==='trim'&&level>=2){c=TRIM[level];o.metalness=.6;o.roughness=.28;o.emissive=TRIMGLOW[level];o.emissiveIntensity=level>=5?.55:level>=4?.32:level>=3?.2:.08}
  if(d.role==='gem'){if(level>=3)c=GEM[level];o.emissive=d.e!=null&&level<3?d.e:c;o.emissiveIntensity=level>=5?1.1:level>=4?.75:level>=3?.55:d.e!=null?d.ek:.06;o.roughness=.14;o.metalness=.15}
  if(d.role==='glow'||d.role==='aura'){o.transparent=true;o.blending=THREE.AdditiveBlending;o.depthWrite=false;o.opacity=d.o==null?.35:d.o;if(d.role==='aura')c=level>=5?0xFFB347:c}
  if(ao&&!o.transparent)o.vertexColors=true
  return M(c,o)
 }
 const tierRe=/@(\d)(?:-(\d))?/
 function tierOk(name,level){const t=tierRe.exec(name);return !t||level>=+t[1]&&level<=(t[2]?+t[2]:5)}
 function build(name,opts){
  if(!has(name))return null
  opts=opts||{};const level=opts.level||1,mdl=D.models[name],all=[],nodes={},anims=[],hide=opts.hide||null
  mdl.nodes.forEach((n,i)=>{
   const g=new THREE.Group();g.name=n.n;g.position.set(n.t[0],n.t[1],n.t[2]);g.quaternion.set(n.q[0],n.q[1],n.q[2],n.q[3])
   all[i]=g;if(!nodes[n.n])nodes[n.n]=g
   const parent=n.p>=0?all[n.p]:null
   g.userData.off=!tierOk(n.n,level)||!!(parent&&parent.userData.off)
   if(parent)parent.add(g)
   if(g.userData.off){g.visible=false;return}
   n.prims.forEach((p,j)=>{
    if(p.tier&&!(level>=p.tier[0]&&level<=p.tier[1]))return
    // 換裝：被裝備換掉的部位（neck、torso、sleeves、legs）不建立
    if(hide&&p.tag&&hide.has(p.tag.slice(0,p.tag.indexOf(':'))))return
    const key=name+'|'+i+'|'+j
    let geo=GEO.get(key);if(!geo){geo=decode(p);GEO.set(key,geo)}
    const mesh=new THREE.Mesh(geo,material(p.m,level,!!p.a))
    mesh.castShadow=!(mesh.material.transparent);mesh.receiveShadow=true
    if(p.tag)mesh.name=p.tag
    g.add(mesh)
   })
  })
  // 沒有出現的強化零件整個拿掉，免得合併網格時被算進去
  for(const g of all)if(g.userData.off&&g.parent&&!g.parent.userData.off)g.parent.remove(g)
  return {root:all[0],nodes,all,level}
 }
 // 名稱裡的動作：Blender 的 Z 軸（朝上）＝ three.js 的 Y 軸
 const AX={X:'x',Y:'z',Z:'y'}
 function animate(B,anims){
  if(!B)return
  B.all.forEach((g,k)=>{
   if(!g.parent&&k)return
   const m=/^(spin[XYZ]|bob|sway|flap[LR]?|pulse|flicker|orbit|hover|tail)(?:[:]([^~@]*))?(?:~([\d.]+))?/.exec(g.name)
   if(!m)return
   g.userData.keep=true
   const kind=m[1],sp=m[3]?+m[3]:null,base=g.rotation.clone(),p0=g.position.clone(),s0=g.scale.clone(),ph=k*.7
   if(kind.startsWith('spin')){const ax=AX[kind[4]],v=sp||3,b=base[ax];anims.push(t=>{g.rotation[ax]=b+t*v})}
   else if(kind==='bob')anims.push(t=>{g.position.y=p0.y+Math.sin(t*(sp||2.2)+ph)*.025})
   else if(kind==='hover')anims.push(t=>{g.position.y=p0.y+Math.sin(t*(sp||1.8)+ph)*.04;g.rotation.y=base.y+Math.sin(t*.7+ph)*.25})
   else if(kind==='sway')anims.push(t=>{g.rotation.z=base.z+Math.sin(t*(sp||1.6)+ph)*.14})
   else if(kind==='tail')anims.push(t=>{g.rotation.x=base.x+Math.sin(t*(sp||3)+ph)*.16;g.rotation.z=base.z+Math.sin(t*(sp||3)*.7+ph)*.1})
   else if(kind.startsWith('flap')){const s=kind==='flapL'?-1:1;anims.push(t=>{g.rotation.z=base.z+s*Math.sin(t*(sp||5))*.35})}
   else if(kind==='pulse')anims.push(t=>{const q=1+Math.sin(t*(sp||2.4)+ph)*.1;g.scale.set(s0.x*q,s0.y*q,s0.z*q)})
   else if(kind==='flicker')anims.push(t=>{const q=1+Math.sin(t*9+ph)*.08+Math.sin(t*13)*.05;g.scale.set(s0.x,s0.y*q,s0.z)})
   else if(kind==='orbit')anims.push(t=>{g.rotation.y=base.y+t*(sp||1.2)})
  })
 }
 return {get ok(){return ok},has,build,animate,decode,reload}
})()
