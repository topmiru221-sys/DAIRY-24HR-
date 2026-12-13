// DAIRY 24HR P0.9.0 — original handcrafted Japanese-inspired cozy farm environment.
// Recolors existing operational structures without moving them; adds visible rounded-world art.
export function installCozyWorld({THREE,scene,master,farm,support,mobile=false}){
 const roots=[master.root,...master.interiors.values(),farm,support.storage,support.office].filter(Boolean);
 const materials=new Map();const decorated=[];let tinted=0,hiddenCones=0;
 // Deliberate cohesive palette. Original operational object geometry & hotspot positions persist.
 const colors={
  '87ad80':'90be80','6c7775':'b2ad98','9fa7a0':'d5d1b8','9cc08f':'a4cd88',
  'c4ccc2':'e4ddc4','dce2d6':'fcf2d7','aabcc2':'adc5b8','354956':'5a7670',
  'b69163':'cba476','b9a364':'dec18a','477866':'7baa84','4b91a9':'8fbac5',
  'b87557':'d39779','568b97':'90cbd2','e8c667':'f8d478','8c7750':'ac8955',
  '8dae78':'9ac683','b1b9b0':'dfd8bf','899993':'c5cbb7','cbba97':'e6d3a6',
  '97a4a0':'d6d9c4','94a6ab':'a9c0b4','c7d4d3':'d8e4d8','438ca5':'8dbdb7',
  'c3ad7d':'e0c48d','837951':'ab935d','a0b2b8':'aec6be','bcc8c3':'e1dcca',
  'e7e8df':'fff6de','cbae72':'e9cb91','d2c3a1':'efdfb7','787c46':'a1aa71',
  '9c865e':'c4a774','c1a269':'e6c387','eeeae0':'fff4db','6d7779':'a6aca3',
  '4887a2':'89b4bd','648d71':'8db18c','b96343':'d98b70','d4ad51':'ebc375',
  '939f9d':'c8c9b9','b7c4ba':'e1ddc9','93b18a':'a4cd8b','b5d5da':'c5e9f0'
 };
 const getTint=old=>{
  if(!old||!old.isMaterial||!old.color||!old.color.isColor||old.map)return old;
  const hex=old.color.getHexString().toLowerCase(),mapped=colors[hex];
  if(!mapped)return old;
  if(!materials.has(old)){
   const newMat=old.clone();
   newMat.color.set('#'+mapped);
   newMat.metalness=Math.min(.34,newMat.metalness||0);
   newMat.roughness=Math.max(.67,newMat.roughness||.82);
   materials.set(old,newMat);
  }
  return materials.get(old);
 };
 for(const root of roots)root.traverse(o=>{
  if(o.isMesh&&o.material&&!Array.isArray(o.material)){
   const after=getTint(o.material);
   if(after!==o.material){o.material=after;tinted++}
  }
 });
 const palette={
  leaf:new THREE.MeshStandardMaterial({color:0x8fc58a,roughness:.91}),
  leaf2:new THREE.MeshStandardMaterial({color:0xa4d398,roughness:.94}),
  deepLeaf:new THREE.MeshStandardMaterial({color:0x6ba983,roughness:.92}),
  trunk:new THREE.MeshStandardMaterial({color:0xb99371,roughness:.95}),
  bark:new THREE.MeshStandardMaterial({color:0xd0ab84,roughness:.91}),
  flower:new THREE.MeshStandardMaterial({color:0xffd5bc,roughness:.86}),
  flower2:new THREE.MeshStandardMaterial({color:0xf0a8b4,roughness:.87}),
  flower3:new THREE.MeshStandardMaterial({color:0xffefc4,roughness:.88}),
  cloud:new THREE.MeshBasicMaterial({color:0xfffbec,transparent:true,opacity:.89,depthWrite:false}),
  roof:new THREE.MeshStandardMaterial({color:0x88b9bb,roughness:.9,transparent:true,opacity:.79,depthWrite:false,side:THREE.DoubleSide}),
  roof2:new THREE.MeshStandardMaterial({color:0xd89f78,roughness:.9,transparent:true,opacity:.79,depthWrite:false,side:THREE.DoubleSide}),
  hay:new THREE.MeshStandardMaterial({color:0xe3c687,roughness:1}),
  trim:new THREE.MeshStandardMaterial({color:0xfff2d4,roughness:.96}),
  basket:new THREE.MeshStandardMaterial({color:0xc9a077,roughness:1})
 };
 const ballGeo=new THREE.SphereGeometry(1,mobile?10:16,mobile?8:12);
 const stemGeo=new THREE.CylinderGeometry(1,1,1,8);
 const slab=new THREE.BoxGeometry(1,1,1);
 const group=(parent,name,x,y,z)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g};
 function blob(parent,m,name,x,y,z,w,h,d){
  const o=new THREE.Mesh(ballGeo,m);o.name=name;o.position.set(x,y,z);o.scale.set(w,h,d);
  o.castShadow=!mobile;o.receiveShadow=!mobile;parent.add(o);return o;
 }
 function box(parent,m,name,x,y,z,w,h,d){
  const o=new THREE.Mesh(slab,m);o.name=name;o.position.set(x,y,z);o.scale.set(w,h,d);
  o.castShadow=!mobile;o.receiveShadow=!mobile;parent.add(o);return o;
 }
 // Replace the visibly pointed cone foliage with puffy stylized treetops.
 for(const child of [...master.root.children]){
  if(child.isMesh&&child.geometry?.type==='ConeGeometry'&&child.position.y>1){
   child.visible=false;hiddenCones++;
   const t=group(master.root,'Blooming rounded treetop',child.position.x,2.42,child.position.z);
   blob(t,palette.leaf,'Fluffy canopy',0,.12,0,1.08,.91,.96);
   blob(t,palette.leaf2,'Soft leaf mass',-.54,-.16,.18,.70,.64,.65);
   blob(t,palette.deepLeaf,'Soft leaf mass',.51,-.12,-.14,.68,.62,.63);
   if(decorated.length%3===0){
    blob(t,palette.flower,'Tree blossom',-.6,.12,.52,.16,.14,.13);
    blob(t,palette.flower3,'Tree blossom',.3,.57,.46,.12,.13,.13);
   }
   decorated.push(t);
  }
 }
 // Full map exterior: colorful two-slope roofs make barns read like a proper life sim.
 // Roofs are ONLY on exterior map; interiors keep original open camera visibility.
 const barnList=[
  [-14,-29,12,10.8,1],[-28,-29,12,9,0],[12,-29,12,10.8,0],
  [-14,-13,17.2,12,0],[-14,2,16,14,0],[-14,17,16,14,1],
  [-14,30,16,10.8,1],[-29,30,12,10.8,1],
  [14,-10,12,16,0],[14,10,12,12,1],[29,-15,11,10.8,0],
  [29,0,11,10.8,1],[29,15,12,10.8,0],[29,30,12,10.8,1]
 ];
 for(const [x,z,w,d,warm] of barnList){
  const roof=group(master.root,'Pastel pitched roof',x,0,z);
  const material=warm?palette.roof2:palette.roof;
  for(const side of [-1,1]){
   const o=box(roof,material,'Sloping painted roof panel',side*w*.257,3.39,0,w*.52,.13,d+.55);
   o.rotation.z=-side*.16;
  }
  // The off-white ridgeline and trim are visible on overview.
  box(roof,palette.trim,'Cream ridge',0,3.98,0,.21,.18,d+.62);
  decorated.push(roof);
 }
 // Lush bushes and clusters of flowers along the existing outer-road margins.
 for(let i=0;i<(mobile?15:26);i++){
  const side=i%2?-1:1;
  const z=-35+(i*11)%73,x=side*(35.4-(i%3)*.55);
  const bush=group(master.root,'Cozy hedge',x,.20,z);
  blob(bush,i%3?palette.leaf:palette.leaf2,'Shrub',0,.30,0,.62,.55,.55);
  blob(bush,palette.flower2,'Flower',-.27,.63,.35,.12,.12,.10);
  blob(bush,palette.flower3,'Flower',.24,.51,.38,.13,.13,.12);
  decorated.push(bush);
 }
 // Interior: warm rural details outside functional cow stalls and feed lane.
 const lact=master.interiors.get('lactating');
 if(lact){
  const adorn=group(lact,'Cozy-barn-decor',0,0,0);
  for(const sx of [-1,1]){
   for(const z of [13,19,25]){
    const planter=group(adorn,'Little planter at outdoor yard edge',sx*22.7,.09,z);
    box(planter,palette.basket,'Wood flower trough',0,.32,0,.85,.49,1.10);
    blob(planter,palette.deepLeaf,'Foliage',0,.68,0,.50,.28,.58);
    blob(planter,palette.flower,'Pink blossoms',-.22,.85,-.14,.21,.18,.20);
    blob(planter,palette.flower3,'Golden blossoms',.23,.86,.13,.19,.18,.18);
   }
  }
  // Cozy stylized hay roll, in outdoor corner without obstructing the cows.
  for(const [x,z] of [[-20,27],[20,27]]){
   const g=group(adorn,'Hay bale by yard edge',x,.55,z);
   const round=new THREE.Mesh(new THREE.CylinderGeometry(.56,.56,1.07,16),palette.hay);
   round.rotation.z=Math.PI/2;round.castShadow=!mobile;g.add(round);
   blob(g,palette.trim,'Straw bale soft end',-.55,0,0,.07,.49,.49);
  }
  decorated.push(adorn);
 }
 // Rural storybook clouds, always far above work areas and with no collision.
 const sky=group(scene,'Cozy sky puffs',0,0,0);
 for(const [x,y,z,w] of [[-38,20,-38,3.0],[31,25,-58,4.1],[16,24,52,3.2],[-36,23,47,3.7]]){
  const p=group(sky,'Cream cloud',x,y,z);
  blob(p,palette.cloud,'Cloud puff',0,0,0,w,.70,w*.44);
  blob(p,palette.cloud,'Cloud puff',-w*.44,.07,-.13,w*.64,.64,w*.32);
  blob(p,palette.cloud,'Cloud puff',w*.34,.21,.02,w*.65,.84,w*.37);
 }
 decorated.push(sky);
 return {stats:{tintedMeshes:tinted,roundedTreeCrowns:hiddenCones,pastelRoofs:barnList.length,
  exteriorBushes:mobile?15:26,decorativeGroups:decorated.length},
  setArea(id){sky.visible=true;},
  update(){},
  dispose(){for(const d of decorated)d.parent?.remove(d);for(const m of materials.values())m.dispose();}
 };
}
