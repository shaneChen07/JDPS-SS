'use strict'
// 惡魔島（一到六年級）：自選單元刷難題、只練錯題、魔島限定裝備。
// 題庫在 demon-bank.js（五、六年級）、demon-bank-34.js（三、四年級）和 demon-bank-12.js（一、二年級，全部有注音），每單元 10 題，打開惡魔島才載入需要的那一份；做題紀錄放在 rec().demon，不影響星星、郵票和排行榜。
const Demon=(()=>{
 const NAMES={"mk5":["多位小數","因數與公因數","倍數與公倍數","擴分、約分和通分","多邊形與扇形","異分母分數的加減","線對稱圖形","整數四則運算","面積","柱體、錐體和球"],"mh5":["折線圖","倍數與因數","平面圖形","公倍數與公因數","立體形體","四則運算","擴、約分與加減","面積","乘以幾分之一","扇形"],"mn5":["折線圖","因數和倍數","多邊形","擴分、約分和通分","線對稱圖形","異分母分數的加減","整數四則","面積","時間的乘除","正方體和長方體"],"mk6":["最大公因數與最小公倍數","分數除法","數量關係","小數除法","比與比值","圓周長與扇形周長","圓面積與扇形面積","速率","放大、縮小與比例尺"],"mh6":["最大公因數與最小公倍數","分數除法","小數除法","比與比值","兩量關係","圓周長與扇形周長","放大、縮小與比例尺","怎樣解題"],"mn6":["質因數分解和短除法","分數的除法","小數的除法","圓周長和圓面積","比和比值","扇形的弧長和面積","速率","數量關係"],"mk3":["10000 以內的數","四位數的加減","毫米","乘法","角","面積","除法","公升和毫升","分數"],"mh3":["10000 以內的數","角與形狀","加減","乘法","毫米與數線","除法","公斤與公克","分數","列表與規律"],"mn3":["數到 10000","四位數的加減","乘法","幾毫米","角、正方形和長方形","除法","找規律","分數","圓"],"mk4":["一億以內的數","整數的乘法","角度","整數的除法","公里","三角形","小數","整數四則","分數","統計圖"],"mh4":["一億以內的數","乘法","角度","假分數與帶分數","公里","除法","三角形與全等","兩步驟問題","二位小數","統計圖表"],"mn4":["一億以內的數","乘法","角度","除法","三角形","分數","數量關係","整數四則","小數","長度"],"mk1":["10 以內的數","比長短","排順序、比多少","分與合","方盒、圓罐、球","30 以內的數","10 以內的加法","10 以內的減法","幾點鐘"],"mh1":["10 以內的數","比長短","順序與多少","分與合","認識形狀","10 以內的加法","10 以內的減法","30 以內的數","時間"],"mn1":["數到 10","比長短","分與合","順序和多少","數到 30","加一加","認識形狀","減一減","讀鐘錶"],"mk2":["200 以內的數","二位數的直式加減","量長度","加減關係與應用","面積","兩步驟的加減","2、5、4、8 的乘法","幾時幾分","3、6、9、7 的乘法","容量與重量"],"mh2":["200 以內的數","二位數的加減法","認識公分","加減應用","容量","加減兩步驟","乘法（一）","時間","乘法（二）","面的大小比較"],"mn2":["數到 300","二位數的加減","幾公分","加減的關係與應用","容量","兩步驟的加減","2、5、4、8 的乘法","幾時幾分","3、6、7、9 的乘法","平面圖形"],"k5":["臺灣我的家","臺灣的自然環境與生活","尋根探源話臺灣","大航海時代的臺灣"],"h5":["臺灣的位置與先民足跡","臺灣登上國際舞臺","成為清帝國的領土","土地的利用與變遷"],"n5":["臺灣！我來了","島嶼上的生活樣貌","臺灣的物產資源","看見福爾摩沙"],"k6":["民主政治的發展","社會變遷下的個人發展與族群文化","戰後經濟發展、轉型與生活","臺灣的城鄉與區域發展"],"h6":["戰後經濟發展與轉型","消費選擇與理財規劃","生活中的各種規範","科技的發展與新規範"],"n6":["日本統治下的臺灣社會","邁向民主社會","戰後臺灣的經濟與城鄉發展","臺灣進行式"],"zk5":["動物世界","探索聲光世界","神祕的天空","燃燒與生鏽"],"zh5":["太陽的祕密","千變萬化的植物","奇妙的水溶液","力與運動"],"zn5":["太陽與光","植物世界","水溶液","力與運動"],"zk6":["探索天氣的變化","水溶液","動物大解密","電磁作用"],"zh6":["熱的影響與傳播","多變的天氣","發現大地的奧祕","電磁與生活"],"zn6":["多樣的天氣變化","熱對物質的影響","變動的大地","奇妙的電磁世界"],"k3":["我的家庭","學習與成長","班級與我","學校與我"],"h3":["升上三年級的新學習","校園規範和班級自治","我的校園和家庭生活","健康成長的快樂童年"],"n3":["我的新學習","學校生活","我的家庭","與人共好"],"k4":["家鄉的自然環境","家鄉的傳統住屋與器物","家鄉的傳統信仰與老街","家鄉的作息、節慶與節日"],"h4":["家鄉的地圖、地形與氣候","家鄉的人口與生活","家鄉的多元文化","家鄉的節慶、禮俗與故事"],"n4":["交通與訊息","地圖上的家鄉","認識家鄉景觀","家鄉的節慶"],"zk3":["多采多姿的植物","生活中的力","奇妙的空氣","廚房裡的科學"],"zh3":["植物大發現","磁鐵好好玩","風與空氣","奇妙的溶解"],"zn3":["認識植物","空氣和水","認識動物","磁鐵"],"zk4":["地表的靜與動","水生生物與環境","有趣的聲光現象","好玩的電路"],"zh4":["閃亮的天空","水域環境","物質變變變","聲光世界真有趣"],"zn4":["地球的夥伴—日月星辰","水中世界","光和能源","電路好好玩"],"gk1":["米米的好朋友・上學真有趣","上學真有趣・神奇故事樹","國字真簡單・來！一起玩遊戲","看！我的新發現・寫字123・閱讀階梯"],"gh1":["手拉手・排一排・來數數・找一找","雨來了・山坡上的學校・值日生・運動會・做卡片","紙飛機・一起走・大風吹・火車過山洞","請問・七彩的滑梯・秋千・回音・妹妹寫的字"],"gn1":["幸福甜蜜蜜・快樂手牽手","快樂手牽手・夢想故事屋","魔法文字・一起玩遊戲","快樂的生活"],"gk2":["查字典真簡單・生活新鮮事","歡樂的時刻","故事萬花筒","冬天的悄悄話・我最喜歡上學了"],"gh2":["心情與想像","池塘、沙灘與草叢","美食與味道","國字部件與古詩"],"gn2":["我長大了","生活小點滴","故事夢工廠","美好的時光"],"gk3":["語文萬花筒","處處有真情","臺灣風情","閱讀瞭望臺"],"gh3":["運用時間","解決問題","走進大自然","美好的祝福"],"gn3":["快樂上學去","更好的自己","人物拍立得","與動物有約"],"gk4":["歡樂好時光","人物寫真","放眼看世界","魔法變變變"],"gh4":["我愛家鄉","天空的奇想","品德小故事","海洋世界"],"gn4":["生活好滋味","超級臺灣隊","小小觀察家","跟著故事跑"],"gk5":["擁夢飛翔","生活中的藝術","生命啟示錄","與自然共舞"],"gh5":["當我們同在一起","生活大小事","山的樂章","平凡中的特別"],"gn5":["品格小學堂","自然筆記","用心看世界","作家風華"],"gk6":["品格的珍寶","品嘗美食的滋味","展現思辨的智慧","擁抱經典的真情"],"gh6":["更好的自己","智慧藏寶箱","生活好藝術","文學萬花筒"],"gn6":["美好時刻","工作圖像","問題解決","文學之窗"]}
 const ZYW=[["捨不得","捨不得󠇡"],["難不倒","難不倒󠇡"],["一個","一個󠇡"],["妹妹","妹妹󠇡"],["寶寶","寶寶󠇡"],["幾個","幾個󠇡"],["應用","應󠇡用"],["撒嬌","撒󠇡嬌"],["數到","數󠇡到"],["數數","數󠇡數󠇡"],["東西","東西󠇡"],["樣子","樣子󠇡"],["漂上","漂󠇡上"],["睡著","睡著󠇣"],["膽子","膽子󠇡"],["船長","船長󠇡"],["角色","角󠇡色"],["這個","這個󠇡"],["量長","量󠇡長"],["長大","長󠇡大"],["長滿","長󠇡滿"],["關係","關係󠇡"],["龍爪","龍爪󠇡"],["個","個󠇡"],["倒","倒󠇡"],["喔","喔󠇡"],["得","得󠇡"]]                    // 一、二年級：畫面固定文字的破音字 [詞, 標好讀音的詞]，長的排前面
 const Q=10,PITY=5
 const RATE=[[1,.5],[.8,.3],[.6,.15]]          // 答對率 → 掉落機率（10 題）
 const ART=n=>GASIsland.img('demon-'+n)
 const FLAME='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ff6a1a" d="M12 2c1 4 6 6.500 6 12a6 6 0 0 1-12 0c0-2.600 1.300-4.200 2.500-5.500.3 1.600 1 2.400 1.900 2.700C10 8 10.300 5 12 2Z"/><path fill="#ffd24a" d="M12.200 11c.5 2 2.600 2.800 2.600 5.200a2.800 2.800 0 0 1-5.600 0c0-1.600.8-2.300 1.500-3.100.3.8.7 1.100 1.100 1.200-.1-1.200 0-2.300.4-3.300Z"/></svg>'
 const HORN='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 3c-.6 4.600.9 7.700 4 9.100A6.500 6.500 0 1 0 16 12.100c3.100-1.400 4.600-4.500 4-9.100-1.300 2.700-3.300 4.200-6 4.500a7 7 0 0 0-4 0C7.300 7.200 5.300 5.700 4 3Z"/><circle cx="9.600" cy="15.500" r="1.300" fill="#fff"/><circle cx="14.400" cy="15.500" r="1.300" fill="#fff"/></svg>'
 const pad=s=>(String(s||'')+'0'.repeat(Q)).slice(0,Q)
 const uid=i=>'D'+pad2(i+1)
 const has=ver=>!!NAMES[ver||VER.id]
 const names=ver=>NAMES[ver||VER.id]||[]
 const cnt=(s,c)=>[...String(s||'')].filter(x=>x===c).length
 let D=null,dirty=false,pick={ver:'',units:new Set(),n:10,wrong:false}

 // ---------------------------------------------------------------- 題庫
 function script(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=true;s.onload=()=>ok();s.onerror=()=>{s.remove();no(Error('題庫載入失敗，請檢查網路後再試一次。'))};document.head.appendChild(s)})}
 const FILES={'56':['JD_DEMON_RAW','bank','js/demon-bank.js'],'34':['JD_DEMON_RAW34','bank34','js/demon-bank-34.js'],'12':['JD_DEMON_RAW12','bank12','js/demon-bank-12.js']},BANKS={},busy={}
 const group=ver=>{const c=String(ver||VER.id).slice(-1);return c<'3'?'12':c<'5'?'34':'56'}
 // 這個版本用的題庫：已經載入就回傳，還沒有就回傳 null
 function bank(ver){const g=group(ver),k=FILES[g][0];if(!BANKS[g]&&window[k]){BANKS[g]=JSON.parse(window[k]);window[k]=null}return BANKS[g]||null}
 function load(ver){
  const g=group(ver),f=FILES[g]
  if(bank(ver))return Promise.resolve(BANKS[g])
  if(!busy[g])busy[g]=script((GASIsland.demon&&GASIsland.demon[f[1]])||f[2]).then(()=>{if(!bank(ver))throw Error('題庫載入失敗，請重新整理再試一次。');return BANKS[g]}).finally(()=>{delete busy[g]})
  return busy[g]
 }
 // 一個單元的 10 題：[{u:單元序, k:題號, q:[題幹,正解,誘答,提示,詳解,附件], pass:短文}]
 function questions(ver,u){
  const B=bank(ver),un=B.units[ver][u],out=[]
  for(const [pid,ix] of un.r){const P=B.pools[pid];for(const i of ix){const q=P.q[i],ex=q[5]||null;out.push({u,k:out.length,q,pass:ex&&ex.g?{key:pid+ex.g,...P.p[ex.g]}:null})}}
  return out
 }

 // ---------------------------------------------------------------- 紀錄
 function book(r){r=r||rec();if(!r)return {};if(!r.demon||typeof r.demon!=='object')r.demon={};return r.demon}
 function stat(u,r){const x=(r||rec())?.demon?.[uid(u)]||{};const w=pad(x.w);return {w,f:pad(x.f),ok:cnt(w,'1'),bad:cnt(w,'2'),done:Q-cnt(w,'0'),runs:x.r||0,best:x.b||0,n:x.n||0,day:x.d||''}}
 const cleared=(r,ver)=>names(ver||(r&&r.ver)).filter((_,u)=>stat(u,r).ok>=Q).length
 const set=(s,k,v)=>s.slice(0,k)+v+s.slice(k+1)
 function mark(it,ok){
  const r=rec();if(!r)return
  const b=book(r),id=uid(it.u),x=b[id]=b[id]||{f:'',w:'',n:0,r:0,b:0,d:'',t0:0,t:0},v=ok?'1':'2',now=Date.now()
  x.f=pad(x.f);x.w=pad(x.w)
  if(x.f[it.k]==='0')x.f=set(x.f,it.k,v)
  x.w=set(x.w,it.k,v);x.n=(x.n||0)+1;x.t0=x.t0||now;x.t=now;r.updatedAt=now;dirty=true;saveLocal()
 }
 // 兩份紀錄合併：首次作答以比較早開始的那份為準，最近結果以比較新的為準
 function merge(a,b){
  a=a&&typeof a==='object'?a:{};b=b&&typeof b==='object'?b:{};const out={}
  for(const id of new Set([...Object.keys(a),...Object.keys(b)])){
   if(!/^D(0[1-9]|10)$/.test(id))continue
   const x=a[id],y=b[id];if(!x||!y){out[id]=clone(x||y);continue}
   const e=(x.t0||1e15)<=(y.t0||1e15)?[x,y]:[y,x],l=(x.t||0)>=(y.t||0)?[x,y]:[y,x]
   const mix=(p,q)=>[...pad(p)].map((c,i)=>c==='0'?pad(q)[i]:c).join('')
   out[id]={f:mix(e[0].f,e[1].f),w:mix(l[0].w,l[1].w),n:Math.max(x.n||0,y.n||0),r:Math.max(x.r||0,y.r||0),b:Math.max(x.b||0,y.b||0),d:l[0].d||l[1].d||'',t0:e[0].t0||e[1].t0||0,t:l[0].t||0}
  }
  return out
 }
 function clean(d){
  const out={},n=(x,hi)=>Math.min(hi,Math.max(0,Math.round(+x)||0)),s=x=>String(x||'').replace(/[^012]/g,'').slice(0,Q)
  if(d&&typeof d==='object')for(const [id,x] of Object.entries(d)){if(!/^D(0[1-9]|10)$/.test(id)||!x||typeof x!=='object')continue;out[id]={f:s(x.f),w:s(x.w),n:n(x.n,99999),r:n(x.r,9999),b:n(x.b,Q),d:String(x.d||'').slice(0,10),t0:+x.t0||0,t:+x.t||0}}
  return out
 }

 // ---------------------------------------------------------------- 出題
 // 同一篇短文的題目要連在一起；沒做過的、答錯的優先
 function draw(ver,units,n,wrong){
  const blocks=units.map(u=>{
   const m=new Map(),w=stat(u).w
   for(const it of questions(ver,u)){if(wrong&&w[it.k]!=='2')continue;const key=it.pass?it.pass.key:'q'+it.k;if(!m.has(key))m.set(key,[]);m.get(key).push(it)}
   const need=b=>Math.min(...b.map(it=>w[it.k]==='0'?0:w[it.k]==='2'?1:2))
   return shuffle([...m.values()]).sort((a,b)=>need(a)-need(b))
  })
  let total=blocks.flat(2).length;n=n?Math.min(n,total):total
  const out=[];let left=n
  // 每個單元輪流拿一組，湊滿題數
  for(let turn=0;left>0&&blocks.some(b=>b.length);turn++){
   const b=blocks[turn%blocks.length];if(!b.length)continue
   let i=b.findIndex(x=>x.length<=left)
   if(i<0)i=0
   const g=b.splice(i,1)[0].slice(0,left);out.push(g);left-=g.length
  }
  return shuffle(out).flat()
 }
 const pool=ver=>names(ver).map((_,i)=>i)
 function wrongOf(units){return units.reduce((a,u)=>a+stat(u).bad,0)}
 function plan(){
  const us=[...pick.units].sort((a,b)=>a-b),all=pick.wrong?wrongOf(us):us.length*Q
  return {us,all,n:pick.n?Math.min(pick.n,all):all}
 }
 function begin(us,n,wrong){
  const list=draw(VER.id,us,n,wrong)
  if(!list.length){toast('這些單元目前沒有錯題，換個單元或改成「全部題目」吧！');return}
  D={phase:'quiz',ver:VER.id,wrong:!!wrong,units:us,list:list.map(it=>({...it,order:shuffle([0,1,2,3])})),i:0,pick:null,hint:false,res:[],run:0,top:0}
  render(true);Sound.sfx('tap')
 }

 // ---------------------------------------------------------------- 掉落
 const LIMITED=()=>GEAR.filter(x=>x.r==='D')
 const mineLimited=r=>LIMITED().filter(x=>x.job===gBase(r.job))
 function poolD(r){const g=gearOf(r),J=gBase(r.job),left=LIMITED().filter(x=>!g.own[x.id]),mine=left.filter(x=>x.job===J);return mine.length?mine:left}
 function baseRate(total,ok){const p=total?ok/total:0,hit=RATE.find(x=>p>=x[0]);return hit?hit[1]*(total>=30?1.8:total>=20?1.5:1):0}
 function drop(total,ok,again){
  const r=rec(),g=gearOf(r)
  if(D.wrong||total<Q)return {why:'few'}
  let ch=baseRate(total,ok);if(!ch)return {why:'low'}
  const left=poolD(r)
  if(!left.length)return Stats.chestRoll(r,true)?{stone:true}:{why:'full'}
  ch=Math.min(.9,ch*Stats.dropMult(r))
  if(again)ch/=3
  else{g.dp=(+g.dp||0)+1;if(g.dp>PITY)ch=1}
  if(typeof window.GEAR_FORCE==='number')ch=window.GEAR_FORCE
  if(Math.random()>=ch){g.t=Date.now();gearShare(r);saveLocal();return {why:'miss',again,left:Math.max(1,PITY+1-(+g.dp||0))}}
  const it=left[Math.floor(Math.random()*left.length)],now=Date.now()
  g.own[it.id]=now;g.dp=0;g.t=now;r.updatedAt=now;GEAR_NEW.push(it.id);gearShare(r);saveLocal();gearThumbsFor([it.id])
  return {it}
 }

 // ---------------------------------------------------------------- 完成一回合
 function finish(){
  const r=rec(),day=dayKey(),total=D.res.length,ok=D.res.filter(x=>x).length,by={}
  D.list.forEach((it,i)=>{const b=by[it.u]=by[it.u]||{n:0,ok:0};b.n++;if(D.res[i])b.ok++})
  const us=Object.keys(by).map(Number),bk=book(r)
  const again=us.every(u=>stat(u,r).day===day)
  for(const u of us){const x=bk[uid(u)];if(!x)continue;if(by[u].n>=Q){x.r=(x.r||0)+1;D.record=D.record||{};if(by[u].ok>(x.b||0)){D.record[u]=x.b||0;x.b=by[u].ok}}if(total>=Q&&!D.wrong)x.d=day}
  r.updatedAt=Date.now();dirty=true
  D.by=by;D.ok=ok;D.phase='done';D.drop=drop(total,ok,again)
  saveLocal();push();renderAll();render(true)
  Sound.sfx(D.drop.it?'gear':'stamp')
 }
 function push(){if(dirty){dirty=false;queueSync()}}

 // ---------------------------------------------------------------- 注音（一、二年級）
 // 題目在題庫裡已經標好讀音；按鈕、說明和裝備名稱在這裡補上破音字的讀音
 let zyMap=null,zyRe=null
 function zhuyin(el){
  if(!VER.zy)return
  ensureBpmf()
  if(!ZYW.length)return
  if(!zyMap){zyMap=new Map(ZYW);zyRe=new RegExp('(?:'+ZYW.map(x=>x[0]).join('|')+')(?![\\u{E01E0}-\\u{E01EF}])','gu')}
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n
  while((n=w.nextNode())){const t=n.nodeValue;if(!/[\u4e00-\u9fff]/.test(t)||n.parentElement.closest('[data-q],.mat'))continue;const x=t.replace(zyRe,k=>zyMap.get(k));if(x!==t)n.nodeValue=x}
 }

 // ---------------------------------------------------------------- 畫面：選單元
 function open(units){
  if(!rec()){toast('先建立角色，再到惡魔島挑戰。');openSetup();return}
  if(!has()){toast('這個課本版本還沒有惡魔島的題目。');return}
  if(D&&(D.ver!==VER.id||D.phase!=='quiz'))D=null
  if(pick.ver!==VER.id)pick={ver:VER.id,units:new Set(),n:10,wrong:false}
  if(units)pick.units=new Set(units)
  if(!$('#demon').hidden){render(true);return}
  openLayer('demon');models();render(true)
  load().then(()=>{if(!$('#demon').hidden)render()}).catch(e=>{const m=$('#dmErr');if(m){m.textContent=e.message;m.hidden=false}else toast(e.message)})
 }
 function closed(){push();renderLogbook()}
 function dots(w){return `<i class="dm-dots" aria-hidden="true">${[...w].map(c=>`<s class="${c==='1'?'ok':c==='2'?'no':''}"></s>`).join('')}</i>`}
 // 低年級的單元名稱比較寬（有注音），在「・」的地方換行
 const nm=name=>VER.zy?name.split('・').map((x,i,a)=>`<span class="dm-nb">${esc(x)}${i<a.length-1?'・':''}</span>`).join(''):esc(name)
 function unitCard(name,u){
  const s=stat(u),on=pick.units.has(u),full=s.ok>=Q
  const txt=full?'10 題全部攻克':s.done?`答對 ${s.ok}／10${s.bad?`・錯題 ${s.bad}`:''}`:'還沒挑戰'
  return `<li><button type="button" class="dm-unit${full?' full':''}" data-act="dmUnit" data-u="${u}" aria-pressed="${on}"><span class="dm-no">${u+1}</span><span class="dm-ut"><b>${nm(name)}</b><small>${txt}${s.runs?`・練完 ${s.runs} 回`:''}</small>${dots(s.w)}</span><span class="dm-tick" aria-hidden="true">${full&&!on?HORN:'✓'}</span></button></li>`
 }
 function shelf(r,big){
  const g=gearOf(r),mine=mineLimited(r),all=LIMITED(),n=all.filter(x=>g.own[x.id]).length
  gearThumbsFor(mine.map(x=>x.id))
  return `<section class="dm-shelf" aria-label="魔島限定裝備"><h3>魔島限定裝備<small>已收集 ${n}／${all.length}</small></h3>
   <ul>${mine.map(it=>`<li class="${g.own[it.id]?'got':''}">${gearThumb(it)}<span>${esc(it.name)}</span></li>`).join('')}</ul>
   <p>做滿 10 題、答對 6 題以上，就有機會掉落；答對越多、題數越多，機會越大。連續 ${PITY} 回合沒拿到，下一回合一定會掉落。</p></section>`
 }
 function pickHTML(){
  const r=rec(),N=names(),p=plan(),bad=wrongOf([...pick.units]),done=cleared(r)
  const ready=!!bank()
  const cnts=[[10,'10 題'],[20,'20 題'],[0,'全部']]
  const say=!p.us.length?'選一個或好幾個單元，我就把最難的題目拿出來！':pick.wrong?(p.all?`這 ${p.all} 題上次難倒你了，這次換你難倒我！`:'這些單元沒有錯題，厲害！換成「全部題目」再來一次吧。'):'每題只有一次提示機會，想好了再按喔。'
  return `<div class="dm-pick">
   <header class="dm-hero"><div class="dm-sky" aria-hidden="true"></div><button class="btn btn-ghost btn-icon btn-sm dm-x" data-act="close" data-layer="demon" aria-label="離開惡魔島">✕</button><img class="dm-isle" src="${ART('isle')}" alt="長著兩支大角的火山島">
    <div class="dm-title"><div class="eyebrow">${esc(VER.label)}</div><h2 id="demonTitle">惡魔島</h2><p>自己選單元，挑戰比闖關更難的題目。每個單元 10 題，已攻克 <b>${done}</b>／${N.length} 個單元。</p></div>
    <div class="dm-say"><img src="${ART(p.us.length?'hi':'think')}" alt="小炭魔炭炭"><p>${say}</p></div></header>
   <div class="dm-cols"><section class="dm-box"><div class="dm-row"><h3>選擇單元<small>可以多選</small></h3><button type="button" class="link" data-act="dmAll">${pick.units.size===N.length?'全部取消':'全選'}</button></div>
     <ul class="dm-units${N.length<5?' few':''}">${N.map(unitCard).join('')}</ul></section>
    ${shelf(r)}</div>
   <p class="dm-err" id="dmErr" role="alert" hidden></p>
   <footer class="dm-go"><div class="dm-seg" role="group" aria-label="題目範圍"><button type="button" data-act="dmMode" data-v="0" aria-pressed="${!pick.wrong}">全部題目</button><button type="button" data-act="dmMode" data-v="1" aria-pressed="${pick.wrong}" ${bad?'':'disabled'}>只練錯題<small>${bad}</small></button></div>
    <div class="dm-seg" role="group" aria-label="這一回合的題數">${cnts.map(([v,t])=>`<button type="button" data-act="dmN" data-v="${v}" aria-pressed="${pick.n===v}">${t}</button>`).join('')}</div>
    <button type="button" class="btn dm-start" data-act="dmStart" ${p.n&&ready?'':'disabled'}>${!ready?'題庫準備中…':p.n?`開始挑戰（${p.n} 題）`:p.us.length?'沒有錯題可以練':'先選單元'}</button></footer>
  </div>`
 }

 // ---------------------------------------------------------------- 畫面：做題
 function passHTML(p){
  const poem=/詩/.test(p.cap),t=x=>poem?rich(x).replace(/／/g,'<br>'):rich(x)
  // 劇本和書信：照原來的分行；開頭空兩格就縮排，空很多格的是署名，靠右
  const own=!poem&&p.x.some(x=>/\n|^　/.test(x)),line=x=>{const k=/^　*/.exec(x)[0].length;return `<p class="${k>4?'sig':k?'in':'ln'}">${rich(x.slice(k))}</p>`}
  const body=own?p.x.map(x=>`<div>${x.split('\n').map(line).join('')}</div>`):p.x.map(x=>`<p>${t(x)}</p>`)
  return `<figure data-q class="mat dm-pass${poem?' poem':own?' own':''}"><figcaption>${esc(p.cap)}</figcaption>${body.join('')}</figure>`
 }
 function quizHTML(){
  const it=D.list[D.i],q=it.q,fb=D.fb,opts=[q[1],...q[2]],N=D.list.length,ex=q[5]&&!q[5].g?q[5]:null
  const optHTML=it.order.map((o,k)=>{let c='',m='';if(fb){if(o===0){c='right';m='✓'}else if(D.pick===o){c='wrong';m='✕'}}else if(D.pick===o)c='sel'
   return `<li><button class="opt ${c}" data-act="dmPick" data-o="${o}" ${fb?'disabled':''} aria-pressed="${D.pick===o}"><span class="k">${'ABCD'[k]}</span><span data-q>${rich(opts[o])}</span><span class="mark" aria-hidden="true">${m}</span></button></li>`}).join('')
  const good=fb&&D.pick===0,letter='ABCD'[it.order.indexOf(0)]
  const talk=fb?`<div class="feedback dm-fb ${good?'good':'bad'}" role="status"><img src="${ART(good?'yay':'oops')}" alt=""><div><b>${good?(D.run>=3?`連續答對 ${D.run} 題！`:'答對了！'):`正確答案是 ${letter}`}</b><p data-q>${rich(q[4])}</p></div></div>`
   :`<div class="dm-hint${D.hint?' on':''}"><img src="${ART(D.hint?'hint':'think')}" alt=""><p aria-live="polite" ${D.hint?'data-q':''}>${D.hint?`<b>小惡魔的悄悄話：</b>${rich(q[3])}`:'卡住了嗎？我可以偷偷告訴你一個線索。'}</p></div>`
  const acts=fb?`<div class="actions"><button class="btn dm-start" data-act="dmNext" data-autofocus>${D.i===N-1?'看結果':'下一題'}</button></div>`
   :`<div class="actions"><button class="btn btn-quiet grow" data-act="dmHint" ${D.hint?'disabled':''}>${LAMP} ${D.hint?'悄悄話聽完了':'聽悄悄話'}</button><button class="btn dm-start" data-act="dmOk" ${D.pick==null?'disabled':''}>確認答案</button></div>`
  return `<div class="dm-quiz${it.pass?' two':''}">
   <div class="dm-bar"><button class="btn btn-ghost btn-sm" data-act="dmQuit">換單元</button><div class="dm-prog"><span>第 <b>${D.i+1}</b>／${N} 題　<em>${esc(names()[it.u])}</em></span><i><s style="width:${(D.i+(fb?1:0))/N*100}%"></s></i></div><span class="dm-fire${D.run>=3?' hot':''}" title="連續答對">${FLAME}<b class="num">${D.run}</b></span><button class="btn btn-ghost btn-icon btn-sm" data-act="close" data-layer="demon" aria-label="離開惡魔島">✕</button></div>
   <h2 class="sr" id="demonTitle">惡魔島：${esc(names()[it.u])}</h2>
   <div class="dm-page">${it.pass?passHTML(it.pass):''}<div class="dm-q">
    <p class="stem" data-q tabindex="-1" data-autofocus>${rich(q[0])}</p>${ex?matHTML(ex):''}<ul class="opts">${optHTML}</ul>${talk}${acts}</div></div></div>`
 }

 // ---------------------------------------------------------------- 畫面：結果
 function dropHTML(){
  const d=D.drop,r=rec();if(!d)return ''
  if(d.it){const it=d.it,own=gBase(r.job)===it.job,on=own&&myEq(r)[it.slot]===it.id
   return `<section class="dm-loot"><div class="dm-stage" id="demonStudio" aria-label="可以拖曳旋轉的 ${esc(it.name)}">${gearThumb(it,'dm-big')}</div><div class="dm-lt"><small>惡魔島掉落了限定裝備！</small><h3>${esc(it.name)}</h3><span class="g-chip" style="--rc:${GEAR_RAR.D.c}">${GEAR_RAR.D.name}・${GEAR_SLOTS[it.slot]}・${GEAR_JOB[it.job]}</span><p>${esc(it.desc)}</p><p class="dm-stat">${Stats.itemLine(it,true)}</p>
    <div class="dm-la">${own?(on?'<span class="g-on">✓ 已穿上</span>':`<button class="btn dm-start btn-sm" data-act="gearEquip" data-id="${it.id}">穿上看看</button>`):`<span class="g-note">換成「${GEAR_JOB[it.job]}」就能穿上</span>`}<button class="link" data-act="gearOpen">打開裝備櫃</button></div></div></section>`}
  if(d.stone)return `<p class="dm-note">限定裝備你已經全部收集到了，炭炭送你 <b>1 顆升級石</b>。</p>`
  const msg={few:D.wrong?'錯題練習不會掉落裝備。把錯題練熟以後，做一回合 10 題的挑戰吧！':'做滿 10 題的回合才有機會掉落裝備。',low:'這回合沒有掉落。答對 6 成以上就有機會拿到限定裝備，看完解說再挑戰一次！',full:'限定裝備你已經全部收集到了，今天的升級石也拿滿了。明天再來吧！',
   miss:d.again?'這個單元今天已經練過，掉落機會比較低。換一個單元試試看！':`這回合沒有掉落。最多再 ${d.left} 回合，就一定會拿到限定裝備。`}[d.why]
  return msg?`<p class="dm-note">${msg}</p>`:''
 }
 function doneHTML(){
  const N=D.list.length,p=D.ok/N,bad=D.list.map((it,i)=>({it,ok:D.res[i],o:D.picks[i]})).filter(x=>!x.ok),left=wrongOf(D.units)
  const head=p===1?'全部答對，惡魔認輸了！':p>=.8?'好厲害，只差一點點！':p>=.6?'不錯喔，難題也難不倒你！':'這些題目真的很難，看完解說再來！'
  const by=Object.entries(D.by).map(([u,b])=>`<li><b>${nm(names()[u])}</b><span>${b.ok}／${b.n}</span><i><s style="width:${b.ok/b.n*100}%"></s></i>${D.record&&D.record[u]!=null&&b.n>=Q?`<em>${D.record[u]?`新紀錄（原本 ${D.record[u]} 題）`:'新紀錄'}</em>`:''}</li>`).join('')
  const review=bad.length?`<section class="dm-box"><h3>答錯的題目<small>${bad.length} 題</small></h3><div class="dm-rev" data-q>${bad.map(({it,o})=>`<details><summary>${rich(it.q[0])}</summary>${it.pass?passHTML(it.pass):it.q[5]?matHTML(it.q[5]):''}<p class="dm-a no">你的答案：${rich([it.q[1],...it.q[2]][o])}</p><p class="dm-a ok">正確答案：${rich(it.q[1])}</p><p>${rich(it.q[4])}</p></details>`).join('')}</div></section>`:''
  const more=D.wrong?'':`<button class="btn dm-start" data-act="dmAgain">再挑戰一回合</button>`
  return `<div class="dm-done"><header class="dm-score"><img src="${ART(p>=.6?'yay':'oops')}" alt=""><div><div class="eyebrow">${D.wrong?'錯題練習':'惡魔島挑戰'}完成</div><h2 id="demonTitle" tabindex="-1" data-autofocus>${head}</h2><p class="score num">${D.ok}<small> ／ ${N} 題答對</small></p></div><button class="btn btn-ghost btn-icon btn-sm" data-act="close" data-layer="demon" aria-label="離開惡魔島">✕</button></header>
   ${dropHTML()}
   <section class="dm-box"><h3>各單元表現</h3><ul class="dm-by">${by}</ul></section>${review}
   <div class="actions"><button class="btn btn-ghost grow" data-act="close" data-layer="demon">回到冒險地圖</button><button class="btn btn-quiet" data-act="dmHome">選其他單元</button>${left?`<button class="btn ${D.wrong||p<1?'dm-start':'btn-quiet'}" data-act="dmFix">只練錯題（${left} 題）</button>`:''}${more}</div></div>`
 }
 function render(top){
  const el=$('#demonSheet');if(!el||$('#demon').hidden||!rec())return
  const keep=$('#demon').scrollTop
  if(D&&D.phase==='quiz'&&!bank(D.ver))D=null
  el.dataset.phase=D?D.phase:'pick'
  el.innerHTML=!D?pickHTML():D.phase==='quiz'?quizHTML():doneHTML()
  zhuyin(el)
  if(top){$('#demon').scrollTop=0;const f=el.querySelector('[data-autofocus]')||el.querySelector('h2');if(f){if(!f.hasAttribute('tabindex')&&!/^(BUTTON|A)$/.test(f.tagName))f.setAttribute('tabindex','-1');f.focus({preventScroll:true})}}
  else $('#demon').scrollTop=keep
  Expedition.scheduleRig()
 }
 const refresh=()=>{if(!$('#demon').hidden&&(!D||D.phase!=='quiz'))render()}

 // ---------------------------------------------------------------- 日誌的入口
 function entry(){
  if(!has())return ''
  if(typeof W3!=='undefined'&&W3.on)need()   // 第一次登入時地圖早就畫好了，這時才需要補上島
  const r=rec(),n=names().length,c=cleared(r)
  return `<button type="button" data-act="demonOpen" class="arena-entry demon-entry"><img src="${ART('hi')}" alt=""><b>惡魔島</b><span>${c?`已攻克 ${c}／${n} 單元`:'自選單元刷難題'}</span><i>›</i></button>`
 }

 // ---------------------------------------------------------------- 模型（限定裝備、島嶼）：需要時才載入
 let mState=0
 function models(){
  if(mState||typeof JDM==='undefined')return
  if(JDM.has('item_mg9')){mState=2;return}
  mState=1
  script((GASIsland.demon&&GASIsland.demon.models)||'js/models-demon.js').then(()=>{mState=2;JDM.reload()}).catch(()=>{mState=0;setTimeout(()=>{if(!mState&&has())models()},45000)})
 }
 // 自己或對手穿著限定裝備，但模型還沒載入時呼叫
 function need(){setTimeout(models,60)}
 function boot(){
  Object.assign(ACT,BTN)
  const r=rec(),g=r&&gearOf(r)
  if(has()&&r||g&&Object.keys(g.own).some(id=>GEAR_BY[id]?.r==='D'))setTimeout(models,1800)
 }

 // ---------------------------------------------------------------- 教師後台
 function teacher(rows,TV){
  const N=NAMES[TV.id]
  if(!N)return `<div class="empty-state"><p><b>這個版本還沒有惡魔島題目。</b></p><p>請在上面換一個課本版本。</p></div>`
  const list=rows.map(r=>({r,s:N.map((_,u)=>stat(u,r.rec))})).filter(x=>x.s.some(s=>s.n))
  if(!list.length)return `<div class="empty-state"><p><b>還沒有學生到惡魔島挑戰。</b></p><p>惡魔島是自選單元的難題練習，每單元 10 題。學生做過題目後，這裡會列出每個單元的答對題數。</p></div>`
  const col=(p)=>`background:color-mix(in srgb,#8A3FD0 ${p}%,var(--card));color:${p>48?'#fff':'var(--ink)'}`
  const head=N.map((n,u)=>`<th class="c" title="${esc(n)}">${u+1}</th>`).join('')
  const body=list.map(({r,s})=>{const f=s.reduce((a,x)=>a+cnt(x.f,'1'),0),t=s.reduce((a,x)=>a+Q-cnt(x.f,'0'),0),n=s.reduce((a,x)=>a+x.n,0)
   return `<tr><td class="n">${esc(r.rec.cls)}</td><td class="n">${esc(r.rec.seat)}</td><td>${esc(r.rec.name)}</td>${s.map((x,u)=>x.n?`<td class="c" style="${col(Math.round(12+x.ok*7))}" title="${esc(N[u])}：答對 ${x.ok}／10，錯題 ${x.bad}，練完 ${x.runs} 回，作答 ${x.n} 題次">${x.ok}</td>`:'<td class="c" style="color:var(--line)">·</td>').join('')}<td class="n">${n}</td><td><span class="rate ${rateCls(t?f/t:null)}">${pct(t?f/t:null)}</span></td></tr>`}).join('')
  const avg=N.map((_,u)=>{let f=0,t=0;for(const x of list){const s=x.s[u].f;f+=cnt(s,'1');t+=Q-cnt(s,'0')}return t?f/t:null})
  const foot=`<tr><td colspan="3"><b>第一次就答對的比率</b></td>${avg.map(x=>`<td class="c"><span class="rate ${rateCls(x)}">${pct(x)}</span></td>`).join('')}<td></td><td></td></tr>`
  let hard=''
  if(bank(TV.id)){
   const L=[]
   N.forEach((name,u)=>questions(TV.id,u).forEach(it=>{let n=0,ok=0;for(const x of list){const c=x.s[u].f[it.k];if(c!=='0'){n++;if(c==='1')ok++}}if(n)L.push({name,it,n,p:ok/n})}))
   L.sort((a,b)=>a.p-b.p||b.n-a.n)
   hard=`<div style="display:grid;gap:10px"><h3 style="font-size:20px">最多人第一次答錯的題目</h3><ul class="ia-top">${L.slice(0,8).map(x=>`<li class="ia-item"><div class="meta"><span class="zchip">${esc(x.name)}</span><span>作答 <b class="num">${x.n}</b> 人</span><span>第一次答對 <span class="rate ${rateCls(x.p)}">${pct(x.p)}</span></span></div>${x.it.pass?`<div class="muted" style="font-size:14px">閱讀短文〈${esc(x.it.pass.cap)}〉</div>`:''}<div style="white-space:pre-line">${rich(x.it.q[0])}</div><div class="muted" style="font-size:14px">正確答案：${rich(x.it.q[1])}</div></li>`).join('')}</ul></div>`
  }else{load(TV.id).then(()=>{if(!$('#teacher').hidden&&T.tab==='demon')renderTeacher()}).catch(()=>{});hard='<p class="note" role="status">正在準備題目分析…</p>'}
  return `<p class="muted" style="font-size:14px">惡魔島是學生自選單元的難題練習（每單元 10 題），成績不影響星星和排行榜。格子裡是目前答對的題數（最近一次作答），「·」表示還沒挑戰。</p>
   <div class="tbl-wrap"><table class="tbl hm"><thead><tr><th>班級</th><th>座號</th><th>姓名</th>${head}<th>作答題次</th><th>首次答對率</th></tr></thead><tbody>${body}</tbody><tfoot>${foot}</tfoot></table></div>
   <p class="muted" style="font-size:14px">${N.map((n,u)=>`${u+1}. ${esc(n)}`).join('　')}</p>${hard}`
 }

 // 匯出成績表：最右邊多幾欄，惡魔島各單元目前答對的題數（滿分 10）
 function csv(TV){
  const N=NAMES[TV.id]||[]
  if(!N.length)return {head:[],row:()=>[]}
  return {head:['惡魔島作答題次',...N.map(n=>'惡魔島 '+n)],row:r=>{const s=N.map((_,u)=>stat(u,r));return [s.reduce((x,y)=>x+y.n,0)||'',...s.map(x=>x.n?x.ok:'')]}}
 }

 // ---------------------------------------------------------------- 按鈕
 const BTN={
  demonOpen(){Sound.sfx('tap');open()},
  dmUnit(b){const u=+b.dataset.u;pick.units.has(u)?pick.units.delete(u):pick.units.add(u);if(pick.wrong&&!wrongOf([...pick.units]))pick.wrong=false;Sound.sfx('tap');render();$(`#demonSheet [data-u="${u}"]`)?.focus({preventScroll:true})},
  dmAll(){const N=names().length;pick.units=pick.units.size===N?new Set():new Set(pool());if(!pick.units.size)pick.wrong=false;render();$('#demonSheet [data-act="dmAll"]')?.focus({preventScroll:true})},
  dmMode(b){pick.wrong=b.dataset.v==='1';render();$(`#demonSheet [data-act="dmMode"][data-v="${b.dataset.v}"]`)?.focus({preventScroll:true})},
  dmN(b){pick.n=+b.dataset.v;render();$(`#demonSheet [data-act="dmN"][data-v="${b.dataset.v}"]`)?.focus({preventScroll:true})},
  dmStart(){const p=plan();if(bank()&&p.n)begin(p.us,p.n,pick.wrong)},
  dmPick(b){if(!D||D.fb)return;D.pick=+b.dataset.o;document.querySelectorAll('#demonSheet .opt').forEach(x=>{const on=x===b;x.classList.toggle('sel',on);x.setAttribute('aria-pressed',on)});const c=$('#demonSheet [data-act="dmOk"]');if(c)c.disabled=false;Sound.sfx('tap')},
  dmHint(){if(!D||D.fb||D.hint)return;D.hint=true;render()},
  dmOk(){if(!D||D.fb||D.pick==null)return;const it=D.list[D.i],ok=D.pick===0;D.fb=true;D.res[D.i]=ok;(D.picks=D.picks||[])[D.i]=D.pick;D.run=ok?D.run+1:0;mark(it,ok);Sound.sfx(ok?'ok':'no');render();const f=$('#demonSheet .dm-fb');if(f)f.scrollIntoView({block:'nearest',behavior:REDUCED?'auto':'smooth'});$('#demonSheet [data-act="dmNext"]')?.focus({preventScroll:true})},
  dmNext(){if(!D||!D.fb)return;D.fb=false;D.pick=null;D.hint=false;if(D.i>=D.list.length-1){finish();return}D.i++;render(true)},
  dmQuit(){const n=D&&D.res.length;D=null;push();render(true);if(n)toast('做過的題目都記下來了，隨時可以再回來練。')},
  dmHome(){D=null;render(true)},
  dmAgain(){const d=D;D=null;begin(d.units,d.list.length,false)},
  dmFix(){const d=D;D=null;pick.wrong=true;begin(d.units,0,true)}
 }
 return {open,closed,entry,render,refresh,merge,clean,stat,has,names,cleared,load,questions,models,need,boot,teacher,csv,get state(){return D},get pick(){return pick},baseRate,NAMES,Q}
})()
