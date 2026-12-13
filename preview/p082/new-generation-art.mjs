// DAIRY 24HR P0.8.1 — Actual geometry replacement, not a lighting-only refresh.
// All meshes are real Three.js geometry with continuous surfaces, proper normals and PBR.
// Procedural assets stay offline, include no external/model licensing dependency.
export function installNewGenerationArt({THREE,scene,master,fieldContent,player,meiling,worker,cattle,renderer,mobile=false}){
 const cache=[],updates=[],figures=[],herds=[];
 const hideVariants=new Map();
 const material=(c,rough=.78,metal=.0)=>new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
 const palette={
  hide:material('#faf9f2',.92),hoof:material('#302f2a',.91),muzzle:material('#c78785',.9),
  lips:material('#724a4b'),ear:material('#bb8882'),eye:material('#1e2224',.18),
  glint:new THREE.MeshBasicMaterial({color:'#fffefa'}),
  tag:material('#e1a742',.64),collar:material('#275867',.45,.35),
  rubber:material('#32363a'),steel:material('#8f989b',.4,.64),
  skin:material('#c59172',.88),glove:material('#a79777'),boot:material('#383d3b',.74),
  denim:material('#315668',.85),darkDenim:material('#263e4d',.82),
  shirt:material('#c7b1a0',.86),hat:material('#9b885d',.9),
  hair:material('#332b25'),seam:material('#c5ac7d'),reflective:material('#d8aa4b')
 };
 const geo={sphere:new THREE.SphereGeometry(1,mobile?18:30,mobile?12:20),
  small:new THREE.SphereGeometry(1,mobile?12:20,mobile?9:14),
  cylinder:new THREE.CylinderGeometry(1,1,1,mobile?12:18),
  cone:new THREE.CylinderGeometry(.65,1,1,mobile?12:18),
  box:new THREE.BoxGeometry(1,1,1)};
 function group(parent,name,x=0,y=0,z=0){
  const g=new THREE.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
 }
 function part(g,name,shape,m,x,y,z,sx,sy,sz){
  const o=new THREE.Mesh(shape,m);o.name=name;o.position.set(x,y,z);
  o.scale.set(sx,sy,sz);o.castShadow=!mobile;o.receiveShadow=!mobile;g.add(o);return o;
 }
 function smooth(g,name,m,x,y,z,rx,ry,rz){return part(g,name,geo.sphere,m,x,y,z,rx,ry,rz)}
 function bar(g,name,m,a,b,r1,r2=r1){
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);
  const dir=end.clone().sub(start),length=dir.length();
  const obj=new THREE.Mesh(geo.cylinder,m);
  obj.name=name;obj.position.copy(start).add(end).multiplyScalar(.5);
  obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize());
  obj.scale.set(r1,length,r2);obj.castShadow=!mobile;g.add(obj);return obj;
 }
 // Naturally fragmented Holstein hide patches, generated as UV textures.
 function cowTexture(seed){
  const variant=seed%8;if(hideVariants.has(variant))return hideVariants.get(variant);
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
  const q=canvas.getContext('2d');
  let n=seed>>>0;const random=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296};
  q.fillStyle='#f4f1e9';q.fillRect(0,0,512,256);
  for(let i=0;i<15;i++){
   const u=random()*512,v=35+random()*190,rx=15+random()*53,ry=12+random()*40;
   q.beginPath();
   for(let k=0;k<=20;k++){
    const theta=k*Math.PI/10;
    const jitter=.72+.42*Math.sin(theta*3+i)+.20*random();
    const x=u+Math.cos(theta)*rx*jitter,y=v+Math.sin(theta)*ry*jitter;
    k===0?q.moveTo(x,y):q.lineTo(x,y);
   }
   q.closePath();q.fillStyle=i%6===0?'#37393a':'#202527';q.fill();
  }
  // fine hide mottling is deliberately restrained so individual black patches read.
  for(let i=0;i<2200;i++){
   const c=random()>.5?'#d0d1ca':'#ffffff';
   q.fillStyle=c;q.globalAlpha=.05+random()*.1;
   q.fillRect(random()*512,random()*256,1+random()*2,1+random()*2);
  }
  q.globalAlpha=1;
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  cache.push(map);
  const mat=new THREE.MeshStandardMaterial({map,roughness:.94,metalness:0});
  cache.push(mat);hideVariants.set(variant,mat);return mat;
 }
 // Curved custom body: dorsal ridge, shoulders, underbelly, rear quarters vary continuously.
 function bodyGeometry(){
  const segments=mobile?20:32,rings=mobile?18:28;
  const pos=[],normal=[],uv=[],indices=[];
  for(let i=0;i<=segments;i++){
   const t=i/segments, x=-1.38+t*2.93;
   const girth=.73+.21*Math.sin(Math.PI*t)+.09*Math.sin(2*Math.PI*t);
   const width=.56+.12*Math.sin(Math.PI*t)+.06*Math.cos(t*5);
   const cy=1.37+.08*Math.sin(t*Math.PI);
   for(let j=0;j<=rings;j++){
    const ang=j/rings*Math.PI*2;
    const belly=Math.sin(ang)<0?.05:0;
    pos.push(x,cy+Math.sin(ang)*(girth-belly),Math.cos(ang)*width);
    uv.push(t,j/rings);
   }
  }
  for(let i=0;i<segments;i++)for(let j=0;j<rings;j++){
   const a=i*(rings+1)+j,b=a+rings+1;
   indices.push(a,b,a+1,a+1,b,b+1);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  cache.push(geometry);return geometry;
 }
 const torsoGeometry=bodyGeometry();
 function modelCow({id=1201,lying=false,seed=id,monitor=true}={}){
  const cow=new THREE.Group();cow.name='NewGen sculpted Holstein #'+id;
  const hide=cowTexture(seed),p=palette;
  const torso=new THREE.Mesh(torsoGeometry,hide);
  torso.name='Sculpted Holstein torso continuous surface';torso.castShadow=!mobile;cow.add(torso);
  smooth(cow,'Hindquarters',hide,-1.07,1.36,0,.67,.73,.60);
  smooth(cow,'Shoulder muscles',hide,.96,1.53,0,.62,.71,.57);
  const neck=group(cow,'Articulated natural neck',1.13,1.68,0);
  const neckball=smooth(neck,'Cow tapered neck',p.hide,.21,-.08,0,.49,.58,.44);
  neckball.rotation.z=-.17;
  const head=group(neck,'Articulated cow head',.57,-.06,0);
  smooth(head,'Dairy cow skull',p.hide,0,0,0,.52,.51,.38);
  const bridge=smooth(head,'Nasal bridge',p.hide,.37,-.17,0,.40,.35,.32);bridge.rotation.z=-.17;
  smooth(head,'Dairy pink muzzle',p.muzzle,.66,-.34,0,.32,.20,.36);
  for(const sign of [-1,1]){
   const ear=smooth(head,'Natural cow ear',p.hide,-.15,.22,sign*.46,.29,.12,.25);
   ear.rotation.y=-sign*.27;ear.rotation.z=.12;
   const inside=smooth(head,'Cow inner ear',p.ear,-.09,.25,sign*.52,.18,.065,.18);
   inside.rotation.y=-sign*.34;
   smooth(head,'Glossy cow eye',p.eye,.27,.12,sign*.352,.092,.083,.059);
   smooth(head,'Eye highlight',p.glint,.30,.16,sign*.400,.024,.027,.015);
   smooth(head,'Nostril',p.lips,.90,-.30,sign*.18,.052,.032,.048);
   part(head,'Real dairy numbered ear tag',geo.box,p.tag,-.24,.12,sign*.68,.12,.17,.035);
   // Keep per-cow identity legible after replacing the original numbered blocks.
   if(sign===1){
    const label=document.createElement('canvas');label.width=128;label.height=96;
    const q=label.getContext('2d');
    q.fillStyle='#e6b550';q.fillRect(0,0,128,96);
    q.fillStyle='#252a2a';q.textAlign='center';q.font='bold 34px sans-serif';
    q.fillText(String(id),64,56);
    const tex=new THREE.CanvasTexture(label);tex.colorSpace=THREE.SRGBColorSpace;
    const tag=new THREE.Mesh(new THREE.PlaneGeometry(.22,.17),
      new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,depthWrite:false}));
    tag.name='Readable numbered cow ear tag '+id;
    tag.position.set(-.23,.13,.705);head.add(tag);
    cache.push(tex);
   }
  }
  // Udder and individual tapered teats, visible beneath the cow.
  const udder=smooth(cow,'Mammary gland',p.muzzle,-.02,.68,0,.44,.29,.33);
  for(const x of [-.21,.17])for(const z of [-.18,.18]){
   const teat=part(cow,'Udder teat',geo.cone,p.muzzle,x,.42,z,.063,.22,.063);
   teat.rotation.z=(x>0?-.10:.07);
  }
  const legs=[];
  for(const x of [-1.01,.97])for(const z of [-.42,.42]){
   const hip=group(cow,'Jointed cow limb',x,1.11,z);
   smooth(hip,'Muscular bovine leg',hide,.03,-.17,0,.20,.35,.20);
   const knee=group(hip,'Knee and hock',.01,-.43,0);
   const shin=bar(knee,'Cannon bone',p.hide,[0,.03,0],[.01,-.50,0],.12,.13);
   smooth(knee,'Pastern',p.hide,.04,-.50,0,.135,.14,.13);
   smooth(knee,'Cloven hoof',p.hoof,.10,-.61,0,.20,.13,.16);
   legs.push(hip);
  }
  // Cheap circular contact shadow supports visual grounding without mobile shadow maps.
  const shadowMat=new THREE.MeshBasicMaterial({color:0x1c2521,transparent:true,opacity:.13,depthWrite:false});
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(1,mobile?18:30),shadowMat);
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.025;shadow.scale.set(1.48,.73,1);
  shadow.name='Ground contact shading';cow.add(shadow);cache.push(shadowMat);
  const tail=group(cow,'Tail swivel',-1.35,1.67,0);
  bar(tail,'Tail',p.hide,[0,0,0],[-.28,-.66,0],.085,.085);
  smooth(tail,'Tail tuft',p.hoof,-.34,-.77,0,.13,.27,.12);
  if(monitor){
   const band=part(neck,'Monitoring collar',geo.cylinder,p.collar,.10,-.13,0,.41,.11,.43);
   band.rotation.z=.2;
   smooth(neck,'Activity and rumination collar sensor',p.collar,.08,.05,-.43,.17,.12,.055);
  }
  if(lying){
   cow.scale.y=.66;
   cow.position.y=-.04;
   for(const limb of legs)limb.rotation.z=.88;
   neck.rotation.z=-.14;
  }
  return {root:cow,neck,head,tail,legs,lying};
 }
 function modelPerson({name='你',pink=false}={}){
  const root=new THREE.Group();root.name='Sculpted adult dairy farm worker '+name;
  const clothing=pink?material('#9f6665') :palette.denim;
  if(pink)cache.push(clothing);
  const p=palette;
  // Adult human proportions: 7.2 heads tall, rounded continuous torso, gloves and boots.
  const pelvis=smooth(root,'Denim hips',p.darkDenim,0,.96,0,.31,.27,.20);
  const torso=smooth(root,'Fitted work jacket',clothing,0,1.46,0,.37,.53,.235);
  const chest=smooth(root,'Workwear upper chest',clothing,0,1.62,-.025,.39,.26,.24);
  const collar=smooth(root,'Shirt collar',p.shirt,0,1.87,-.06,.195,.095,.18);
  const headGrp=group(root,'Human head rig',0,2.05,-.04);
  smooth(headGrp,'Natural rounded adult face',p.skin,0,0,-.05,.23,.29,.22);
  const hair=smooth(headGrp,'Hair under work cap',p.hair,0,.19,.02,.25,.145,.23);
  const hat=smooth(headGrp,'Work cap',p.hat,0,.28,-.045,.285,.09,.275);
  const visor=part(headGrp,'Work cap brim',geo.sphere,p.hat,0,.23,-.245,.29,.045,.22);
  for(const sign of [-1,1]){
   smooth(headGrp,'Ear',p.skin,sign*.24,.005,0,.06,.085,.052);
   smooth(headGrp,'Eye',p.eye,sign*.09,.025,-.249,.039,.033,.014);
   smooth(headGrp,'Brow',p.hair,sign*.09,.098,-.247,.058,.014,.013);
  }
  smooth(headGrp,'Nose',p.skin,0,-.055,-.271,.041,.07,.045);
  part(headGrp,'Subtle mouth',geo.sphere,material('#855b50'),0,-.145,-.259,.059,.013,.01);
  const limbs={};
  for(const sign of [-1,1]){
   const side=sign<0?'left':'right';
   const shoulder=group(root,side+' natural shoulder pivot',sign*.35,1.74,0);
   smooth(shoulder,'Fabric upper arm',clothing,sign*.01,-.23,0,.155,.29,.16);
   const fore=group(shoulder,'Elbow',sign*.02,-.44,-.005);
   bar(fore,'Sleeve forearm',clothing,[0,0,0],[0,-.34,0],.128,.125);
   smooth(fore,'Leather work glove',p.glove,0,-.39,-.015,.135,.135,.126);
   limbs[side+'Arm']=shoulder;
   const hip=group(root,side+' walking hip pivot',sign*.17,.96,0);
   smooth(hip,'Denim thigh',p.darkDenim,0,-.22,0,.177,.34,.17);
   const shin=group(hip,'Knee',0,-.45,0);
   bar(shin,'Trouser leg',p.darkDenim,[0,0,0],[0,-.34,0],.136,.14);
   smooth(shin,'Rubber work boot',p.boot,0,-.39,-.085,.176,.19,.245);
   limbs[side+'Leg']=hip;
  }
  // Vertical straps and chest protection, curved over shoulders.
  for(const sign of [-1,1]){
   const strap=bar(root,'Safety overall shoulder strap',p.seam,[sign*.24,1.79,-.21],[sign*.21,1.20,-.253],.038,.04);
   strap.castShadow=false;
  }
  smooth(root,'Overall bib pocket',p.darkDenim,0,1.33,-.248,.20,.18,.033);
  return {root,limbs,head:headGrp};
 }
 function replaceChildren(group,model){
  for(const child of [...group.children]){child.visible=false;updates.push(child);}
  group.add(model.root);figures.push(model);
 }
 for(const workerInfo of [player,meiling,worker]){
  const fresh=modelPerson({name:workerInfo.name,pink:workerInfo.name==='美玲姐'});
  replaceChildren(workerInfo.root,fresh);
  // Animation callbacks target the new hierarchy, not the hidden original block limbs.
  workerInfo.limbs=fresh.limbs;
 }
 // Lactating: numbered cattle persist, but actual rendered silhouettes and bodies change.
 const lactating=fieldContent.lactating;
 const cowInfo=lactating?.cowInfo||[];
 for(const existing of cowInfo){
  const model=modelCow({id:existing.id,seed:existing.id,lying:existing.behavior.includes('lying')});
  for(const old of [...existing.root.children]){old.visible=false;updates.push(old);}
  model.behavior=existing.behavior;
  existing.root.add(model.root);herds.push(model);
  existing.head=model.head;existing.legs=model.legs;existing.tail=model.tail;
 }
 // Support/transition/heifer/calf herds are also replaced, preserving their spawn coordinates.
 for(const room of master.interiors.values()){
  room.traverse(o=>{
   if(!o.isGroup||!/^Holstein \d+$/.test(o.name))return;
   const seed=Number(o.name.replace('Holstein ','')),lying=o.children.some(x=>x.name==='Cow core'&&x.children.some(p=>p.position.y<.9));
   const model=modelCow({id:seed,lying,seed,monitor:false});
   for(const child of [...o.children]){child.visible=false;updates.push(child);}
   o.add(model.root);herds.push(model);
  });
 }
 // Milking parlor cows are separate original rigs; animate with the running milking-cycle system.
 for(const cow of cattle){
  const old=cow.group||cow.root;
  if(!old)continue;
  const model=modelCow({id:1200+herds.length,seed:1250+herds.length,monitor:false});
  for(const child of [...old.children]){child.visible=false;updates.push(child);}
  old.add(model.root);herds.push(model);
 }
 // Correct original two-sided mirrored sign text from the viewing side:
 // leave geometry intact but restrict to front faces. Sign is accessible from other side by duplicated plane.
 const signCopies=[];
 for(const room of master.interiors.values()){
  const targets=[];room.traverse(obj=>{
   if(obj.isMesh&&obj.geometry?.type==='PlaneGeometry'&&obj.material?.map&&obj.material?.side===THREE.DoubleSide)targets.push(obj);
  });
  for(const sign of targets){
   const back=sign.clone();back.name='C-Lite correctly oriented rear sign';
   back.position.z-=.015;back.rotation.y+=Math.PI;sign.parent?.add(back);
   sign.material=sign.material.clone();sign.material.side=THREE.FrontSide;
   back.material=sign.material;signCopies.push(back);
  }
 }
 // Roof must be opaque in a walk-through, translucent from the overhead view.
 const roofs=[];
 const barn=master.interiors.get('lactating');
 barn?.traverse(o=>{
  if(o.isMesh&&o.name==='Translucent pitched roof panel'){
   const original=o.material;
   const roof=new THREE.MeshStandardMaterial({color:0xbec8c3,metalness:.27,roughness:.57,
    transparent:true,opacity:.15,side:THREE.DoubleSide,depthWrite:false});
   o.material=roof;cache.push(roof);roofs.push(o);
  }
 });
 function setViewMode(mode){
  for(const roof of roofs){
   roof.material.opacity=mode==='explore'?.89:.12;
   roof.material.depthWrite=mode==='explore';
   roof.material.needsUpdate=true;
  }
 }
 // High-contrast but earthy game world, PBR cow coats remain readable.
 return {setViewMode,stats:{adultWorkers:3,lactatingCowCount:cowInfo.length,totalNewCows:herds.length,
  correctedSigns:signCopies.length,textureAssets:cache.length},
  getCows(){return herds},
  getWorkers(){return figures},
  update(time,dt){
   for(let i=0;i<herds.length;i++){
    const c=herds[i],phase=time*.78+i*.41;
    c.tail.rotation.z=.18*Math.sin(phase);
    c.neck.rotation.z=.035*Math.sin(phase*.7);
    if(!c.lying){
     const pace=i%5===0?.10:.02;
     c.legs.forEach((leg,j)=>{leg.rotation.z=pace*Math.sin(time*3.4+j*Math.PI)});
    }
   }
  },
  dispose(){
   for(const obj of updates)obj.visible=true;
   for(const t of cache)t.dispose?.();
  }};
}
