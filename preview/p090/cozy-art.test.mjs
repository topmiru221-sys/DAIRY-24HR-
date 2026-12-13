// DAIRY 24HR P0.9.0 — no-WebGL smoke/regression test.
// Run: node preview/p090/cozy-art.test.mjs
import assert from 'node:assert/strict';
import {installCozyCharacters} from './cozy-characters.mjs';
import {installCozyWorld} from './cozy-world.mjs';
class Color {
 constructor(h=0xffffff){this.isColor=true;this.set(h)}
 set(h){this.hex=typeof h==='string'?parseInt(h.replace('#',''),16):h;return this}
 getHexString(){return this.hex.toString(16).padStart(6,'0')}
}
class Mat{
 constructor(data={}){this.isMaterial=true;this.color=new Color(data.color??0xffffff);
  this.metalness=data.metalness??0;this.roughness=data.roughness??.8;this.side=data.side??0}
 clone(){return new Mat({color:this.color.hex,metalness:this.metalness,roughness:this.roughness})}
 dispose(){}
}
class Geometry{constructor(){this.type=this.constructor.name}}
class BoxGeometry extends Geometry{} class SphereGeometry extends Geometry{}
class CylinderGeometry extends Geometry{} class ConeGeometry extends Geometry{}
class PlaneGeometry extends Geometry{}
class Obj {
 constructor(){this.children=[];this.position={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z}};
  this.scale={x:1,y:1,z:1,set(x,y,z){this.x=x;this.y=y;this.z=z}};
  this.rotation={x:0,y:0,z:0};this.isGroup=true;this.isMesh=false;this.name=''}
 add(o){o.parent=this;this.children.push(o)}
 remove(o){this.children=this.children.filter(x=>x!==o)}
 traverse(f){f(this);for(const child of [...this.children])child.traverse(f)}
}
class Mesh extends Obj{
 constructor(geo,material){super();this.geometry=geo;this.material=material;this.isMesh=true;this.isGroup=false}
}
class Tex{dispose(){}}
const THREE={Mesh,Group:Obj,MeshStandardMaterial:Mat,MeshBasicMaterial:Mat,
 BoxGeometry,SphereGeometry,CylinderGeometry,ConeGeometry,PlaneGeometry,
 CanvasTexture:Tex,DoubleSide:2,SRGBColorSpace:'srgb'};
globalThis.document={createElement:()=>({width:512,height:256,getContext:()=>({
 fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}})})};
const site=new Obj(),lact=new Obj(),dry=new Obj(),farm=new Obj(),scene=new Obj();
const tree=new Mesh(new ConeGeometry(),new Mat());tree.position.set(35,2.43,6);site.add(tree);
const ground=new Mesh(new BoxGeometry(),new Mat({color:0x87ad80}));site.add(ground);
const master={root:site,interiors:new Map([['lactating',lact],['dry',dry]])};
const cow=(room,name)=>{const g=new Obj();g.name=name;g.add(new Mesh(new SphereGeometry(),new Mat()));room.add(g);return g};
const lactCow=cow(lact,'Cow #1234 feeding');const dryCow=cow(dry,'Holstein 1235');
const people=['你','美玲姐','阿力'].map(name=>{const root=new Obj();root.add(new Mesh(new BoxGeometry(),new Mat()));return {name,root,limbs:{}}});
const parlorCow={group:new Obj()};parlorCow.group.add(new Mesh(new BoxGeometry(),new Mat()));
const world=installCozyWorld({THREE,scene,master,farm,support:{storage:new Obj(),office:new Obj()},mobile:true});
const chars=installCozyCharacters({THREE,master,fieldContent:{lactating:{cowInfo:[
 {id:1234,behavior:'feeding',root:lactCow}]}},people,cattle:[parlorCow],mobile:true});
assert.equal(world.stats.pastelRoofs,14);
assert.equal(world.stats.roundedTreeCrowns,1);
assert.equal(chars.stats.workers,3);
assert.equal(chars.stats.cows,3);
assert.equal(ground.material.color.getHexString(),'90be80');
assert.equal(tree.visible,false);
assert.equal(lactCow.children[0].visible,false);
assert.match(lactCow.children.at(-1).name,/COZY_HOLSTEIN/);
assert.ok(people[0].limbs.leftLeg&&people[0].limbs.rightArm);
chars.update(2.3);world.update(2.3,'lactating');
console.log('PASS P0.9.0 cozy geometry, original IDs, rig animations, environment and exterior roofs');
