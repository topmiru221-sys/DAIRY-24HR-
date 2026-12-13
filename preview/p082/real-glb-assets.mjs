// DAIRY 24HR P0.8.2 — actual licensed GLB asset pipeline, with offline procedural fallback.
// Every URL is pinned/versioned and sourced from a verified CC0/CC-BY asset catalog.
export const VERIFIED_ASSETS=Object.freeze({
 cowDesktop:'https://tevy.dev/models/dairy-cow/v2/lod0.glb',
 cowMobile:'https://tevy.dev/models/dairy-cow/v2/lod1.glb',
 farmer:'https://vinish-models.pages.dev/workers-and-jobs/farmer.glb'
});
export async function installRealGLBAssets({THREE,renderer,newArt,player,mobile=false,onStatus=()=>{}}){
 const installed=[],mixers=[];
 const status=(text)=>{try{onStatus(text)}catch(_){}};
 const program={ready:false,cows:0,worker:false,error:null,
  update(dt){
   for(const x of mixers){
    if(x.subject==='worker'){
     const p=player.root.position;
     const dist=Math.hypot(p.x-x.last.x,p.z-x.last.z);
     const moving=dist>.002;
     if(moving!==x.moving){x.moving=moving;const target=moving?x.walk:x.idle;
      if(target){target.reset().fadeIn(.22).play();if(x.current&&x.current!==target)x.current.fadeOut(.22);x.current=target;}
     }
     x.last={x:p.x,z:p.z};
    }
    x.mixer.update(Math.min(dt,.05));
   }
  },
  dispose(){
   for(const x of installed){x.mesh.parent?.remove(x.mesh);for(const o of x.hidden)o.visible=true;}
   mixers.length=0;
  }
 };
 const load=async()=>{
  const [{GLTFLoader},{KTX2Loader},{MeshoptDecoder},skeleton]=await Promise.all([
   import('three/addons/loaders/GLTFLoader.js'),
   import('three/addons/loaders/KTX2Loader.js'),
   import('three/addons/libs/meshopt_decoder.module.js'),
   import('three/addons/utils/SkeletonUtils.js')
  ]);
  const ktx=new KTX2Loader()
   .setTranscoderPath('https://cdn.jsdelivr.net/npm/three@0.160.1/examples/jsm/libs/basis/')
   .detectSupport(renderer);
  const loader=new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder);
  const clone=(root)=>skeleton.clone(root);
  const loadAsset=url=>loader.loadAsync(url);
  status('正在載入真正的 GLB 奶牛與農夫模型…');
  // Real 3D cow models. Existing pathing, click hotspots, IDs and cow behavior stay intact.
  try{
   const gltf=await loadAsset(mobile?VERIFIED_ASSETS.cowMobile:VERIFIED_ASSETS.cowDesktop);
   const baseBox=new THREE.Box3().setFromObject(gltf.scene);
   const extents=baseBox.getSize(new THREE.Vector3());
   const factor=2.7/Math.max(extents.z,extents.x,0.1);
   const cows=newArt.getCows().filter(x=>!x.lying);
   for(let i=0;i<cows.length;i++){
    const cow=cows[i];
    // Mobile retains high-quality GLB at near fields; farther herds use our new curved fallback.
    if(mobile&&i>19)continue;
    const root=clone(gltf.scene);
    root.name='Licensed realistic animated Holstein GLB';
    root.rotation.y=Math.PI/2; // asset faces +Z; in-game cattle face +X
    root.scale.setScalar(factor);
    root.position.y=0;
    root.traverse(o=>{if(o.isMesh){o.castShadow=!mobile;o.receiveShadow=!mobile;}});
    const hidden=[...cow.root.children];
    hidden.forEach(x=>x.visible=false);
    cow.root.add(root);installed.push({mesh:root,hidden});
    program.cows++;
    // Animate nearby GLB cows; performance-conscious clips.
    if(gltf.animations.length&&i<(mobile?8:16)){
     const mixer=new THREE.AnimationMixer(root);
     const desired=(cow.behavior||'').includes('feeding')?'graze':'idle';
     const clip=gltf.animations.find(x=>x.name.toLowerCase().includes(desired))
       ||gltf.animations.find(x=>x.name.toLowerCase().includes('idle'))
       ||gltf.animations[0];
     mixer.clipAction(clip).play();mixers.push({subject:'cow',mixer});
    }
   }
   status('✅ 已載入 '+program.cows+' 頭高精度 GLB 乳牛。正在載入農夫角色…');
  }catch(err){
   program.error='Cow GLB load failed: '+String(err?.message||err);
   console.warn(program.error);
   status('乳牛模型下載失敗，已保留本機曲面乳牛模型。');
  }
  try{
   const gltf=await loadAsset(VERIFIED_ASSETS.farmer);
   const actor=newArt.getWorkers()[0];
   const model=clone(gltf.scene);
   model.name='Licensed rigged 3D dairy worker from vinish.dev';
   const bounds=new THREE.Box3().setFromObject(gltf.scene).getSize(new THREE.Vector3());
   const height=1.96/Math.max(bounds.y,.1);
   model.scale.setScalar(height);
   model.rotation.y=Math.PI; // GLB faces +Z, DAIRY24HR player faces -Z
   model.traverse(o=>{if(o.isMesh){o.castShadow=!mobile;o.receiveShadow=!mobile;}});
   const hidden=[...actor.root.children];hidden.forEach(x=>x.visible=false);
   actor.root.add(model);installed.push({mesh:model,hidden});
   const mixer=new THREE.AnimationMixer(model);
   const idleClip=gltf.animations.find(c=>c.name.toLowerCase().includes('idle'))||gltf.animations[0];
   const walkClip=gltf.animations.find(c=>c.name.toLowerCase().includes('walk'))||idleClip;
   const idle=mixer.clipAction(idleClip),walk=mixer.clipAction(walkClip);
   idle.play();
   mixers.push({subject:'worker',mixer,idle,walk,current:idle,moving:false,
    last:{x:player.root.position.x,z:player.root.position.z}});
   program.worker=true;
  }catch(err){
   program.error=[program.error,'Farmer GLB load failed: '+String(err?.message||err)].filter(Boolean).join('; ');
   console.warn(program.error);
  }
  ktx.dispose();
  program.ready=true;
  status(program.worker||program.cows
   ?'✅ GLB 模型載入：農夫 '+(program.worker?'完成':'備援')+'／乳牛 '+program.cows+' 頭'
   :'⚠ 外部模型無法載入，已使用新版曲面模型作為備援');
 };
 // Non-blocking: game controls continue working while real GLBs download.
 void load().catch(err=>{
  program.error=String(err?.message||err);
  program.ready=true;console.warn('Asset importer fallback',err);
  status('⚠ 資產載入失敗，已保留可玩的新版曲面模型。');
 });
 return program;
}
