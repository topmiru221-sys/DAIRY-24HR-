// DAIRY 24HR 1.0 — original 3D game runtime and 24-hour story orchestration.
// 44 scenes from user's V3.1, no imports from the old DAIRY24HR or RE:BORN.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as skeletonClone} from 'three/addons/utils/SkeletonUtils.js';
import {buildFarm,STATIONS} from './world.mjs?v=110';
import {loadCast} from './assets.mjs?v=110';
import {SCENES,CHAPTERS,RANDOM_EVENTS,ENDINGS} from './story.mjs?v=110';
import {newGame,currentScene,currentChapter,getVariant,choose,next,progress,evaluateEnding,eventForNow,resolveEvent,sceneTask,modeLabel,restore} from './engine.mjs?v=110';
const $=id=>document.getElementById(id);
const mobile=matchMedia('(max-width:700px)').matches;
const oldSave='DAIRY24HR_MAIN_V100';
const overlayIds=['storyModal','eventModal','mapModal','journalModal','endingModal'];
const current={state:null,mode:'standard',world:null,cast:null,renderer:null,camera:null,scene:null,
 started:false,dialog:false,position:null,moveTo:null,direction:new Set(),yaw:.80,pitch:.66,dist:mobile?16:19,
 sky:null,sun:null,ambient:null,last:0,t:0,frame:0,quality:mobile?1.17:1.7,selected:0,formPlayed:false,
 camEye:new THREE.Vector3(0,21,29),camLook:new THREE.Vector3(),fpsTick:0,fpsCount:0,
 audio:false,context:null,track:new Map(),startedAt:0,sceneOpened:false};
const store={
 save(){if(!current.state)return;try{localStorage.setItem(oldSave,JSON.stringify(current.state));}catch(_){}},
 load(){try{return restore(localStorage.getItem(oldSave)||'')}catch{return null;}}
};
function modalsClose(){for(const id of overlayIds)$(id).hidden=true;current.dialog=false;}
function toast(message,ms=2800){const el=$('toast');el.textContent=message;el.classList.add('show');
 clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),ms);}
