'use strict'
// 島嶼小公民探險隊：Blender 模型（models-data.js 由 Blender 匯出）
// 第 3 版：位置 12 位元、法線 9 位元（八面體編碼）、陰影 6 位元、臉的顏色 6 位元，全部是差分整數；索引也是差分。
// 名稱規則：spinX/spinY/spinZ/bob/sway/flap/pulse/flicker/orbit/hover:… 會動；@N、@N-M 表示強化等級 N（到 M）才出現。
const JDM=(()=>{
 const Q=4095,QN=511,GEO=new Map()
 let D=null,ok=false
 // Apps Script 版的模型資料從 GitHub 載入：載到之後呼叫 reload()，遊戲再把角色重畫一次
 function load(){D=window.JD_MODELS||null;ok=!!(D&&D.v===3&&D.models&&window.THREE);GEO.clear();if(ok)mix(window.JD_MODELS_DEMON)}
 // 惡魔島的模型是另一個檔案，需要時才載入：把材質和模型接到原本的資料後面
 function mix(E){if(!E||E.v!==3||E.mixed)return;const off=D.mats.length;for(const m of E.mats)D.mats.push(m);for(const k in E.models){const q=E.models[k];for(const n of q.nodes)for(const p of n.prims)p.m+=off;D.models[k]=q}E.mixed=true}
 const has=name=>ok&&!!D.models[name]
 load()
 function reload(){const was=ok,had=has('demon_isle');load();if(ok&&!was&&typeof window.onJDModels==='function')try{window.onJDModels()}catch(e){}
  if(!had&&has('demon_isle')&&typeof window.onJDDemon==='function')try{window.onJDDemon()}catch(e){}}
 // 強化外觀：Lv.2 金砂、Lv.3 碧浪、Lv.4 紫晶、Lv.5 日冕
 const GEM=[0,0x9FB4C0,0x9FB4C0,0x3FD9EA,0xB37BFF,0xFFB347]
 // 金邊：Lv.2 金、Lv.3 金帶藍光、Lv.4 金帶紫光、Lv.5 發亮的日冕金
 const TRIM=[0,0,0xF0BE4A,0xF3C75A,0xF0C45E,0xFFD36B],TRIMGLOW=[0,0,0x8A5A10,0x1E8FA8,0x7A3FC0,0xFF9E2C]
 function decode(p){
  const n=p.v.length/3,pos=new Float32Array(n*3),b=p.b
  let x=0,y=0,z=0
  // 先全部 x、再全部 y、再全部 z，各自差分
  for(let i=0;i<n;i++){x+=p.v[i];y+=p.v[n+i];z+=p.v[2*n+i];pos[3*i]=b[0]+x/Q*b[3];pos[3*i+1]=b[1]+y/Q*b[4];pos[3*i+2]=b[2]+z/Q*b[5]}
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.BufferAttribute(pos,3))
  if(p.i){const m=p.i.length,idx=n>65535?new Uint32Array(m):new Uint16Array(m);let k=0;for(let i=0;i<m;i++){k+=p.i[i];idx[i]=k}g.setIndex(new THREE.BufferAttribute(idx,1))}
  if(p.n){
   // 法線由 Blender 的曲面算好，面數少也很圓滑
   const nor=new Float32Array(n*3);let u=0,v=0
   for(let i=0;i<n;i++){
    u+=p.n[i];v+=p.n[n+i]
    let nx=u/QN*2-1,ny=v/QN*2-1;const nz=1-Math.abs(nx)-Math.abs(ny)
    if(nz<0){const t=nx;nx=(1-Math.abs(ny))*(nx>=0?1:-1);ny=(1-Math.abs(t))*(ny>=0?1:-1)}
    const l=Math.hypot(nx,ny,nz)||1;nor[3*i]=nx/l;nor[3*i+1]=ny/l;nor[3*i+2]=nz/l
   }
   g.setAttribute('normal',new THREE.BufferAttribute(nor,3))
  }else g.computeVertexNormals()
  if(p.a||p.c){
   const col=new Float32Array(n*3);let a=0,r=0,gg=0,bb=0
   for(let i=0;i<n;i++){
    let v=1;if(p.a){a+=p.a[i];v=.5+.5*Math.pow(Math.max(0,Math.min(1,a/63)),.85)}
    if(p.c){r+=p.c[i];gg+=p.c[n+i];bb+=p.c[2*n+i];col[3*i]=r/63*v;col[3*i+1]=gg/63*v;col[3*i+2]=bb/63*v}
    else col[3*i]=col[3*i+1]=col[3*i+2]=v
   }
   g.setAttribute('color',new THREE.BufferAttribute(col,3))
  }
  g.computeBoundingSphere()
  return g
 }
 // 公仔質感：柔和的亮部（不會過曝變黃）、邊緣淡淡的光、金屬有假的天空反射
 const TOY=`
  {
   vec3 V=normalize(vViewPosition),N=normalize(normal),U=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);
   float fr=pow(1.-clamp(dot(N,V),0.,1.),3.);
   vec3 c=gl_FragColor.rgb+diffuseColor.rgb*fr*.22;
   if(metalnessFactor>.2){vec3 R=reflect(-V,N);float s=dot(R,U);c+=diffuseColor.rgb*metalnessFactor*(1.15*smoothstep(-.35,.75,s)+.28)+vec3(1.,.93,.75)*pow(clamp(s*.72+R.z*.5,0.,1.),14.)*.55;}
   c*=vec3(.985,1.,1.06);
   float m=max(c.r,max(c.g,c.b)),t=m<.72?m:.72+.28*(1.-exp(-(m-.72)*2.6));
   c=mix(c*(t/max(m,1e-4)),vec3(t),smoothstep(.95,2.3,m)*.5);
   c*=pow(max(max(c.r,max(c.g,c.b)),1e-4),.2);gl_FragColor.rgb=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.88);
  }`
 const toyShader=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <tonemapping_fragment>',TOY)}
 // 光暈（role=glow）：越靠近邊緣越透明，看起來是一團柔柔的光，不是一顆有邊的球
 const softShader=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <tonemapping_fragment>','{float q=clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);gl_FragColor.a*=q*q*1.7;}')}
 function toy(m,k){if(m.isMeshStandardMaterial&&!m.userData.toy){m.userData.toy=true;m.onBeforeCompile=k===2?softShader:toyShader}return m}
 function material(i,level,ao,own){
  const d=D.mats[i];let c=own?0xFFFFFF:d.c
  const o={roughness:d.r,metalness:d.m}
  if(d.e!=null){o.emissive=d.e;o.emissiveIntensity=d.ek}
  if(d.o!=null&&d.o<1){o.transparent=true;o.opacity=d.o;o.depthWrite=false}
  if(d.ds)o.side=THREE.DoubleSide
  if(d.flat)o.flatShading=true
  if(d.m>.4){o.metalness=.5;o.roughness=.34}
  if(d.role==='trim'&&level>=2){c=TRIM[level];o.metalness=.5;o.roughness=.28;o.emissive=TRIMGLOW[level];o.emissiveIntensity=level>=5?.55:level>=4?.32:level>=3?.2:.08}
  if(d.role==='gem'){if(level>=3)c=GEM[level];o.emissive=d.e!=null&&level<3?d.e:c;o.emissiveIntensity=level>=5?1.1:level>=4?.75:level>=3?.55:d.e!=null?d.ek:.06;o.roughness=.14;o.metalness=.15}
  if(d.role==='glow'||d.role==='aura'){o.transparent=true;o.blending=THREE.AdditiveBlending;o.depthWrite=false;o.opacity=d.o==null?.35:d.o;if(d.role==='aura')c=level>=5?0xFFB347:c}
  if(ao&&!o.transparent)o.vertexColors=true
  o.toy=d.role==='glow'?2:1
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
    const mesh=new THREE.Mesh(geo,material(p.m,level,!!(p.a||p.c),!!p.c))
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
 return {get ok(){return ok},has,build,animate,decode,reload,toy}
})()
