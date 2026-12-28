'use strict'
const Isles=(()=>{
 const gold=()=>M(0xf5b73d,{metalness:.37,roughness:.32}),enamel=()=>M(0x10556a,{roughness:.33})
 function ring(p,r,d,m,x,y,z){const s=T3.tor(p,r,d,m,x,y,z);s.rotation.x=Math.PI/2;return s}
 function medallion(g,z){
  ring(g,.421,.028,gold(),0,.151,0);ring(g,.295,.018,0xffd771,0,.197,0)
  T3.cyl(g,.48,.54,.065,enamel(),0,.024,0,24)
  for(let i=0;i<8;i++){let a=i*Math.PI/4;T3.sph(g,.023,0xfff0ac,.379*Math.cos(a),.174,.379*Math.sin(a),6,4)}
 }
 function plinth(g,i,key){
  details(g,key)
  T3.cyl(g,.414,.44,.036,0x794528,0,.005,0,20)
  T3.cyl(g,.404,.41,.022,0xffd980,0,.026,0,20)
  T3.cyl(g,.385,.39,.018,ZONE3[LEVELS[i]?.z||0],0,.042,0,20)
 }

 function jewel(g,mat){
  const p=new THREE.Group();g.add(p);p.position.set(0,.76,0)
  const crystal=mk(geo('prismJewel',()=>{
   const points=[new THREE.Vector2(0,-.246),new THREE.Vector2(.182,0),new THREE.Vector2(.121,.106),new THREE.Vector2(.06,.134),new THREE.Vector2(0,.135)]
   const geo=new THREE.LatheGeometry(points,8).toNonIndexed();geo.computeVertexNormals();return geo
  }),mat,0,0,0,p)
  crystal.scale.y=1.08
  ring(p,.18,.01,gold(),0,0,0)
  T3.sph(p,.031,0xfff8c1,-.064,.092,.112,7,4)
  return p
 }
 function ship(g,c){
  const warm=0xe9b464
  for(const s of [-1,1]){
   T3.box(g,.776,.018,.018,0xffefcc,-.01,.118,.15*s)
   for(let i=0;i<3;i++)T3.cyl(g,.026,.026,.024,0x163d58,-.25+.15*i,.055,.146*s,10).rotation.x=Math.PI/2
   T3.box(g,.178,.02,.17,0x954625,-.22,.252,0)
   T3.box(g,.102,.043,.01,0x26566e,-.224,.21,.071*s)
   const trail=blob(g,.045,M(0xe7ffff,{opacity:.77,transparent:true,depthWrite:false}),-.43,-.005,s*.148,6,.32,.6)
   trail.rotation.y=s*.26;trail.castShadow=false
  }
  rod(g,[0,.72,0],[.356,.15,0],.009,0xc78948)
  T3.box(g,.18,.095,.016,0xec6141,-.09,.79,0)
  T3.sph(g,.025,warm,0,.86,0,8,5)
  const jib=mk(geo('jib',()=>{const s=new THREE.Shape();s.moveTo(-.015,.63);s.lineTo(-.31,.325);s.lineTo(-.015,.294);s.closePath();return new THREE.ShapeGeometry(s)}),M(0xffda8b,{side:THREE.DoubleSide}),0,0,0,g)
  jib.rotation.y=.25
  T3.box(g,.112,.024,.009,c,.123,.355,.005)
  T3.box(g,.38,.018,.018,warm,.201,.18,0)
 }
 function grove(p,G,r,shadow){
  const sets=[[0x1c7854,0x59a93c,0x98cf46],[0x167659,0x45aa64,0x92cc59],[0xb35420,0xe68327,0xffb83e],[0xa34466,0xe87687,0xffb7a6]]
  let j=0
  for(const [u,v,z,s] of G.trees){
   const h=new THREE.Group();p.add(h)
   const size=s*(.95+r()*.28)
   h.position.set(G.wx(u),LAND_Y,G.wz(v));h.scale.setScalar(size);h.rotation.y=r()*6
   shadow(h.position.x,.564,h.position.z,.38*size,.81)
   T3.cyl(h,.041,.079,.54,0x855032,0,.263,0,7)
   const palette=sets[r()<.68?z:1]
   if(j++%4===1){
    for(let a=0;a<3;a++){
      const level=T3.cone(h,.349-.063*a,.532-.065*a,palette[a],0,.479+.197*a,0,9)
      level.rotation.y=a*.35
      T3.cyl(h,.323-.058*a,.243-.041*a,.072,palette[0],0,.185+.225*a,0,9).rotation.y=a*.35
    }
   }else{
    for(let k=0;k<5;k++){
     let a=k*2.399
     const bud=mk(geo('puffLeaves',()=>new THREE.IcosahedronGeometry(1,1)),M(palette[[0,1,1,1,2][k]],{roughness:.91}),k===4?0:.148*Math.sin(a),.414+.079*k,k===4?0:.148*Math.cos(a),h)
     bud.rotation.y=a
     bud.scale.set(.215+.015*k,.227+.012*k,.215+.008*k)
    }
    if(j%3===0)for(let m=0;m<4;m++)T3.sph(h,.048,0xffad24,.31*Math.sin(1.5*m),.552+.04*(m%2),.31*Math.cos(1.5*m),7,5)
   }
  }
 }
 function coastLife(p,G,r){
  // The sea-facing point on each main isle is a natural place for a landing.
  for(const [z,zone] of G.zones.entries()){
   const part=zone.parts.reduce((a,b)=>a.pts.length>b.pts.length?a:b)
   const coords=part.pts
   let furthest=null,dist=0
   for(const [x,y] of coords){
    const d=Math.hypot(x-500,y-320)
    if(d<dist||G.nodes.some(([a,b])=>Math.hypot(x-a,y-b)<32))continue
    dist=d;furthest=[x,y]
   }
   if(furthest){
    const [x,y]=furthest
    const jetty=new THREE.Group();jetty.position.set(G.wx(x),0,G.wz(y));jetty.rotation.y=Math.atan2(x-500,y-320);p.add(jetty)
    for(let i=0;i<11;i++){
     const plank=T3.box(jetty,.55,.056,.126,i%2?0xbc743e:0xdf9c55,0,.355,-.08+i*.132)
     plank.rotation.z=(r()-.5)*.032
     if(i%3===1)for(const s of [-1,1]){
      const xx=s*.241,zz=-.08+i*.132
      T3.cyl(jetty,.043,.049,.56,0x724026,xx,.232,zz,7)
      T3.cyl(jetty,.049,.049,.05,0xf7d28f,xx,.44,zz,7)
      T3.cyl(jetty,.05,.05,.02,0xbc804b,xx,.51,zz,7)
     }
    }
    for(let i=0;i<3;i++)T3.box(jetty,.55,.075,.103,0x96633b,0,.525-.07*i,-.31+i*.104)
    for(const s of [-1,1])for(let k=0;k<3;k++)rod(jetty,[s*.24,.462,.05+.396*k],[s*.24,.462,.446+.396*k],.012,0xf2c687)
    T3.cyl(jetty,.02,.026,.78,0x673329,.23,.818,1.222,9)
    T3.sph(jetty,.045,0xffda6b,.23,1.24,1.222,9,6)
    T3.box(jetty,.32,.19,.024,ZONE3[z],.385,1.10,1.222)
    T3.box(jetty,.31,.033,.027,0xffdf99,.39,1.135,1.222)
    const belt=T3.tor(jetty,.118,.029,0xec4927,0,.287,1.324)
    for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2])T3.box(jetty,.062,.065,.05,0xfff6d7,.118*Math.sin(a),.287+.118*Math.cos(a),1.326).rotation.z=-a
   }
   for(const piece of zone.parts){
    const outer=offsetPoly(piece.pts,19)
    for(let j=1;j<outer.length;j+=5){
     const [x,y]=outer[j]
     if(G.zoneAt(x,y,0)!==-1||r()>.54)continue
     const rocks=new THREE.Group();rocks.position.set(G.wx(x),.015,G.wz(y));p.add(rocks);rocks.rotation.y=r()*6
     for(let m=0;m<3;m++){
      const size=.066+.071*m
      const pebble=mk(geo('beachBoulder',()=>new THREE.DodecahedronGeometry(1,0)),M([0xa0a892,0x7c8982,0x697877][m],{flatShading:true}),.189*m-.186,.02,.064*Math.sin(5*m),rocks)
      pebble.scale.set(1.26*size,size*(.64+r()*.78),size);pebble.rotation.y=r()*6
     }
     const wash=mk(geo('foamRock',()=>new THREE.TorusGeometry(.29,.024,5,16)),M(0xe2ffff,{transparent:true,opacity:.74,depthWrite:false}),.02,.04,0,rocks)
     wash.rotation.x=Math.PI/2;wash.scale.x=1.52;wash.castShadow=false
    }
   }
  }
 }
 function details(g,key){
  const door=0x784327,mint=0x2c8084,ivory=0xffdd9a,slate=0x235470
  if(key==='paddy'){
   for(const x of [-.52,-.40,-.28,-.18,-.04,.09,.17,.267,.35])for(const z of [-.20,-.09,.109,.213]){
    const height=.065+.023*Math.sin(29*x+20*z)
    T3.cyl(g,.008,.012,height,0x67832a,x,.05+height/2,z,6)
    T3.sph(g,.019,0xf6b724,x+.006,.053+height,z,7,4).scale.set(.86,1.53,.7)
   }
   T3.box(g,.45,.026,.28,door,.55,.261,.13)
   for(const s of [-1,1]){
    T3.box(g,.017,.27,.017,door,.55+.20*s,.131,.203)
    for(let k=0;k<6;k++)rod(g,[.55,.465,-.16+k*.073],[.55+.26*s,.265,-.16+k*.073],.011,0xdc7045)
   }
   T3.box(g,.48,.017,.09,ivory,.55,.02,.213)
   for(let j=0;j<5;j++)T3.cyl(g,.012,.016,.168,door,-.33+.128*j,.081,.31,6)
   for(const y of [.065,.131])T3.box(g,.565,.018,.017,0xcf8949,-.075,y,.31)
  }
  if(['bank','factoryPort','steelMill','consumer'].includes(key)){
   if(key==='bank'){
    for(const x of [-.24,-.08,.08,.24]){
     T3.cyl(g,.045,.045,.024,ivory,x,.427,.17,10)
     T3.cyl(g,.044,.053,.026,0xc39a54,x,.114,.17,10)
    }
    T3.box(g,.097,.219,.021,slate,0,.208,.143)
    T3.box(g,.707,.023,.47,0x457293,0,.47,0)
    T3.cyl(g,.049,.049,.012,0xe6ac38,0,.555,.225,20).rotation.x=Math.PI/2
   }else if(key==='consumer'){
    for(let i=0;i<7;i++){const x=(i-3)*.071;T3.box(g,.071,.023,.116,i%2?ivory:0xe36c42,x,.342,.207).rotation.x=.38;T3.sph(g,.037,i%2?ivory:0xe36c42,x,.314,.258,9,7).scale.z=.42}
    T3.box(g,.243,.023,.022,door,.065,.146,.192)
   }else{
    for(let i=0;i<5;i++)T3.box(g,.074,.076,.016,i%2?slate:mint,i*.102-.207,.228,key==='factoryPort'?.234:.214)
    if(key==='factoryPort')rod(g,[.235,.54,.39],[.235,.28,.39],.008,0x343f49)
    else for(let j=0;j<3;j++)T3.cyl(g,.023,.023,.46,0x9f6240,.43,.221+.046*j,.12,10).rotation.x=Math.PI/2
   }
  }
  if(key==='breakfast'){
   for(let i=0;i<8;i++)T3.box(g,.084,.068,.018,i%2?0xffedd2:0xd44422,-.298+i*.085,.549,.197)
   for(const x of [-.23,.23]){
    T3.cyl(g,.067,.067,.063,0x39261b,x,.093,.167,12).rotation.x=Math.PI/2
    T3.cyl(g,.036,.036,.066,ivory,x,.093,.168,12).rotation.x=Math.PI/2
   }
  }
 }

 function dress(w,G){
  if(w.decor)disposeGroup(w.decor)
  const group=w.decor=new THREE.Group();group.userData.localOnly=true
  const coastGroup=new THREE.Group(),grow=new THREE.Group(),road=new THREE.Group()
  group.add(coastGroup,grow,road);w.root.add(group)
  const r=rnd(G.id.split('').reduce((a,x)=>a*3+x.charCodeAt(0),802)),wx=G.wx,wz=G.wz
  const shadow=(x,y,z,d=1,stretch=1)=>{
   const disk=mk(geo('diskAO',()=>new THREE.CircleGeometry(1,14).rotateX(-Math.PI/2)),M(0x36491c,{transparent:true,opacity:.24,depthWrite:false}),x-.086*d,y,z-.047*d,grow)
   disk.scale.set(d,1,d*stretch);disk.castShadow=false
  }
  grove(grow,G,r,shadow);coastLife(grow,G,r)
  const coast=(pts,a,b,y,c)=>{
   const pa=offsetPoly(pts,a),pb=offsetPoly(pts,b),v=[]
   for(let i=0;i<pts.length;i++){
    const j=(i+1)%pts.length
    for(const t of [pa[i],pa[j],pb[i],pb[i],pa[j],pb[j]])v.push(wx(t[0]),y,wz(t[1]))
   }
   const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geom.computeVertexNormals()
   coastGroup.add(new THREE.Mesh(geom,new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,transparent:true,opacity:c===0xe6fffc?.92:.54,depthWrite:false})))
  }
  for(const zone of G.zones)for(const part of zone.parts){
   coast(part.pts,11,34,.017,0x52e4db);coast(part.pts,11,14,.043,0xe6fffc);coast(part.pts,30,31.4,.039,0xafffff)
   offsetPoly(part.pts,6).forEach(([x,y],j)=>{
    if(j%4!==0||r()>.7)return
    const size=.05+r()*.112
    const rock=mk(geo('beachRock',()=>new THREE.IcosahedronGeometry(1)),M([0x8d7564,0xb09d81,0xffdb9a][j%3],{flatShading:true}),wx(x),.226,wz(y),grow)
    rock.rotation.set(.1,r()*6,r()*.5);rock.scale.set(1.4*size,.7*size,size)
   })
  }
  for(const [u,v,z,s] of G.trees){
   if(r()>.4)continue
   const dx=u+(r()>.5?1:-1)*(13+r()*6),dz=v+(r()-.5)*29
   if(!G.inZone(z,dx,dz,10)||G.featAt(dx,dz,8)||[...G.nodes,...G.props].some(n=>Math.hypot(dx-n[0],dz-n[1])<34))continue
   const stem=new THREE.Group();stem.position.set(wx(dx),LAND_Y,wz(dz));stem.scale.setScalar(.71+r()*.53);grow.add(stem)
   shadow(wx(dx),.565,wz(dz),.24)
   rod(stem,[0,0,0],[.08,.61,.04],.055,0xa76430)
   for(let k=0;k<6;k++){
    const a=k*Math.PI/3+u
    const palm=T3.sph(stem,.16,[0xb3d947,0x239850,0x13855a][k%3],.08+.19*Math.sin(a),.63+k%2*.05,.04+.19*Math.cos(a),7,4)
    palm.rotation.set(.34*(k%2?1:-1),a,0,'YXZ');palm.scale.set(.68,.21,1.82)
   }
   for(const o of [-1,1])T3.sph(stem,.061,0xc2772b,.08+o*.051,.55,.104,7,4)
  }
  for(const [x,y] of G.props)shadow(wx(x),.571,wz(y),.62,.75)
  for(const [x,y] of G.nodes)shadow(wx(x),.574,wz(y),.60,.83)
  G.nodes.forEach(([x,y],i)=>{
   if(!i)return
   const [a,b]=G.nodes[i-1],n=Math.max(3,Math.ceil(Math.hypot(x-a,y-b)/8)),z=LEVELS[i].z
   if(LEVELS[i-1].z!==z)return
   const rot=-Math.atan2(y-b,x-a)
   for(let j=3;j<=n-3;j++){
    const u=a+(x-a)*j/n,v=b+(y-b)*j/n,cx=wx(u),cz=wz(v)
    if(!G.inZone(z,u,v,3)){
     T3.box(road,.16,.058,.49,j%2?0xbd7a3c:0xdc9957,cx,.543,cz).rotation.y=rot
     if(j%4===0)for(const q of [-1,1]){
      const xx=cx+q*.225*Math.sin(rot),zz=cz+q*.225*Math.cos(rot)
      T3.cyl(road,.041,.052,.79,0x894725,xx,.37,zz,6);T3.cyl(road,.044,.045,.045,0xfbd178,xx,.73,zz,6)
     }
    }else{
     const step=T3.cyl(road,.13,.15,.028,j%2?0xf6d891:0xffe7a8,cx,.559,cz,8)
     step.scale.x=.78;step.scale.z=1.31;step.rotation.y=rot
    }
   }
  })
  mergeStatic(road);mergeStatic(grow)
  const beam=w.lh?.g
  if(beam&&!beam.userData.restored){
   beam.userData.restored=true
   const g=new THREE.Group();beam.add(g)
   ring(g,.287,.021,gold(),0,1.983,0);ring(g,.236,.021,gold(),0,2.229,0)
   for(let i=0;i<10;i++){
    const a=i*Math.PI*.2
    T3.cyl(g,.012,.012,.145,0x27334c,.267*Math.cos(a),2.058,.267*Math.sin(a),6)
   }
   T3.cyl(g,.015,.018,.4,gold(),0,2.567,0,6);T3.box(g,.30,.15,.028,0xea3829,.155,2.68,0)
   for(let i=-3;i<=3;i++)T3.box(g,.45,.052,.094,i%2?0xb8783c:0xebac63,0,.354,.682+i*.092)
   for(const k of [-1,1])T3.cyl(g,.032,.042,.51,0x76492e,k*.186,.306,1.003,7)
   mergeStatic(g)
  }
  for(const n of w.nodes)n.g.userData.localOnly=true
 }
 function zone(z){
  if(!W3.on)return
  const a=W3.nodes.filter(n=>n.l.z===z)
  if(!a.length)return
  const b=new THREE.Box3().setFromPoints(a.map(n=>n.p)),center=b.getCenter(new THREE.Vector3()),d=b.getSize(new THREE.Vector3())
  const radius=Math.min(W3.fitR,Math.max(9.5,1.7*(d.x+3.4)*W3.h/W3.w,1.28*(d.z+5.7)))
  tweenCam({tx:center.x,tz:center.z+.3,az:0,pol:.82,r:radius},570)
 }
 function findKid(){
  if(!W3.on)return
  const p=W3.player?.position||W3.lh.g.position
  tweenCam({tx:p.x,tz:p.z-.58,pol:1.04,r:Math.min(W3.fitR,W3.w<550?9.8:8)},650)
 }
 function recover(canvas){
  const engine=makeTurntable(true),cv=engine.domElement
  cv.tabIndex=0;cv.setAttribute('aria-label',canvas.getAttribute('aria-label')||'3D 群島')
  canvas.replaceWith(cv);W3.soft=true;W3.renderer=engine;$('#world').classList.add('softsea')
  bindWorldInput(cv);resizeWorld();W3.dirty=true
 }
 function onError(){
  W3.on=false
  const box=document.createElement('div');box.className='scene-problem'
  box.innerHTML='<strong>3D 場景載入中斷</strong><p>可先從冒險日誌選關。</p><button class="btn btn-primary">重新載入</button>'
  box.querySelector('button').onclick=()=>location.reload()
  $('#loading3d')?.remove();$('#world').append(box)
 }
 function treasure(){
  const crate=keep(new THREE.Group()),brass=gold(),wood=0x9d411d
  T3.box(crate,.70,.346,.46,wood,0,.192,0);T3.box(crate,.69,.045,.47,0x42160f,0,.356,0)
  for(let j=0;j<3;j++)for(const d of [-1,1])T3.box(crate,.69,.092,.025,j%2?0xc85822:0xb8511a,0,.09+.106*j,.234*d)
  for(const y of [.046,.348])T3.box(crate,.77,.05,.525,brass,0,y,0)
  const top=new THREE.Group();top.position.set(0,.37,-.234);crate.add(top)
  for(let i=0;i<10;i++){
   const a=(i+.5)*Math.PI/10
   T3.box(top,.7,.042,.087,i%2?0xba4416:0xcc5f21,0,.243*Math.sin(a),.234+.243*Math.cos(a)).rotation.x=Math.PI/2-a
  }
  for(const d of [-1,1]){
   T3.box(crate,.079,.345,.54,brass,d*.285,.195,0)
   mk(geo('crownShell',()=>new THREE.CylinderGeometry(.272,.272,.079,28,1,false,-Math.PI,Math.PI)),brass,d*.285,0,.234,top).rotation.z=-Math.PI/2
   for(let j=0;j<5;j++){const a=(j+.5)*Math.PI/5;T3.sph(top,.014,0xffe289,d*.285,.273*Math.sin(a),.234+.273*Math.cos(a),7,5)}
   mk(geo('endcap',()=>new THREE.CylinderGeometry(.232,.232,.025,22,1,false,-Math.PI,Math.PI)),M(wood),d*.334,0,.234,top).rotation.z=-Math.PI/2
   for(const y of [.075,.304])T3.sph(crate,.022,enamel(),.284*d,y,.269,8,6)
   T3.tor(crate,.067,.013,brass,.367*d,.198,0).rotation.y=Math.PI/2
  }
  T3.box(crate,.172,.172,.05,brass,0,.29,.285).rotation.z=Math.PI/4
  mk(geo('boxJewel',()=>new THREE.OctahedronGeometry(.082)),M(0x04d6be,{metalness:.28,roughness:.1,emissive:0x005244}),0,.29,.32,crate).scale.z=.64
  const shine=[]
  for(let j=0;j<11;j++){
   T3.cyl(crate,.067,.067,.015,brass,.238*Math.cos(2*j),.381,.148*Math.sin(2*j),10).rotation.x=.2*Math.sin(j)
   shine.push(mk(geo('smallgem',()=>new THREE.OctahedronGeometry(.026)),M(j%2?0xffe389:0x51fcef,{emissive:0xffc138,emissiveIntensity:.83}),0,0,0,crate))
  }
  const glow=ring(crate,.492,.021,M(0xfbed71,{emissive:0xffdc64,emissiveIntensity:1.3}),0,.036,0)
  crate.userData={keep:true,top,shine,glow};crate.scale.setScalar(1.25);return crate
 }
 function chooseSpot(){
  const G=layoutOf(VER.id),z=LEVELS[CH.i].z
  const [x,y]=G.nodes[CH.i];let best=[x,y],score=-Infinity
  for(let i=0;i<90;i++){
   const angle=i*2.399,d=43+i%5*8,h=x+Math.cos(angle)*d,k=y+Math.sin(angle)*d
   if(!G.inZone(z,h,k,14)||G.featAt(h,k,5))continue
   const min=l=>Math.min(...l.map(a=>Math.hypot(a[0]-h,a[1]-k)))
   const val=Math.min(min(G.nodes),min(G.props))+.49*Math.min(30,min(G.trees))-.19*d
   if(val>score){score=val;best=[h,k]}
  }
  return new THREE.Vector3(G.wx(best[0]),LAND_Y+.04,G.wz(best[1]))
 }
 function drop(){
  if(CH.on||!W3.on)return
  const options=LEVELS.filter(l=>l.z===S.zone&&l.i!==W3.playerNode)
  CH.i=options[Math.floor(Math.random()*options.length)]?.i||0;CH.on=true;CH.t0=Date.now();CH.ver=VER.id;CH.opening=false
  const mesh=CH.mesh=makeChest();mesh.position.copy(chooseSpot());W3.root.add(mesh);W3.dirty=true
  $('#chestHint').hidden=false;$('#chestBtn').disabled=false;place()
 }
 function clear(){
  CH.on=false;CH.opening=false
  if(CH.mesh){disposeGroup(CH.mesh);CH.mesh=null;W3.dirty=true}
  $('#chestBtn').hidden=true;$('#chestHint').hidden=true;chestSched()
 }
 function place(){
  if(!CH.on||!CH.mesh||!W3.camera)return
  const b=$('#chestBtn'),tip=$('#chestHint'),p=CH.mesh.position.clone();p.y+=.41;p.project(W3.camera)
  const x=(p.x*.5+.5)*W3.w,y=(.5-p.y*.5)*W3.h
  b.hidden=CH.opening||p.z>1||p.z< -1||x<33||x>W3.w-33||y<60||y>W3.h-60||isOverview();tip.hidden=CH.opening
  if(!b.hidden){b.style.setProperty('--chest-size',Math.min(205,Math.max(52,1/wppAt(CAM.r)))+'px')
   b.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-44%)`}
  const msg='尋找寶箱　'+Math.max(0,Math.ceil((GEAR_CFG.chestLife-Date.now()+CH.t0)/1000))+' 秒'
  if(tip.textContent!==msg)tip.textContent=msg
 }
 function animateChest(t){
  const o=CH.mesh;if(!o)return
  o.rotation.y=CAM.az-.14
  o.userData.shine.forEach((s,i)=>{
   const a=t*.57+i*2.4
   s.position.set(Math.cos(a)*.41,.07+((t*.42+i/11)%1)*(CH.opening?1.32:.81),Math.sin(a)*.32)
  })
 }
 function locateChest(){
  if(!CH.mesh||!CH.on)return
  const p=CH.mesh.position;tweenCam({tx:p.x,tz:p.z-.32,pol:.99,r:W3.w<500?8.6:7.8},560)
 }
 function open(){
  const r=rec();if(!r||!CH.on||CH.opening||CH.ver!==VER.id)return
  CH.opening=true;const o=CH.mesh,g=gearOf(r),d=dayKey()
  if(g.cd!==d){g.cd=d;g.cn=0}
  g.cn=(+g.cn||0)+1
  const it=gearRoll('chest'),stone=Stats.chestRoll(r,!it);saveLocal()
  place();locateChest();Sound.sfx('stamp');const start=performance.now()
  function unlock(t){
   if(o!==CH.mesh)return
   const f=REDUCED?1:Math.min(1,Math.max(0,(t-start-235)/640))
   o.userData.top.rotation.x=-1.94*(1-(1-f)**3)
   o.userData.glow.scale.setScalar(1+f*.48);W3.dirty=true
   if(f<1)requestAnimationFrame(unlock)
   else{
    clear()
    if(!rec()||rec().seat!==r.seat||rec().cls!==r.cls||rec().ver!==r.ver)return
    renderAll()
    if(it)gearPop(it,stone?'你打開了神秘寶箱！裡面還有 1 顆升級石！':'你打開了神秘寶箱！')
    else if(stone){Sound.sfx('gear');toast(FAMILY?'寶箱裡有 1 顆升級石！到裝備櫃強化道具吧。':'寶箱裡有 1 顆升級石！存進雲端後就能在裝備櫃使用。')}
    else toast('寶箱裡有黑熊嚮導的字條「繼續加油！」')
   }
  }
  requestAnimationFrame(unlock)
 }
 return {jewel,ship,zone,findKid,plinth,medallion,dress,recover,onError,treasure,drop,place,clear,locateChest,open,animateChest}
})()
