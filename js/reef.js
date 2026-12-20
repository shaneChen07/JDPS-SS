'use strict'
// Share the wave clock with the original island simulation. Object-space waves
// roll through a world-space light field without sliding when the camera orbits.
function finishSea(w){
 const tide={value:0}
 w.anims.push(t=>tide.value=t)
 const water=w.mat.water
 water.opacity=.92;water.roughness=.3
 water.onBeforeCompile=s=>{
  s.uniforms.tides=tide
  s.vertexShader='varying vec3 surfPoint;\n'+s.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
    surfPoint=(modelMatrix*vec4(transformed,1.)).xyz;`)
  s.fragmentShader=`varying vec3 surfPoint;
    uniform float tides;
    float band(vec2 p, float t){
      return sin(p.x*0.9+p.y*1.8+t)+0.58*cos(p.y*3.6-p.x*1.4-t*1.5)+0.31*sin(p.y*6.5+p.x*2.2+t*.8);
    }
    `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 q=surfPoint.xz;
     float falloff=1.-smoothstep(16.,72.,length(cameraPosition-surfPoint));
     float deep=band(q*.24,tides*.15)*.16+0.42;
     float swell=band(q*1.85,tides*.77);
     float flicker=band(q*6.8+vec2(swell*.22),tides*1.4);
     float bright=smoothstep(1.4,1.85,flicker)*smoothstep(.38,1.55,swell);
     float lace=pow(max(0.,1.-abs(swell-.81)),7.);
     float edge=clamp(diffuseColor.g*2.1,0.,1.);
     diffuseColor.rgb*=mix(vec3(.46,.71,1.15),vec3(1.,1.29,1.12),deep);
     diffuseColor.rgb+=falloff*edge*(vec3(.07,.18,.16)*lace+vec3(.95,1.,.92)*bright);
    `)
 }
}
// Coastline ribbons, low groundcover, pebble clusters and gliding gulls
// belong to the active archipelago. Recycle instead of building for 60 books.
function decorateShore(w,G){
 if(w.reef)disposeGroup(w.reef)
 const g=w.reef=new THREE.Group();w.root.add(g)
 const random=rnd(616+G.id.charCodeAt(0))
 const coast=[],greens=[],stones=[],flowers=[]
 G.zones.forEach((zone,i)=>{
  for(const part of zone.parts){
   const p=part.pts
   const a=offsetPoly(p,15),b=offsetPoly(p,22)
   for(let k=0;k<p.length;k++){
    const j=(k+1)%p.length
    for(const v of [a[k],a[j],b[k],b[k],a[j],b[j]])coast.push(G.wx(v[0]),.041,G.wz(v[1]))
    if(random()>.38)continue
    const v=p[k]
    stones.push([G.wx(v[0]),.218,G.wz(v[1]),.06+random()*.1,random()*.25])
   }
  }
  for(let k=0;k<(w.small?56:102);k++){
   const tree=G.trees[Math.floor(random()*G.trees.length)];if(!tree)continue
   const x=tree[0]+(random()-.5)*48,y=tree[1]+(random()-.5)*50
   if(!G.inZone(i,x,y,11)||G.nodes.some(p=>Math.hypot(x-p[0],y-p[1])<31))continue
   for(let j=0;j<4;j++){
    const xx=G.wx(x)+random()*.22,zz=G.wz(y)+random()*.22
    greens.push([xx,.57,zz,.09+random()*.09,random()*.63])
    if(j===1)flowers.push([xx,.72,zz,.042+random()*.03,0])
   }
  }
 })
 const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(coast,3))
 const froth=new THREE.Mesh(geom,new THREE.MeshBasicMaterial({color:0xecffff,side:THREE.DoubleSide,transparent:true,opacity:.55,depthWrite:false}));g.add(froth)
 const dummy=new THREE.Object3D()
 function tuft(list,colors,sx,sy,sz){
   if(!list.length)return
   const m=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshStandardMaterial({flatShading:true,roughness:.92}),list.length)
   list.forEach(([x,y,z,d,a],k)=>{
    dummy.position.set(x,y,z);dummy.scale.set(sx*d,sy*d,sz*d);dummy.rotation.set(a,k*2.4,a*.7);dummy.updateMatrix()
    m.setMatrixAt(k,dummy.matrix);m.setColorAt(k,new THREE.Color(colors[k%colors.length]))
   })
   m.castShadow=true;m.receiveShadow=true;g.add(m)
 }
 tuft(greens,[0x66ae38,0x94c54d,0x4d953d],.38,1.1,.48)
 tuft(stones,[0xcda66c,0xc2a383,0x958167],1,.65,.87)
 tuft(flowers,[0xfff0ba,0xff6d67,0xffba32],1,1,1)
 const flock=[]
 for(let k=0;k<5;k++){
  const bird=new THREE.Group();g.add(bird)
  const body=T3.sph(bird,.056,0xfffaf2,0,0,0,10,7);body.scale.set(.8,1,2.35)
  T3.cone(bird,.026,.108,0xf1a13d,0,0,.154,6).rotation.x=Math.PI/2
  const wings=[-1,1].map(s=>{
   const joint=new THREE.Group();bird.add(joint)
   const wing=T3.sph(joint,.087,0xf8f8eb,s*.141,0,0,10,6);wing.scale.set(1.85,.255,.9)
   const tip=T3.sph(joint,.057,0x405273,s*.313,-.023,-.039,8,6);tip.scale.set(1.52,.33,.9);tip.rotation.z=-s*.29
   return joint
  });flock.push({bird,wings})
 }
 w.seaLife=t=>{
  froth.material.opacity=.28+.12*Math.sin(t*1.7)
  froth.position.y=.03*Math.sin(t*1.7)
  flock.forEach(({bird,wings},k)=>{
   const a=t*.167+k*.1
   bird.position.set(G.ox+Math.sin(a)*(8+k*.47),2.05+.33*Math.sin(a*4)+k*.11,G.oz+Math.cos(a)*(6+k*.34))
   bird.rotation.y=Math.atan2(8*Math.cos(a),-6*Math.sin(a))
   const beat=.11+Math.cos(9*t-k)*.42*Math.pow(Math.max(.0,Math.sin(t*.7+k*.08)),2)
   wings[0].rotation.z=-beat;wings[1].rotation.z=beat
  })
 }
 w.seaLife(w.t)
}
// Add independent eye and neck joints plus raised stitched seams and brasswork.
function finishHero(k,job,ctx,eq){
 const {H,anims}=ctx,brass=M(0xf3b740,{roughness:.36,metalness:.23})
 H.userData.keep=true
 const eyes=H.userData.lids||[]
 anims.push(t=>{
  const cycle=(t+1.9)%4.8,open=.07+.93*Math.min(1,Math.abs(cycle-2.6)/.094)
  for(const e of eyes)e.scale.y=open
 })
 const h=job==='mage'?.34:job==='captain'?.315:.29
 if(job!=='pilot'){
  const ring=T3.tor(k,h,.012,brass,0,job==='mage'?.23:.303,0);ring.rotation.x=Math.PI/2
 }
 for(const arm of [ctx.aL,ctx.aR]){
  const band=T3.tor(arm,.087,.009,brass,0,-.3,0);band.rotation.x=Math.PI/2
  if(job==='captain'){
   blob(arm,.12,brass,0,.048,0,1.13,.32,1)
   for(let j=-3;j<=3;j++)T3.cyl(arm,.010,.012,.072,0xf3bc55,j*.028,.007,.093-Math.abs(j)*.014,7)
  }
 }
 if(job==='mage'){
  if(!eq.head){
   const hill=H.children.find(o=>o.isGroup&&Math.abs(o.position.y-.2)<.01)
   if(hill){
    const braid=T3.tor(hill,.38,.012,brass,0,.085,0);braid.rotation.x=Math.PI/2
    const edge=T3.tor(hill,.756,.011,brass,0,-.139,0);edge.rotation.x=Math.PI/2
    leaf(hill,.15,.28,0x83ba34,.18,.86,-.2,0,.28,-.7)
   }
  }
  T3.tor(k,.06,.012,brass,0,.87,.33)
 }else if(job==='pilot'){
  const badge=mk(starGeo(.06,.032,.012),brass,-.14,.72,.303,k);badge.rotation.z=.17
 }else{
  for(let i=0;i<8;i++){
   const a=(i-3.5)*.16
   T3.sph(k,.011,brass,.32*Math.sin(a),.354+.04*Math.cos(4*a),.32*Math.cos(a),7,6)
  }
 }
 return k
}
