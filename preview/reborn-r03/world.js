// DAIRY 24HR REBORN — a wholly new, authored 3D world.
// Geometry, layouts, materials, props and names are original to DAIRY 24HR.
export function buildWorld(THREE,scene,{mobile=false}={}){
 const palette={
  turf:'#80b769',grass2:'#79a961',mint:'#9ec87e',lightgrass:'#b5ce86',
  dirt:'#c3a576',path:'#d9c5a2',stone:'#d5c6a8',pathEdge:'#ad936c',
  wood:'#ae7e55',darkWood:'#745639',lightWood:'#d8ae83',cream:'#f7e9cc',
  plaster:'#f1e2c6',teal:'#68a29b',tealDark:'#427b74',roof:'#be684f',
  roof2:'#5f9f9e',roof3:'#d49d58',rose:'#ec8c80',pink:'#efb4a4',
  yellow:'#f5c968',hay:'#d9b268',green:'#5a9470',leaf:'#6ca76c',
  leafLight:'#92c77c',leafDeep:'#397b61',blue:'#78b4c5',water:'#6eb0c2',
  pond:'#64b1ba',white:'#fffaf0',slate:'#657775',iron:'#88a79f',
  dark:'#40565a',orange:'#e9a26e',lavender:'#a8a0ca',market:'#e9a48d'
 };
 const mats={};
 for(const [k,c] of Object.entries(palette)){
  mats[k]=new THREE.MeshStandardMaterial({color:c,roughness:k==='water'||k==='pond'?.47:.86,metalness:k==='iron'?.22:0});
 }
 // Hand-painted surface textures make roads, foliage and wood visibly different.
 // No stock images, no model downloads: every pattern is authored in Canvas locally.
 const paintedTextures=[];
 function painted(type){
  const cv=document.createElement('canvas');cv.width=cv.height=512;
  const c=cv.getContext('2d');c.fillStyle='#ffffff';c.fillRect(0,0,512,512);
  let seed=type.length*9137+103;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  if(type==='grass'){
   for(let i=0;i<2900;i++){
    const x=rnd()*512,y=rnd()*512;
    c.strokeStyle=rnd()>.5?'#769e70':'#c9dfb3';c.globalAlpha=.13+rnd()*.16;
    c.lineWidth=.6+rnd()*1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rnd()-.5)*5,y-2-rnd()*5);c.stroke();
   }
  }else if(type==='stone'){
   // irregular hand-laid soft stone pattern, not sharp grey grid tiles
   for(let row=0;row<11;row++)for(let col=0;col<10;col++){
    const x=col*55+(row%2)*25-20,y=row*49;
    c.fillStyle=['#eee8e0','#e9dacf','#d9dfd6','#f4eddf','#e0dece'][Math.floor(rnd()*5)];
    c.globalAlpha=.33;c.fillRect(x+2,y+3,49,44);
    c.strokeStyle='#b2a997';c.globalAlpha=.30;c.lineWidth=1.8;c.strokeRect(x+2,y+3,49,44);
   }
  }else if(type==='wood'){
   for(let i=0;i<50;i++){
    const y=i*11+rnd()*5;
    c.strokeStyle=i%3?'#94775f':'#e7c1a2';c.globalAlpha=.14+rnd()*.15;c.lineWidth=.5+rnd()*1.9;
    c.beginPath();c.moveTo(0,y);c.bezierCurveTo(160,y-4,370,y+3,512,y);c.stroke();
   }
  }else if(type==='roof'){
   for(let j=0;j<13;j++)for(let i=0;i<12;i++){
    const x=i*48+(j%2)*24-24,y=j*39;
    c.strokeStyle='#94736c';c.globalAlpha=.26;c.lineWidth=2;
    c.strokeRect(x+1,y+2,44,36);
   }
  }
  c.globalAlpha=1;
  const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.anisotropy=2;paintedTextures.push(tex);return tex;
 }
 const grassMap=painted('grass');grassMap.repeat.set(14,14);
 const stoneMap=painted('stone');stoneMap.repeat.set(1.25,1.25);
 const woodMap=painted('wood');woodMap.repeat.set(2,2);
 const roofMap=painted('roof');roofMap.repeat.set(2,2);
 for(const key of ['turf','grass2','lightgrass']){mats[key].map=grassMap;mats[key].needsUpdate=true;}
 for(const key of ['path','stone']){mats[key].map=stoneMap;mats[key].needsUpdate=true;}
 for(const key of ['wood','lightWood']){mats[key].map=woodMap;mats[key].needsUpdate=true;}
 for(const key of ['roof','roof2','roof3']){mats[key].map=roofMap;mats[key].needsUpdate=true;}
 const translucent=new THREE.MeshStandardMaterial({color:palette.blue,transparent:true,opacity:.67,depthWrite:false,roughness:.25});
 const cloth=new THREE.MeshStandardMaterial({color:palette.cream,roughness:1,side:THREE.DoubleSide});
 const stemGeo=new THREE.CylinderGeometry(1,1,1,mobile?7:11);
 const ballGeo=new THREE.SphereGeometry(1,mobile?9:16,mobile?7:12);
 const boxGeo=new THREE.BoxGeometry(1,1,1);
 const coneGeo=new THREE.ConeGeometry(1,1,mobile?7:12);
 const cylinderGeo=new THREE.CylinderGeometry(1,1,1,mobile?8:14);
 const root=new THREE.Group();root.name='REBORN_ORIGINAL_DAIRY_WORLD';scene.add(root);
 const animators=[],signs=[],cowsArea=[];
 function g(parent,name,x=0,y=0,z=0){const group=new THREE.Group();group.name=name;group.position.set(x,y,z);parent.add(group);return group}
 function mesh(parent,geometry,material,name,x,y,z,sx=1,sy=1,sz=1){
  const o=new THREE.Mesh(geometry,material);o.name=name;o.position.set(x,y,z);
  o.scale.set(sx,sy,sz);o.receiveShadow=true;o.castShadow=!mobile&&y>.1;parent.add(o);return o
 }
 const box=(p,m,n,x,y,z,w,h,d)=>mesh(p,boxGeo,m,n,x,y,z,w,h,d);
 const oval=(p,m,n,x,y,z,w,h,d)=>mesh(p,ballGeo,m,n,x,y,z,w,h,d);
 function cyl(p,m,n,x,y,z,rt,rb,h){
  const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,mobile?9:14),m);
  o.name=n;o.position.set(x,y,z);o.castShadow=!mobile;o.receiveShadow=true;p.add(o);return o
 }
 function sign(p,label,x,y,z,{width=3.3,small=false}={}){
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;
  const c=cv.getContext('2d');
  c.fillStyle='#fff8e3';c.fillRect(0,0,512,128);
  c.strokeStyle='#d5ad77';c.lineWidth=10;c.strokeRect(6,6,500,116);
  c.fillStyle='#55765b';c.textAlign='center';c.textBaseline='middle';
  c.font=(small?'700 42px':'800 49px')+' "Noto Sans TC",sans-serif';c.fillText(label,256,67);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=2;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false}));
  sprite.name='Readable original farm sign '+label;
  sprite.position.set(x,y,z);sprite.scale.set(width,width*.25,1);p.add(sprite);signs.push(sprite);
  return sprite;
 }
 function flower(parent,x,z,color='rose',scale=1){
  const stem=cyl(parent,mats.green,'Daisy stem',x,.19*scale,z,.025*scale,.025*scale,.32*scale);
  oval(parent,mats[color],'Five-petal blossom',x,.40*scale,z,.16*scale,.10*scale,.16*scale);
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5;
   oval(parent,mats[color],'Petal',x+Math.cos(a)*.14*scale,.405*scale,z+Math.sin(a)*.14*scale,.095*scale,.045*scale,.095*scale);
  }
  oval(parent,mats.yellow,'Flower centre',x,.45*scale,z,.07*scale,.04*scale,.07*scale);
 }
 function tuft(parent,x,z,sz=1){
  const rootTuft=g(parent,'Soft meadow grass',x,0,z);
  for(const [xx,zz,sc] of [[0,0,1],[.13,.08,.77],[-.11,.04,.63]]){
   const blade=mesh(rootTuft,coneGeo,mats.leafDeep,'Grass blade',xx,.16*sz*sc,zz,.08*sz,.32*sz*sc,.065*sz);
   blade.rotation.z=(xx||.05)*1.0;
  }
 }
 function tree(x,z,h=1,blossom=false){
  const t=g(root,'Blooming shade tree',x,0,z);
  cyl(t,mats.wood,'Natural trunk',0,1.12*h,0,.24*h,.30*h,2.25*h);
  for(const [xx,yy,zz,sz] of [
    [0,2.7,0,1.25],[-.83,2.54,.11,.89],[.76,2.59,-.24,.98],
    [-.20,3.34,-.17,.83],[.29,2.89,.74,.81]
  ]){
   oval(t,mats[blossom?'leafLight':(xx>0?'leaf':'leafLight')],'Rounded canopy',xx*h,yy*h,zz*h,sz*h,.74*h,sz*.87*h);
  }
  if(blossom){for(let j=0;j<7;j++){
   const a=(j*2.4);oval(t,mats.rose,'Spring blossom',Math.sin(a)*1.0*h,(2.85+.24*Math.cos(a))*h,Math.cos(a)*.9*h,.12*h,.10*h,.12*h);
  }}
  return t;
 }
 function fence(x,z,w,d,{gate=false}={}){
  const f=g(root,'Cow-safe wood fence',x,0,z);
  function rail(a,b,alongX,skipMiddle){
   const n=Math.round((b-a)/2.2);
   for(let i=0;i<=n;i++){
    if(skipMiddle&&Math.abs(i-n/2)<1.3)continue;
    const p=a+i*(b-a)/n;
    if(alongX)box(f,mats.lightWood,'Rounded fence post',p,.72,skipMiddle?.0:0,.18,1.45,.19);
    else box(f,mats.lightWood,'Rounded fence post',skipMiddle?.0:0,.72,p,.19,1.45,.18);
   }
  }
  for(const xx of [-w/2,w/2]){
   for(let k=0;k<=Math.floor(d/2.5);k++)box(f,mats.lightWood,'Fence upright',xx,.68,-d/2+k*d/Math.floor(d/2.5),.18,1.36,.18);
   for(const y of [.57,1.15])box(f,mats.wood,'Fence long rail',xx,y,0,.105,.105,d);
  }
  for(const zEdge of [-d/2,d/2]){
   const sections=gate&&zEdge===d/2?[[(-w/2),-1.8],[1.8,w/2]]:[[-w/2,w/2]];
   for(const [a,b] of sections){
    const n=Math.ceil((b-a)/2.4);
    for(let k=0;k<=n;k++)box(f,mats.lightWood,'Fence corner post',a+k*(b-a)/n,.67,zEdge,.17,1.33,.17);
    for(const y of [.57,1.15])box(f,mats.wood,'Fence cross rail',(a+b)/2,y,zEdge,b-a,.10,.10);
   }
  }
  return f;
 }
 // The entire landscape is new. No geometry is imported from P0.x.
 const ground=mesh(root,new THREE.PlaneGeometry(114,110),mats.turf,'Meadow meadowland',0,-.13,0);
 ground.rotation.x=-Math.PI/2;ground.castShadow=false;
 // Natural gentle rise / gardens: orthographic camera preserves the painterly look.
 const hill=oval(root,mats.grass2,'Pastoral hillside',-41,-2.2,-39,25,3.1,24);hill.receiveShadow=true;
 for(const [x,z,w,d] of [[0,8,5.1,44],[-10,8,29,4.3],[10,8,20,4.3],[0,-13,29,4.3],[19,13,14,6.0],[-15,6,9,12]]){
  box(root,mats.pathEdge,'Paving edge',x,-.065,z,w+.54,.12,d+.54);
  box(root,mats.path,'Peach colored stone walk',x,-.034,z,w,.065,d);
 }
 // Stone walkway texture detailing — staggered tiles without collision changes.
 for(let i=-24;i<=20;i+=2.8){
  box(root,mats.stone,'Footpath stepping stone',0,.012,i,3.5,.024,.13);
 }
 for(let i=-17;i<=23;i+=3.0){
  box(root,mats.stone,'Market road stepping stone',i,.012,8,1.25,.026,.11);
 }
 // Main bovine paddock and barn are on the west side.
 const cowPen=fence(-18,-10,23,20,{gate:true});
 cowsArea.push({x:-18,z:-10,w:23,d:20});
 const meadow=g(root,'Open-air cow exercise lawn',-18,-.04,-10);
 box(meadow,mats.grass2,'Fresh cow lawn',0,-.005,0,21,.04,18.1);
 const puddle=oval(meadow,mats.lightgrass,'Sunny pasture patch',3,.04,4,4.5,.05,3.1);
 const watering=g(meadow,'Cow water station',-7,0,-3);
 box(watering,mats.teal,'Water trough body',0,.54,0,2.2,.8,1.15);
 box(watering,mats.pond,'Water surface',0,1.0,0,2.02,.05,.96);
 // Main barn: iconic peach-roof barn outside paddock fence on northern back edge.
 function cottage(parent,{name,x,z,w,d,h,wall='plaster',roof='roof',door='darkWood',signLabel,awning=false}){
  const home=g(parent,name,x,0,z);
  box(home,mats.wood,'Rustic foundation',0,.17,0,w+.35,.36,d+.45);
  box(home,mats[wall],'Smooth plaster walls',0,h/2+.35,0,w,h,d);
  // roof dual pitches, complete topology created anew
  const pitch=.42,roofY=h+.88;
  for(const side of [-1,1]){
   const panel=box(home,mats[roof],'Colored two-slope roof',side*w*.26,roofY,0,w*.59,.30,d+.95);
   panel.rotation.z=-side*pitch;
   for(let j=0;j<4;j++){
    const rib=box(home,mats[roof],'Roof tile line',side*(w*.13+j*.15),roofY+(.50-j*.065),0,.055,.035,d+1.0);
    rib.rotation.z=-side*pitch;
   }
  }
  box(home,mats.cream,'Cream roof ridge',0,h+1.6,0,.22,.15,d+.99);
  // Front door at +z wall, readable from camera.
  box(home,mats[door],'Wooden farmhouse door',0,1.42,d/2+.05,1.25,2.3,.12);
  oval(home,mats.yellow,'Round brass knob',.45,1.40,d/2+.16,.09,.09,.10);
  for(const xx of [-w*.27,w*.27]){
   box(home,mats.lightWood,'Window casing',xx,2.5,d/2+.12,1.13,1.05,.16);
   box(home,translucent,'Blue window glass',xx,2.5,d/2+.24,.93,.85,.055);
   box(home,mats.cream,'Window cross beam',xx,2.5,d/2+.29,.08,.91,.07);
   box(home,mats.cream,'Window cross beam',xx,2.5,d/2+.29,.96,.08,.07);
   box(home,mats.wood,'Window flower planter',xx,1.95,d/2+.35,1.35,.25,.38);
   for(let q=0;q<3;q++)oval(home,mats[q%2?'rose':'leaf'],'Window garden',xx-.4+q*.4,2.2,d/2+.37,.19,.28,.18);
  }
  box(home,mats.cream,'Door step',0,.22,d/2+.92,2.35,.23,1.22);
  if(signLabel)sign(home,signLabel,0,h+2.55,d/2+.70,{width:Math.min(4.9,w*.78)});
  if(awning){
   const awn=box(home,mats.cream,'Straw sun porch',0,3.44,d/2+1.12,w*.70,.12,2.2);
   awn.rotation.x=-.13;
   for(const xx of [-w*.31,w*.31])cyl(home,mats.wood,'Porch post',xx,1.67,d/2+2.0,.095,.095,3.3);
  }
  return home;
 }
 const bigBarn=cottage(root,{name:'乳牛晨光屋',x:-19,z:-26,w:19,d:12,h:4.6,wall:'cream',roof:'roof',door:'darkWood',signLabel:'晨光乳牛舍',awning:true});
 // Ventilated transparent barn extension: cows remain visible to player from every angle.
 const shelter=g(root,'Open side barn canopy',-19,0,-17);
 for(const xx of [-9.6,9.6])for(const zz of [-5.1,5.1])
  cyl(shelter,mats.iron,'Real overhead post',xx,2.25,zz,.10,.10,4.50);
 for(const yy of [4.1])box(shelter,mats.cream,'Open roof structural beam',0,yy,0,20,.18,11);
 for(const sx of [-1,1]){
  const panel=box(shelter,mats.roof2,'Open shelter roof',sx*4.5,4.6,0,10,.22,11.7);
  panel.rotation.z=-sx*.11;panel.material=panel.material.clone();panel.material.transparent=true;panel.material.opacity=.55;
 }
 // Feed bunk with distinct TMR and water adjacent to real cow alley.
 const feed=g(root,'Functional TMR mixer station',-15,0,7);
 box(feed,mats.wood,'TMR counter',0,.54,0,3.8,.95,2.35);
 box(feed,mats.hay,'Heaped ration',0,1.09,0,3.25,.37,1.9);
 for(let i=0;i<14;i++){
  const x=-1.4+(i%7)*.47,z=-.70+Math.floor(i/7)*1.36;
  oval(feed,mats[i%2?'hay':'lightgrass'],'Chopped TMR forage',x,1.35+(i%3)*.035,z,.35,.14,.24);
 }
 for(const x of [-1.7,1.7])box(feed,mats.cream,'Counter apron',x,.67,1.17,.14,1.2,.13);
 sign(feed,'TMR 小廚房',0,2.35,-.4,{width:3.6});
 // Cozy dairy milking and cooling hut on the western edge of the central square.
 const milking=cottage(root,{name:'乳香榨乳小屋',x:-5,z:-1,w:7.7,d:7.1,h:3.2,roof:'roof2',wall:'cream',signLabel:'榨乳小屋'});
 const milkingProps=g(root,'Cooling equipment and clean dairy cans',-5,0,6);
 for(const xx of [-1.35,0,1.35]){
  cyl(milkingProps,mats.iron,'Rounded milk can',xx,.74,.2,.46,.46,1.30);
  cyl(milkingProps,mats.slate,'Milk can lid',xx,1.44,.2,.48,.48,.11);
  cyl(milkingProps,mats.cream,'Dairy handle',xx,1.60,.2,.21,.21,.18);
 }
 // Player farmhouse with porch, flower boxes and mailbox.
 const home=cottage(root,{name:'我的牧場小屋',x:11,z:-17,w:10.2,d:8.2,h:4.0,wall:'plaster',roof:'roof3',signLabel:'我的小木屋',awning:true});
 box(root,mats.wood,'Mailbox post',14,.9,-10,.12,1.8,.13);
 box(root,mats.rose,'Mailbox',14,1.84,-10,.90,.56,.55);
 for(const [x,z] of [[7,-10],[17,-10],[8,-21],[15,-22]])tree(x,z,.66,true);
 // Original small town milk exchange market: distinct stalls and vendor display.
 const plaza=g(root,'Cozy dairy community market plaza',19,0,14);
 box(plaza,mats.stone,'Paved plaza',0,-.07,0,22,.12,14.2);
 for(let i=0;i<9;i++){
  const x=-10+i*2.5;
  box(plaza,mats.pathEdge,'Market stone paving seam',x,.001,0,.08,.018,13.9);
 }
 function booth(x,z,colorA,colorB,label){
  const stall=g(plaza,'Original market dairy booth '+label,x,0,z);
  for(const xx of [-2.15,2.15])for(const zz of [-1.2,1.2])cyl(stall,mats.wood,'Market post',xx,1.73,zz,.105,.105,3.46);
  box(stall,mats.darkWood,'Market tabletop',0,1.12,-.05,4.7,.27,2.25);
  box(stall,mats.lightWood,'Display front',0,.63,1.12,4.65,.89,.14);
  for(let j=0;j<8;j++){
   box(stall,mats[j%2?colorA:colorB],'Market canopy stripe',-2.1+j*.60,3.5,0,.61,.15,3.35);
  }
  box(stall,mats.cream,'Market canopy ridge',0,3.72,0,5.1,.21,.33);
  for(let k=0;k<4;k++){
   const xx=-1.6+k*1.05;
   cyl(stall,mats.cream,'Fresh milk bottle',xx,1.40,.1,.24,.24,.62);
   cyl(stall,mats.roof2,'Sealed cap',xx,1.75,.1,.22,.22,.11);
   if(k%2===0)oval(stall,mats.hay,'Cheese display',xx,1.43,-.58,.31,.20,.35);
  }
  sign(stall,label,0,4.38,1.12,{width:3.2,small:true});
  return stall;
 }
 booth(-5,-3,'teal','cream','乳香小市集');
 booth(2,-3,'roof','cream','手作乳酪');
 booth(6,3,'roof3','cream','花草商店');
 const fountain=g(plaza,'Community rose flower island',0,0,1);
 cyl(fountain,mats.lightWood,'Circular flowerbed curb',0,.22,0,2.3,2.3,.48);
 cyl(fountain,mats.grass2,'Flowerbed green',0,.50,0,2.10,2.10,.12);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;flower(fountain,Math.sin(a)*1.48,Math.cos(a)*1.48,i%2?'rose':'yellow',.7)}
 // Windswept ridge and windmill, not copying an existing game's silhouette.
 cottage(root,{name:'山坡小風車屋',x:28,z:-26,w:6.3,d:6.2,h:5.2,wall:'cream',roof:'roof2',signLabel:'微風山丘'});
 const wind=g(root,'Turning wooden windmill',28,6,-22.5);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.72,.09,6,24),mats.cream);wind.add(ring);
 const fan=g(wind,'Windmill vane rotor',0,0,0);
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2,spoke=g(fan,'Wind vane blade',0,0,0);spoke.rotation.z=a;
  box(spoke,mats.lightWood,'Windmill rotating vane',0,1.24,0,.62,1.85,.19);
  for(let j=0;j<3;j++)box(spoke,mats.cream,'Vane lattice',0,.55+j*.48,.15,.58,.06,.06);
 }
 oval(wind,mats.rose,'Windmill flower hub',0,0,.18,.24,.24,.21);
 animators.push((t,dt)=>{fan.rotation.z+=dt*.56;});
 // A crystal blue pond, trees and pedestrian bridge define the eastern edge.
 const pond=g(root,'Duck pond and garden',35,0,5);
 const rim=oval(pond,mats.pathEdge,'Pond stone rim',0,.02,0,5.8,.18,4.6);
 const surface=oval(pond,mats.pond,'Blue pond surface',0,.072,0,5.35,.12,4.13);
 surface.material=translucent;
 for(let i=0;i<9;i++){const a=i*Math.PI*2/9;const x=Math.cos(a)*5.5,z=Math.sin(a)*4.3;
  oval(pond,mats.stone,'Pond bank rock',x,.18,z,.80,.34,.57);}
 for(let i=0;i<5;i++){const a=i*1.7;const x=Math.cos(a)*2.45,z=Math.sin(a)*1.91;
  const lily=oval(pond,mats.leaf,'Water lily',x,.15,z,.43,.04,.39);
  if(i%2===0)oval(pond,mats.rose,'Water lily blossom',x,.25,z,.15,.14,.16);
 }
 // Surrounding trees kept clear of movement corridors, market, feeding lanes.
 for(const [x,z,h,blossom] of [
  [-34,-30,.85,1],[-37,-17,.7,0],[-36,-1,.84,1],[-34,17,.70,0],
  [-6,-33,.9,0],[5,-31,.84,1],[19,-29,.7,0],
  [34,-31,.94,0],[39,-18,.7,1],[38,22,.8,0],
  [36,29,.85,1],[27,31,.7,0],[13,31,.76,1],
  [-7,29,.81,0],[-21,29,.85,1],[-34,29,.75,0]
 ])tree(x,z,h,!!blossom);
 // A variety of tiny plants and pastel wildflowers give depth, not giant empty grass tiles.
 for(let i=0;i<(mobile?38:76);i++){
  let s=(i*157+32)%997;const r=()=>{s=(Math.imul(s,1103515245)+12345)>>>0;return s/4294967296};
  const x=-41+r()*82,z=-38+r()*76;
  // avoid blocking central city paths and buildings
  if((Math.abs(x)<5&&z>-22&&z<23)||(x>7&&x<34&&z>2&&z<21))continue;
  if((x>-31&&x<-6&&z>-20&&z<0)||(x>4&&x<18&&z>-24&&z<-9))continue;
  if(i%3===0)flower(root,x,z,i%2?'rose':'yellow',.60+r()*.35);
  else tuft(root,x,z,.6+r()*.45);
 }
 // Small soft ambient clouds cast no expensive shadows.
 const clouds=g(root,'Soft storybook clouds',0,0,0);
 for(const [x,y,z,s] of [[-18,24,-42,1.5],[25,22,-40,1.1],[-43,18,25,1.0]]){
  const c=g(clouds,'Little drifting cloud',x,y,z);
  for(const [dx,dy,sz] of [[0,0,1],[-1.0,.12,.76],[1.1,-.06,.86]]){
   const white=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false});
   oval(c,white,'Cloud puff',dx*s,dy*s,0,1.4*sz*s,.54*sz*s,.91*sz*s);
  }
 }
 animators.push((t,dt)=>{clouds.position.x=Math.sin(t*.06)*2.0;});
 return {root,mats,signs,animators,windmill:fan,
  update(time,dt){for(const fn of animators)fn(time,dt);},
  dispose(){root.parent?.remove(root);}
 };
}
