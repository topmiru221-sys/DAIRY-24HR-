// DAIRY 24HR REBORN / FIRST CHAPTER.
// A fresh game runtime: no scripts, scenes, geometry or state from the previous game.
import {buildWorld} from './world.js?v=r03';
import {makeCast} from './actors.js?v=r03';
import {createState,QUESTS,LOCATIONS,perform,advance,questProgress,clockText,currentPhase,percent} from './gameplay.mjs?v=r03';
const $=id=>document.getElementById(id);
const mobile=matchMedia('(max-width:750px)').matches;
const deviceDpr=Math.min(window.devicePixelRatio||1,2.5);
const QUALITY=['省電','平衡','精緻'];
let level=mobile?1:2,renderer,scene,camera,world,cast,sun,hemi,started=false;
let held=new Set(),moveTarget=null,interactionTarget=null,dialogOpen=false;
let orbit={yaw:.80,pitch:.70,dist:mobile?17:19},camSmooth,lookSmooth;
let clock=new Date(),elapsed=0,lastUIPaint=0,lowFpsDuration=0,fpsFrames=0,fpsSeconds=0;
let currentState=createState(),noticeTimer,contextChanged='',nearby=null,trackingMarker;
const trackPositions=new Map();
const actionParticles=[];
let actionGesture=0;
function showActionEffect(location){
 if(!THREE||!scene)return;
 const colors=location.id==='milk'?[0xffffff,0xc8eced,0xffefd2]:
              location.id==='market'?[0xffd36c,0xffeba1,0xffffff]:
              location.id==='brush'?[0xffb3ba,0xfde5ba,0xffffff]:
              [0xc6e7a7,0xffe5a7,0xffffff];
 const geometry=new THREE.DodecahedronGeometry(.15,0);
 for(let i=0;i<14;i++){
  const a=i*Math.PI*2/14,r=.4+(i%4)*.24;
  const material=new THREE.MeshBasicMaterial({color:colors[i%colors.length],transparent:true,opacity:1,depthWrite:false});
  const spark=new THREE.Mesh(geometry,material);
  spark.position.set(location.x+Math.cos(a)*r,.7+(i%5)*.18,location.z+Math.sin(a)*r);
  scene.add(spark);actionParticles.push({mesh:spark,age:0,
   dx:Math.cos(a)*(.55+.12*(i%3)),dz:Math.sin(a)*(.55+.12*(i%3)),speed:1.25+(i%4)*.22});
 }
 actionGesture=1.05;
}
const pointers=new Map();
let pointerStart=null,wasDrag=false,pinchStart=0;
let audioOn=false,audioCtx=null;
function showError(message){
 $('startScreen').hidden=true;$('errorScreen').hidden=false;
 if(message)$('errorText').textContent=message;
}
const toast=(str,duration=3500)=>{
 const el=$('toast');clearTimeout(noticeTimer);
 el.textContent=str;el.classList.add('show');
 noticeTimer=setTimeout(()=>el.classList.remove('show'),duration);
};
function playTone(kind='chime'){
 if(!audioOn)return;
 try{
  audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume();
  const base=kind==='milk'?440:kind==='money'?587:kind==='fail'?245:525;
  const notes=kind==='money'?[0,4,7]:kind==='fail'?[0]:[0,5];
  notes.forEach((step,i)=>{
   const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
   osc.type='sine';osc.frequency.value=base*Math.pow(2,step/12);
   const start=audioCtx.currentTime+i*.115;
   gain.gain.setValueAtTime(.001,start);
   gain.gain.exponentialRampToValueAtTime(.064,start+.014);
   gain.gain.exponentialRampToValueAtTime(.001,start+.29);
   osc.connect(gain);gain.connect(audioCtx.destination);osc.start(start);osc.stop(start+.30);
  });
 }catch(e){console.warn('Audio unavailable:',e)}
}
function actionMarker(THREE,location){
 const holder=new THREE.Group();holder.name='Interact station '+location.id;
 holder.position.set(location.x,0,location.z);scene.add(holder);
 const mat=new THREE.MeshBasicMaterial({color:0xffe6a0,transparent:true,opacity:.6,depthWrite:false});
 const circle=new THREE.Mesh(new THREE.TorusGeometry(1.05,.075,6,40),mat);
 circle.rotation.x=-Math.PI/2;circle.position.y=.23;holder.add(circle);
 const cv=document.createElement('canvas');cv.width=128;cv.height=128;
 const c=cv.getContext('2d');
 c.beginPath();c.arc(64,64,53,0,Math.PI*2);c.fillStyle='#fff4d5e8';c.fill();
 c.strokeStyle='#d7b982';c.lineWidth=6;c.stroke();
 c.textAlign='center';c.textBaseline='middle';c.font='66px "Noto Sans TC",sans-serif';c.fillText(location.icon,64,64);
 const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));
 sprite.position.set(0,2.9,0);sprite.scale.set(1.45,1.45,1);holder.add(sprite);
 trackPositions.set(location.id,{holder,circle,sprite,location});
 return holder;
}
function mapCoords(x,z){
 return {left:(50+x/90*100)+'%',top:(50+z/85*100)+'%'};
}
function findNear(){
 const p=cast.player.root.position;
 let nearest=null,dist=Infinity;
 for(const loc of LOCATIONS){
  const d=Math.hypot(loc.x-p.x,loc.z-p.z);
  if(d<dist&&d<3.45){nearest=loc;dist=d;}
 }
 return nearest;
}
function chooseFocusedQuest(){
 const progress=questProgress(currentState);
 return LOCATIONS.find(loc=>loc.id===progress.current?.id)||null;
}
function refreshMissionList(){
 const holder=$('missionList');holder.textContent='';
 for(const task of QUESTS){
  const completed=currentState.completed.includes(task.id);
  const el=document.createElement('div');el.className='missionline'+(completed?' done':'');
  const check=document.createElement('div');check.className='taskcheck';check.textContent=completed?'✓':task.icon;
  const wrap=document.createElement('div');const title=document.createElement('div');
  title.className='tasktitle';title.textContent=task.title;
  const place=document.createElement('div');place.className='taskplace';
  place.textContent=completed?'今天完成了！':'📍 '+task.location;
  wrap.append(title,place);el.append(check,wrap);holder.append(el);
 }
 $('friendship').textContent=currentState.friendship;
 $('mood').textContent=currentState.mood;
}
function updateHUD(){
 const s=currentState,p=questProgress(s),current=p.current;
 $('gameClock').textContent=clockText(s.minute);
 $('dayText').textContent='第 '+s.day+' 天';
 $('weather').textContent=(s.weather==='晴'?'☀️':s.weather==='多雲'?'☁️':'🌬️')+' '+s.weather;
 $('phase').textContent=currentPhase(s);
 $('coins').textContent=s.coins;
 $('milk').textContent=s.milk;
 $('energyNumber').textContent=s.energy;
 $('energyFill').style.width=percent(s.energy,100)+'%';
 $('questIcon').textContent=current?.icon||'🎉';
 $('questTitle').textContent=current?.title||'太棒了！今天的工作完成囉！';
 $('taskCount').textContent=p.done+' / '+p.total;
 const nearest=findNear();
 nearby=nearest;
 if(nearest){
  $('contextTip').hidden=false;
  $('contextIcon').textContent=nearest.icon;
  $('contextText').textContent=nearest.action+' · '+nearest.label;
  $('actionBtn').disabled=false;
  $('actionName').textContent=nearest.action;
  $('actionEmoji').textContent=nearest.icon;
 }else{
  $('contextTip').hidden=true;
  $('actionBtn').disabled=true;
  $('actionName').textContent='走近互動目標';
  $('actionEmoji').textContent='✨';
 }
 const pz=cast.player.root.position;
 const nearLoc=LOCATIONS.find(loc=>Math.hypot(loc.x-pz.x,loc.z-pz.z)<7.7);
 $('placeName').textContent=nearLoc?.label||'晨光乳香谷';
 const you=$('mapYou');
 const xy=mapCoords(pz.x,pz.z);you.style.left=xy.left;you.style.top=xy.top;
 if(!$('missionSheet').hidden)refreshMissionList();
 for(const [id,item] of trackPositions){
  const isQuest=(id===chooseFocusedQuest()?.id);
  item.circle.material.color.set(isQuest?0xffd778:0xf0f2b4);
  item.circle.material.opacity=isQuest?.84:.26;
 }
}
function showDialog(speaker,text,emoji='💬'){
 dialogOpen=true;$('dialog').hidden=false;
 $('dialogSpeaker').textContent=speaker;
 $('dialogText').textContent=text;
 $('dialogPortrait').textContent=emoji;
 held.clear();moveTarget=null;
}
function hideDialog(){dialogOpen=false;$('dialog').hidden=true}
function performNearby(){
 if(!started||dialogOpen)return;
 const target=nearby||findNear();
 if(!target){toast('走近乳牛、飼料調製台、榨乳小屋或市集再互動吧！');return;}
 const result=perform(currentState,target.id);
 if(result.ok){
  playTone(target.id==='market'?'money':target.id==='milk'?'milk':'chime');
  showActionEffect(target);
  showDialog(target.label,result.text,target.icon);
 }else{
  playTone('fail');toast(result.text);
 }
 updateHUD();save();
 if(questProgress(currentState).allDone){
  setTimeout(()=>{if(!dialogOpen)toast('🎉 今日牧場日記全完成！明天還有新的生活等著你。',4800)},2500);
 }
}
function save(){
 try{localStorage.setItem('DAIRY24HR_REBORN_01',JSON.stringify(currentState));}catch(_){}
}
function restore(){
 try{
  const raw=localStorage.getItem('DAIRY24HR_REBORN_01');if(!raw)return;
  const old=JSON.parse(raw);
  if(old&&Number.isFinite(old.day)&&Number.isFinite(old.minute)&&old.day>=1&&old.day<100000){
   currentState={...createState(),...old,actions:old.actions||{},completed:Array.isArray(old.completed)?old.completed:[],
    history:Array.isArray(old.history)?old.history.slice(-50):[]};
  }
 }catch(_){}
}
function updateMap(){
 const board=$('mapBoard');for(const element of board.querySelectorAll('.mapDot'))element.remove();
 const places=$('mapPlaces');places.textContent='';
 for(const loc of LOCATIONS){
  const dot=document.createElement('span');dot.className='mapDot';dot.textContent=loc.icon;
  const xy=mapCoords(loc.x,loc.z);dot.style.left=xy.left;dot.style.top=xy.top;
  dot.title=loc.label;board.append(dot);
  const button=document.createElement('button');button.className='mapPlace';
  button.textContent=loc.icon+' '+loc.label;
  const small=document.createElement('small');small.textContent=loc.action;
  button.append(small);button.onclick=()=>{
   moveTarget=new THREE.Vector3(loc.x,0,loc.z);
   closeSheets();toast('🧭 已標記 '+loc.label+'，角色會往目的地前進。');
  };
  places.append(button);
 }
}
function closeSheets(){ $('missionSheet').hidden=true;$('mapSheet').hidden=true; }
let THREE;
async function boot(){
 restore();
 const startButton=$('startBtn');startButton.disabled=true;startButton.textContent='🌼 正在建立新的乳牛谷世界…';
 let imported=null;
 for(const url of [
  'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',
  'https://unpkg.com/three@0.160.1/build/three.module.js'
 ]){
  try{imported=await import(url);break}catch(err){console.warn('Three CDN unavailable',url,err);}
 }
 if(!imported)throw Error('無法下載 3D 程式庫。請確認網路連線後重新整理。');
 THREE=imported;
 const canvas=$('scene');
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
 renderer.setPixelRatio(Math.min(deviceDpr,mobile?1.45:1.85));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.07;
 renderer.shadowMap.enabled=!mobile;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 scene=new THREE.Scene();
 scene.background=new THREE.Color('#bce6ee');
 scene.fog=new THREE.Fog('#caecec',42,115);
 camera=new THREE.PerspectiveCamera(mobile?53:45,canvas.clientWidth/canvas.clientHeight,.15,190);
 hemi=new THREE.HemisphereLight(0xfff5e0,0x6b9c81,1.30);scene.add(hemi);
 sun=new THREE.DirectionalLight(0xffe6b9,1.95);
 sun.position.set(-25,32,15);sun.castShadow=!mobile;
 sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-46,right:46,top:46,bottom:-46,near:.5,far:90});
 sun.shadow.bias=-.0002;sun.shadow.normalBias=.025;scene.add(sun);
 world=buildWorld(THREE,scene,{mobile});
 cast=makeCast(THREE,scene,{mobile});
 camSmooth=new THREE.Vector3(12,20,33);lookSmooth=new THREE.Vector3();
 for(const loc of LOCATIONS)actionMarker(THREE,loc);
 scene.add(new THREE.AmbientLight(0xffffff,.30));
 const groundRay=new THREE.Raycaster(),normalized=new THREE.Vector2();
 const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 addEventListener('resize',resize);
 canvas.addEventListener('pointerdown',e=>{
  if(!started||dialogOpen||e.button>0)return;
  e.preventDefault();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  try{canvas.setPointerCapture(e.pointerId)}catch(_){}
  if(pointers.size===1){pointerStart={x:e.clientX,y:e.clientY};wasDrag=false}
  else{const ps=[...pointers.values()];pinchStart=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y);wasDrag=true;}
 });
 canvas.addEventListener('pointermove',e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  const dx=e.clientX-old.x,dy=e.clientY-old.y;old.x=e.clientX;old.y=e.clientY;
  if(pointers.size===1){
   if(pointerStart&&Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)>7)wasDrag=true;
   if(wasDrag){orbit.yaw-=dx*.007;orbit.pitch=Math.max(.46,Math.min(1.04,orbit.pitch+dy*.004));}
  }else if(pointers.size===2){
   const ps=[...pointers.values()],dist=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y);
   if(pinchStart>0)orbit.dist=Math.max(10,Math.min(41,orbit.dist*pinchStart/dist));
   pinchStart=dist;
  }
 });
 const pointerEnd=e=>{
  if(!pointers.has(e.pointerId))return;
  const clicked=!wasDrag&&pointers.size===1&&e.type==='pointerup';
  pointers.delete(e.pointerId);if(pointers.size===0)pinchStart=0;
  if(!clicked||dialogOpen)return;
  const b=canvas.getBoundingClientRect();
  normalized.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);
  groundRay.setFromCamera(normalized,camera);
  const hit=new THREE.Vector3();
  if(groundRay.ray.intersectPlane(plane,hit)){
   moveTarget=new THREE.Vector3(Math.max(-39,Math.min(39,hit.x)),0,Math.max(-37,Math.min(37,hit.z)));
  }
 };
 canvas.addEventListener('pointerup',pointerEnd);canvas.addEventListener('pointercancel',pointerEnd);
 canvas.addEventListener('wheel',e=>{if(!started)return;e.preventDefault();orbit.dist=Math.max(10,Math.min(42,orbit.dist*(1+Math.sign(e.deltaY)*.07)));},{passive:false});
 for(const key of document.querySelectorAll('[data-move]')){
  const dir=key.dataset.move;
  key.addEventListener('pointerdown',e=>{
   if(!started||dialogOpen)return;e.preventDefault();held.add(dir);moveTarget=null;
   key.classList.add('active');
   try{key.setPointerCapture(e.pointerId)}catch(_){}
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])key.addEventListener(type,()=>{
   held.delete(dir);key.classList.remove('active');
  });
  key.addEventListener('contextmenu',e=>e.preventDefault());
 }
 const keymap={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
 addEventListener('keydown',e=>{
  if(!started)return;
  if(dialogOpen){if(['KeyE','Enter','Space','Escape'].includes(e.code)){e.preventDefault();hideDialog();}return;}
  if(keymap[e.code]){held.add(keymap[e.code]);moveTarget=null;e.preventDefault();}
  if((e.code==='KeyE'||e.code==='Space')&&!e.repeat){e.preventDefault();performNearby();}
  if(e.code==='KeyM'&&!e.repeat){e.preventDefault();$('btnMap').click()}
  if(e.code==='Escape')closeSheets();
 });
 addEventListener('keyup',e=>{if(keymap[e.code])held.delete(keymap[e.code])});
 addEventListener('blur',()=>held.clear());
 $('actionBtn').onclick=performNearby;
 $('dialogContinue').onclick=hideDialog;
 $('btnQuests').onclick=()=>{const next=$('missionSheet').hidden;closeSheets();$('missionSheet').hidden=!next;refreshMissionList();};
 $('closeQuests').onclick=()=>{$('missionSheet').hidden=true;};
 $('btnMap').onclick=()=>{const next=$('mapSheet').hidden;closeSheets();$('mapSheet').hidden=!next;if(next)updateMap();};
 $('closeMap').onclick=()=>{$('mapSheet').hidden=true;};
 let cameraMode='standard';
 $('btnCamera').onclick=()=>{
  cameraMode=cameraMode==='standard'?'portrait':cameraMode==='portrait'?'overview':'standard';
  if(cameraMode==='portrait'){
   orbit.dist=mobile?12.6:14.7;orbit.pitch=.52;
  }else if(cameraMode==='overview'){
   orbit.dist=29;orbit.pitch=.89;
  }else{
   orbit.dist=mobile?17:19;orbit.pitch=.70;
  }
  toast(cameraMode==='portrait'?'📷 人物細節觀察':cameraMode==='overview'?'📷 牧場遠景':'📷 一般探索視角');
 };
 $('btnQuality').onclick=()=>{
  level=(level+1)%QUALITY.length;const cap=[.95,mobile?1.45:1.5,mobile?1.85:2.0][level];
  renderer.setPixelRatio(Math.min(deviceDpr,cap));resize();toast('✨ 畫質模式：'+QUALITY[level]);
 };
 $('btnSound').onclick=()=>{audioOn=!audioOn;$('btnSound').textContent=audioOn?'🔊':'🔈';toast(audioOn?'🎵 已開啟牧場提示音':'🔇 已關閉牧場提示音');if(audioOn)playTone();};
 $('reloadBtn').onclick=()=>location.reload();
 $('startBtn').onclick=()=>{
  $('startScreen').hidden=true;started=true;toast('🌼 歡迎來到晨光乳香谷！先去左邊的飼料調製台準備 TMR。',4300);
  playTone('chime');
 };
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();showError('顯示卡暫時失去 WebGL 連線。請重新整理頁面或切換省電模式。');
 });
 $('startBtn').disabled=false;$('startBtn').textContent='🌼 開始今天的牧場生活';
 refreshMissionList();updateHUD();resize();
 let last=performance.now(),t=0;
 const target=new THREE.Vector3(),eye=new THREE.Vector3();
 const fwd=new THREE.Vector3(),right=new THREE.Vector3();
 function frame(now){
  const dt=Math.min(.055,Math.max(0,(now-last)/1000));last=now;
  if(started&&!dialogOpen&&!document.hidden){t+=dt;elapsed+=dt;
   const newDay=advance(currentState,dt);
   if(newDay){save();showDialog('新的一天',currentState.notice,'🌅');}
  }
  let moving=false;
  const p=cast.player.root.position;
  if(started&&!dialogOpen&&!document.hidden){
   let mx=0,mz=0;
   fwd.set(-Math.sin(orbit.yaw),0,-Math.cos(orbit.yaw));
   right.set(Math.cos(orbit.yaw),0,-Math.sin(orbit.yaw));
   if(held.has('up')){mx+=fwd.x;mz+=fwd.z}
   if(held.has('down')){mx-=fwd.x;mz-=fwd.z}
   if(held.has('right')){mx+=right.x;mz+=right.z}
   if(held.has('left')){mx-=right.x;mz-=right.z}
   let magnitude=Math.hypot(mx,mz);
   if(magnitude>.01){mx/=magnitude;mz/=magnitude;moving=true;}
   else if(moveTarget){
    const ddx=moveTarget.x-p.x,ddz=moveTarget.z-p.z,dist=Math.hypot(ddx,ddz);
    if(dist>.33){mx=ddx/dist;mz=ddz/dist;moving=true;}
    else moveTarget=null;
   }
   if(moving){
    const speed=currentState.energy<15?2.15:4.4;
    p.x=Math.max(-39.5,Math.min(39.5,p.x+mx*speed*dt));
    p.z=Math.max(-36.5,Math.min(36.5,p.z+mz*speed*dt));
    const want=Math.atan2(-mx,-mz);
    const dif=Math.atan2(Math.sin(want-cast.player.root.rotation.y),Math.cos(want-cast.player.root.rotation.y));
    cast.player.root.rotation.y+=dif*Math.min(1,dt*12);
   }
   if(currentState.energy<30&&!currentState.actions.restOnce&&elapsed>25){
    currentState.actions.restOnce=true;toast('💛 體力偏低！可以到小木屋門口休息補充體力。');
   }
  }
  cast.animate(t,dt,moving);world.update(t,dt);
  if(actionGesture>0){
   actionGesture=Math.max(0,actionGesture-dt);
   cast.player.limbs.rightArm.rotation.x=-.85*Math.sin(actionGesture*8.0);
  }
  for(let i=actionParticles.length-1;i>=0;i--){
   const particle=actionParticles[i];particle.age+=dt;
   const {mesh}=particle;
   mesh.position.x+=particle.dx*dt;
   mesh.position.z+=particle.dz*dt;
   mesh.position.y+=particle.speed*dt;
   mesh.rotation.x+=dt*4.5;mesh.rotation.z+=dt*2.8;
   mesh.material.opacity=Math.max(0,1-particle.age/1.25);
   mesh.scale.setScalar(Math.max(.05,1-particle.age/1.3));
   if(particle.age>=1.3){
    scene.remove(mesh);mesh.material.dispose();mesh.geometry.dispose();
    actionParticles.splice(i,1);
   }
  }
  for(const [id,obj] of trackPositions){
   obj.circle.rotation.z+=dt*.6;
   obj.sprite.position.y=2.90+Math.sin(t*2.1+obj.location.x)*.12;
   obj.circle.scale.setScalar(1+.05*Math.sin(t*2.7));
  }
  const phase=currentState.minute/1440;
  const light=Math.max(0,Math.sin(Math.PI*phase));
  sun.intensity=.27+1.83*Math.pow(light,.8);
  hemi.intensity=.52+.91*light;
  sun.position.set(-26,7+31*light,12+Math.cos(phase*Math.PI*2)*15);
  const skyDay=new THREE.Color('#bce6ee'),skyNight=new THREE.Color('#4a5b79'),skyDusk=new THREE.Color('#f4cbb2');
  const dayWarm=Math.max(0,1-Math.abs(phase-.74)*9);
  skyDay.lerp(skyNight,Math.min(.82,Math.max(0,1-light)*.89));
  skyDay.lerp(skyDusk,dayWarm*.52);
  scene.background.copy(skyDay);scene.fog.color.copy(skyDay);
  target.set(p.x,1.26,p.z-.05);
  lookSmooth.lerp(target,1-Math.exp(-dt*7));
  const rad=Math.cos(orbit.pitch)*orbit.dist;
  eye.set(lookSmooth.x+Math.sin(orbit.yaw)*rad,
    lookSmooth.y+Math.sin(orbit.pitch)*orbit.dist,
    lookSmooth.z+Math.cos(orbit.yaw)*rad);
  camSmooth.lerp(eye,1-Math.exp(-dt*7));
  camera.position.copy(camSmooth);camera.lookAt(lookSmooth);
  if(t-lastUIPaint>.12){lastUIPaint=t;updateHUD();}
  renderer.render(scene,camera);
  fpsSeconds+=dt;fpsFrames++;
  if(mobile&&started&&fpsSeconds>7){
   if(fpsFrames/fpsSeconds<22)lowFpsDuration+=fpsSeconds;else lowFpsDuration=Math.max(0,lowFpsDuration-fpsSeconds);
   if(lowFpsDuration>12&&level>0){
    level--;renderer.setPixelRatio(Math.min(deviceDpr,[.95,1.45,1.85][level]));
    toast('📱 偵測到畫面偏慢，已自動切換 '+QUALITY[level]+' 模式');lowFpsDuration=0;
   }
   fpsSeconds=0;fpsFrames=0;
  }
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
boot().catch(err=>{console.error('REBORN failed to boot:',err);showError(err?.message||'未知的 3D 啟動問題');});
