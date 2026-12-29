'use strict'
const Arena=(()=>{
 let room=null,mode='host',size=2,zone=-1,serial=0,poll=0,clock=0,skew=0,choice=null,busy=false,upgrading=false
 const inView=()=>!$('#arena').hidden
 const inventory=()=>STORE.forge||{stones:0,rev:0,levels:{}}
 const level=id=>inventory().levels[id]||1
 const boostSig=()=>inventory().rev
 const names=['','原色','金砂','碧浪','紫晶','日冕']
 const gem=`<svg class="a-gem" aria-hidden="true" viewBox="0 0 28 28"><path fill="#194966" d="M2 10 8 2h12l6 8-12 16Z"/><path fill="#29d9ec" d="m4 10 5-6h10l5 6-10 13Z"/><path fill="#1463bc" d="M4 10h20L14 23Z"/><path fill="#8bf8ff" d="M9 10 14 4l5 6-5 13Z"/><path fill="#fff" d="m9 10 5-6 5 6Z"/></svg>`
 const blades=`<svg class="a-blades" viewBox="0 0 48 48" aria-hidden="true"><g stroke="#482e2a" stroke-width="2.15" stroke-linejoin="round"><path d="m5 3 10 4 26 31-4 4L7 14Z" fill="#fef8d8"/><path d="m7 6 32 33-4 3L8 14Z" fill="#acdfe6" stroke="none"/><path d="m28 35 8-8 3 3-8 8Z" fill="#ffc44d"/><path d="m33 37 5-5 7 8-4 4Z" fill="#eb5932"/><path d="m43 3-10 4L6 38l4 4 31-28Z" fill="#fffbe7"/><path d="M41 6 9 39l4 3 27-28Z" fill="#acdfea" stroke="none"/><path d="m20 35-9-9-3 3 9 9Z" fill="#ffc44d"/><path d="m15 37-5-5-7 8 4 4Z" fill="#1280bc"/></g></svg>`
 function take(f){
  if(!f||f.rev<inventory().rev)return
  const refresh=f.rev!==inventory().rev
  STORE.forge=f
  if(refresh&&!$('#gear').hidden&&rec())Workshop.render()
 }
 function stoneLabel(){return `<span class="a-gems">${gem}升級石 <strong>${inventory().stones}</strong>${Stats.pending()?`<small>+${Stats.pending()}</small>`:''}</span>`}
 let fx=null
 function entry(){
  return `<button type="button" data-act="arenaOpen" class="arena-entry">${blades}<b>對戰島</b><span>雙人 / 三人</span><i>›</i></button>`
 }
 function forgePanel(it,owned){
  if(!it||!owned)return ''
  const n=level(it.id),have=inventory().stones,can=FAMILY||!!inventory().token
  const action=n>=5?'已達最高等級':have&&can?`<span class="a-try"><button class="btn btn-sm a-gold" data-act="arenaUpgrade" data-id="${it.id}" ${upgrading?'disabled':''}>用 1 顆強化到 Lv.${n+1}</button><small class="a-rate">成功率 ${Math.round(Stats.rate(n)*100)}%</small></span>`:FAMILY?'打開神秘寶箱，有機會拿到升級石':'到對戰島贏升級石，或開神秘寶箱碰運氣'
  const flash=fx&&fx.id===it.id&&Date.now()-fx.t<1500?(fx.ok?' fx-ok':' fx-no'):''
  return `<div class="a-forge${flash}"><b>Lv.${n}　${names[n]}</b><span class="a-rank" aria-label="等級 ${n}，最高 5 級">${'◆'.repeat(n)}<i>${'◆'.repeat(5-n)}</i></span>${action}</div>`
 }
 function forged(id,res){
  const it=GEAR_BY[id];fx={id,ok:res.ok,t:Date.now()}
  if(res.ok){Sound.sfx('stamp');if(typeof GearFX!=='undefined')GearFX.mark(id,res.from+1);toast(`強化成功！${it.name} 升到 Lv.${res.from+1}，換上「${names[res.from+1]}」外觀。`)}
  else{Sound.sfx('no');toast(`強化失敗……升級石碎掉了，${it.name} 還是 Lv.${res.from}。再試一次吧！`)}
 }
 async function upgrade(id){
  if(upgrading||!rec()||!gearOf(rec()).own[id]||level(id)>=5)return
  if(FAMILY){const res=Stats.forgeLocal(id);if(res)forged(id,res);renderAll();if(!$('#gear').hidden)Workshop.render();return}
  if(!inventory().token)return
  const pass=STORE.pass,token=inventory().token
  upgrading=true
  try{
   Workshop.render()
   await syncChain
   if(STORE.pass!==pass)return
   const d=await gs('apiArena',{op:'upgrade',item:id,token})
   if(STORE.pass!==pass)return
   const from=level(id)
   take(d.forge);saveLocal();renderAll()
   forged(id,{ok:d.ok!==false,from:d.from||from})
  }catch(e){toast(e.message);if(STORE.pass===pass)restoreRemote()}
  finally{upgrading=false;if(!$('#gear').hidden)Workshop.render()}
 }
 function goGear(){
  closeLayer('arena');openGear()
  const r=rec(),ids=[...Object.values(myEq(r)),...gearOwned(r)]
  const id=ids.find(i=>GEAR_BY[i]&&level(i)<5)
  if(id){Workshop.tab(GEAR_BY[id].job);Workshop.select(id)}
  else if(!ids.length)toast('升級石已經存好，闖關或開寶箱收集道具後就能升級。')
 }
 const pair=(value,label,attr,selected)=>`<button type="button" data-act="${attr}" data-value="${value}" aria-pressed="${selected}">${label}</button>`
 const roomLabel=r=>r.size===2?'雙人對戰':'三人對戰'
 function topic(r){
  const v=VERSIONS[r.ver],z=v.zones[r.zone]
  return esc(v.label)+'・'+(z?esc(z.unit)+' '+esc(z.title||z.name):'全冊綜合')
 }
 function home(){
  const host=mode==='host'
  return `<div class="a-home">
   <div class="a-water">
    <div class="a-wake"></div><div id="arenaStudio" aria-label="可拖曳旋轉的對戰島模型"></div>
    <div class="a-slogan"><h3>拿下金盃，強化裝備！</h3><p>每局 5 題，每題 30 秒。答對得 100 分，剩餘每秒再加 1 分。</p></div>
   </div>
   <div class="a-config">
    <div class="a-switch">${pair('host','建立房間','aMode',host)}${pair('join','加入房間','aMode',!host)}</div>
    <p class="a-ident"><img src="${GASIsland.img(heroKey(rec().job))}" alt="">${esc(rec().name)}<span>${esc(rec().cls)} 班</span></p>
    ${host?`<div class="a-field">對戰人數</div><div class="a-sizes">${[2,3].map(n=>pair(n,`<i aria-hidden="true">${Array.from({length:n},(_,i)=>`<img src="${GASIsland.img(['captain','mage','pilot'][i])}" alt="">`).join('')}</i>${n===2?'雙人':'三人'}`,'aSize',size===n)).join('')}</div>
    <label class="a-field" for="aScope">出題範圍 <small>${esc(VER.label)}</small></label>
    <select class="inp" id="aScope"><option value="-1">全冊綜合</option>${VER.zones.map((z,i)=>`<option value="${i}" ${zone===i?'selected':''}>${esc(z.unit)}・${esc(z.title||z.name)}</option>`).join('')}</select>
    <button type="button" class="btn btn-primary" data-act="aCreate">建立房間，取得房號</button>`:
    `<label class="a-field" for="aCode">輸入同班同學的房號</label>
    <input type="text" id="aCode" class="inp" inputmode="numeric" placeholder="000000" autocomplete="off" maxlength="6" aria-describedby="aHint">
    <p id="aHint">請使用自己的座號。進房後，所有人都會收到房主所選課本的相同題目。</p>
    <button type="button" class="btn btn-primary" data-act="aJoin">加入對戰</button>`}
   </div></div>
   <p class="a-foot">至少兩人作答，總分最高且有得分就贏得 1 顆升級石。同分並列獲勝，對戰不影響闖關星星。</p>`
 }
 function seats(r){
  return `<div class="a-seats" style="--players:${r.size}">${Array.from({length:r.size},(_,i)=>{
   const p=r.players[i],mine=r.me===i,who=mine?'你':p?.alias
   if(!p)return `<div class="a-vacant"><div>＋</div><b>等候加入</b></div>`
   const state=r.phase==='waiting'?(i===0?'房主':p.ready?'已準備':'準備中'):r.phase==='count'?'已就位':r.phase==='done'?(p.win?'獲勝':'完成'):r.phase==='reveal'?(p.correct?'答對':p.answered?'答錯':'未答'):(p.answered?'已作答':'思考中')
   return `<div class="a-player ${p.win?'a-win':''} ${mine?'a-mine':''}"><img alt="" src="${GASIsland.img(heroKey(p.job))}"><div><b>${i+1}P　${esc(who)}</b><span>${state}</span></div>${r.phase==='done'?`<strong>${p.score}<small> 分</small></strong><small>答對 ${p.hits} / 5 題</small>`:''}</div>`
  }).join('')}</div>`
 }
 function lobby(r){
  const host=r.me===0,ready=r.players[r.me].ready,all=r.players.length===r.size&&r.players.every(p=>p.ready)
  return `<div class="a-lobby"><p class="a-topic">${roomLabel(r)}　·　${topic(r)}</p>
   <div class="a-ticket"><span>${esc(rec().cls)} 班房號</span><strong>${r.code}</strong><small>${host?'把房號告訴同班對手':'等待房主開始'}　·　<span id="aClock"></span></small></div>
   ${seats(r)}
   <div class="a-actions"><button class="btn btn-quiet" data-act="aLeave">${host?'解散房間':'退出房間'}</button>
   ${host?`<button class="btn btn-primary" data-act="aStart" ${all?'':'disabled'}>${all?'開始對戰':r.players.length<r.size?'等待對手加入':'等待對手準備'}</button>`:
    `<button class="btn btn-primary" data-act="aReady">${ready?'取消準備':'我準備好了'}</button>`}
   </div><p class="a-foot">每人每局各有一次分數雙倍、二選一和滿速沙漏。答錯或逾時得 0 分。</p></div>`
 }
 let armed=null
 const powers={
  double:{name:'分數雙倍',hint:'答對總分 ×2',art:`<circle cx="22" cy="22" r="18" fill="#ed8a17" stroke="#8b4016" stroke-width="2"/><circle cx="22" cy="20" r="17" fill="#ffd150" stroke="#fff4b4" stroke-width="2"/><circle cx="22" cy="20" r="13" stroke="#ed8d23" stroke-width="2" fill="#ffb92b"/><path d="m10 18 7 7m-7 0 7-7M23 17q1-6 7-4c7 4-2 9-7 14h10" stroke="#74330c" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.3"/>`},
  split:{name:'二選一',hint:'立即排除兩項',art:`<g stroke-width="2" stroke-linejoin="round"><rect x="5" y="6" width="22" height="30" rx="4" fill="#ffe2cb" stroke="#a24830" transform="rotate(-12 16 21)"/><path d="m8 17 8 6m-1-8-6 10" stroke="#c54b2d" stroke-width="3" stroke-linecap="round"/><g transform="rotate(10 29 23)"><rect x="18" y="7" width="22" height="31" rx="4" fill="#80e4d4" stroke="#116059"/><rect x="21" y="10" width="16" height="25" rx="2" fill="#edffef"/><path d="m23 23 4 4 7-10" fill="none" stroke="#10846e" stroke-linecap="round" stroke-width="3.5"/></g></g>`},
  hourglass:{name:'滿速沙漏',hint:'速度分補滿',art:`<g stroke-linejoin="round" stroke="#59418a" stroke-width="2.1"><path d="M11 7q0 11 9 15-9 4-9 15h22q0-11-9-15 9-4 9-15Z" fill="#f2f0ff"/><path d="M9 4h26v5H9zM9 35h26v5H9z" fill="#b395ff"/><path d="M15 13q.5 3 7 8 7-5 7-8zm0 20 7-6 7 6z" stroke="none" fill="#8452d5"/><path d="M22 21v5" stroke="#8452d5"/></g>`}
 }
 function powerBadge(id){
  const it=powers[id]
  return `<svg class="a-powerIcon" viewBox="0 0 44 44" aria-hidden="true">${it.art}</svg>`
 }
 function arsenal(r,locked){
  if(r.rules!==2)return ''
  const current=r.question.power||armed
  return `<div class="a-arsenal" role="group" aria-label="對戰道具，每局各一次，每題限一件">${Object.entries(powers).map(([id,it])=>{
   const active=current===id,spent=r.used.includes(id)&&!active
   const disabled=spent||locked||r.question.power==='split'||(current&&current!==id&&id==='split')
   const hint=active?(r.question.power?'已使用':'已選，點擊取消'):spent?'本局已用完':it.hint
   return `<button class="a-power p-${id} ${spent?'p-spent':''}" data-act="aPower" data-power="${id}" type="button" aria-pressed="${active}" ${disabled?'disabled':''}>${powerBadge(id)}<span><b>${it.name}</b><small>${hint}</small></span></button>`
  }).join('')}</div>`
 }
 function scores(r){
  const two=r.size===2,show=r.phase==='reveal'
  const totals=r.players.map(p=>p.score),prev=r.players.map(p=>p.score-(p.gain||0))
  const lead=totals[r.me]-Math.max(...totals.filter((_,i)=>i!==r.me))
  const summary=lead>0?'你領先 '+lead+' 分':lead<0?'落後 '+(-lead)+' 分':'目前平手'
  const share=arr=>arr[0]+arr[1]?100*arr[0]/(arr[0]+arr[1]):50
  const readout=r.players.map((p,i)=>(i===r.me?'你':(i+1)+'P')+' '+p.score+' 分').join('，')
  return `<div class="a-board ${two?'a-duel':'a-trio'} ${show?'a-tally':''}" role="group" aria-label="目前比分，${esc(readout)}">
   <div class="a-rivals">${r.players.map((p,i)=>{
    const label=i===r.me?'你':p.alias
    const note=show?((p.power?powers[p.power].name+' ':'')+(p.correct?'+'+p.gain+' 分':p.answered?'答錯':'未答')):p.answered?'已作答':'作答中'
    return `<div class="a-side"><img src="${GASIsland.img(heroKey(p.job))}" alt=""><div><b>${i+1}P ${esc(label)}</b><small data-answered="${i}">${note}</small></div><strong>${p.score}<small> 分</small></strong>
    ${two?'':`<div class="a-miniTrack"><i style="--prev:${100*prev[i]/Math.max(1,...prev)}%;--value:${100*p.score/Math.max(1,...totals)}%"></i></div>`}</div>`
   }).join('')}</div>
   ${two?`<div class="a-lead" aria-live="polite">${summary}</div><div class="a-versus" aria-hidden="true"><i style="--prev:${share(prev)}%;--value:${share(totals)}%"></i></div>`:''}
   </div>`
 }
 function formula(line){
  if(!line?.gain)return '0 分'
  const calc='100 ＋ '+line.bonus
  return (line.power==='double'?'（'+calc+'）× 2':calc)+' ＝ '+line.gain+' 分'
 }
 function review(r){
  if(!r.review?.length)return ''
  const v=VERSIONS[r.ver]
  if(v.zy)ensureBpmf()
  return `<details class="a-review ${v.zy?'a-bpmf':''}"><summary>本局答題回顧 <span>查看計分與解析</span></summary>
    ${r.review.map((line,i)=>{
     const raw=v.levels[line.l].q[line.n]
     const mine=line.pick===null?'未作答':rich(line.picked)
     return `<article><div><b>第 ${i+1} 題</b> <span>${line.ms===null?'逾時':(line.ms/1000).toFixed(1)+' 秒'}${line.power?' · '+powers[line.power].name:''}</span><strong>${formula(line)}</strong></div>
      <h4>${rich(raw[0])}</h4>${line.gain?'':`<p class="a-missed">你的答案　${mine}</p>`}
      <p><b>正解 ${'ABCD'[line.correct]}　${rich(raw[1])}</b></p>
      <p>${rich(raw[4])}</p></article>`
    }).join('')}</details>`
 }
 function rounds(r){
  if(r.phase==='count')return `<div class="a-lobby"><p class="a-topic">${topic(r)}</p><div class="a-ticket"><span>準備迎戰</span><strong id="aClock"></strong><small>選好答案後按「送出答案」，答對越快，分數越高。</small></div>${seats(r)}</div>`
  const v=VERSIONS[r.ver],q=r.question,l=v.levels[q.l],raw=l.q[q.n],show=r.phase==='reveal',locked=show||q.pick!==null
  if(v.zy)ensureBpmf()
  const selected=q.pick??choice
  const nextLabel=r.round===4?'結算中':'下一題'
  const note=locked?'已送出，等待其他人作答。':q.power==='split'?'已排除兩項，請從剩下的答案選一個。':armed?powers[armed].name+'將隨答案送出。':'道具每局各一次，每題限一件。'
  return `<div class="a-match ${v.zy?'a-bpmf':''}">
   ${scores(r)}
   <div class="a-turn"><b>第 ${r.round+1} / 5 題</b><span>${esc(l.name)}</span><strong>${show?nextLabel:'<span id="aClock"></span> 秒'}</strong></div>
   <div class="a-track"><i id="aSand"></i></div>
   <div class="a-reading"><h3 tabindex="-1" id="aStem">${rich(raw[0])}</h3>
    <div class="a-options">${q.options.map((text,i)=>{
     const out=q.removed.includes(i)
     return `<button type="button" data-act="aChoose" data-i="${i}" aria-pressed="${selected===i}" class="${out?'a-out':!show?'':i===q.correct?'a-right':i===selected?'a-wrong':''}" ${locked||out?'disabled':''}><b>${'ABCD'[i]}</b><span>${rich(text)}</span>${show&&i===q.correct?'<em>✓</em>':''}</button>`
    }).join('')}</div></div>
   ${arsenal(r,locked)}
   ${show?`<div class="a-reason ${q.pick===q.correct?'a-good':''}" role="status"><b>${q.pick===q.correct?'答對了！':q.pick===null?'時間到！':'再加油！'}正解 ${'ABCD'[q.correct]}</b><strong>${q.detail?formula(q.detail):''}</strong></div>`:
     `<div class="a-submit"><span>${note}</span><button class="btn btn-primary" data-act="aAnswer" ${locked||selected===null?'disabled':''}>${locked?'已作答':`送出答案${r.rules===2?'<small id="aEstimate"></small>':''}`}</button></div>`}
  </div>`
 }

 function result(r){
  const won=r.players[r.me].win,champions=r.players.filter(p=>p.win)
  const header=!champions.length?'本局未分勝負':won?champions.length>1?'並列冠軍！':'你獲勝了！':'完成對戰！'
  return `<div class="a-lobby"><div class="a-ticket a-result">${TROPHY}<strong>${header}</strong><small>${won?`${gem}升級石 +1　已存入裝備櫃`:champions.length?'下一場再試試不同的道具組合！':'至少兩人作答，且有人答對才會發放升級石。'}</small></div>
   ${seats(r)}
   <div class="a-actions"><button class="btn btn-quiet" data-act="aLeave">回對戰大廳</button>${won||inventory().stones?`<button class="btn btn-primary" data-act="aReward">${gearOwned(rec()).length?'升級道具':'查看裝備櫃'}</button>`:`<button class="btn btn-primary" data-act="aExit">回到群島</button>`}</div>
   ${review(r)}
   ${won?`<p class="a-foot">${gearOwned(rec()).length?'挑選一件已取得的道具強化：等級越高越難成功，失敗只會用掉升級石，最高 Lv.5。':'升級石可以保留，收集第一件道具後再來升級！'}</p>`:''}</div>`
 }
 function render(loading=false){
  const sheet=$('#arenaSheet'),r=room,previous=document.activeElement?.closest('#arenaSheet button')?.dataset
  const body=loading?'<p class="a-loading" role="status">正在連接對戰島…</p>':!r?home():r.phase==='waiting'?lobby(r):r.phase==='done'?result(r):rounds(r)
  sheet.innerHTML=`<div class="a-head">${blades}<h2 id="arenaTitle">對戰島</h2>${stoneLabel()}<button class="btn btn-ghost btn-icon btn-sm" data-act="close" data-layer="arena" aria-label="收起對戰島">✕</button></div>${body}<div id="aError" role="alert" hidden></div>`
  if(!r&&!loading)Expedition.scheduleRig()
  if(previous){
   const focus=[...sheet.querySelectorAll('button:not(:disabled)')].find(b=>['act','i','value','power'].every(k=>b.dataset[k]===previous[k]))
   focus?.focus({preventScroll:true})
  }
  tick()
 }
 function message(msg){
  const box=$('#aError')
  if(box){box.hidden=!msg;box.textContent=msg||''}
 }
 function tick(){
  const el=$('#aClock')
  if(!room||(!el&&room.phase!=='reveal'))return
  const ms=Math.max(0,room.until-Date.now()-skew),s=Math.ceil(ms/1000)
  if(el)el.textContent=room.phase==='waiting'?Math.floor(s/60)+' 分 '+String(s%60).padStart(2,'0')+' 秒':String(s)
  const bar=$('#aSand')
  if(bar)bar.style.transform='scaleX('+Math.min(1,ms/(room.phase==='reveal'?room.feedbackMs:30000))+')'
  if(room.phase==='question'){
   const estimate=$('#aEstimate'),btn=$('[data-act="aAnswer"]')
   const potential=(100+(armed==='hourglass'?30:Math.min(30,s)))*(armed==='double'?2:1)
   const label=ms?'答對約 '+potential+' 分':'時間到'
   if(estimate&&estimate.textContent!==label)estimate.textContent=label
   if(btn)btn.disabled=choice===null||!ms||room.question.pick!==null
  }
 }
 function schedule(retry=false){
  clearTimeout(poll)
  if(!room||!inView()||room.phase==='done'||document.hidden)return
  const ms=room.until-Date.now()-skew
  const delay=retry?540:Math.max(110,Math.min(room.phase==='waiting'?1800:room.phase==='question'?(room.question.pick===null?1700:460):8000,ms+25))
  poll=setTimeout(()=>request('state'),delay)
 }
 function transient(e){return !e.service||e.status>=500||e.status===429}
 // Replaying the same room and round is safe. A saved answer cannot be replaced,
 // and an already applied split can only return the original exclusions.
 async function exchange(body,seq,pass){
  const retries=body.op==='answer'||body.op==='split'?2:body.op==='state'||body.op==='home'?1:0
  for(let n=0;;n++){
   if(seq!==serial||pass!==STORE.pass||!inView())return
   const start=Date.now()
   try{
    const data=await gs('apiArena',body)
    return {data,start}
   }catch(e){
    if(!transient(e)||n>=retries)throw e
    await new Promise(resolve=>setTimeout(resolve,120+160*n))
   }
  }
 }
 async function request(op,data={},onSuccess){
  if(!inView()||busy)return
  const passive=op==='state',seq=++serial,pass=STORE.pass,prev=room
  clearTimeout(poll)
  if(!passive){busy=true;$('#arenaSheet').setAttribute('aria-busy','true')}
  let retry=false
  try{
   const response=await exchange({op,id:room?.id,ver:VER.id,...data},seq,pass)
   if(!response||seq!==serial||STORE.pass!==pass||!inView())return
   const {data:d,start}=response
   skew=d.now-Date.now()+Math.min(400,(Date.now()-start)/2)
   if(d.forge){take(d.forge);saveLocal()}
   message('')
   room=d.room
   const next=room?.round!==prev?.round||room?.phase!==prev?.phase||room?.id!==prev?.id
   if(next){choice=null;armed=null}
   const q=room?.question
   if(q?.power||q?.pick!=null)armed=null
   if(q?.removed.includes(choice))choice=null
   const onlyRivals=passive&&!next&&room?.phase==='question'&&q?.pick===prev?.question?.pick&&q?.power===prev?.question?.power
   if(onlyRivals){
    room.players.forEach((p,i)=>{
     const el=$(`[data-answered="${i}"]`),status=p.answered?'已作答':'作答中'
     if(el&&el.textContent!==status)el.textContent=status
    })
    tick()
   }else if(!passive||next||prev?.rev!==room?.rev){
    render()
    if(next){
     if(room?.phase!=='reveal'){$('#arena').scrollTop=0;$('#arenaSheet').scrollTop=0}
     if(room?.phase==='done'){Sound.sfx('stamp');renderLogbook()}
     if(room?.phase==='question')$('#aStem')?.focus({preventScroll:true})
    }
   }
   onSuccess?.()
  }catch(e){
   if(seq!==serial||!inView())return
   retry=transient(e)
   if(op==='home'||(passive&&!retry)){room=null;choice=null;armed=null;render()}
   if(room&&retry)message(op==='answer'?'正在確認答案是否送達，若按鈕恢復請再送一次。':'連線暫時中斷，正在重新連線…')
   else message(e.message)
  }finally{
   if(seq===serial){busy=false;$('#arenaSheet').removeAttribute('aria-busy');schedule(retry)}
  }
 }
 function open(){
  if(!canSync()){toast('請先建立冒險者。');openSetup();return}
  room=null;choice=null;armed=null;mode='host';zone=-1;size=2;busy=false
  render(true);openLayer('arena')
  clearInterval(clock);clock=setInterval(tick,200);request('home')
 }
 function closed(){
  serial++;clearTimeout(poll);clearInterval(clock);busy=false
  $('#arenaSheet').removeAttribute('aria-busy')
  if(room&&!['waiting','done'].includes(room.phase))toast('對戰計時中，再次進入對戰島就可以接續。')
  room=null;choice=null
 }
 function boot(){
  Object.assign(ACT,{
   arenaOpen:open,arenaUpgrade:b=>upgrade(b.dataset.id),
   aMode(b){if(busy)return;mode=b.dataset.value;render();if(mode==='join')$('#aCode').focus()},
   aSize(b){if(busy)return;size=Number(b.dataset.value);for(const btn of document.querySelectorAll('[data-act="aSize"]'))btn.setAttribute('aria-pressed',String(btn===b))},
   aCreate(){zone=Number($('#aScope').value);request('create',{size,zone})},
   aJoin(){const code=$('#aCode').value.trim();if(!/^\d{6}$/.test(code)){message('請輸入 6 位數房號。');$('#aCode').focus();return}request('join',{code})},
   aStart(){request('start')},aReady(){request('ready',{ready:!room.players[room.me].ready})},
   aLeave(){mode='host';request('leave')},aReward(){request('leave',{},goGear)},aExit(){request('leave',{},()=>closeLayer('arena'))},
   aPower(b){
    const id=b.dataset.power
    if(busy||!room||room.phase!=='question'||room.question.pick!==null||room.question.power||room.used.includes(id)||!Object.hasOwn(powers,id))return
    if(id==='split'){if(!armed)request('split',{round:room.round});return}
    armed=armed===id?null:id
    Sound.sfx('tap');render()
   },
   aChoose(b){
    if(busy||!room||room.phase!=='question'||room.question.pick!==null)return
    if(room.question.removed.includes(Number(b.dataset.i)))return
    choice=Number(b.dataset.i)
    for(const el of document.querySelectorAll('[data-act="aChoose"]'))el.setAttribute('aria-pressed',String(el===b))
    $('[data-act="aAnswer"]').disabled=false;Sound.sfx('tap');tick()
   },
   aAnswer(){if(choice!==null&&room?.phase==='question'&&room.question.pick===null)request('answer',{round:room.round,choice,power:armed})}
  })
  $('#arena').addEventListener('keydown',e=>{if(e.target.id==='aCode'&&e.key==='Enter'){e.preventDefault();ACT.aJoin()}})
  $('#arena').addEventListener('input',e=>{if(e.target.id==='aCode')e.target.value=e.target.value.normalize('NFKC').replace(/\D/g,'').slice(0,6)})
  $('#arena').addEventListener('change',e=>{if(e.target.id==='aScope')zone=Number(e.target.value)})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&room&&inView()&&room.phase!=='done')request('state')})
 }
 return {boot,closed,take,entry,level,boostSig,stoneLabel,forgePanel}
})()
