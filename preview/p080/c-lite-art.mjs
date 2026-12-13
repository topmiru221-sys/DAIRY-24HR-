// DAIRY 24HR P0.8.0 | C-Lite: procedural PBR farm materials and local atmosphere.
// Independent visual layer; never changes animal IDs, paths, interactive hotspots or physics.
export function createCLiteArt({THREE,master,scene,renderer,mobile=false}){
 const barn=master.interiors.get('lactating');
 if(!barn)throw Error('C-Lite requires the existing lactating barn');
 const cache=[];
 const noiseCanvas=(base,accents,size=256)=>{
  const cv=document.createElement('canvas');cv.width=cv.height=size;
  const c=cv.getContext('2d');c.fillStyle=base;c.fillRect(0,0,size,size);
  let seed=723471;
  const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<18000;i++){
   const x=Math.floor(rand()*size),y=Math.floor(rand()*size),v=accents[Math.floor(rand()*accents.length)];
   c.fillStyle=v;c.globalAlpha=.06+rand()*.22;c.fillRect(x,y,1+rand()*3,1+rand()*2);
  }
  c.globalAlpha=1;
  return cv;
 };
 function texture(base,colors,tiles){
  const tx=new THREE.CanvasTexture(noiseCanvas(base,colors));
  tx.wrapS=tx.wrapT=THREE.RepeatWrapping;
  tx.repeat.set(tiles,tiles);
  tx.colorSpace=THREE.SRGBColorSpace;
  tx.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  cache.push(tx);return tx;
 }
 const concrete=texture('#979e9b',['#dce0d6','#4d5858','#c8cbbe','#77867e'],3);
 const concreteFine=texture('#b1b7ad',['#e2e1d4','#666c67','#a1aea5'],3);
 const bedding=texture('#c4b28c',['#e2ce9c','#8c7a5a','#d1b987'],4);
 const grass=texture('#7d9e69',['#b4bd73','#426a46','#bfd2a1'],3);
 const steel=texture('#909c9e',['#c5c8c4','#4a575e','#8b9da4'],2);
 const createMat=(tx,rough=.83,metal=.04)=>new THREE.MeshStandardMaterial({map:tx,roughness:rough,metalness:metal});
 const base={concrete:createMat(concrete,.86,.02),walk:createMat(concreteFine,.80,.01),bedding:createMat(bedding,.97,0),grass:createMat(grass,.98,0),steel:createMat(steel,.43,.62)};
 const edits=[];
 // Apply a unique cloned material to avoid altering the original shared asset materials.
 // Large static surfaces get convincing fine-grain texture; no network requests for assets.
 barn.traverse(obj=>{
  if(!obj.isMesh||!obj.material||obj.material.type!=='MeshStandardMaterial')return;
  const n=(obj.name||'').toLowerCase();
  let type=null;
  if(/feed_delivery_alley|scraper cow lane|non-slip drained exercise surface|concrete|floor|surface/.test(n))type='concrete';
  else if(/feed standing alley/.test(n))type='walk';
  else if(/deep sand stall beds|shaded dry loafing pad/.test(n))type='bedding';
  else if(/roof column|roof ridge beam|large square panel fan housing/.test(n))type='steel';
  if(!type)return;
  const was=obj.material;
  const m=base[type].clone();
  // Keep tinted variations subtle and retain per-object opacity behavior.
  m.color.set(type==='steel'?0xcbd5da:type==='bedding'?0xe0d5b7:0xd9dcd7);
  m.map=base[type].map.clone();
  const sx=Math.abs(obj.scale.x)||1,sz=Math.abs(obj.scale.z)||1;
  m.map.repeat.set(Math.max(.5,sx/3),Math.max(.5,sz/3));
  m.map.needsUpdate=true;
  cache.push(m.map);obj.material=m;edits.push([obj,was]);
 });
 // A handful of subtle non-blocking floor drains and reflective damp work surfaces.
 const props=new THREE.Group();props.name='C-Lite photographic barn details';barn.add(props);
 const cube=new THREE.BoxGeometry(1,1,1);
 const drainMat=new THREE.MeshStandardMaterial({color:0x5f6665,roughness:.53,metalness:.32});
 const safety=new THREE.MeshStandardMaterial({color:0xceb05c,roughness:.67,metalness:.1});
 const water=new THREE.MeshStandardMaterial({color:0x718d8d,transparent:true,opacity:.23,roughness:.22,metalness:.05,depthWrite:false});
 function box(x,y,z,w,h,d,mat,name){
  const mesh=new THREE.Mesh(cube,mat);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.name=name;props.add(mesh);return mesh;
 }
 // Positioned outside cow feeding lanes and the central vehicle corridor.
 for(const side of [-1,1]){
  box(side*14.25,.025,-10,.19,.014,29,drainMat,'C-Lite covered drainage guide');
  for(const z of [-23,-17,-11,-5,1])box(side*14.25,.038,z,.28,.015,.12,safety,'Drain safety marking');
  for(const z of [-18,-7,3]){
   box(side*10.25,.025,z,2.7,.007,.92,water,'Subtle cleaned damp concrete');
  }
 }
 const yard=master.interiors.get('lactating');
 const info={applied:edits.length,textureCount:cache.length,theme:'semi-real grounded dairy barn'};
 return {info,dispose(){
  for(const [mesh,mat] of edits){mesh.material?.dispose();mesh.material=mat}
  for(const mat of Object.values(base))mat.dispose();
  for(const tex of cache)tex.dispose();
  for(const obj of props.children)obj.material?.dispose();
  props.parent?.remove(props);
 }};
}
