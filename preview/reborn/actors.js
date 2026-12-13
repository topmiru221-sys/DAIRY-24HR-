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
 function makeHuman(name,x,z,{shirt='blue',isPlayer=false}={}){
  const bodyMat=shirt==='blue'?M.blue:shirt==='red'?M.red:shirt==='olive'?M.olive:M.apron;
  const root=group(scene,'Original DAIRY worker '+name,x,0,z);
  shadow(root,.49,.28);
  const pelvis=oval(root,M.pants,'Soft pants',0,.78,0,.32,.24,.25);
  oval(root,bodyMat,'Soft upper body',0,1.31,0,.39,.46,.28);
  oval(root,M.apron,'Workwear bib',0,1.20,-.237,.23,.34,.061);
  for(const side of [-1,1]){
   oval(root,M.cream,'Apron shoulder strap',side*.235,1.47,-.212,.066,.26,.07);
  }
  const limbs={};
  for(const side of [-1,1]){
   const arm=group(root,side<0?'left arm':'right arm',side*.39,1.56,0);
   oval(arm,bodyMat,'Sleeve',0,-.18,0,.165,.28,.169);
   oval(arm,M.skin,'Hand',0,-.45,0,.130,.135,.13);
   limbs[side<0?'leftArm':'rightArm']=arm;
   const leg=group(root,side<0?'left leg':'right leg',side*.195,.82,0);
   oval(leg,M.pants,'Pants leg',0,-.21,0,.18,.29,.185);
   oval(leg,M.boots,'Rubber boot',0,-.49,-.08,.21,.17,.28);
   limbs[side<0?'leftLeg':'rightLeg']=leg;
  }
  const neck=oval(root,M.skin,'Neck',0,1.67,0,.16,.16,.17);
  const head=group(root,'Expressive anime face',0,1.98,-.045);
  oval(head,M.skin,'Gentle big head',0,.025,0,.435,.43,.365);
  oval(head,M.hair,'Rounded hairstyle',0,.30,.095,.46,.24,.375);
  oval(head,M.hair,'Soft bangs',0,.32,-.18,.46,.17,.27);
  for(const side of [-1,1]){
   oval(head,M.skin,'Little ear',side*.42,.005,.06,.081,.13,.085);
   oval(head,M.eye,'Expressive eyes',side*.17,.035,-.343,.055,.085,.019);
   tiny(head,M.shine,'Eye highlight',side*.185,.079,-.36,.018,.028,.01);
   oval(head,M.blush,'Blushing cheeks',side*.275,-.13,-.291,.093,.051,.018);
  }
  oval(head,M.noseDark,'Smile',0,-.16,-.359,.093,.018,.013);
  // Original straw-honey work hat and mint ribbon, not an existing franchise's costume.
  oval(head,M.hat,'Soft woven hat',0,.45,.02,.51,.14,.47);
  oval(head,M.hat,'Rounded hat crown',0,.56,.025,.34,.23,.32);
  const ribbon=oval(head,M.collar,'Mint hat ribbon',0,.469,.021,.36,.06,.33);
  oval(root,M.olive,'Small farmer backpack',0,1.27,.26,.27,.31,.17);
  const speech=new THREE.Sprite(new THREE.SpriteMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));
  speech.position.set(0,3.0,0);speech.scale.set(1.8,.43,1);root.add(speech);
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
