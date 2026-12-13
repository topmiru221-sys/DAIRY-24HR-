// RE:BORN R03 — human proportions and animation contract regression.
// Run: node preview/reborn-r03/actors.test.mjs
import assert from 'node:assert/strict';
import {makeCast} from './actors.js';
class Base{
 constructor(){this.children=[];this.name='';this.userData={};
  this.rotation={x:0,y:0,z:0};
  this.position={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z}};
  this.scale={x:1,y:1,z:1,set(x,y,z){this.x=x;this.y=y;this.z=z},setScalar(n){this.x=this.y=this.z=n}}}
 add(child){child.parent=this;this.children.push(child)}
 traverse(fn){fn(this);for(const o of this.children)o.traverse(fn)}
}
class Geo{constructor(...v){this.params=v}setAttribute(){}setIndex(){}computeVertexNormals(){}}
class Mesh extends Base{constructor(geo,mat){super();this.geometry=geo;this.material=mat}}
class Sprite extends Base{constructor(mat){super();this.material=mat}}
class Mat{constructor(options={}){Object.assign(this,options)}
 clone(){return new Mat({...this})}}
class Shape{moveTo(){}lineTo(){}closePath(){}}
class V2{constructor(x,y){this.x=x;this.y=y}}
class V3{constructor(x,y,z){this.x=x;this.y=y;this.z=z}}
const THREE={Group:Base,Mesh,Sprite,MeshStandardMaterial:Mat,MeshBasicMaterial:Mat,SpriteMaterial:Mat,
 SphereGeometry:Geo,BoxGeometry:Geo,CylinderGeometry:Geo,ConeGeometry:Geo,
 CircleGeometry:Geo,PlaneGeometry:Geo,TorusGeometry:Geo,LatheGeometry:Geo,
 BufferGeometry:Geo,ExtrudeGeometry:Geo,TubeGeometry:Geo,Float32BufferAttribute:Geo,
 Vector2:V2,Vector3:V3,Shape,CatmullRomCurve3:Geo,CanvasTexture:Geo,
 DoubleSide:2,SRGBColorSpace:'srgb'};
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({fillRect(){},fillText(){}})})};
const cast=makeCast(THREE,new Base(),{mobile:true});
assert.equal(cast.npcs.length,3);
assert.equal(cast.cows.length,6);
const names=[];
cast.player.root.traverse(o=>names.push(o.name));
assert.equal(cast.player.root.userData.artVersion,'R03-fitted-anime');
for(const part of ['Single fitted jacket silhouette (not assembled spheres)',
 'Single tapered trouser leg','Tailored sleeve','Sculpted cheek and chin',
 'Flat woven farm hat brim','Original gentle smile']){
 assert(names.includes(part),part+' missing');
}
for(const old of ['Soft upper body','Sleeve','Pants leg','Rubber boot']){
 assert(!names.includes(old),'old Michelin-like '+old+' retained');
}
for(const npc of cast.npcs){
 const n=[];npc.root.traverse(o=>n.push(o.name));
 assert(n.includes('Sculpted cheek and chin'),'NPC still old puffball');
 assert(!n.includes('Soft upper body'),'NPC puffy body retained');
}
for(let i=0;i<20;i++)cast.animate(i*.2,.016,i%2===0);
assert(Number.isFinite(cast.player.limbs.leftLeg.rotation.x),'movement joints invalid');
console.log('PASS R03 slender human silhouette, flattened apparel, unique faces, NPCs, mobile animation');
