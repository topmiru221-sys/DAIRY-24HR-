// DAIRY 24HR V1.0: completely new Taiwan-style dairy farm art director & level design.
// Human and animal silhouettes are external licensed GLB assets, never primitive actors.
export const STATIONS=Object.freeze([
 {id:'home',name:'員工宿舍／住處',x:-30,z:28,icon:'🏡'},
 {id:'gate',name:'牧場入口／更衣通道',x:-20,z:19,icon:'🚪'},
 {id:'office',name:'管理室／交班板',x:-8,z:14,icon:'📋'},
 {id:'parlor',name:'榨乳中心',x:-18,z:0,icon:'🥛'},
 {id:'tank',name:'儲乳槽與收乳區',x:-1,z:0,icon:'🧊'},
 {id:'cip',name:'CIP 清洗管制區',x:0,z:8,icon:'🫧'},
 {id:'lactating',name:'泌乳牛舍',x:-27,z:-21,icon:'🐄'},
 {id:'water',name:'牛群飲水槽',x:-21,z:-16,icon:'💧'},
 {id:'environment',name:'牛舍環控站',x:-33,z:-27,icon:'🌬️'},
 {id:'dry',name:'乾乳牛舍',x:-5,z:-22,icon:'🌾'},
 {id:'closeup',name:'Close-up 待產舍',x:12,z:-22,icon:'🤰'},
 {id:'fresh',name:'Fresh 產後區',x:12,z:-8,icon:'💚'},
 {id:'calf',name:'犢牛舍',x:28,z:-13,icon:'🍼'},
 {id:'feed',name:'TMR 飼料與青貯中心',x:31,z:7,icon:'🚜'},
 {id:'manure',name:'糞污／廢水處理區',x:29,z:28,icon:'♻️'}
]);
export function buildFarm(THREE,scene,{mobile=false}={}){
 const g=new THREE.Group();g.name='TAIWAN_DAIRY_FARM_NEW';scene.add(g);
 const M={},C={
 grass:0x83b47d,grass2:0x9fc389,soil:0xc3ae88,concrete:0xd5d5c8,road:0xbdbcb1,
 gravel:0xcec9b5,wood:0xb08f6f,cream:0xf5eacb,roof:0x679da3,roof2:0xda9b7a,
 steel:0x96adaf,lightSteel:0xd0ddd4,darkSteel:0x51686b,
 feed:0xc9b279,silage:0xa6a772,hay:0xddbe75,
 water:0x79bbca,shrub:0x82b380,flower:0xe89d96,orange:0xe7b16b,
 warning:0xeac265,white:0xfffaf0,milk:0xf4f2e7,tank:0xc2d3d6,
 line:0x71928a,soilDark:0x9a8967,plaster:0xf0e2c7
 };
 for(const [k,v]of Object.entries(C))M[k]=new THREE.MeshStandardMaterial({color:v,roughness:k==='water'?.42:k==='tank'?.37:.83,metalness:k==='steel'||k==='tank'?.20:0});
 const matteGold=new THREE.MeshBasicMaterial({color:0xf4c571});
 const pointerMat=new THREE.MeshBasicMaterial({color:0xf7d587,transparent:true,opacity:.84,depthWrite:false});
 const transRoof=new THREE.MeshStandardMaterial({color:0x90bdbc,roughness:.82,transparent:true,opacity:.57,depthWrite:false,side:THREE.DoubleSide});
 const bulb=new THREE.MeshBasicMaterial({color:0xffedbb});
 const ico={},labels=new Map(),flowers=[];
 const GEO={cube:new THREE.BoxGeometry(1,1,1),sphere:new THREE.SphereGeometry(1,11,7),cylinder:new THREE.CylinderGeometry(1,1,1,12),
 torus:new THREE.TorusGeometry(1,.095,6,18),plane:new THREE.PlaneGeometry(1,1)};
 function group(p,name,x=0,y=0,z=0){const a=new THREE.Group();a.name=name;a.position.set(x,y,z);p.add(a);return a}
 function mesh(p,geo,ma,n,x,y,z,w,h,d){const o=new THREE.Mesh(geo,ma);o.name=n;o.position.set(x,y,z);o.scale.set(w,h,d);o.receiveShadow=true;o.castShadow=!mobile&&h>.15;p.add(o);return o}
 const box=(p,ma,n,x,y,z,w,h,d)=>mesh(p,GEO.cube,ma,n,x,y,z,w,h,d);
 const ball=(p,ma,n,x,y,z,w,h,d)=>mesh(p,GEO.sphere,ma,n,x,y,z,w,h,d);
 function pipe(p,ma,n,x,y,z,r,h){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),ma);o.position.set(x,y,z);o.name=n;o.castShadow=!mobile;p.add(o);return o}
 function label(parent,text,x,y,z,w=4){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=116;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff8e6';ctx.strokeStyle='#c4a577';ctx.lineWidth=9;
  ctx.beginPath();ctx.roundRect(5,5,502,106,23);ctx.fill();ctx.stroke();
  ctx.fillStyle='#466b59';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 49px "Noto Sans TC",sans-serif';ctx.fillText(text,256,57,485);
  const tx=new THREE.CanvasTexture(canvas);tx.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false});
  const a=new THREE.Sprite(m);a.name='AREA_LABEL_'+text;a.position.set(x,y,z);a.scale.set(w,w*.226,1);parent.add(a);return a;
 }
 const floor=box(g,M.grass,'Dairy valley meadowland',0,-.34,0,110,.40,100);floor.castShadow=false;
 for(const [x,z,w,d] of [[-19,12,62,5],[0,1,6,61],[12,-9,45,4.7],[2,24,66,5],[29,5,4.5,42],[-22,-20,4,18]]){
  box(g,M.soilDark,'Road edge',x,-.075,z,w+.5,.12,d+.5);
  box(g,M.gravel,'Pastoral graded road',x,-.015,z,w,.08,d);
 }
 for(let i=0;i<23;i++){
  const x=-40+i*3.4;box(g,M.road,'road textured stripe',x,.034,12,1.0,.018,.08);
 }
 // Fair-weather planting islands and drainage landscape.
 for(const [x,z,w,d] of [[-38,9,2.2,31],[40,5,2.2,35],[-40,-20,2.5,26],[20,37,33,2.4]]){
  box(g,M.grass2,'Flowering verge',x,.01,z,w,.09,d);
 }
 // A hand-authored modern freestall shed; roofs are thin and translucent at playable angle.
 function barn({id,x,z,w,d,tint='roof',sides=true,openEnd=true}){
  const b=group(g,id+'_BARN',x,0,z);
  box(b,M.concrete,'Barn base',0,.12,0,w,.24,d);
  box(b,M.road,'Central lane',0,.257,0,Math.min(4,w*.25),.052,d-.2);
  for(const xx of [-w*.465,w*.465])for(let zz=-d*.43;zz<=d*.43;zz+=d*.215){
   pipe(b,M.lightSteel,'Steel column',xx,2.18,zz,.12,4.36);
  }
  for(const [xx,sign] of [[-w*.24,-1],[w*.24,1]]){
   const roof=box(b,transRoof,'Translucent pitched barn roof',xx,4.85,0,w*.51,.17,d+.48);
   roof.rotation.z=-sign*.16;
  }
  box(b,M.cream,'White roof crest',0,5.48,0,.32,.16,d+.55);
  for(const xx of [-w*.45,w*.45]){
   box(b,M.steel,'Long head-lock lane',xx,1.06,0,.09,.10,d*.88);
   for(let zz=-d*.44;zz<=d*.44;zz+=2.7){
    pipe(b,M.lightSteel,'Head lock vertical',xx,.64,zz,.036,1.15);
    if(sides)box(b,M.hay,'Resting stall bedding',xx-Math.sign(xx)*1.7,.30,zz,3.25,.17,2.18);
   }
  }
  for(let zz=-d*.34;zz<=d*.38;zz+=d*.24){
   const light=ball(b,bulb,'Barn hanging warm light',0,4.30,zz,.12,.1,.15);light.castShadow=false;
   const fan=group(b,'Mounted ventilation fan',0,3.84,zz);
   const ring=new THREE.Mesh(GEO.torus,M.darkSteel);ring.scale.set(.65,.65,.65);fan.add(ring);
   for(let k=0;k<4;k++){const blade=box(fan,M.steel,'Ventilation blade',0,.32,0,.16,.64,.07);blade.rotation.z=k*Math.PI/2;}
   ico[id]=(ico[id]||[]);ico[id].push(fan);
  }
  label(b,STATIONS.find(e=>e.id===id)?.name||id,0,6.3,d*.49,5.6);
  return b;
 }
 barn({id:'lactating',x:-27,z:-21,w:25,d:28});
 barn({id:'dry',x:-5,z:-22,w:16,d:17});
 barn({id:'closeup',x:12,z:-22,w:15,d:17});
 barn({id:'fresh',x:12,z:-8,w:15,d:12});
 barn({id:'calf',x:28,z:-13,w:15,d:15});
 // Two parallel rows of eight parlor stalls; milk equipment is demonstrative geometry only.
 const parlor=barn({id:'parlor',x:-18,z:0,w:15,d:15});
 for(const xx of [-4.2,4.2])for(let j=0;j<6;j++){
  const zz=-5.3+j*2.0;
  box(parlor,M.steel,'Parlor herringbone stall',xx,1.1,zz,1.6,1.5,.12);
  ball(parlor,M.lightSteel,'Milking equipment cluster',xx,.72,zz,.37,.25,.35);
  box(parlor,M.darkSteel,'Milking observation console',xx*.6,1.22,zz,.30,.34,.27);
 }
 const holding=box(g,M.gravel,'Gentle cow holding yard',-28,-.05,7,13,.11,9);
 for(let j=0;j<4;j++)box(g,M.wood,'Holding pen fence',-21.5,1.03,2.5+j*2.1,.1,1.3,1.8);
 // Milk storage and receiving complex.
 const tank=group(g,'Milk storage receiving',-1,0,0);
 box(tank,M.concrete,'Tank room floor',0,.14,0,12,.29,12);
 for(const xx of [-3.5,3.5]){
  const silo=pipe(tank,M.tank,'Stainless steel bulk milk tank',xx,2.15,-1.0,2.15,4.10);
  const top=ball(tank,M.lightSteel,'Milk tank curved cap',xx,4.27,-1.0,2.15,.5,2.15);
  for(const z of [-1.8,1.8])pipe(tank,M.darkSteel,'Tank support',xx,0.32,z-1,.12,.65);
 }
 label(tank,'儲乳與收乳',0,5.6,5.7,4.0);
 // CIP: visible stage indicators, safer interpretation (no interactive repair).
 const cip=group(g,'CIP service building',0,0,8);
 box(cip,M.concrete,'CIP service pad',0,.11,0,8,.22,7);
 for(let i=0;i<4;i++){
  pipe(cip,M.steel,'CIP return and rinse pipe',-3.1+i*1.85,1.73,0,.15,3.05);
  box(cip,i%2?M.orange:M.water,'Clean-in-place stage indicator',-3.1+i*1.85,3.2,0,.55,.21,.27);
 }
 label(cip,'CIP 紀錄檢視',0,4.4,2.6,4.3);
 // Realistic feed preparation, insulated silage bunker, safe mower restricted.
 const feed=group(g,'TMR feed service',31,0,7);
 box(feed,M.concrete,'TMR center base',0,.08,0,22,.16,20);
 for(let xx of [-7,0,7]){
  const bunker=group(feed,'Silage bunker',xx,.10,-4);
  box(bunker,M.concrete,'Silage bunker floor',0,.12,0,5.7,.20,7.3);
  for(const sx of [-2.8,2.8])box(bunker,M.lightSteel,'Silage wall',sx,.95,0,.22,1.66,7.1);
  box(bunker,xx>1?M.silage:xx<0?M.hay:M.feed,'Silage / hay bulk pile',0,.62,0,5.1,.93,6.1);
 }
 const mixer=group(feed,'TMR mixer wagon',1.5,0,5.6);
 box(mixer,M.roof2,'Articulated wagon body',0,1.52,0,5.6,2.4,2.6);
 for(const xx of [-1.8,1.8])for(const z of [-1.20,1.20]){
  const wheel=pipe(mixer,M.darkSteel,'Wagon wheel',xx,.66,z,.54,.2);wheel.rotation.x=Math.PI/2;
 }
 box(mixer,M.darkSteel,'TMR side panel',-2.65,2.75,0,.15,.4,2.6);
 label(feed,'飼料調製中心',0,4.8,9.6,5.1);
 // Environmental controls and accessible water stations.
 for(const [x,z] of [[-21,-16],[-31,-23],[10,-11]]){
  box(g,M.steel,'Cow drinking trough',x,.59,z,2.7,.94,1.35);
  box(g,M.water,'Water basin',x,1.08,z,2.49,.07,1.18);
 }
 const ctl=group(g,'Environment control point',-33,0,-27);
 box(ctl,M.cream,'Environmental monitoring kiosk',0,1.50,0,1.32,2.6,.70);
 box(ctl,M.darkSteel,'Airflow and cooling panel',0,1.75,.37,1.12,1.3,.04);
 label(ctl,'環控觀察',0,3.75,.9,3.1);
 // Modern office & staff facilities, not the RE:BORN fantasy dairy bazaar.
 function building(x,z,w,d,h,title,roofMat=M.roof2){
  const b=group(g,'BUILDING_'+title,x,0,z);
  box(b,M.concrete,'Raised foundation',0,.14,0,w+.4,.28,d+.4);
  box(b,M.plaster,'Modern staff building walls',0,h*.5+.28,0,w,h,d);
  for(const side of [-1,1]){
   const roof=box(b,roofMat,'Pitched roof',side*w*.26,h+.76,0,w*.56,.26,d+.6);
   roof.rotation.z=-side*.26;
  }
  box(b,M.cream,'Roof ridge',0,h+1.34,0,.19,.12,d+.63);
  box(b,M.wood,'Door frame',0,1.40,d*.5+.08,1.6,2.30,.12);
  for(const xx of [-w*.32,w*.32]){
   box(b,M.wood,'Window frame',xx,2.25,d*.5+.1,1.2,1.15,.12);
   box(b,M.water,'Translucent window',xx,2.25,d*.5+.18,.94,.90,.05);
  }
  label(b,title,0,h+2.05,d*.51,Math.min(4.5,w*.76));
  return b;
 }
 building(-30,28,9,8,3.5,'員工宿舍');
 building(-8,14,10,8,3.7,'牧場管理室');
 building(-20,19,7,5.5,3.0,'更衣室');
 const manure=group(g,'Waste management safe perimeter',29,0,28);
 box(manure,M.concrete,'Waste management works',0,.05,0,21,.13,16);
 for(const x of [-6,5]){
  pipe(manure,M.tank,'Waste covered holding structure',x,.62,0,3.0,1.0);
  pipe(manure,M.darkSteel,'Capped service cover',x,1.22,0,2.8,.12);
 }
 for(const x of [-10.3,10.3])box(manure,M.warning,'Waste facility boundary fencing',x,1.0,0,.15,1.75,15);
 label(manure,'糞污與廢水管理',0,3.0,7.0,5.0);
 // Shaded entry line trees and flowers: CC0 glb plants are loaded by the asset manager.
 for(let i=0;i<42;i++){
  const seed=(i*71261+1031)>>>0;
  let x=-48+((seed*37)%96),z=-43+((seed*59)%87);
  if(Math.abs(x)<39&&Math.abs(z)<35)continue;
  const tuft=group(g,'Wild clover and flowers',x,0,z);
  const leaf=ball(tuft,M.shrub,'Wild grass',0,.2,0,.42,.25,.4);
  if(i%4===0)ball(tuft,M.flower,'Flower head',.15,.43,.13,.13,.15,.12);
  flowers.push(tuft);
 }
 // Gold pulse markers are attached to real task locations, but do not block cameras.
 const stationUI=new Map();
 for(const s of STATIONS){
  const a=group(g,'STATION_'+s.id,s.x,0,s.z);
  const circle=new THREE.Mesh(new THREE.TorusGeometry(.85,.055,8,36),pointerMat);
  circle.rotation.x=-Math.PI/2;circle.position.y=.11;circle.name='Wayfinding ring';a.add(circle);
  const post=pipe(a,M.wood,'Wayfinding post',0,1.07,0,.065,1.75);
  const caption=label(a,s.icon+' '+s.name,0,2.35,0,Math.min(4.5,Math.max(2.9,s.name.length*.46+1.2)));
  caption.visible=false;stationUI.set(s.id,{circle,post,caption,anchor:a,station:s});
 }
 const animate=(time,focus)=>{
  for(const [id,o]of stationUI){const is=id===focus;o.circle.visible=is;o.post.visible=is;o.caption.visible=is;
   if(is){o.circle.rotation.z=time*.48;o.circle.scale.setScalar(1+.07*Math.sin(time*2));o.caption.position.y=2.4+.10*Math.sin(time*1.5);}}
  for(const key of Object.keys(ico))for(const fan of ico[key])if(key==='lactating'||key==='fresh')fan.rotation.z+=.009;
 };
 return {root:g,stations:STATIONS,stationUI,animate,group:g};
}
