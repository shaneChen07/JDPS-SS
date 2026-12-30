'use strict'
const Expedition=(()=>{
 const art=s=>GASIsland.img(s)
 let rig=null,frame=0,spin=0,tilt=0,drag=null,moved=false,softOnly=false,observer
 const portraits=()=>{
  for(const j of HERO_KEYS){
   PORTRAITS[j]={bust:art(j),full:art(j),cheer:art(j)}
  }
  PORTRAITS.bear=Object.fromEntries(['idle','idleB','thinkB','cheer','cheerB'].map(k=>[k,art('bear')]))
  ;[...HERO_KEYS,'bear'].forEach(j=>{
   const img=new Image()
   img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=500;const w=480*img.width/img.height;c.getContext('2d').drawImage(img,250-w/2,10,w,480);PCANVAS[j]={cheer:c,full:c}}
   img.src=art(j)
  })
 }
 function glitter(el,n,night=false){
  const rand=rnd(179)
  el.innerHTML=Array.from({length:n},()=>`<i style="left:${100*rand()}%;top:${100*rand()}%;--dt:-${(6*rand()).toFixed(2)}s;--span:${(4+4*rand()).toFixed(1)}s;--point:${(1.8+3*rand()).toFixed(1)}px"></i>`).join('')
  el.classList.toggle('stars',night)
 }
 function boot(){
  portraits()
  glitter($('#coverMotes'),23)
  $('#topbar .brand-mark').outerHTML='<img class="brand-mark" src="./art/compass.webp" alt="">'
  ACT.findKid=Isles.findKid
  ACT.landView=b=>{
   const off=$('#world').classList.toggle('no-labels')
   $('#pins').inert=off
   b.setAttribute('aria-pressed',String(off))
   b.setAttribute('aria-label',off?'顯示標記':'隱藏標記')
   W3.dirty=true
  }
  ACT.lookHero=()=>{spin+=Math.PI/3;moved=true}
  ACT.resetHero=()=>{spin=tilt=0;moved=true}
  ACT.gearInspect=b=>Workshop.select(b.dataset.id)
  ACT.gearView=b=>Workshop.view(b.dataset.mode)
  ACT.isleMusic=()=>ACT.soundPanel()
  document.body.classList.add('expedition')
  for(const el of document.querySelectorAll('body>.layer'))new MutationObserver(scheduleRig).observe(el,{attributes:true,attributeFilter:['hidden']})
  document.addEventListener('visibilitychange',scheduleRig)
  observer=new ResizeObserver(()=>{syncTopbarHeight();if(W3.on)resizeWorld()})
  observer.observe($('#topbar'))
 }
 function sync(){
  const r=rec(),target=$('#kidMarker'),key=r?heroKey(r.job):'bear'
  if(target.dataset.job!==key){target.dataset.job=key;target.innerHTML=`<img alt="" src="${art(key)}">`}
  scheduleRig()
 }
 function scheduleRig(){cancelAnimationFrame(frame);frame=requestAnimationFrame(setRig)}
 function createStudio(){
  let renderer
  if(HAS3D&&!softOnly)try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})}catch{}
  renderer=renderer||makeTurntable()
  renderer.setClearColor(0,0)
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(27,1,.005,110)
  const sun=new THREE.DirectionalLight(0xffefd9,1.19);sun.position.set(3,5,4)
  const rim=new THREE.DirectionalLight(0xd1edff,1.35);rim.position.set(-4,3,-3)
  const fill=new THREE.DirectionalLight(0xc7e1ff,.36);fill.position.set(-4,1.3,2)
  scene.add(new THREE.HemisphereLight(0xfff6e5,0xcaa992,.86),sun,rim,fill)
  const canvas=renderer.domElement;canvas.className='live-pawn';canvas.setAttribute('aria-hidden','true')
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,r:spin,a:tilt};moved=true})
  canvas.addEventListener('pointermove',e=>{if(drag){spin=drag.r+(e.clientX-drag.x)*.019;tilt=Math.max(-.78,Math.min(.96,drag.a+(e.clientY-drag.y)*.012))}})
  canvas.addEventListener('lostpointercapture',()=>drag=null)
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();canvas.remove();softOnly=true;rig=null;scheduleRig()})
  return {scene,camera,canvas,renderer}
 }
 function landmark(lv){
  const obj=new THREE.Group(),old=W3.anims,oldStatic=W3.static
  W3.anims=[];W3.static=false
  try{
   ;(PROPLIB[lv.prop]||PROPLIB.temple)(obj)
   Isles.plinth(obj,lv.i,lv.prop)
   return {obj,anims:W3.anims}
  }finally{W3.anims=old;W3.static=oldStatic}
 }
 function setRig(){
  if(!window.THREE||!rec()||document.hidden)return
  const top=openStack.at(-1),gear=top==='gear',arena=top==='arena',loot=top==='demon'?Demon.state?.drop?.it:null
  const host=arena?$('#arenaStudio'):loot?(JDM.has('item_'+loot.id)?$('#demonStudio'):null):gear?$('#gear .g-preview'):top==='play'&&P?.phase==='intro'?$('#placeModel'):null
  if(!host||!host.isConnected)return
  try{
   if(!rig)rig=createStudio()
   const {renderer,scene,camera,canvas}=rig
   const kit=gear?Workshop.preview():null
   const single=kit?.mode==='kit',hero=gear&&!single
   const key=arena?'arena':loot?'loot:'+loot.id:gear?JSON.stringify(kit)+Arena.boostSig():VER.id+'|'+P.lv.id
   if(key!==rig.key){
    if(rig.pivot)disposeGroup(rig.pivot)
    let model
    if(arena)model=ArenaModel.build()
    else if(loot)model=Workshop.model(loot)
    else if(!gear)model=landmark(P.lv)
    else if(single)model=Workshop.model(kit.item)
    else{const obj=makeKid(kit.job,'idle',kit.eq);model={obj,anims:obj.userData.anims}}
    const {obj}=model,pivot=new THREE.Group()
    obj.updateMatrixWorld(true)
    const bounds=typeof GearFX!=="undefined"?GearFX.box(obj):new THREE.Box3().setFromObject(obj),sz=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3())
    const holder=new THREE.Group();holder.add(obj);holder.position.copy(center).negate();pivot.add(holder);scene.add(pivot)
    const dim=Math.max(sz.x,sz.y,sz.z,.015),d=dim*(hero?.531:.562)/Math.tan(Math.PI*.075)+sz.z*.34
    camera.position.set(0,0,d);camera.lookAt(0,0,0)
    const back=(loot||kit?.item)?.slot==='back',hand=(loot||kit?.item)?.slot==='hand'
    spin=arena?-.12:back?Math.PI-.41:(single||loot)&&hand?-.72:single&&kit.item.id==='mg8'?-.85:hero?-.24:-.44
    tilt=arena?.45:hero?.13:single?.24:.32
    drag=null;moved=false
    Object.assign(rig,{...model,pivot,key})
   }
   if(canvas.parentElement!==host){
    host.prepend(canvas)
    const side=renderer.cpu?gear?500:390:gear?620:460
    renderer.setSize(side,side,false)
   }
   const {pivot,obj,anims}=rig,ud=obj.userData
   let last=0,rotation='',start=performance.now()
   const paint=time=>{
    if(document.hidden||!canvas.isConnected||openStack.at(-1)!==top||!rig)return
    const changed=rotation!==spin+'/'+tilt,interval=changed?12:renderer.cpu?140:33
    if(!last||((changed||!REDUCED&&(hero||anims?.length||!moved))&&time-last>=interval)){
     last=time;rotation=spin+'/'+tilt
     const t=REDUCED?0:(time-start)*.001
     pivot.rotation.set(tilt,spin+(moved?0:Math.sin(t*.88)*.14),0,'XYZ')
     if(hero&&ud.H){
      ud.H.rotation.x=.03+Math.sin(t*1.75)*.032;ud.H.rotation.y=.1*Math.sin(t*1.12)
      ud.aL.rotation.z=(ud.armLZ==null?-.23:ud.armLZ)-.04*Math.sin(t*2.8);ud.aR.rotation.z=ud.armZ+.035*Math.sin(t*2.8)
     }
     if(anims)for(const fn of anims)fn(t,interval*.001)
     renderer.render(scene,camera)
    }
    frame=requestAnimationFrame(paint)
   }
   paint(start)
  }catch(e){
   console.error('Model preview failed',e)
   if(rig&&!rig.renderer.cpu){rig.canvas.remove();softOnly=true;rig=null;scheduleRig();return}
   host.textContent='模型暫時無法顯示'
  }
 }
 return {boot,sync,scheduleRig}
})()
