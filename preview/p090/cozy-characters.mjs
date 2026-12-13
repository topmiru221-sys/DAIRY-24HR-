// DAIRY 24HR P0.9.0 — Original cozy farm character & cow art.
// Standalone local geometry: no remote GLB, no copyrighted game assets or image substitutes.
export function installCozyCharacters({THREE,master,fieldContent,people,cattle,mobile=false}){
 const parts=[],cows=[],workers=[],hidden=[];
 const pastel={
  cream:0xfff9ec,ivory:0xf8f6ee,ink:0x263b38,patch:0x343b39,rose:0xf3b9ab,
  blush:0xf4b5a8,inside:0xe6a6a9,hoof:0x7a7367,tail:0x3a4240,
  tag:0xf7cc6d,collar:0x72afa4,blue:0x6c9ca8,denim:0x477f96,
  honey:0xe6ac5f,khaki:0x8fba88,wood:0xb78f67,skin:0xf4c8a5,
  hair:0x65504b,boots:0x7e6b57,green:0x79b49c
 };
 const mat={};for(const [key,hex] of Object.entries(pastel))
  mat[key]=new THREE.MeshStandardMaterial({color:hex,roughness:key==='ink'?.36:.86,metalness:0});
 const sphere=new THREE.SphereGeometry(1,mobile?14:22,mobile?10:16);
 const smallSphere=new THREE.SphereGeometry(1,mobile?10:16,mobile?8:12);
 const cylinder=new THREE.CylinderGeometry(1,1,1,mobile?10:16);
 const cone=new THREE.CylinderGeometry(.78,1,1,mobile?10:16);
 const create=(parent,name,x=0,y=0,z=0)=>{const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g};
 const part=(p,shape,m,name,x,y,z,sx,sy,sz)=>{
  const mesh=new THREE.Mesh(shape,m);mesh.name=name;mesh.position.set(x,y,z);
  mesh.scale.set(sx,sy,sz);mesh.castShadow=!mobile;mesh.receiveShadow=!mobile;p.add(mesh);return mesh;
 };
 const oval=(p,m,name,x,y,z,sx,sy,sz)=>part(p,sphere,m,name,x,y,z,sx,sy,sz);
 const tiny=(p,m,name,x,y,z,sx,sy,sz)=>part(p,smallSphere,m,name,x,y,z,sx,sy,sz);
 const limb=(p,m,name,x,y,z,sx,sy,sz)=>part(p,cylinder,m,name,x,y,z,sx,sy,sz);
 const seedMap=new Map();
 function coatMaterial(id){
  const key=Math.abs(id)%7;
  if(seedMap.has(key))return seedMap.get(key);
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;
  const c=cv.getContext('2d');
  let rand=(key*8191+417)>>>0;
  const rng=()=>{rand=(Math.imul(1664525,rand)+1013904223)>>>0;return rand/4294967296};
  c.fillStyle='#fbf9f2';c.fillRect(0,0,512,256);
  for(let i=0;i<12;i++){
   const x=36+rng()*450,y=18+rng()*225,rx=21+rng()*61,ry=13+rng()*39;
   c.beginPath();
   for(let n=0;n<=24;n++){
    const ang=n*Math.PI/12;
    const r=.85+Math.sin(ang*3+i*2.1)*.14+rng()*.18;
    const px=x+Math.cos(ang)*rx*r,py=y+Math.sin(ang)*ry*r;
    if(!n)c.moveTo(px,py);else c.lineTo(px,py);
   }
   c.closePath();c.fillStyle=i%4?'#343d3a':'#414745';c.fill();
  }
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=2;parts.push(tex);
  const material=new THREE.MeshStandardMaterial({map:tex,roughness:.91,metalness:0});
  parts.push(material);seedMap.set(key,material);return material;
 }
 function cuteCow(number,{lying=false,small=false}={}){
  const root=new THREE.Group();root.name='COZY_HOLSTEIN_'+number;
  // Large continuous curves, chubby cheeks and a smile are intentional, not blocks.
  const coat=coatMaterial(number);
  const body=oval(root,coat,'Rounded Holstein body',-.10,lying?.72:1.26,0,1.19,lying?.52:.73,.65);
  const haunch=oval(root,coat,'Soft hindquarter',-.88,lying?.70:1.25,0,.62,lying?.48:.70,.63);
  oval(root,mat.ivory,'Soft shoulder',.77,lying?.85:1.33,0,.64,.65,.54);
  const neck=create(root,'Gentle nodding head joint',.92,lying?1.08:1.63,0);
  const chest=oval(neck,mat.ivory,'Round neck',.1,-.08,0,.51,.48,.46);
  chest.rotation.z=-.13;
  const head=oval(neck,mat.ivory,'Large friendly face',.51,.09,0,.59,.53,.48);
  oval(neck,mat.cream,'Forehead tuft',.78,.45,0,.24,.14,.23);
  // Muzzle forms a flattened rounded snout, not a narrow dog-like nose.
  const nose=oval(neck,mat.rose,'Pastel pink muzzle',.93,-.16,0,.34,.24,.43);
  for(const sign of [-1,1]){
   const ear=oval(neck,mat.ivory,'Distinct cow ear',.30,.41,sign*.60,.31,.13,.29);
   ear.rotation.y=sign*.20;ear.rotation.z=-.09;
   tiny(neck,mat.inside,'Pink inner ear',.35,.43,sign*.64,.22,.07,.19);
   // eyes are at the cow side — visible to camera from barn paths
   oval(neck,mat.ink,'Large kind eye',.71,.24,sign*.427,.102,.137,.045);
   tiny(neck,mat.cream,'Eye sparkle',.743,.297,sign*.467,.040,.050,.020);
   tiny(neck,mat.blush,'Soft cheek blush',.90,.04,sign*.423,.11,.07,.015);
   oval(neck,mat.ink,'Muzzle nostril',1.21,-.125,sign*.19,.030,.023,.051);
  }
  // A slight, visible smile below the muzzle.
  const smile=part(neck,smallSphere,mat.wood,'Little smile',1.249,-.282,0,.018,.017,.16);
  for(const sign of [-1,1]){
   const earTag=part(neck,smallSphere,mat.tag,'Yellow identification ear tag',.24,.27,sign*.816,.105,.13,.043);
   if(sign===1){
    const canvas=document.createElement('canvas');canvas.width=128;canvas.height=64;
    const g=canvas.getContext('2d');
    g.fillStyle='#f7d67e';g.fillRect(0,0,128,64);
    g.textAlign='center';g.fillStyle='#5c5741';g.font='bold 30px sans-serif';
    g.fillText(String(number),64,43);
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
    const badge=new THREE.Mesh(new THREE.PlaneGeometry(.25,.13),
      new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,depthWrite:false}));
    badge.name='Cozy readable ear tag '+number;badge.position.set(.245,.28,.871);
    neck.add(badge);parts.push(tex,badge.material);
   }
  }
  // Sweet detail: a small colored collar and a brass-looking bell.
  oval(neck,mat.collar,'Neck collar',-.21,-.19,0,.11,.37,.43);
  tiny(neck,mat.honey,'Tiny collar bell',-.16,-.47,0,.13,.14,.11);
  if(!lying){
   // Rounded four hooved limbs with correct anatomical ordering.
   for(const x of [-.83,.79])for(const z of [-.43,.43]){
    const leg=create(root,'Cozy bovine leg',x,.76,z);
    oval(leg,mat.ivory,'Soft tapered leg',0,-.22,0,.21,.36,.20);
    oval(leg,mat.hoof,'Rounded cloven hoof',.085,-.55,0,.24,.13,.215);
   }
   oval(root,mat.rose,'Four-quarter udder',-.24,.69,0,.36,.22,.31);
   for(const x of [-.40,-.07])for(const z of [-.18,.18])
    oval(root,mat.rose,'Udder teat',x,.47,z,.062,.15,.063);
  }else{
   // Lying cows get a genuine rounded resting silhouette, not scaled standing legs.
   oval(root,mat.ivory,'Folded hind legs',-.70,.36,.32,.39,.19,.19);
   oval(root,mat.ivory,'Folded forelegs',.78,.34,-.25,.38,.17,.19);
  }
  const tail=create(root,'Swishing tail',-1.22,lying?1.06:1.66,0);
  const tailStem=oval(tail,mat.ivory,'Soft tail',-.19,-.26,0,.095,.38,.09);tailStem.rotation.z=-.24;
  oval(tail,mat.tail,'Tail tuft',-.29,-.59,0,.14,.22,.14);
  if(small)root.scale.setScalar(.84);
  return {root,tail,neck,lying};
 }
 function cutePerson({name='你',outfit='denim'}={}){
  const root=new THREE.Group();root.name='COZY_WORKER_'+name;
  const m=outfit==='rose'?mat.rose:outfit==='green'?mat.khaki:mat.denim;
  // Original 3-head figure: feet at 0, big character head at 1.78.
  oval(root,mat.boots,'Little overalls waist',0,.80,0,.31,.24,.23);
  oval(root,m,'Soft rounded overalls',0,1.17,0,.44,.53,.28);
  tiny(root,mat.cream,'Shirt collar',0,1.48,-.235,.26,.09,.07);
  oval(root,mat.denim,'Bib pocket',0,1.12,-.287,.25,.23,.035);
  for(const sign of [-1,1]){
   const arm=create(root,sign<0?'leftArm':'rightArm',sign*.43,1.47,0);
   oval(arm,m,'Sleeve',sign*.05,-.20,0,.17,.28,.18);
   oval(arm,mat.skin,'Little hand',sign*.08,-.43,-.02,.115,.15,.115);
   const leg=create(root,sign<0?'leftLeg':'rightLeg',sign*.20,.81,0);
   oval(leg,mat.denim,'Pant leg',0,-.21,0,.19,.32,.19);
   oval(leg,mat.boots,'Rubber boots',0,-.53,-.075,.21,.17,.27);
  }
  // Face must be camera-readable in both overhead and frontal views.
  const head=create(root,'Expressive head',0,1.76,-.035);
  oval(head,mat.skin,'Chibi round head',0,.07,0,.41,.43,.36);
  oval(head,mat.hair,'Soft hair cap',0,.35,.07,.45,.22,.38);
  for(const sign of [-1,1]){
   oval(head,mat.hair,'Sideburn',sign*.335,.05,.10,.105,.22,.22);
   tiny(head,mat.ink,'Smiling eyes',sign*.15,.11,-.335,.054,.075,.025);
   tiny(head,mat.blush,'Rosy cheeks',sign*.245,-.08,-.293,.10,.048,.023);
  }
  tiny(head,mat.hair,'Tiny smiling mouth',0,-.13,-.353,.07,.023,.017);
  oval(head,mat.honey,'Cozy farm hat',0,.46,-.01,.48,.14,.43);
  const brim=oval(head,mat.honey,'Soft visor',0,.395,-.31,.49,.057,.22);
  brim.rotation.x=.11;
  // Small backpack adds a distinctive silhouette from behind during play.
  oval(root,mat.khaki,'Small work backpack',0,1.23,.265,.30,.36,.16);
  const limbs={};
  for(const x of root.children)if(x.isGroup){
   if(x.name==='leftArm')limbs.leftArm=x;
   if(x.name==='rightArm')limbs.rightArm=x;
   if(x.name==='leftLeg')limbs.leftLeg=x;
   if(x.name==='rightLeg')limbs.rightLeg=x;
  }
  return {root,limbs,head};
 }
 function installAt(target,newModel){
  for(const child of [...target.children]){child.visible=false;hidden.push(child);}
  target.add(newModel.root);return newModel;
 }
 // Player and NPC: preserve world transforms and replace old animated limb refs.
 const personalities=['denim','rose','green'];
 for(let i=0;i<people.length;i++){
  const actor=people[i],m=cutePerson({name:actor.name,outfit:personalities[i]});
  installAt(actor.root,m);actor.limbs=m.limbs;workers.push(m);
 }
 // Lactating cows include original walking paths and numeric IDs.
 const lactating=fieldContent?.lactating?.cowInfo||[];
 for(const old of lactating){
  const m=cuteCow(old.id,{lying:old.behavior?.includes('lying')});
  installAt(old.root,m);cows.push(m);
 }
 // Parlor cows are separated from barn model, but retain milking cycle IDs and positions.
 for(let i=0;i<cattle.length;i++){
  const old=cattle[i];const num=i<5?1241+i:1251+i-5;const m=cuteCow(num,{small:false});
  installAt(old.group,m);cows.push(m);
 }
 // Apply same cozy silhouette to dry / close-up / fresh / heifers / calves.
 for(const room of master.interiors.values()){
  // Collect first, then append models (avoid traversal of newly added nodes).
  const oldCows=[];
  room.traverse(o=>{if(o.isGroup&&/^Holstein \d+$/.test(o.name))oldCows.push(o);});
  for(const o of oldCows){
   const n=Number(o.name.split(' ').at(-1));
   const m=cuteCow(n,{lying:o.position.y>.21,small:false});
   installAt(o,m);cows.push(m);
  }
 }
 const stats={workers:workers.length,cows:cows.length,lactating:lactating.length,parlor:cattle.length,
  materialTypes:Object.keys(mat).length,sharedCoatPatterns:seedMap.size};
 return {stats,update(t){
  for(let i=0;i<cows.length;i++){
   const cow=cows[i],time=t*.8+i*.83;
   cow.tail.rotation.x=Math.sin(time*1.1)*.18;
   cow.neck.rotation.z=Math.sin(time*.73)*.045;
  }
 },dispose(){for(const mesh of hidden)mesh.visible=true;for(const item of parts)item.dispose?.();}};
}
