'use strict'
const Workshop=(()=>{
 let pick='',mode='hero'
 // 單看道具時不畫背帶（背帶是配合身體做的）
 const STRAPS=new Set(["torso"])
 function build(it,ctx){
  if(JDM.has("item_"+it.id)){
   const lv=typeof Arena!=="undefined"?Arena.level(it.id):1,B=JDM.build("item_"+it.id,{level:lv,hide:ctx.thumb?STRAPS:null})
   let host=it.slot==="head"?ctx.H:it.slot==="hand"?ctx.grip:ctx.K
   if(!host){host=upright(keep(new THREE.Group()));host.position.set(0,-.45,.05);ctx.aR.add(host)}
   if(ctx.thumb&&it.id==="mg7")B.root.traverse(o=>{if(/^bob:fly/.test(o.name)){o.position.x*=.3;o.position.z*=.3;o.position.y*=.55}})
   host.add(B.root);JDM.animate(B,ctx.anims)
   if(typeof GearFX!=="undefined"){if(lv>=2)GearFX.auto(B.root,lv,ctx.anims,it.slot==="head");if(GearFX.isFresh(it.id))GearFX.burst(B.root,lv,ctx.anims)}
   return B.root
  }
  if(it.r==="D"){Demon.need();return}
  buildOld(it,ctx)
 }
 function buildOld(it,ctx){
  const base=it.slot==='head'?ctx.H:it.slot==='hand'?ctx.aR:ctx.K
  const first=base.children.length
  GEAR3D[it.id](ctx)
  const pieces=base.children.slice(first),g=pieces[0]
  if(!g)return
  if(typeof Arena!=="undefined")ArenaModel.enchant(ctx,base,pieces,Arena.level(it.id))
  const metal=M(0xf2bd56,{roughness:.27,metalness:.39}),steel=M(0xd3e9ef,{roughness:.2,metalness:.28}),ink=0x263450,leather=0x854936
  const pearl=(p,r,x,y,z,c=metal)=>T3.sph(p,r,c,x,y,z,12,9)
  const ring=(p,r,d,x,y,z,c=metal)=>{const t=T3.tor(p,r,d,c,x,y,z);t.rotation.x=Math.PI/2;return t}
  const sides=[-1,1]
  switch(it.id){
   case 'mg1':
    ring(g,.493,.015,0,.107,0,0xfedb98)
    for(let j=0;j<22;j++){let a=j*Math.PI/11;T3.box(g,.009,.015,.3,0xe2ba85,.338*Math.sin(a),.102,.338*Math.cos(a)).rotation.y=a}
    break
   case 'mg2':
    for(let k=0;k<10;k++){const a=1.31+k*.403;pearl(g,k%2?.023:.031,.383*Math.sin(a),.018,.383*Math.cos(a),k%2?0xfdf7ca:metal)}
    for(const s of sides)pearl(g,.032,s*.32,.333,-.02)
    break
   case 'mg3':case 'mg4':
    for(let j=0;j<9;j++)ring(g,.033,.006,0,-.087+j*.025,0,j===0||j===8?metal:leather).rotation.z=.09
    for(const y of [.68,.72,it.id==='mg3'?-.48:-.55])ring(g,.031,.009,0,y,0)
    if(it.id==='mg4')for(const s of sides)pearl(g,.026,s*.132,1.171,0)
    break
   case 'mg5':
    for(let k=0;k<14;k++){const a=k*Math.PI/7;const trim=T3.cyl(g,.009,.008,.361,0xdfb577,.176*Math.sin(a),0,.176*Math.cos(a),6);trim.rotation.order='YXZ';trim.rotation.y=a;trim.rotation.x=.135}
    ring(g,.197,.013,0,.175,0,0x915933);break
   case 'mg6':
    for(const w of pieces){const s=Math.sign(w.position.x);pearl(w,.053,0,0,0);pearl(w,.037,0,0,-.034,0x1a9982)
      for(let k=1;k<=4;k++)pearl(w,.018-k*.002,s*.092*k,.041*k,-.015,0xf2ee92)}
    break
   case 'mg7':
    for(const f of g.children)for(const s of sides)blob(f,.019,0xd4fbff,s*.026,.013,.006,1.2,.4,1.8).rotation.z=s*.4
    break
   case 'mg8':
    for(const s of sides){pearl(g,.009,s*.039,.135,.078,0xffdd6e);pearl(g,.005,s*.04,.138,.084,0x171e31)}
    break
   case 'cp1':
    for(const s of sides){pearl(g,.018,s*.229,.015,.387,steel);pearl(g,.016,s*.21,-.025,.40,steel)}
    for(const y of [.257,.292,.327])ring(g,.032,.007,.42,y,.1,ink)
    break
   case 'cp2':
    for(const s of sides)for(let k=1;k<=3;k++)pearl(g,.021-k*.002,s*Math.sin(k*.28)*.436,.095,.436*Math.cos(k*.28))
    ring(g,.49,.008,0,.208,0);break
   case 'cp3':{
    const t=g.children[0]
    for(let k=0;k<6;k++)ring(t,.051,.004,0,-.08+.028*k,0,k===5?metal:leather)
    T3.cyl(t,.053,.037,.072,metal,0,.43,0,24)
    T3.cyl(t,.045,.045,.008,ink,0,.468,0,32)
    blob(t,.039,M(0x2c9ac3,{roughness:.08,metalness:.28}),0,.47,0,1,.3,1)
    pearl(t,.008,-.016,.48,.013,0xd0ffff)
    ring(t,.054,.006,0,.468,0);break
   }
   case 'cp4':
    T3.tor(g,.091,.003,0x7ab5ca,0,0,.006);pearl(g,.014,0,0,.026)
    for(let k=0;k<32;k++)if(k%4){let a=k*Math.PI/16;T3.box(g,.003,.008,.003,steel,.105*Math.sin(a),.105*Math.cos(a),.006).rotation.z=-a}
    T3.tor(g,.034,.01,metal,0,.171,0);break
   case 'cp5':
    T3.tor(g,.31,.012,0xe7c78d,0,0,-.048)
    for(let j=0;j<4;j++){const a=j*Math.PI/2+.39;T3.box(g,.031,.164,.014,ink,.245*Math.sin(a),.245*Math.cos(a),-.069).rotation.z=-a;pearl(g,.013,.254*Math.sin(a),.254*Math.cos(a),-.082)}
    break
   case 'cp6':case 'pl5':
    for(const s of sides){
     const x=s*(it.id==='cp6'?.093:.084)
     T3.box(g,.039,.29,.022,leather,x,.018,-.101)
     T3.box(g,.055,.048,.024,metal,x,.042,-.121)
     T3.box(g,.031,.023,.025,ink,x,.042,-.124)
     pearl(g,.008,x,-.082,-.116)
    }
    T3.tor(g,.038,.009,metal,0,-.047,-.114)
    pearl(g,.029,0,-.047,-.112,it.id==='cp6'?0x399dc2:0xe5764c)
    break
   case 'cp7':
    for(const s of sides){pearl(g,.005,s*.025-.003,.169,.132,0xffffff);blob(g,.012,0xffb584,s*.043,.067,.125,1,.5,.7)}
    break
   case 'cp8':
    for(let k=0;k<14;k++){let a=k*Math.PI/7;blob(g,.029,k%2?0xa6bd63:0x82a653,.144*Math.sin(a),.136,.167*Math.cos(a),1,.46,1)}
    break
   case 'pl1':ring(g,.45,.01,0,.061,0,ink);ring(g,.446,.01,0,.085,0,0xfff5d3);pearl(g,.027,0,.589,0);break
   case 'pl2':
    for(const s of sides){T3.cyl(g,.054,.054,.024,steel,s*.477,-.16,0,24).rotation.z=Math.PI/2;pearl(g,.03,s*.485,-.16,0)}
    break
   case 'pl3':
    for(const s of sides){const p=g.children[0];T3.cyl(p,.018,.018,.005,0xe85839,s*.055,.008,.055,20);T3.box(p,.046,.006,.009,0x1b6fbb,s*.07,.007,.09)}
    break
   case 'pl4':{
    const envelope=g.children.find(n=>n.isGroup)
    if(envelope){ring(envelope,.2,.006,0,0,0,0xfce8b3);ring(envelope,.051,.006,0,-.325,0,leather);ring(envelope,.035,.006,0,-.37,0);pearl(envelope,.021,0,.23,0)}break
   }
   case 'pl6':
    for(const w of pieces.filter(n=>n.isGroup)){
     const s=Math.sign(w.position.x)
     T3.cyl(w,.012,.012,.813,steel,s*.367,.042,0,8).rotation.z=s*1.119
     pearl(w,.023,s*.734,-.136,0,s>0?0xf25949:0x3dba97)
     T3.tor(w,.046,.008,ink,0,0,-.014);pearl(w,.033,0,0,-.015)
    }break
   case 'pl7':
    for(const s of sides){blob(g,.018,0xa2dcff,s*.127,-.148,.018,.76,1.36,1);pearl(g,.006,s*.127-.004,-.143,.034,0xf8ffff)}
    break
   case 'pl8':
    for(const s of sides)for(let k=0;k<4;k++)blob(g,.031,k===3?0xcadedf:0xeeeae3,s*.115,.383-k*.012,-.025-k*.024,.43,.72,2.44)
    break
  }
 }
 function model(it){
  const K=new THREE.Group(),H=new THREE.Group(),aL=new THREE.Group(),aR=new THREE.Group()
  K.add(H,aL,aR)
  const ctx={K,H,aL,aR,C:HEROC[it.job],girl:HEROC[it.job].girl,J:it.job,job:it.job,anims:[],thumb:true,inspect:true}
  build(it,ctx)
  return {obj:K,anims:ctx.anims}
 }
 function preview(){
  const r=rec(),job=GT||gBase(r.job),item=GEAR_BY[pick],eq=job===gBase(r.job)?{...myEq(r)}:{}
  if(item)eq[item.slot]=item.id
  return {job,item,eq,mode}
 }
 function start(r){$('#gearPop').hidden=true;GT=gBase(r.job);mode='hero';pick='';render()}
 function tab(j){if(!GEAR_JOB[j])return;GT=j;pick='';mode='hero';render()}
 function select(id){if(GEAR_BY[id]?.job!==GT)return;pick=id;render()}
 function view(m){mode=m==='kit'&&pick?'kit':'hero';render()}
 function wear(id){
  const r=rec();if(!r||!gearOf(r).own[id])return
  if(myEq(r)[GEAR_BY[id]?.slot]===id&&pick===id){pick='';mode='hero'}
  gearEquip(id)
 }
 function render(){
  const r=rec();if(!r)return
  const box=$('#gearSheet'),{job,item}=preview(),eq=myEq(r),mine=job===gBase(r.job),own=gearOf(r).own
  const seen=gearSeen(r),inventory=seen.filter(g=>g.job===job),isWorn=it=>mine&&eq[it.slot]===it.id
  const focused=document.activeElement?.closest('#gearSheet button'),saved=focused?.dataset
  const status=item?(isWorn(item)?'已穿戴':!own[pick]?(item.r==='D'?'只在惡魔島掉落，現在可以先試穿':'未取得，僅供試穿'):!mine?'換成'+GEAR_JOB[job]+'就能穿戴':'已取得'):''
  const action=item&&own[pick]&&mine?`<button data-act="gearEquip" data-id="${pick}" class="btn btn-primary btn-sm">${isWorn(item)?'卸下':'穿上'}${item.name}</button>`:''
  box.innerHTML=`<div class="cab-head"><h2 id="gearTitle">裝備櫃</h2><span>已收集 ${gearOwned(r).length} / ${seen.length}</span>${typeof Arena!=='undefined'?Arena.stoneLabel():''}
   <button class="btn btn-ghost btn-icon btn-sm" data-act="close" data-layer="gear" aria-label="關閉">✕</button></div>
   <div class="cab-tabs">${HERO_KEYS.map(j=>`<button data-act="gearTab" data-j="${j}" aria-pressed="${j===job}"><img src="${GASIsland.img(j)}" alt="">${GEAR_JOB[j]}</button>`).join('')}</div>
   <div class="bench">
    <div class="cab-show"><div class="g-preview"></div>
    <div class="gear-orbit" id="rotateHero"><button data-act="lookHero" aria-label="旋轉模型">↻ 旋轉</button><button data-act="resetHero">回正</button></div>
    <div class="cab-switch"><button data-act="gearView" data-mode="hero" aria-pressed="${mode==='hero'}">角色試穿</button><button data-act="gearView" data-mode="kit" aria-pressed="${mode==='kit'}" ${!item?'disabled':''}>單看道具</button></div></div>
    <div class="cab-body"><div class="cab-items">${inventory.map(it=>`<button data-act="gearInspect" data-id="${it.id}" class="${it.r==='D'?'lim':''}${own[it.id]?'':' yet'}" style="--rar:${GEAR_RAR[it.r].c}" aria-pressed="${pick===it.id}">${gearThumb(it)}<b>${it.name}</b><small>${own[it.id]&&typeof Arena!=='undefined'?(isWorn(it)?'穿戴 ':'')+'Lv.'+Arena.level(it.id):own[it.id]?'已取得':GEAR_RAR[it.r].name}</small></button>`).join('')}</div>
     <div class="kit-notes" aria-live="polite">${item?`<h3>${item.name}<small>${GEAR_RAR[item.r].name}・${GEAR_SLOTS[item.slot]}</small></h3><p>${item.desc}</p>${Stats.itemLine(item)}<div><b>${status}</b>${action}</div>${typeof Arena!=='undefined'?Arena.forgePanel(item,own[pick]):''}`:`<h3>${GEAR_JOB[job]}</h3><p>點選道具試穿，拖曳模型看背面。穿上道具能提高能力值；用升級石強化，道具外觀也會跟著改變。</p><div>${mine?'已穿戴　'+(Object.values(eq).map(id=>GEAR_BY[id].name).join('、')||'原始造型'):'正在預覽其他角色'}</div>${mine?Stats.panel(r):''}`}</div>
    </div></div>`
  gearThumbsFor(inventory.map(x=>x.id));Expedition.scheduleRig()
  if(saved){const next=[...box.querySelectorAll('button')].find(b=>['act','id','j','mode'].every(k=>b.dataset[k]===saved[k]));next?.focus({preventScroll:true})}
 }
 return {build,model,preview,start,tab,select,view,wear,render}
})()
