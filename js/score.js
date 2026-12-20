'use strict'
const scorePlayer=(()=>{
 const original={title:'迎風啟航',file:'lantern'}
 const lighthouse={title:'燈塔的約定',file:'lighthouse',link:'https://suno.com/song/522fd419-46a1-43f9-8338-f2590d04bffd'}
 const prompt='An original orchestral game theme for a joyful school-age expedition across the islands of Taiwan. Instrumental only. An instantly memorable pentatonic flute melody over rolling Celtic harp, pizzicato strings, warm acoustic guitar, marimba, woodwind answers and soft brushed drums. 6/8, 82 dotted-quarter bpm, D major. Imagine an island lighthouse, a canopy bridge, a skyship and a starry observatory. Bright, warm, buoyant, intimate, polished stereo. No voices, no spoken words, no loud effects. Smooth ending designed to loop back into the opening. 2 minutes.'
 const deck=new Audio()
 deck.preload='none';deck.loop=true
 let route=null,source=null
 let custom=lighthouse, song=lighthouse, gain=.38, fx=.7, frame=0, choice='', serial=0
 const pref=k=>{try{return localStorage.getItem('island-audio-'+k)}catch{return null}}
 const save=(k,v)=>{try{localStorage.setItem('island-audio-'+k,String(v))}catch{}}
 const clean=v=>Math.max(0,Math.min(1,+v||0))
 function setVolume(){
  const quiet=!$('#play').hidden||!$('#bonus').hidden||!$('#arena').hidden
  const to=STORE.music&&!document.hidden?gain*(quiet?.26:1):0
  const f0=performance.now(),v0=route?route.gain.value:deck.volume
  cancelAnimationFrame(frame)
  function tick(){const t=Math.min(1,(performance.now()-f0)/400);const v=clean(v0+(to-v0)*t);if(route)route.gain.value=v;else deck.volume=v;if(t<1)frame=requestAnimationFrame(tick)}
  tick()
  if(!$('#scoreSettings').hidden)$('#nowPlaying').textContent=STORE.music?(quiet?'讀題中，配樂已調低':'播放中'):'已暫停'
 }
 function updateFx(){if(Sound.master){Sound.master.gain.value=fx*.82;Sound.drums.gain.value=fx*.65}}
 function draw(){
  $('#trackName').textContent=song.title
  $('#scoreSwitch').textContent=STORE.music?'暫停音樂':'播放音樂'
  $('#scoreSource').hidden=!custom
  $('#scoreSource').textContent=song===original?'切換至 '+(custom?.title||'自訂配樂'):'切換至迎風啟航'
  $('#songLink').hidden=!song.link||song.link===lighthouse.link
  $('#songLink').href=song.link||'https://suno.com/'
  $('#scoreMiniTitle').textContent=song.title
  $('#scoreMini').classList.toggle('playing',!!STORE.music)
  $('#scoreMini').title=(STORE.music?'播放中 · ':'音樂設定 · ')+song.title
  $('#scoreMini').setAttribute('aria-label','音樂設定，'+song.title)
  $('#volBGM').value=String(Math.round(gain*100));$('#volFX').value=String(Math.round(fx*100))
  $('#volBGMVal').textContent=$('#volBGM').value+'%'
  $('#volFXVal').textContent=$('#volFX').value+'%'
  setVolume()
 }
 function change(s){
   const was=STORE.music;deck.pause();deck.removeAttribute('src');song=s
   if(was)play();else draw()
 }
 function failed(n){
   if(n!==serial)return
   if(song!==original){toast('配樂暫時讀取不到，改播《迎風啟航》。');change(original);return}
   stop();toast('目前無法播放，請再按一次音樂按鈕。')
 }
 async function play(){
   STORE.music=true;Sound.on=true;Sound.ensure();updateFx()
   const n=++serial
   draw();renderTop()
   if(!deck.getAttribute('src')){
     try{
       const url=await GASIsland.audio(song.file)
       if(n!==serial||!STORE.music)return
       deck.src=url
     }catch(e){failed(n);return}
   }
   if(!source&&Sound.ctx?.createMediaElementSource){
    try{
     const c=Sound.ctx,g=c.createGain()
     g.gain.value=0;g.connect(c.destination)
     source=c.createMediaElementSource(deck);source.connect(g);route=g
    }catch{}
   }
   if(route){deck.volume=1;route.gain.value=0}else deck.volume=0
   deck.play().catch(()=>failed(n))
   draw();renderTop()
 }
 function stop(){serial++;STORE.music=false;Sound.on=false;deck.pause();draw();renderTop()}
 async function load(){
  try{
   const d=await GASIsland.rpc('apiTrackInfo')
   if(d&&d.version){
    custom={title:d.title,link:d.link||'',file:'song-'+d.version}
    if(choice!=='original')change(custom);else draw()
   }
  }catch{}
 }
 function admin(){
   return `<div class="studio"><h3>遊戲配樂</h3><p>目前使用《${esc((custom||original).title)}》。玩家可切換至《迎風啟航》。</p>
   <p><a class="link" target="_blank" rel="noreferrer" href="${lighthouse.link}">在 Suno 聽《燈塔的約定》A 版</a> · <a class="link" target="_blank" rel="noreferrer" href="https://suno.com/song/865fdd54-8488-4c55-8b26-0a71724037e3">聽 B 版</a></p>
   <div class="row"><a class="btn btn-ghost" href="https://suno.com/create" rel="noopener noreferrer" target="_blank">前往 Suno 作曲</a><button class="btn btn-quiet" data-act="copyBrief" type="button">複製海島配樂提示詞</button></div>
   <details><summary>查看配樂提示詞</summary><p lang="en">${esc(prompt)}</p></details>
   <form id="songForm"><label>曲名<input class="input" name="title" required maxlength="60" placeholder="例：燈塔的約定"></label>
   <label>Suno 歌曲分享連結（選填）<input type="url" class="input" name="song" placeholder="https://suno.com/song/…"></label>
   <label>可供遊戲使用的 MP3 音檔（15 MB 以內）<input class="input" name="track" type="file" accept=".mp3,audio/mpeg" required></label>
   <audio controls id="songPreview" hidden></audio><p class="note">儲存後會取代全站的自訂配樂。請先確認音檔可供學生使用。所有玩家都能看見你填寫的歌曲連結。</p><button class="btn btn-primary" type="submit">儲存並套用</button>
   <p id="songStatus" role="status"></p></form></div>`
 }
 let tmp=''
 async function upload(form){
  const data=new FormData(form),file=data.get('track'),link=(data.get('song')||'').trim().split(/[?#]/)[0].replace(/\/$/,'')
  const button=form.querySelector('button'),status=$('#songStatus')
  button.disabled=true
  try{
   if(!file.size||file.size>15*1024*1024)throw Error('請使用 15 MB 以內的音檔。')
   if(link&&!/^https:\/\/(?:www\.)?suno\.com\/(?:s|song)\/[A-Za-z0-9_-]{5,95}$/.test(link))throw Error('請貼上 Suno 的歌曲分享連結。')
   status.textContent='正在儲存音樂…'
   const base64=await new Promise((resolve,reject)=>{
     const fr=new FileReader()
     fr.onerror=()=>reject(Error("音樂檔讀取失敗。"))
     fr.onload=()=>resolve(String(fr.result).split(',')[1])
     fr.readAsDataURL(file)
   })
   await GASIsland.rpc('apiTrackSave',[String(data.get('title')||''),link,base64])
   choice='custom';save('track',choice);await load();renderTeacher()
   toast('已儲存。玩家下次開啟遊戲就能聽到新配樂。')
  }catch(e){status.textContent=e.message}finally{button.disabled=false}
 }
 function boot(){
   choice=pref('track')||'';if(choice==='original')song=original
   gain=clean(pref('bgm')??gain);fx=clean(pref('fx')??fx)
   document.querySelectorAll('.suno-pair a,#songLink').forEach(a=>a.addEventListener('click',()=>{if(STORE.music)stop()}))
   draw();load().then(()=>{if(!STORE.music&&song)GASIsland.audio(song.file).catch(()=>{})})
   document.addEventListener('change',e=>{
    if(e.target.name!=='track'||!e.target.files?.length)return
    if(tmp)URL.revokeObjectURL(tmp)
    tmp=URL.createObjectURL(e.target.files[0])
    const p=$('#songPreview');p.src=tmp;p.hidden=false;p.onplay=()=>{if(STORE.music)stop()}
   })
   document.addEventListener('submit',e=>{if(e.target.id==='songForm'){e.preventDefault();upload(e.target)}})
   document.addEventListener('visibilitychange',()=>{if(document.hidden)deck.pause();else if(STORE.music)play()})
   window.addEventListener('pagehide',()=>deck.pause())
   $('#volBGM').oninput=e=>{gain=clean(e.target.value/100);save('bgm',gain);draw()}
   $('#volFX').oninput=e=>{fx=clean(e.target.value/100);save('fx',fx);updateFx();draw()}
   $('#volFX').onchange=()=>Sound.sfx('ok')
   for(const id of ['play','bonus','arena','scoreSettings'])new MutationObserver(setVolume).observe($('#'+id),{attributes:true,attributeFilter:['hidden']})
   ACT.music=()=>STORE.music?stop():play()
   ACT.soundPanel=()=>{openLayer('scoreSettings');draw()}
   ACT.trackSwap=()=>{const s=song===original?custom:original;if(s){choice=s===original?'original':'custom';save('track',choice);change(s)}}
   ACT.copyBrief=async()=>{try{await navigator.clipboard.writeText(prompt);toast('已複製配樂提示詞。')}catch{window.prompt('請複製這段提示詞',prompt)}}
 }
 return {boot,admin}
})()
