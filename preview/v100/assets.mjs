// CC0 rigged assets from Quaternius, local GLB files bundled with this original game.
// Cow animation clips are embedded; humans use skeleton-bone animation instead of primitive limbs.
export async function loadCast(THREE,GLTFLoader,cloneRig,scene,{mobile=false,onProgress=()=>{}}={}){
 const loader=new GLTFLoader();
 const reqs=[
  ['cow','./assets/cow.glb'],['farmer','./assets/farmer.glb'],
  ['woman','./assets/worker-female.glb'],['tree','./assets/tree.glb'],
  ['bush','./assets/bush.glb'],['hay','./assets/hay.glb']
 ];
 const models={};
 let done=0;
 for(const [key,src] of reqs){
  try{models[key]=await loader.loadAsync(src);onProgress(++done,reqs.length,key)}
  catch(e){
   // No misleading Michelin-character fallbacks. The actual art must load.
   throw Error('3D 美術資產無法載入：'+key+' ('+String(e?.message||e).slice(0,90)+')');
  }
 }
 const normalized=(g,targetHeight)=>{
  g.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(g),size=b.getSize(new THREE.Vector3());
  if(size.y<.01)throw Error('模型比例無法確認');
  const scale=targetHeight/size.y;g.scale.multiplyScalar(scale);
  g.position.y-=b.min.y*scale;g.updateMatrixWorld(true);
  return g;
 };
 function toon(root,palette){
  root.traverse(obj=>{
   if(!obj.isMesh)return;
   const original=Array.isArray(obj.material)?obj.material:[obj.material];
   const changed=original.map(mat=>{
    if(!mat)return mat;
    const v=mat.clone();
    v.roughness=.97;v.metalness=0;v.flatShading=false;
    const name=(mat.name||'').toLowerCase();
    if(palette==='cow'){
     if(name==='main')v.color.set('#f7f5ea');
     if(name==='main_light')v.color.set('#333b39');
     if(name==='muzzle')v.color.set('#eeb1b4');
     if(name==='hooves')v.color.set('#5c6769');
     if(name==='horns')v.color.set('#d5d0be');
    }else if(palette==='farmer'){
     if(name==='lightblue')v.color.set('#719ea8');
     if(name==='red')v.color.set('#bd7766');
    }
    return v;
   });
   obj.material=Array.isArray(obj.material)?changed:changed[0];
   obj.castShadow=!mobile;obj.receiveShadow=true;
  });
 }
 const farmers=[],cows=[],nature=[];
 function human({name,x,z,sex='male',shirt,player=false}){
  const root=cloneRig(models[sex==='female'?'woman':'farmer'].scene);
  normalized(root,2.55);
  root.position.x=x;root.position.z=z;root.name='DAIRY24HR_'+name;
  toon(root,sex==='female'?'woman':'farmer');
  if(sex==='female'){
   root.traverse(o=>{
    if(o.isMesh&&o.material?.name==='Worker_Vest'&&shirt)o.material.color.set(shirt);
   });
  }
  scene.add(root);
  const bones=new Map();root.traverse(o=>{if(o.isBone)bones.set(o.name,o)});
  const base=new Map();for(const [k,bone]of bones)base.set(k,bone.rotation.clone());
  const h={name,root,bones,base,player,walk:0,x,z,heading:0};
  farmers.push(h);return h;
 }
 const hero=human({name:'玩家',x:-30,z:35,player:true});
 const npcSpecs=[
  ['陳場長',-8,14,'male'],
  ['美玲姐',-17,0,'female'],
  ['阿豪',30,7,'male'],
  ['阿力',-24,-18,'male'],
  ['小芳',28,-13,'female'],
  ['阿哲',-6,13,'male'],
  ['小芸',-1,0,'female'],
  ['劉輔導員',-22,-20,'male']
 ];
 for(const [name,x,z,sex] of npcSpecs)human({name,x,z,sex});
 const sites=[
  [-31,-25,0],[-28,-27,0],[-23,-25,0],[-32,-17,0],[-27,-15,0],
  [-8,-25,0],[0,-22,0],[13,-25,0],[13,-18,0],[11,-8,0],[28,-14,0],[28,-11,0]
 ];
 for(let i=0;i<(mobile?9:sites.length);i++){
  const [x,z]=sites[i];
  const g=cloneRig(models.cow.scene);
  normalized(g,i===10||i===11?1.38:2.08);
  g.position.set(x,g.position.y,z);
  g.rotation.y=(i%3===0?Math.PI:Math.PI*.5);
  g.name='Holstein '+(i===9?'F017':i===8?'P062':i===4?'T308':String(101+i));
  toon(g,'cow');scene.add(g);
  const mixer=new THREE.AnimationMixer(g);
  const animations=models.cow.animations||[];
  const find=x=>animations.find(a=>a.name.split('|').at(-1).toLowerCase()===x.toLowerCase());
  const idle=find('Idle')||animations[0],eat=find('Eating'),walk=find('Walk');
  const actions={idle:idle?mixer.clipAction(idle):null,eat:eat?mixer.clipAction(eat):null,walk:walk?mixer.clipAction(walk):null};
  const active=actions[i%3===0?'eat':'idle']||actions.idle;active?.play();
  cows.push({root:g,mixer,actions,active,station:i===9?'fresh':i>=10?'calf':i===8?'closeup':'lactating',id:g.name,phase:i*.17});
 }
 for(let i=0;i<(mobile?11:20);i++){
  const x=i%2?41+i%3:-43-(i%4),z=-37+(i*29)%79;
  const obj=cloneRig(models.tree.scene);
  normalized(obj,4.4+(i%4)*.6);obj.position.x=x;obj.position.z=z;
  obj.rotation.y=i*.71;scene.add(obj);nature.push(obj);
 }
 for(let i=0;i<(mobile?7:13);i++){
  const x=i%2?-39:40,z=-28+(i*17)%64;
  const obj=cloneRig(models.bush.scene);normalized(obj,1.2+(i%3)*.35);
  obj.position.x=x;obj.position.z=z;scene.add(obj);nature.push(obj);
 }
 for(const [x,z]of [[20,8],[26,8],[32,9],[-31,-29]]){
  const obj=cloneRig(models.hay.scene);normalized(obj,1.0);obj.position.x=x;obj.position.z=z;
  obj.rotation.y=x*.14;scene.add(obj);nature.push(obj);
 }
 function humanAnimate(t,walking){
  for(const h of farmers){
   const speed=h.player?(walking?1:0):.08;const a=Math.sin(t*6.5+h.x*.1)*.52*speed;
   const keys=[
    ['UpperLeg.L',a],['UpperLeg.R',-a],
    ['UpperArm.L',-a*.69],['UpperArm.R',a*.69]
   ];
   for(const [n,z]of keys){const bone=h.bones.get(n),base=h.base.get(n);
    if(bone&&base)bone.rotation.x=base.x+z;}
   const head=h.bones.get('Head'),base=h.base.get('Head');
   if(head&&base)head.rotation.z=base.z+Math.sin(t*.84+h.x)*.018;
  }
 }
 function update(t,dt,heroWalking){
  humanAnimate(t,heroWalking);
  for(const cow of cows)cow.mixer.update(dt);
 }
 function setFocus(station){
  for(const cow of cows){
   const wanted=station===cow.station&&cow.actions.eat?'eat':'idle';
   const action=cow.actions[wanted]||cow.actions.idle;
   if(action!==cow.active){cow.active?.fadeOut(.3);action?.reset().fadeIn(.3).play();cow.active=action;}
  }
 }
 return {hero,npcs:farmers.filter(x=>!x.player),cows,nature,update,setFocus,loaded:reqs.length,
  assetCredits:'Quaternius CC0: Ultimate Animated Animal Pack, Ultimate Modular Men/Women, Ultimate Nature, Medieval Village'};
}
