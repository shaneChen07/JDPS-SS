'use strict'
// 能力值：幸運（答題撿到裝備）、尋寶（寶箱出現得更快、每天更多個）、鑑寶（寶箱開出升級石、稀有道具）。
// 只影響裝備掉落和神秘寶箱，不影響星星、郵票、成績和排行榜。
// 神秘寶箱開出的升級石：學校區存進雲端（每人每天最多 3 顆），家長親子區存在這台裝置。
const Stats=(()=>{
 const KEYS=['luk','find','app']
 const NAME={luk:'幸運',find:'尋寶',app:'鑑寶'}
 const MAIN={head:'app',hand:'luk',back:'find'},SIDE={app:'luk',luk:'find',find:'app'}
 const MULT=[0,1,1.3,1.65,2.05,2.5]
 // 角色本身：小法師擅長鑑寶、小船長擅長尋寶、飛行員運氣好
 const BASE={mage:{luk:4,find:4,app:7},captain:{luk:4,find:7,app:4},pilot:{luk:7,find:4,app:4}}
 const RATE=[.9,.75,.55,.35],STONE_DAY=3,CAP=60
 const lv=id=>typeof Arena!=='undefined'?Arena.level(id):1
 function item(it,level){
  const o={luk:0,find:0,app:0}
  if(!it)return o
  if(it.r==='D'){if(it.slot==='pet')for(const k of KEYS)o[k]=4;else{const a=MAIN[it.slot];o[a]=10;o[SIDE[a]]=4}}
  else if(it.slot==='pet'){const b=it.r==='L'?5:2;for(const k of KEYS)o[k]=b}
  else if(it.r==='L'){for(const k of KEYS)o[k]=5}
  else{const a=MAIN[it.slot];o[a]=it.r==='R'?9:6;if(it.r==='R')o[SIDE[a]]=3}
  const m=MULT[level||lv(it.id)]||1
  for(const k of KEYS)o[k]=Math.round(o[k]*m)
  return o
 }
 function of(r){
  r=r===undefined?rec():r
  const o={luk:0,find:0,app:0,bonus:0}
  if(!r)return o
  const b=BASE[gBase(r.job)]||BASE.mage
  for(const k of KEYS)o[k]=b[k]
  for(const id of Object.values(myEq(r))){const s=item(GEAR_BY[id]);for(const k of KEYS)o[k]+=s[k]}
  o.bonus=Math.floor(gearOwned(r).length/4)
  for(const k of KEYS)o[k]+=o.bonus
  return o
 }
 const dropMult=r=>1+Math.min(CAP,of(r).luk)/100
 const chestGap=r=>Math.max(.6,1-of(r).find/125)
 const chestMax=r=>{const f=of(r).find;return GEAR_CFG.chestMax+(f>=20?1:0)+(f>=40?1:0)}
 const stoneChance=r=>Math.min(.5,.2+of(r).app*.006)
 const rareBoost=r=>1+Math.min(CAP,of(r).app)/100
 const rate=level=>RATE[(level||1)-1]||0
 // 今天從寶箱拿到的升級石（pend＝學校區還沒存進雲端的）
 function cs(){const d=dayKey();let c=STORE.cs;if(!c||typeof c!=='object'||c.d!==d)c=STORE.cs={d,n:0,pend:Math.min(STONE_DAY,+(c&&c.pend)||0)};return c}
 function stonesLeft(){
  const c=cs()
  if(FAMILY)return Math.max(0,STONE_DAY-c.n)
  const f=STORE.forge,server=f&&f.chest!=null?+f.chest:0
  return Math.max(0,STONE_DAY-Math.max(c.n,server+(c.pend||0)))
 }
 function localForge(){let f=STORE.forge;if(!f||typeof f!=='object'||!f.local)f=STORE.forge={stones:0,rev:0,levels:{},local:true};return f}
 // 開寶箱時呼叫；noItem＝寶箱裡已經沒有新裝備（全部收集完）時，一定給升級石
 function chestRoll(r,noItem){
  if(!r||stonesLeft()<=0)return false
  if(!noItem&&Math.random()>=stoneChance(r))return false
  const c=cs();c.n++
  if(FAMILY){const f=localForge();f.stones++;f.rev++}
  else{c.pend=Math.min(STONE_DAY,(c.pend||0)+1);setTimeout(()=>claim(true),1500)}
  saveLocal();return true
 }
 let claiming=false,lastFail=0
 async function claim(force){
  if(FAMILY||claiming)return
  const c=STORE.cs,r=rec()
  if(!c||!(c.pend>0)||!r||!idPass(r))return
  if(!force&&Date.now()-lastFail<60000)return
  claiming=true
  const pass=STORE.pass
  try{
   await syncChain
   const d=await gs('apiArena',{op:'chest',ver:r.ver})
   if(STORE.pass!==pass)return
   if(d&&d.forge)Arena.take(d.forge)
   c.pend=d&&d.granted?Math.max(0,c.pend-1):0
   saveLocal()
   if(!$('#gear').hidden)Workshop.render()
   if(c.pend>0)setTimeout(()=>claim(true),500)
  }catch(e){lastFail=Date.now()}
  finally{claiming=false}
 }
 function pending(){return FAMILY?0:(STORE.cs&&STORE.cs.pend)||0}
 // 家長親子區：在這台裝置上強化
 function forgeLocal(id){
  const f=localForge(),from=f.levels[id]||1
  if(f.stones<1||from>=5)return null
  const ok=Math.random()<rate(from)
  f.stones--;f.rev++;if(ok)f.levels[id]=from+1
  saveLocal()
  return {ok,from,rate:rate(from)}
 }
 const fmt=o=>KEYS.filter(k=>o[k]).sort((a,b)=>o[b]-o[a]).map(k=>`${NAME[k]} +${o[k]}`).join('、')
 // 換裝：每件裝備附一套衣服（頭飾→領口、手持→袖子、背飾→上衣、夥伴→褲子和鞋子）
 const WEAR={mg1:'紅點蘑菇披肩',mg2:'花環領',mg3:'橡實護臂',mg4:'水晶長袖',mg5:'園丁吊帶褲',mg6:'葉精靈長袍',mg7:'夜光探險褲',mg8:'藍鵲燕尾紅靴',
  cp1:'潛水服領口',cp2:'將軍高領披風',cp3:'捲袖護腕',cp4:'航海星圖袖',cp5:'救生員背心',cp6:'水手服',cp7:'海灘短褲拖鞋',cp8:'海龜長靴',
  pl1:'彩虹針織圍巾',pl2:'太空領環',pl3:'摺紙學生袖',pl4:'熱氣球泡泡袖',pl5:'傘兵連身服',pl6:'賽車飛行夾克',pl7:'雲朵泡泡褲',pl8:'琵鷺羽毛裙',
  mg9:'暗月立領披風',mg10:'星夜寬袖',mg11:'暗月長袍',mg12:'尖頭魔靴',
  cp9:'幽光肩章領巾',cp10:'鎖鏈船長袖',cp11:'幽靈船長大衣',cp12:'海盜長靴',
  pl9:'龍鱗護領',pl10:'龍爪手套',pl11:'龍鱗飛行衣',pl12:'龍爪飛行靴'}
 const PART={head:'領口',hand:'袖子',back:'上衣',pet:'褲子和鞋子'}
 const GLOW=['','','金色光芒','碧藍光芒','紫晶光芒','日冕光芒']
 const hasWear=it=>!!(WEAR[it.id]&&typeof JDM!=='undefined'&&JDM.has('wear_'+it.id))
 const wearName=it=>hasWear(it)?WEAR[it.id]:''
 function itemLine(it,short){
  const n=lv(it.id),now=item(it,n),nx=n<5?item(it,n+1):null,w=wearName(it)
  if(short)return `穿上後：${fmt(now)}${w?`・換上${w}`:''}`
  return `<p class="g-istat"><b>穿上後</b>${fmt(now)}${nx?`<span>強化到 Lv.${n+1}：${fmt(nx)}・${GLOW[n+1]}</span>`:''}</p>${w?`<p class="g-outfit"><b>換裝</b>${w}<span>（換掉${PART[it.slot]}；強化後衣服和道具都會發光）</span></p>`:''}`
 }
 function panel(r){
  if(!r)return ''
  const s=of(r),fast=Math.round((1/chestGap(r)-1)*100)
  const rows=[
   ['luk',`答題撿到裝備的機會 ×${dropMult(r).toFixed(2)}`],
   ['find',`寶箱出現${fast?`快 ${fast}%`:'速度一般'}，每天最多 ${chestMax(r)} 個`],
   ['app',`寶箱開出升級石 ${Math.round(stoneChance(r)*100)}%，稀有道具更常見`]]
  const p=pending()
  return `<div class="g-stats" aria-label="能力值"><h4>${esc(JOBS[gBase(r.job)]?.name||'')}的能力值<small>穿上的道具和等級越高，數字越大</small></h4>${rows.map(([k,t])=>`<div class="g-stat s-${k}"><b>${NAME[k]}</b><span class="g-bar" aria-hidden="true"><i style="width:${Math.min(100,Math.round(s[k]/CAP*100))}%"></i></span><em>${s[k]}</em><small>${t}</small></div>`).join('')}<p class="g-bonus">${s.bonus?`收藏加成：已取得 ${gearOwned(r).length} 件，三項各 +${s.bonus}。`:'每收集 4 件道具，三項各 +1。'}今天寶箱升級石 ${STONE_DAY-stonesLeft()} / ${STONE_DAY}${p?`（${p} 顆等同步後存入）`:''}</p></div>`
 }
 return {KEYS,NAME,item,of,dropMult,chestGap,chestMax,stoneChance,rareBoost,rate,stonesLeft,chestRoll,claim,pending,forgeLocal,localForge,itemLine,panel,wearName,WEAR}
})()
