// DAIRY 24HR REBORN — character and dairy cow sculpting from a blank scene.
// All silhouettes, faces, outfits, colors and animation rigs are newly authored.
export function makeCast(THREE,scene,{mobile=false}={}){
 const materials={
  white:'#f9f5ea',snow:'#fffaf1',black:'#2d3838',softBlack:'#3a4140',
  nose:'#f1aaa8',noseDark:'#9c7776',pink:'#e7a1ab',ear:'#e8bfc0',
  shadow:'#304d49',eye:'#253637',shine:'#fffef1',milk:'#f9f7e9',
  tag:'#f8c96f',collar:'#75b3a2',hat:'#d1a46f',hair:'#674b3c',
  skin:'#efbc97',blush:'#ea9996',blue:'#6d9fb2',navy:'#477487',
  apron:'#f3e6cf',yellow:'#f1c977',pants:'#63837b',
  boots:'#866b57',red:'#ca7976',olive:'#8eae83',cream:'#e9d8b8',
  gold:'#e9bb61',wood:'#ba936c',brass:'#ae8e4c'
 };
 const M={};for(const [k,c] of Object.entries(materials)){
  M[k]=new THREE.MeshStandardMaterial({color:c,roughness:k==='eye'?.28:.87,metalness:0});
 }
 const shadows=new THREE.MeshBasicMaterial({color:0x273f39,transparent:true,opacity:.14,depthWrite:false});
 const sphere=new THREE.SphereGeometry(1,mobile?16:26,mobile?11:18);
 const littleSphere=new THREE.SphereGeometry(1,mobile?11:18,mobile?8:12);
 const cone=new THREE.CylinderGeometry(.75,1,1,12);
 const cylinder=new THREE.CylinderGeometry(1,1,1,14);
 const outline=new THREE.TorusGeometry(1,.095,5,18);
 const group=(p,name,x=0,y=0,z=0)=>{const o=new THREE.Group();o.name=name;o.position.set(x,y,z);p.add(o);return o};
 const model=(p,shape,mat,name,x,y,z,sx=1,sy=1,sz=1)=>{
  const o=new THREE.Mesh(shape,mat);o.name=name;o.position.set(x,y,z);
  o.scale.set(sx,sy,sz);o.castShadow=!mobile;o.receiveShadow=true;p.add(o);return o;
 };
 const oval=(p,mat,name,x,y,z,a,b,c)=>model(p,sphere,mat,name,x,y,z,a,b,c);
 const tiny=(p,mat,name,x,y,z,a,b,c)=>model(p,littleSphere,mat,name,x,y,z,a,b,c);
 const shadow=(p,w=1,d=.5)=>{
  const o=new THREE.Mesh(new THREE.CircleGeometry(1,24),shadows);
  o.rotation.x=-Math.PI/2;o.position.y=.03;o.scale.set(w,d,1);
  o.name='grounding shadow';p.add(o);
 };
 // The animal's shape remains recognizably dairy rather than a round toy blob.
 function makeCow(id,name,x,z,{size=1,coat=0,lying=false}={}){
  const root=group(scene,'Holstein '+name,x,0,z);root.scale.setScalar(size);
  const visual=group(root,'New dairy cow sculpture');
  shadow(root,1.50,.82);
  // Continuous chubby back, separate shoulder and hips with warm natural contours.
  oval(visual,M.white,'Cow body',-.12,1.30,0,1.25,.75,.67);
  oval(visual,M.white,'Hindquarter',-.89,1.32,0,.67,.69,.62);
  oval(visual,M.white,'Rounded shoulder',.80,1.43,0,.65,.66,.56);
  // Large asymmetrical organic spots that wrap across the side and the back.
  const variations=[
   [[-.52,1.55,.586,.55,.34,.093],[.30,1.77,-.48,.46,.25,.12],[-.88,1.16,-.41,.34,.34,.13]],
   [[-.86,1.70,.44,.48,.30,.14],[.23,1.34,.613,.40,.36,.10],[.65,1.83,-.23,.39,.24,.15]],
   [[-.10,1.79,.49,.56,.31,.15],[-.75,1.33,-.44,.50,.30,.12],[.90,1.49,.26,.26,.27,.14]],
   [[-.73,1.72,-.48,.41,.28,.10],[.48,1.38,-.49,.42,.32,.17],[-.22,1.54,.65,.36,.24,.08]]
  ];
  for(const [xx,yy,zz,sx,sy,sz] of variations[coat%variations.length]){
   const mark=oval(visual,M.black,'Holstein organic spot',xx,yy,zz,sx,sy,sz);
   mark.rotation.z=Math.sin(xx*4)*.14;
  }
  oval(visual,M.softBlack,'Rounded top spot',-.3,2.012,-.17,.34,.07,.39);
  // The face pivots freely for grazing and friendly animal interaction.
  const headRig=group(visual,'Animated dairy head and neck',.96,1.63,0);
  oval(headRig,M.white,'Neck',.10,-.09,0,.46,.55,.47);
  oval(headRig,M.white,'Cozy cow head',.50,.06,0,.52,.50,.42);
  oval(headRig,M.white,'Cow forehead curl',.66,.43,0,.33,.16,.34);
  oval(headRig,M.nose,'Big pink muzzle',.90,-.19,0,.39,.26,.39);
  tiny(headRig,M.noseDark,'Gentle happy smile',1.235,-.304,0,.03,.026,.17);
  for(const side of [-1,1]){
   const ear=oval(headRig,M.white,'Cow ear',.23,.39,side*.56,.29,.12,.25);
   ear.rotation.x=side*.20;ear.rotation.y=-side*.17;
   tiny(headRig,M.ear,'Pink inner ear',.28,.40,side*.63,.19,.055,.17);
   oval(headRig,M.eye,'Kind sparkling eye',.67,.18,side*.392,.090,.116,.047);
   tiny(headRig,M.shine,'Eye highlight',.702,.230,side*.431,.029,.039,.018);
   tiny(headRig,M.blush,'Pink cheek',.83,-.007,side*.384,.09,.053,.026);
   tiny(headRig,M.noseDark,'Nostril',1.208,-.13,side*.17,.027,.022,.042);
  }
  // Ear tag on outer ear — a real farmer can recognise herd IDs.
  const tag=group(headRig,'Golden ID tag',.25,.21,.80);
  tiny(tag,M.tag,'Ear badge',0,0,0,.145,.16,.032);
  const cv=document.createElement('canvas');cv.width=128;cv.height=84;
  const ctx=cv.getContext('2d');ctx.fillStyle='#f7d47c';ctx.fillRect(0,0,128,84);
  ctx.fillStyle='#695337';ctx.font='bold 39px sans-serif';ctx.textAlign='center';ctx.fillText(String(id),64,58);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
  const tagFace=model(tag,new THREE.PlaneGeometry(.265,.17),
    new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}), 'Legible cow ear number',0,0,.042);
  tagFace.castShadow=false;
  // Cow collar and little brass bell are self-created shapes.
  const collar=oval(headRig,M.collar,'Collar',-.20,-.23,0,.11,.38,.43);
  tiny(headRig,M.gold,'Bell',-.11,-.54,0,.15,.14,.14);
  const legs=[];
  for(const xx of [-.82,.76])for(const zz of [-.43,.43]){
   const leg=group(visual,'Bovine swinging leg',xx,.83,zz);
   oval(leg,M.white,'Upper leg',0,-.20,0,.21,.34,.20);
   oval(leg,M.cream,'Pastern',.05,-.45,0,.17,.18,.175);
   oval(leg,M.softBlack,'Cloven hoof',.09,-.59,0,.23,.15,.21);
   legs.push(leg);
  }
  oval(visual,M.nose,'Dairy udder',-.16,.69,0,.39,.26,.31);
  for(const xx of [-.33,.03])for(const zz of [-.17,.17])
   oval(visual,M.nose,'Udder teat',xx,.45,zz,.062,.155,.062);
  const tail=group(visual,'Swishing tail joint',-1.27,1.68,0);
  oval(tail,M.white,'Long flexible tail',-.19,-.29,0,.09,.38,.09);
  oval(tail,M.black,'Tail tuft',-.24,-.61,0,.14,.20,.12);
  // Animated legs and poses, single animation clock; no external skinning assets.
  if(lying){
   visual.scale.y=.72;visual.position.y=-.09;
   for(const leg of legs)leg.rotation.z=.87;
   headRig.rotation.z=-.19;
  }
  const labelCanvas=document.createElement('canvas');labelCanvas.width=256;labelCanvas.height=72;
  const q=labelCanvas.getContext('2d');q.fillStyle='#fff9e8';q.fillRect(0,0,256,72);
  q.font='bold 37px sans-serif';q.fillStyle='#5b7056';q.textAlign='center';q.fillText(name,128,48);
  const nameTex=new THREE.CanvasTexture(labelCanvas);nameTex.colorSpace=THREE.SRGBColorSpace;
  const nameSprite=new THREE.Sprite(new THREE.SpriteMaterial({map:nameTex,transparent:true,depthWrite:false}));
  nameSprite.position.set(0,2.95,0);nameSprite.scale.set(1.75,.49,1);root.add(nameSprite);
  return {root,visual,id,name,headRig,tail,legs,baseX:x,baseZ:z,lying,
   phase:Math.random()*Math.PI*2,walking:false,speed:0,elapsed:0};
 }
 // RE:BORN R03 | Custom contour mesh: clothing shapes follow a human figure.
 // No stacked ball shoulders/arms/legs, which caused the inflated Michelin silhouette.
 function fittedTorso(parent,fabric){
  const levels=[
   [.89,.236,.168], [.95,.252,.176], [1.10,.270,.184],
   [1.26,.302,.199], [1.42,.326,.204], [1.50,.284,.181], [1.545,.162,.145]
  ];
  const sections=22,vertices=[],uv=[],triangles=[];
  for(let row=0;row<levels.length;row++){
   const [y,rx,rz]=levels[row];
   for(let j=0;j<=sections;j++){
    const theta=j/sections*Math.PI*2;
    vertices.push(Math.cos(theta)*rx,y,Math.sin(theta)*rz);
    uv.push(j/sections,row/(levels.length-1));
   }
  }
  for(let row=0;row<levels.length-1;row++){
   for(let j=0;j<sections;j++){
    const a=row*(sections+1)+j,b=(row+1)*(sections+1)+j;
    triangles.push(a,b,a+1,a+1,b,b+1);
   }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(triangles);geometry.computeVertexNormals();
  const tunic=new THREE.Mesh(geometry,fabric);
  tunic.name='Single fitted jacket silhouette (not assembled spheres)';
  tunic.castShadow=!mobile;tunic.receiveShadow=true;parent.add(tunic);
  return tunic;
 }
 function elongatedFace(){
  const rings=[
   [0,-.37],[.15,-.35],[.235,-.25],[.305,-.11],
   [.337,.06],[.342,.20],[.305,.33],[.21,.407],[0,.424]
  ];
  const profile=rings.map(([radius,y])=>new THREE.Vector2(radius,y));
  const mesh=new THREE.LatheGeometry(profile,mobile?18:30);
  mesh.computeVertexNormals();return mesh;
 }
 const faceShape=elongatedFace();
 const upperHair=new THREE.SphereGeometry(1,mobile?15:24,mobile?9:12,0,Math.PI*2,0,Math.PI*.50);
 const coatPanelShape=new THREE.Shape();
 coatPanelShape.moveTo(-.145,1.42);coatPanelShape.lineTo(.145,1.42);
 coatPanelShape.lineTo(.205,.99);coatPanelShape.lineTo(-.205,.99);
 coatPanelShape.closePath();
 const coatPanelGeo=new THREE.ExtrudeGeometry(coatPanelShape,{
  depth:.026,steps:1,bevelEnabled:true,bevelThickness:.009,bevelSize:.008,
  bevelSegments:2,curveSegments:4
 });
 const bootSole=new THREE.BoxGeometry(.29,.075,.42);
 const trouserShape=new THREE.CylinderGeometry(.122,.103,.66,12,1);
 const shirtSleeve=new THREE.CylinderGeometry(.132,.105,.34,12,1);
 const cuffShape=new THREE.CylinderGeometry(.105,.086,.19,12,1);
 const earShape=new THREE.SphereGeometry(1,12,10);
 function makeHuman(name,x,z,{shirt='blue',isPlayer=false}={}){
  const bodyMat=shirt==='blue'?M.blue:shirt==='red'?M.red:shirt==='olive'?M.olive:M.apron;
  const root=group(scene,'Original DAIRY worker '+name,x,0,z);
  root.userData={...(root.userData||{}),artVersion:'R03-fitted-anime'};
  shadow(root,.47,.26);
  // One tailored torso, shaped shoulders and waist. No visible ballooned body segments.
  fittedTorso(root,bodyMat);
  const hem=model(root,new THREE.CylinderGeometry(.255,.255,.045,18),M.navy,
   'Subtle cotton jacket hem',0,.917,0);
  hem.scale.z=.72;
  const bib=new THREE.Mesh(coatPanelGeo,M.apron);
  bib.name='Flat tailored farm apron';
  bib.position.set(0,0,-.215);bib.castShadow=!mobile;root.add(bib);
  // Denim apron straps remain thin cloth bands, not inflated tubes.
  for(const side of [-1,1]){
   const strap=model(root,new THREE.BoxGeometry(.06,.47,.025),M.cream,
    'Apron cotton shoulder strap',side*.166,1.326,-.208);
   strap.rotation.z=side*.09;
   const buckle=model(root,new THREE.BoxGeometry(.085,.065,.028),M.gold,
    'Overall strap brass buckle',side*.175,1.13,-.235);
  }
  const limbs={};
  for(const side of [-1,1]){
   const left=side<0,limbName=left?'left':'right';
   // Narrow sleeves with continuous line from the shoulder to the glove.
   const arm=group(root,limbName+' arm pivot',side*.340,1.445,0);
   const sleeve=model(arm,shirtSleeve,bodyMat,'Tailored sleeve',side*.022,-.187,0);
   sleeve.rotation.z=-side*.14;
   const cuff=model(arm,cuffShape,M.cream,'Sleeve linen cuff',side*.036,-.423,0);
   cuff.rotation.z=-side*.10;
   const hand=oval(arm,M.skin,'Anatomically small hand',side*.043,-.560,-.021,.100,.112,.079);
   limbs[left?'leftArm':'rightArm']=arm;
   // Slim tapered trousers pivot at the hip; feet have a defined sole and toe.
   const leg=group(root,limbName+' walking leg pivot',side*.145,.810,.007);
   const pant=model(leg,trouserShape,M.pants,'Single tapered trouser leg',0,-.305,0);
   pant.scale.z=.93;
   const sole=model(leg,bootSole,M.boots,'Flat rubber boot sole',0,-.730,-.095);
   const toe=model(leg,new THREE.CylinderGeometry(.129,.154,.205,12),M.boots,
    'Work boot leather upper',0,-.619,-.062);
   toe.scale.z=1.16;
   const accent=model(leg,new THREE.BoxGeometry(.32,.024,.44),M.navy,
    'Boot dark welt',0,-.771,-.095);
   limbs[left?'leftLeg':'rightLeg']=leg;
  }
  // Correct 3.5-head figure: an elongated face with a visible chin instead of
  // a huge spherical head jammed onto spherical shoulder joints.
  const neck=model(root,new THREE.CylinderGeometry(.105,.128,.19,16),M.skin,
   'Natural neck',0,1.587,-.016);
  const head=group(root,'Original Japanese-life-sim face',0,1.867,-.035);
  const face=new THREE.Mesh(faceShape,M.skin);face.name='Sculpted cheek and chin';
  face.scale.z=.92;face.castShadow=!mobile;head.add(face);
  // Smooth hair cap, sideburns and three soft bangs. No large helmet spheres.
  const hair=new THREE.Mesh(upperHair,M.hair);
  hair.name='Sculpted fitted hairstyle';hair.scale.set(.353,.357,.313);
  hair.position.set(0,.153,.036);head.add(hair);
  for(const side of [-1,1]){
   const bang=model(head,new THREE.ConeGeometry(.087,.215,7),M.hair,
    'Soft tapered hair fringe',side*.19,.222,-.255);
   bang.rotation.z=Math.PI-side*.21;bang.rotation.x=-.18;
   const ear=model(head,earShape,M.skin,'Subtle ear',side*.327,-.042,.025,.067,.093,.063);
   // Curved manga eyes with tiny highlights readable at normal game-camera distance.
   const eye=oval(head,M.eye,'Animated expressive eyes',side*.122,.044,-.308,.056,.086,.025);
   eye.rotation.z=-side*.08;
   tiny(head,M.shine,'Little eye sparkle',side*.139,.085,-.333,.018,.027,.010);
   const cheek=oval(head,M.blush,'Soft flush cheek',side*.238,-.114,-.247,.065,.032,.012);
   cheek.material=cheek.material.clone();cheek.material.transparent=true;cheek.material.opacity=.44;
  }
  tiny(head,M.skin,'Small nose',0,-.044,-.325,.038,.043,.024);
  const smileCurve=new THREE.CatmullRomCurve3([
   new THREE.Vector3(-.064,-.147,-.311),
   new THREE.Vector3(0,-.168,-.325),
   new THREE.Vector3(.064,-.147,-.311)
  ]);
  const smileMesh=new THREE.Mesh(new THREE.TubeGeometry(smileCurve,12,.009,5,false),M.noseDark);
  smileMesh.name='Original gentle smile';head.add(smileMesh);
  // Unique personalities: the main character has a practical straw hat, NPCs different hairstyles.
  if(isPlayer){
   const brim=model(head,new THREE.CylinderGeometry(.422,.422,.050,28),M.hat,
    'Flat woven farm hat brim',0,.415,.005);
   brim.scale.z=.84;
   const crown=model(head,new THREE.CylinderGeometry(.258,.299,.217,25),M.hat,
    'Tapered straw hat crown',0,.520,.011);
   crown.scale.z=.92;
   const hatband=model(head,new THREE.CylinderGeometry(.302,.306,.044,25),M.collar,
    'Sage cotton hat ribbon',0,.463,.011);
   hatband.scale.z=.93;
  }else if(name==='阿禾'){
   const pony=oval(head,M.hair,'Low tied hair',0,-.005,.298,.125,.195,.116);
   pony.rotation.x=-.12;
   const ribbon=model(head,new THREE.BoxGeometry(.22,.055,.048),M.red,
    'Little rose hair ribbon',0,.285,-.294);
  }else if(name==='惠子'){
   const cap=model(head,new THREE.CylinderGeometry(.319,.344,.090,23),M.olive,
    'Simple town cap',0,.394,.005);
   cap.scale.z=.91;
   const visor=model(head,new THREE.BoxGeometry(.45,.045,.18),M.olive,
    'Flat cloth peak',0,.371,-.298);
  }else{
   const hairRibbon=model(head,new THREE.BoxGeometry(.28,.063,.048),M.pink,
    'Tiny blossom hairband',0,.323,-.267);
  }
  // Trim satchel: box-based silhouette, not yet another swollen ball.
  const satchel=model(root,new THREE.BoxGeometry(.39,.40,.12),M.olive,
   'Compact squared utility satchel',0,1.156,.248);
  const pocket=model(root,new THREE.BoxGeometry(.26,.18,.028),M.cream,
   'Satchel stitched pocket',0,1.156,.318);
  const speech=new THREE.Sprite(new THREE.SpriteMaterial({
   color:0xffffff,transparent:true,opacity:0,depthWrite:false
  }));
  speech.position.set(0,2.98,0);speech.scale.set(1.8,.43,1);root.add(speech);
  return {root,head,limbs,name,speech,shirt,isPlayer,baseX:x,baseZ:z,walkClock:0,speed:0};
 }
 const player=makeHuman('你',-10,6,{shirt:'blue',isPlayer:true});
 const npcs=[
  makeHuman('阿禾',10,-1,{shirt:'red'}),
  makeHuman('惠子',25,8,{shirt:'olive'}),
  makeHuman('小葵',18,20,{shirt:'blue'})
 ];
 const cows=[
  makeCow(101,'小花',-23,-13,{coat:0}),
  makeCow(102,'奶糖',-17,-10,{coat:1}),
  makeCow(103,'布丁',-12,-14,{coat:2}),
  makeCow(104,'麻糬',-21,-6,{coat:3,lying:true}),
  makeCow(105,'花卷',-14,-5,{coat:0}),
  makeCow(106,'小黑',-27,-7,{size:.83,coat:1})
 ];
 const allActors=[player,...npcs];
 function animate(time,dt,playerWalking=false){
  // Player and NPC animations are deterministic enough for comfortable mobile frame pacing.
  for(const actor of allActors){
   const a=actor.isPlayer?(playerWalking?.65:0):(Math.sin(time*.43+actor.baseX)>.92?.25:0);
   const wave=Math.sin(time*9.3)*a;
   actor.limbs.leftLeg.rotation.x=wave;
   actor.limbs.rightLeg.rotation.x=-wave;
   actor.limbs.leftArm.rotation.x=-wave*.7;
   actor.limbs.rightArm.rotation.x=wave*.7;
   actor.head.rotation.z=Math.sin(time*.75+actor.baseX)*.019;
  }
  for(let i=0;i<cows.length;i++){
   const c=cows[i],phase=time*.92+c.phase;
   c.tail.rotation.z=Math.sin(phase*2)*.21;
   c.headRig.rotation.z=(c.lying?-.13:0)+Math.sin(phase*.78)*.07;
   if(!c.lying){
    const step=i%3===0?.22:.08;
    c.legs.forEach((leg,j)=>{leg.rotation.z=Math.sin(phase*2.1+j*Math.PI*.72)*step});
    const bx=c.baseX+Math.sin(time*.13+i)*(.37+.09*i);
    const bz=c.baseZ+Math.sin(time*.10+i*1.3)*(.36+.08*i);
    c.root.position.x+=(bx-c.root.position.x)*Math.min(1,dt*1.25);
    c.root.position.z+=(bz-c.root.position.z)*Math.min(1,dt*1.25);
   }
  }
 }
 return {player,npcs,cows,animate};
}
