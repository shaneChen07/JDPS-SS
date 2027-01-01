'use strict'
const ArenaModel=(()=>{
 function build(){
  const obj=new THREE.Group(),gold=0xffb632,cream=0xffedbb,teal=0x12636b,navy=0x183652,coral=0xe34439,blue=0x198be1
  const ring=(p,r,d,x,y,z,c)=>{const m=T3.tor(p,r,d,c,x,y,z);m.rotation.x=Math.PI/2;return m}
  const disk=(top,bot,h,c,y,n=32)=>T3.cyl(obj,top,bot,h,c,0,y,0,n)
  const stone=(p,x,y,z,r,c)=>{const m=mk(geo('arena-rock',()=>new THREE.IcosahedronGeometry(1,0)),M(c,{flatShading:true}),x,y,z,p);m.rotation.y=x+z;m.scale.setScalar(r);return m}
  disk(1.61,1.66,.048,0x4dd4cd,.023)
  ring(obj,1.62,.026,0,.054,0,0xeeffff)
  disk(1.3,1.47,.22,0xffce77,.133,16)
  disk(1.21,1.34,.17,0x52b967,.245,16)
  for(let i=0;i<26;i++){
   const a=i*2*Math.PI/26,x=Math.sin(a),z=Math.cos(a)
   if(z>.88)continue
   const m=stone(obj,x*1.29,.2,z*1.29,.16+.07*Math.sin(a*7),[0x88716a,0xbb8361,0x86574c,0xf4b67a][i%4])
   m.scale.y*=1.46
   if(i%2===0)stone(obj,1.245*x,.377,1.245*z,.13,i%4?0x9ecc37:0x188750)
  }
  disk(1.14,1.23,.17,navy,.392,24)
  disk(1.16,1.16,.053,gold,.49,24)
  disk(1.11,1.16,.12,cream,.56,24)
  disk(.934,.96,.018,teal,.624)
  ring(obj,.87,.027,0,.643,0,gold)
  disk(.776,.795,.012,0xf5cf94,.64)
  disk(.454,.49,.01,coral,.651)
  disk(.392,.393,.014,navy,.658)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,g=new THREE.Group()
   obj.add(g);g.rotation.y=a
   const tooth=T3.cone(g,.117,i%2?.32:.52,i%2?0xf59a21:cream,0,.672,.23,4)
   tooth.rotation.x=Math.PI/2;tooth.scale.z=.15
  }
  // Horseshoe gallery, open to the water on its south side.
  for(let i=-5;i<=5;i++){
   const a=i*Math.PI/9,g=new THREE.Group();g.rotation.y=a;obj.add(g)
   const tall=i===-5||i===5||!i
   const h=tall?.68:.47
   T3.cyl(g,.121,.14,.11,0xc57641,0,.675,-1.018,8)
   T3.cyl(g,.078,.096,h,cream,0,.718+h/2,-1.018,10)
   T3.cyl(g,.13,.119,.079,gold,0,.748+h,-1.018,8)
   T3.cyl(g,.109,.131,.07,navy,0,.806+h,-1.018,8)
   if(i!==5){
    const arc=new THREE.Group();arc.rotation.y=Math.PI/18;g.add(arc)
    T3.box(arc,.37,.11,.147,0xd58244,0,.749,-1.01)
    T3.box(arc,.39,.072,.188,cream,0,1.215,-1.01)
    T3.box(arc,.39,.047,.192,teal,0,1.268,-1.01)
   }
   if(!i)T3.sph(g,.087,gold,0,1.566,-1.018,10,7)
  }
  for(let i=0;i<5;i++){
   T3.box(obj,.646-.038*i,.135,.226,i%2?0xfae0a5:cream,0,.134+i*.104,1.47-i*.13)
   T3.box(obj,.315,.018,.151,coral,0,.203+i*.104,1.486-i*.13)
  }
  for(const s of [-1,1]){
   const color=s<0?blue:coral
   const banner=new THREE.Group();banner.position.set(1.005*s,1.32,.18);obj.add(banner)
   T3.cyl(banner,.018,.028,.91,navy,0,.39,0,8)
   T3.sph(banner,.063,gold,0,.882,0,10,7)
   for(let i=0;i<7;i++){
    const h=.393-i*.017
    const x=(.042+i*.073)*s,z=.055*Math.sin(i*.82)
    T3.box(banner,.084,h,.045,color,x,.77-h/2+.028*Math.sin(i*.82),z)
    T3.box(banner,.084,.027,.051,gold,x,.77-h+.028*Math.sin(i*.82),z)
   }
   T3.box(banner,.106,.106,.041,cream,s*.189,.626,.082).rotation.z=Math.PI/4
   const x=.636*s
   T3.cyl(obj,.09,.148,.262,navy,x,.685,.85,8)
   T3.cyl(obj,.142,.079,.117,gold,x,.865,.85,8)
   T3.sph(obj,.093,0xff921b,x,.977,.85,9,6).scale.set(1,1.46,1)
   T3.cone(obj,.08,.225,0xffdc47,x,1.074,.85,7).rotation.z=-.16
  }
  const cup=keep(new THREE.Group())
  obj.add(cup)
  cup.position.set(0,1.25,0)
  const metal=M(0xffbd31,{metalness:.28,roughness:.3,emissive:0x7c3502,emissiveIntensity:.31})
  mk(lathe('arena-goblet',[[0,-.34],[.23,-.34],[.23,-.296],[.078,-.226],[.071,-.134],[.189,-.086],[.278,.034],[.33,.293],[.347,.316],[.346,.353],[.292,.353],[.232,.055],[.142,.004],[0,-.022]],24),metal,0,0,0,cup)
  ring(cup,.331,.022,0,.336,0,cream)
  for(const s of [-1,1])T3.tor(cup,.133,.032,metal,.31*s,.151,0).scale.y=1.18
  T3.sph(cup,.09,0x079998,0,.177,.296,8,7).scale.set(1,1.25,.52)
  T3.sph(cup,.086,gold,0,-.186,0,10,6)
  const sparks=keep(new THREE.Group());obj.add(sparks)
  for(let k=0;k<7;k++){
   const a=k*2*Math.PI/7
   const star=mk(geo('arena-shine',()=>new THREE.OctahedronGeometry(.037,0)),M(k%2?0xffedab:0xffae18),.58*Math.cos(a),1.3+.319*Math.sin(a*2),.58*Math.sin(a),sparks)
   star.scale.y=1.96
  }
  return {obj:mergeStatic(obj),anims:[t=>{cup.position.y=1.28+.062*Math.sin(2*t);cup.rotation.y=.336*Math.sin(t);sparks.rotation.y=.58*t}]}
 }
 function position(G){
  // Pick an offshore location by distance to actual coastlines, including satellites.
  let best=Infinity,spot
  const edges=G.zones.flatMap(z=>z.parts.map(p=>p.pts))
  for(const z of [-9.34,-9.64,-9.04,-8.74])for(const x of [0,-1.6,1.6,-3.2,3.2,-4.8,4.8,-6.4,6.4]){
   const u=500+x*MU,v=320+z*MU
   const nearest=Math.min(...G.nodes.concat(G.props).map(([px,pz])=>Math.hypot(px-u,(pz-v)*.8)/MU))
   const cost=Math.abs(z+9.34)+Math.abs(x)*.093+Math.max(0,4.55-nearest)*3
   if(cost>=best||G.zoneAt(u,v,0)!==-1||edges.some(pts=>edgeD(pts,u,v)<MU*2.11)||Math.hypot(G.lh[0]-u,G.lh[1]-v)<2.47*MU)continue
   best=cost;spot=[x,z]
  }
  const [x,z]=spot||[0,-10]
  return new THREE.Vector3(G.ox+x,0,G.oz+z)
 }
 function boatZ(w,x,z){
  const island=w.arenaModel?.obj
  if(!island||!w.decor.visible||Math.abs(z-island.position.z)>3.6)return z
  const t=Math.min(1,Math.abs(x-island.position.x)/4.5)
  return z+Math.min(0,island.position.z-2.45-z)*(.5+.5*Math.cos(t*Math.PI))
 }
 function place(w,G){
  const model=build()
  w.arenaModel=model
  w.decor.add(model.obj)
  model.obj.position.copy(position(G))
  if(!w.arenaTick){w.arenaTick=true;w.anims.push(t=>{if(w.decor.visible)w.arenaModel.anims[0](t)})}
 }
 function pin(w,proj,put,hit){
  const el=$('#arenaPin'),g=w.arenaModel?.obj
  const pos=g&&w.decor.visible&&proj(g.position,1.99)
  if(!pos||pos.x<42||pos.x>w.w-42||pos.y<39||pos.y>w.h-28){el.hidden=true;return}
  DemonIsle.dodge(pos)
  if(hit([pos.x-37,pos.y-31,pos.x+37,pos.y])){el.hidden=true;return}
  el.hidden=false;put(el,pos)
 }
 // Derive a local bounding box from the real item meshes. The orbit follows
 // the item's parent joint through arm, head, companion and body animation.
 function enchant(ctx,base,pieces,level){
  if(level<2||ctx.thumb&&!ctx.inspect)return
  const bounds=new THREE.Box3()
  base.updateWorldMatrix(true,true)
  const inv=base.matrixWorld.clone().invert()
  for(const part of pieces)part.traverse(m=>{
   if(!m.isMesh)return
   if(!m.geometry.boundingBox)m.geometry.computeBoundingBox()
   bounds.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)))
  })
  if(bounds.isEmpty())return
  const mid=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3())
  const r=Math.max(.112,Math.max(size.x,size.y,size.z)*.57)
  const band=keep(new THREE.Group());base.add(band);band.position.copy(mid)
  const color=[0,0,0xffb51b,0x18f4e3,0xbf65ff,0xff7838][level]
  const gem=M(color,{emissive:color,emissiveIntensity:.62,roughness:.26})
  for(let i=0;i<(level-1)*2;i++){
   const a=i*Math.PI/(level-1)
   const jewel=mk(geo('upgrade-mote',()=>new THREE.OctahedronGeometry(1)),i%2?M(0xffffdc,{emissive:0xffbf46,emissiveIntensity:.8}):gem,r*Math.cos(a),r*.46*Math.sin(a*2+.78),r*Math.sin(a),band)
   jewel.scale.setScalar(.019+.037*r).y*=1.86
  }
  if(level===5){const crown=T3.tor(band,r,.008,gem,0,0,0);crown.rotation.x=1.31}
  ctx.anims.push(t=>{band.rotation.set(.35*Math.sin(t*1.2),t*(.54+.12*level),.32);band.position.y=mid.y+r*.16*Math.sin(2*t)})
 }
 return {place,build,pin,position,boatZ,enchant}
})()
