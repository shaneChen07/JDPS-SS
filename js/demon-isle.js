'use strict'
// 惡魔島的 3D 島嶼：停在每一個課本群島的外海，點一下就能登島（模型在 models-demon.js）
const DemonIsle=(()=>{
 let ver=null,G0=null
 // 找一塊空的海面：離關卡、海岸、燈塔和對戰島都夠遠，越靠近右上角越好
 function spot(w,G){
  let best=Infinity,at=null
  const edges=G.zones.flatMap(z=>z.parts.map(p=>p.pts)),pts=G.nodes.concat(G.props),ar=w.arenaModel?.obj.parent?w.arenaModel.obj.position:null
  for(let z=-9.6;z<=9.6;z+=.6)for(let x=-12.6;x<=12.6;x+=.7){
   const u=500+x*MU,v=320+z*MU,near=Math.min(...pts.map(([px,pz])=>Math.hypot(px-u,(pz-v)*.8)/MU))
   const cost=Math.hypot(x-7.4,(z+8.7)*1.15)+Math.max(0,4.3-near)*3
   if(cost>=best||near<3.1||G.zoneAt(u,v,0)!==-1||edges.some(p=>edgeD(p,u,v)<MU*2.15)||Math.hypot(G.lh[0]-u,G.lh[1]-v)<2.6*MU||ar&&Math.hypot(G.ox+x-ar.x,G.oz+z-ar.z)<4.1)continue
   best=cost;at=[x,z]
  }
  return at&&new THREE.Vector3(G.ox+at[0],0,G.oz+at[1])
 }
 function place(w,G,v){
  ver=v;G0=G;w.demonModel=null
  if(!Demon.has(v))return
  if(!JDM.has('demon_isle')){if(rec())Demon.need();return}
  const p=spot(w,G);if(!p)return
  const B=JDM.build('demon_isle'),K=JDM.build('demon_imp'),anims=[]
  JDM.animate(B,anims)
  if(K){JDM.animate(K,anims);K.root.scale.setScalar(.44);K.root.position.set(-.40,.42,.70);K.root.rotation.y=.12;B.root.add(K.root)}
  const obj=mergeStatic(B.root);obj.position.copy(p)
  w.demonModel={obj,anims};w.decor.add(obj)
  if(!w.demonTick){w.demonTick=true;w.anims.push(t=>{if(w.decor.visible&&w.demonModel)for(const f of w.demonModel.anims)f(t)})}
  w.dirty=true
 }
 function again(){if(W3.on&&G0&&!W3.demonModel)place(W3,G0,ver)}
 // 地圖上方的按鈕列：名牌剛好被蓋住時往下移一點
 let bars=[],barT=-1e9
 function toolbar(){
  const n=performance.now()
  if(n-barT>700){barT=n;const o=$('#world').getBoundingClientRect();bars=[...document.querySelectorAll('.chart-top>*')].filter(e=>!e.hidden).map(e=>{const r=e.getBoundingClientRect();return[r.left-o.left,r.top-o.top,r.right-o.left,r.bottom-o.top]})}
  return bars
 }
 function dodge(pos){for(const[l,t,r,b]of toolbar())if(pos.x+40>l&&pos.x-40<r&&pos.y>t&&pos.y-36<b){pos.y=b+38;break}}
 function pin(w,proj,put,hit){
  const el=$('#demonPin'),g=w.demonModel?.obj,pos=g&&w.decor.visible&&proj(g.position,2.6)
  if(pos&&pos.y<39&&(proj(g.position,0)?.y||0)>60)pos.y=39 // 螢幕比較矮時，島的頂端剛好超出一點：名牌留在畫面裡
  if(!pos||pos.x<42||pos.x>w.w-42||pos.y<39||pos.y>w.h-28){el.hidden=true;return}
  dodge(pos)
  if(hit([pos.x-37,pos.y-31,pos.x+37,pos.y])){el.hidden=true;return}
  el.hidden=false;put(el,pos)
 }
 return {place,again,pin,spot,dodge}
})()