function showFatal(message){$('startScreen').hidden=true;$('loadingError').hidden=false;$('loadingErrorText').textContent=message;}
function station(id){return STATIONS.find(x=>x.id===id)||STATIONS[0]}
function sceneIsCutscene(scene){
 return scene.chapter===8||scene.chapter===9||scene.id==='P00-S00'||scene.chapter===7||scene.id==='P00-S01';
}
function clockInfo(){
 const s=current.state;if(!s)return {hour:8,min:0};
 const raw=currentScene(s).time||'04:00';const [hour,min]=raw.split(':').map(Number);
 return {hour:hour||0,min:min||0};
}
function focusStation(){return station(current.state?currentScene(current.state)?.station:'home')}
function sound(kind='complete'){
 if(!current.audio)return;
 try{
  const ctx=current.context||(current.context=new (window.AudioContext||window.webkitAudioContext)());
  if(ctx.state==='suspended')ctx.resume();
  const tones=kind==='warn'?[260,230]:kind==='newchapter'?[392,523,659]:[523,587];
  for(let i=0;i<tones.length;i++){
   const o=ctx.createOscillator(),v=ctx.createGain(),tm=ctx.currentTime+i*.11;
   o.type='sine';o.frequency.value=tones[i];v.gain.setValueAtTime(.001,tm);
   v.gain.exponentialRampToValueAtTime(.045,tm+.014);
   v.gain.exponentialRampToValueAtTime(.001,tm+.30);
   o.connect(v);v.connect(ctx.destination);o.start(tm);o.stop(tm+.31);
  }
 }catch(_){}
}
function bound(n,min,max){return Math.max(min,Math.min(max,n))}
function worldNear(){
 const actor=current.cast?.hero?.root;const focus=focusStation();
 if(!actor||!focus)return false;
 return Math.hypot(focus.x-actor.position.x,focus.z-actor.position.z)<5.4;
}
function refreshHUD(){
 if(!current.state)return;
 const st=current.state,s=currentScene(st),ch=currentChapter(st),p=progress(st),loc=focusStation();
 $('dayChapter').textContent=(s.chapter===0?'序章':('CH'+String(s.chapter).padStart(2,'0')))+'｜'+ch[1];
 $('clock').textContent=s.time||'04:00';
 const t=clockInfo(),night=t.hour>=19||t.hour<5;
 $('dayWeather').textContent=night?'🌙 夜班與休息':'☀️ 日間作業';
 $('progressText').textContent=(st.index+1)+' / '+SCENES.length;
 $('progressBar').style.width=p.percent+'%';
 $('objectiveTitle').textContent=s.title;
 $('objectiveLoc').textContent='📍 '+loc.name;
 $('objectiveIcon').textContent=loc.icon;
 $('locationLabel').textContent=loc.name;
 const inRange=worldNear()||sceneIsCutscene(s);
 $('buttonStory').textContent=inRange?'📖 開始本幕':'📖 前往並開始';
 $('buttonStory').disabled=false;
 $('interactPrompt').hidden=!inRange||current.dialog||!current.started;
 $('interactLabel').textContent=sceneIsCutscene(s)?'切換到故事畫面':(sceneTask(s)+'・按 E');
 current.world?.animate(current.t,s.station);
 current.cast?.setFocus(s.station);
}
function mapCoords(x,z){return {left:(50+x/106*100)+'%',top:(50+z/94*100)+'%'}}
function buildMap(){
 const board=$('mapIllustration'),list=$('mapList');board.querySelectorAll('.mapDot').forEach(el=>el.remove());list.textContent='';
 const target=focusStation();
 for(const st of STATIONS){
  const dot=document.createElement('span');dot.className='mapDot';dot.textContent=st.icon;dot.title=st.name;
  const pos=mapCoords(st.x,st.z);dot.style.left=pos.left;dot.style.top=pos.top;board.append(dot);
  const b=document.createElement('button');b.className='mapBtn'+(st.id===target.id?' focus':'');b.textContent=st.icon+' '+st.name;
  b.onclick=()=>{modalsClose();navigateTo(st.id);};list.append(b);
 }
 const hero=current.cast.hero.root.position,p=mapCoords(hero.x,hero.z);
 $('mapPlayer').style.left=p.left;$('mapPlayer').style.top=p.top;
}
function journal(){
 if(!current.state)return;const st=current.state;
 $('journalSummary').textContent='';
 const vals=[['故事進度',progress(st).done+'/'+SCENES.length],['紀錄已確認',String(st.record)],
 ['風險已分流',String(st.riskControlled)],['已記下的待補項',String(st.notes.length)],
 ['乳質主線變體',getVariant(st).id],['遊戲節奏',modeLabel(st.mode)]];
 for(const [name,val]of vals){const c=document.createElement('div');c.className='statusItem';
 const lab=document.createElement('span');lab.textContent=name;const strong=document.createElement('strong');strong.textContent=val;
 c.append(lab,strong);$('journalSummary').append(c);}
 const notes=$('journalNotes');notes.textContent='';
 for(const row of st.notes.slice(-16).reverse()){
  const n=document.createElement('div');n.className='logEntry';
  n.textContent=(row.scene||'紀錄')+'｜'+row.text;notes.append(n);
 }
 if(!st.notes.length){const p=document.createElement('div');p.className='logEntry';p.textContent='完整的工作紀錄會隨著一天的故事逐步累積。';notes.append(p);}
}
function navigateTo(id,{quick=false}={}){
 const s=station(id),hero=current.cast.hero.root.position;
 const d=Math.hypot(s.x-hero.x,s.z-hero.z);
 if(d<5){toast('📍 已抵達 '+s.name+'，可以開始互動');return;}
 if(quick){
  // A deliberate fast travel scene transition to keep the 24h story enjoyable.
  hero.set(s.x+2.0,0,s.z+4.6);
  current.moveTo=null;
  current.camLook.set(hero.x,1.5,hero.z);
  current.camEye.set(hero.x+10,16,hero.z+12);
  toast('🧭 已快速前往「'+s.name+'」，現在可以開始故事。',3300);
  refreshHUD();return;
 }
 current.moveTo={x:s.x,z:s.z};
 toast('🧭 正跟著牧場故事前往「'+s.name+'」',2700);
}
function openStory(){
 if(!current.state||current.state.ended)return;
 const s=currentScene(current.state),remote=sceneIsCutscene(s);
 if(!remote&&!worldNear())navigateTo(s.station,{quick:true});
 modalsClose();current.dialog=true;current.moveTo=null;current.sceneOpened=true;
 $('storyModal').hidden=false;
 const ch=currentChapter(current.state),focus=focusStation();
 $('storyChapter').textContent=(s.chapter===0?'PROLOGUE':('CH'+String(s.chapter).padStart(2,'0')))+' · '+ch[1];
 $('storyTime').textContent=(s.time||ch[2])+' · '+(s.location||focus.name);
 $('storyTitle').textContent=s.title;
 $('storyDescription').textContent=s.description||'先了解現場情況，和今天同班的人交換觀察與工作安排。';
 const dialogue=$('dialogLines');dialogue.textContent='';
 const lines=s.dialogue?.length?s.dialogue:[
  {speaker:s.chapter>=8?'阿哲':'玩家',text:sceneTask(s)+'，把看見的事實和還不知道的部分分開。'}
 ];
 for(const line of lines.slice(0,3)){
  const row=document.createElement('div');row.className='dialogue';
  const person=document.createElement('span');person.className='speaker';person.textContent=line.speaker;
  const text=document.createElement('span');text.className='line';text.textContent=line.text;
  row.append(person,text);dialogue.append(row);
 }
 // Everyday scenes have interaction, not forced multiple-choice quiz at every station.
 const task=$('storyOptionTitle'),options=$('storyOptions'),feed=$('feedback');
 feed.hidden=true;feed.textContent='';options.textContent='';
 const choice=current.state.choices[s.id];
 current.formPlayed=!!current.state.dialogueRead[s.id];
 if(s.decision){
  task.textContent='你會怎麼處理？ '+s.decision.prompt;
  for(let i=0;i<s.decision.choices.length;i++){
   const item=s.decision.choices[i],button=document.createElement('button');
   button.textContent=(i===0?'🌿 ':'⚠️ ')+item[0];
   if(choice?.option===i)button.classList.add('selected');
   button.onclick=()=>{
    const result=choose(current.state,i);sound(result.ok?'complete':'warn');
    feed.hidden=false;feed.textContent=result.message;
    for(const b of options.querySelectorAll('button'))b.classList.remove('selected','rejected');
    button.classList.add(result.ok?'selected':'rejected');
    $('nextStory').disabled=!result.ok;store.save();
    if(result.ok)current.formPlayed=true;
   };
   options.append(button);
  }
  if(choice){feed.hidden=false;feed.textContent=choice.option===0?'已完成這項決策與紀錄。':'這筆工作仍需修正。';}
  $('nextStory').disabled=!choice||choice.option!==0;
 }else{
  task.textContent='🌿 現場行動';
  const b=document.createElement('button');b.textContent='🔎 '+sceneTask(s)+'，留下這班看見的事實';
  b.classList.toggle('selected',current.formPlayed);
  b.onclick=()=>{current.state.dialogueRead[s.id]=true;current.formPlayed=true;b.classList.add('selected');feed.hidden=false;
   feed.textContent='已完成本幕觀察，其他待確認的事情會依交班追蹤。';$('nextStory').disabled=false;store.save();sound('complete');};
  options.append(b);
  $('nextStory').disabled=!current.formPlayed;
 }
}
function startEvent(id){
 const evt=RANDOM_EVENTS.find(x=>x.id===id);if(!evt)return;
 modalsClose();current.dialog=true;$('eventModal').hidden=false;
 $('eventTitle').textContent=evt.id+'｜'+evt.title;
 $('eventDescription').textContent='牧場工作常有變化。你可以保留耳標、時間、區域等客觀紀錄，按場內分工交給負責人；不需要一個人包辦專業處置。';
}
function moveAfterStory(){
 refreshHUD();const s=currentScene(current.state);
 if(sceneIsCutscene(s))setTimeout(()=>{if(current.started&&!current.dialog)openStory()},400);
 else {toast('🌼 新的一幕：'+s.title,2700);}
 if(eventForNow(current.state))setTimeout(()=>startEvent(current.state.eventActive),450);
}
function toEnding(){
 const st=current.state,ending=ENDINGS.find(x=>x.id===st.ending)||evaluateEnding(st);
 modalsClose();current.dialog=true;$('endingModal').hidden=false;
 $('endingTitle').textContent=ending.id+'｜'+ending.title;
 $('endingQuote').textContent='「'+ending.line+'」——'+ending.speaker;
 const status=$('endingStatus');status.textContent='';
 for(const [label,num]of [['交班與紀錄',st.record],['風險分流',st.riskControlled],['工作合作',st.coordination],['需修正事項',st.unsafeAttempts]]){
  const d=document.createElement('div');d.textContent=label+'：'+num;status.append(d);
 }
 store.save();sound('newchapter');
}
function finishScene(){
 if(!current.state)return;
 const old=currentScene(current.state);
 const ok=next(current.state);
 if(!ok){toast('請先完成本幕的現場觀察或選擇，不能直接跳過交接。');return;}
 store.save();modalsClose();
 if(current.state.ended){toEnding();return;}
 if(currentScene(current.state).chapter!==old.chapter)sound('newchapter');
 moveAfterStory();
}
function setControlHandlers(){
 $('closeStory').onclick=()=>modalsClose();
 $('nextStory').onclick=finishScene;
 $('buttonStory').onclick=()=>openStory();
 $('buttonRoute').onclick=()=>navigateTo(currentScene(current.state)?.station||'home',{quick:true});
 $('buttonMap').onclick=()=>{modalsClose();buildMap();$('mapModal').hidden=false;current.dialog=true;};
 $('buttonJournal').onclick=()=>{modalsClose();journal();$('journalModal').hidden=false;current.dialog=true;};
 $('closeMap').onclick=modalsClose;$('closeJournal').onclick=modalsClose;
 $('eventSafe').onclick=()=>{const r=resolveEvent(current.state,'log');store.save();modalsClose();toast(r.message);openStory();};
 $('eventSkip').onclick=()=>{const r=resolveEvent(current.state,'ignore');store.save();modalsClose();toast(r.message);openStory();};
 $('restartGame').onclick=()=>{current.state=newGame(current.mode,Math.floor(Math.random()*1e7));current.cast.hero.root.position.set(-30,0,35);
  store.save();modalsClose();refreshHUD();openStory();};
 $('buttonCamera').onclick=()=>{current.dist=current.dist<19?29:mobile?16:18;
  current.pitch=current.dist>20?.95:.68;toast('📷 已切換'+(current.dist>20?'遠距俯視':'近距探索')+'鏡頭');};
 $('buttonSound').onclick=()=>{current.audio=!current.audio;$('buttonSound').textContent=current.audio?'🔊':'🔉';if(current.audio)sound();};
 $('reload').onclick=()=>location.reload();
 for(const button of document.querySelectorAll('[data-mode]'))button.onclick=()=>{
  current.mode=button.dataset.mode;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 };
 $('beginButton').onclick=()=>{
  current.state=newGame(current.mode,Math.floor(Math.random()*99999997));
  current.started=true;current.cast.hero.root.position.set(-30,0,35);$('startScreen').hidden=true;store.save();refreshHUD();openStory();
 };
 $('resumeButton').onclick=()=>{const old=store.load();if(!old)return;
  current.state=old;current.mode=old.mode;current.started=true;
  $('startScreen').hidden=true;refreshHUD();
  if(old.ended)toEnding();else if(eventForNow(old))startEvent(old.eventActive);else openStory();
 };
 $('actionButton').onclick=()=>{if(!current.started||current.dialog)return;openStory()};
 const dirMap={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
 addEventListener('keydown',e=>{
  if(!current.started)return;
  if(current.dialog){if(e.code==='Escape')modalsClose();else if(e.code==='Enter'&&!$('storyModal').hidden&&!$('nextStory').disabled)finishScene();return;}
  const dir=dirMap[e.code];if(dir){e.preventDefault();current.direction.add(dir);current.moveTo=null;return;}
  if(['KeyE','Space'].includes(e.code)){e.preventDefault();openStory();}
  if(e.code==='KeyM')$('buttonMap').click();
 });
 addEventListener('keyup',e=>{const dir=dirMap[e.code];if(dir)current.direction.delete(dir)});
 addEventListener('blur',()=>current.direction.clear());
 for(const el of document.querySelectorAll('#dpad button')){
  const dir=el.dataset.dir;
  el.onpointerdown=e=>{if(!current.started||current.dialog)return;e.preventDefault();current.direction.add(dir);current.moveTo=null;
   el.classList.add('active');try{el.setPointerCapture(e.pointerId)}catch(_){}};
  for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,()=>{current.direction.delete(dir);el.classList.remove('active')});
 }
}
function setCanvasHandlers(){
 const canvas=$('gameCanvas'),pointers=new Map();let begin=null,pinch=0,drag=false;
 canvas.addEventListener('pointerdown',e=>{
  if(!current.started||current.dialog)return;e.preventDefault();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  try{canvas.setPointerCapture(e.pointerId)}catch(_){}
  if(pointers.size===1){begin={x:e.clientX,y:e.clientY};drag=false;}
  else{const p=[...pointers.values()];pinch=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);drag=true;}
 });
 canvas.addEventListener('pointermove',e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(pointers.size===1){
   if(begin&&Math.hypot(e.clientX-begin.x,e.clientY-begin.y)>6)drag=true;
   if(drag){current.yaw-=dx*.006;current.pitch=bound(current.pitch+dy*.004,.49,1.12);}
  }else if(pointers.size===2){
   const two=[...pointers.values()],d=Math.hypot(two[0].x-two[1].x,two[0].y-two[1].y);
   if(pinch>0)current.dist=bound(current.dist*pinch/d,10,39);
   pinch=d;
  }
 });
 const done=e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(!pointers.size)pinch=0;};
 canvas.addEventListener('pointerup',done);canvas.addEventListener('pointercancel',done);
 canvas.addEventListener('wheel',e=>{if(!current.started||current.dialog)return;e.preventDefault();current.dist=bound(current.dist*(e.deltaY>0?1.085:.922),10,40);},{passive:false});
}
function moveCharacter(dt){
 const hero=current.cast.hero.root;let x=0,z=0;
 const fwd=new THREE.Vector3(-Math.sin(current.yaw),0,-Math.cos(current.yaw));
 const right=new THREE.Vector3(Math.cos(current.yaw),0,-Math.sin(current.yaw));
 for(const dir of current.direction){
  if(dir==='up'){x+=fwd.x;z+=fwd.z;}
  if(dir==='down'){x-=fwd.x;z-=fwd.z;}
  if(dir==='left'){x-=right.x;z-=right.z;}
  if(dir==='right'){x+=right.x;z+=right.z;}
 }
 let len=Math.hypot(x,z);
 if(len<.01&&current.moveTo){
  const dx=current.moveTo.x-hero.position.x,dz=current.moveTo.z-hero.position.z;
  const dist=Math.hypot(dx,dz);
  if(dist>3.8){x=dx/dist;z=dz/dist;len=1;}
  else{current.moveTo=null;toast('📍 已經抵達故事地點，按 E 開始互動');}
 }
 if(len<.01)return false;
 x/=len;z/=len;
 const speed=current.moveTo?10.4:4.8;
 hero.position.x=bound(hero.position.x+x*speed*dt,-49,49);
 hero.position.z=bound(hero.position.z+z*speed*dt,-44,44);
 const heading=Math.atan2(-x,-z);
 const angle=Math.atan2(Math.sin(heading-hero.rotation.y),Math.cos(heading-hero.rotation.y));
 hero.rotation.y+=angle*Math.min(1,dt*13);
 return true;
}
if(new URLSearchParams(location.search).has('qa')){
 window.__DAIRY_QA_CAMERA=(dist=13,pitch=.55)=>{
  current.dist=bound(dist,9,45);current.pitch=bound(pitch,.40,1.12);
 };
 window.__DAIRY_QA_TRAVEL=(id)=>navigateTo(id,{quick:true});
 window.__DAIRY_QA=()=>({
  started:current.started,dialog:current.dialog,frame:current.frame,
  story:current.state?currentScene(current.state).id:null,
  worldNear:current.state?worldNear():null,
  location:current.state?focusStation():null,
  hero:current.cast?.hero?.root?.position?.toArray(),
  moveTo:current.moveTo,
  canvasWH:[current.renderer?.domElement?.width,current.renderer?.domElement?.height]
 });
}
function animate(now){
 try{
 const dt=Math.min(.05,Math.max(0,(now-current.last)/1000));current.last=now;current.t+=dt;
 const canvas=$('gameCanvas'),renderer=current.renderer,scene=current.scene,camera=current.camera;
 let moving=false;if(current.started&&!current.dialog&&!document.hidden)moving=moveCharacter(dt);
 current.cast.update(current.t,dt,moving);
 const targetFocus=focusStation();
 current.world.animate(current.t,targetFocus?.id);
 const tm=clockInfo(),hour=tm.hour+tm.min/60;
 const morning=hour>=5&&hour<18;
 const dusk=hour>=17&&hour<20;
 const night=hour<5||hour>=20;
 const skyColor=night?new THREE.Color(0x536a85):dusk?new THREE.Color(0xf2c6a0):new THREE.Color(0xaedede);
 current.scene.background.lerp(skyColor,1-Math.exp(-dt*3));
 current.scene.fog.color.copy(current.scene.background);
 current.ambient.intensity=night?.89:dusk?1.37:1.78;
 current.sun.intensity=night?.65:dusk?1.65:2.25;
 current.sun.color.set(night?0xa1c6e1:dusk?0xffb587:0xffe5bc);
 current.sun.position.set(-23,night?13:28,night?-7:18);
 const p=current.cast.hero.root.position;
 const look=new THREE.Vector3(p.x,1.5,p.z);
 current.camLook.lerp(look,1-Math.exp(-dt*7));
 const r=Math.cos(current.pitch)*current.dist;
 const eye=new THREE.Vector3(current.camLook.x+Math.sin(current.yaw)*r,
  current.camLook.y+Math.sin(current.pitch)*current.dist,
  current.camLook.z+Math.cos(current.yaw)*r);
 current.camEye.lerp(eye,1-Math.exp(-dt*7));
 camera.position.copy(current.camEye);camera.lookAt(current.camLook);
 renderer.render(scene,camera);
 current.frame++;
 current.fpsTick+=dt;current.fpsCount++;
 if(mobile&&current.started&&current.fpsTick>7){
  const fps=current.fpsCount/current.fpsTick;
  if(fps<19&&current.quality>1){current.quality=1;renderer.setPixelRatio(1);toast('📱 已啟動省電畫質以改善手機流暢度');}
  current.fpsTick=0;current.fpsCount=0;
 }
 if(current.frame%9===0&&current.state&&!current.dialog)refreshHUD();
 requestAnimationFrame(animate);
 }catch(error){
  console.error('DAIRY V1.0 frame error:',error);
  showFatal('3D 畫面更新中斷：'+String(error?.message||error));
 }
}
async function boot(){
 setControlHandlers();
 const renderer=new THREE.WebGLRenderer({canvas:$('gameCanvas'),alpha:false,antialias:!mobile,powerPreference:'high-performance'});
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
 renderer.shadowMap.enabled=!mobile;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,current.quality));
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xaedede);scene.fog=new THREE.Fog(0xaedede,49,120);
 const camera=new THREE.PerspectiveCamera(mobile?54:48,window.innerWidth/window.innerHeight,.1,160);
 const ambient=new THREE.HemisphereLight(0xfff9de,0x74a080,1.73),sun=new THREE.DirectionalLight(0xffe2b7,2.20);
 sun.position.set(-23,30,20);sun.castShadow=!mobile;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-43,right:43,top:43,bottom:-43,near:.5,far:90});sun.shadow.normalBias=.03;
 scene.add(ambient,sun);
 const world=buildFarm(THREE,scene,{mobile});
 current.renderer=renderer;current.camera=camera;current.scene=scene;current.ambient=ambient;current.sun=sun;current.world=world;
 const cast=await loadCast(THREE,GLTFLoader,skeletonClone,scene,{mobile,onProgress(done,total,name){
  $('loadingText').textContent='正在載入獨立 3D 美術資產 '+done+'/'+total+'：'+name;
 }});
 current.cast=cast;current.position=cast.hero.root.position;current.camLook.set(-30,1.5,35);
 current.camEye.set(-18,15,47);
 const res=()=>{const b=$('gameCanvas').getBoundingClientRect();if(!b.width||!b.height)return;
  renderer.setSize(b.width,b.height,false);camera.aspect=b.width/b.height;camera.updateProjectionMatrix();};
 res();addEventListener('resize',res);
 setCanvasHandlers();
 $('beginButton').disabled=false;$('beginButton').textContent='🌤️ 開始我的牧場值班日';
 if(store.load())$('resumeButton').hidden=false;
 $('loadingText').textContent='模型已就位：'+cast.npcs.length+' 位 NPC、'+cast.cows.length+' 頭可動作的乳牛。';
 current.last=performance.now();requestAnimationFrame(animate);
}
boot().catch(e=>{console.error(e);showFatal(e.message||'3D 場景初始化失敗')});
