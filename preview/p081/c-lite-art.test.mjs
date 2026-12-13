// DAIRY 24HR P0.8.0 — basic visual integration regression, Node without WebGL.
// Run: node preview/p080/c-lite-art.test.mjs
import assert from 'node:assert/strict';
import {createCLiteArt} from './c-lite-art.mjs';
class Vector {constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}set(x,y,z){this.x=x;this.y=y;this.z=z}}
class Object3D {
 constructor(){this.name='';this.children=[];this.position=new Vector();this.scale=new Vector(1,1,1);this.visible=true;this.parent=null}
 add(x){x.parent=this;this.children.push(x)}
 remove(x){this.children=this.children.filter(v=>v!==x);x.parent=null}
 traverse(fn){fn(this);for(const child of this.children)child.traverse(fn)}
}
class Geometry{constructor(...args){this.args=args}}
class Texture{constructor(){this.repeat={set:(x,y)=>{this.rx=x;this.ry=y}};this.needsUpdate=false}
 clone(){return new Texture()}
 dispose(){}
}
class Material{
 constructor(opts={}){Object.assign(this,opts);this.type='MeshStandardMaterial';this.color={set:()=>{}}}
 clone(){return new Material({...this})}
 dispose(){}
}
class Mesh extends Object3D{constructor(geo,material){super();this.geometry=geo;this.material=material;this.isMesh=true}}
const THREE={CanvasTexture:Texture,MeshStandardMaterial:Material,BoxGeometry:Geometry,Mesh,Group:Object3D,
 RepeatWrapping:1000,SRGBColorSpace:'srgb'};
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>({fillStyle:'',globalAlpha:1,fillRect(){}})})};
const barn=new Object3D();
for(const name of ['FEED_DELIVERY_ALLEY_COW_FREE','Deep sand stall beds','Roof column','Feed standing alley']){
 const m=new Mesh(new Geometry(),new Material());m.name=name;m.scale.set(16,.1,30);barn.add(m);
}
const originals=barn.children.map(x=>x.material);
const master={interiors:new Map([['lactating',barn]])};
const app=createCLiteArt({THREE,master,scene:new Object3D(),renderer:{capabilities:{getMaxAnisotropy:()=>8}},mobile:true});
assert.equal(app.info.applied,4);
for(let i=0;i<4;i++)assert.notEqual(barn.children[i].material,originals[i]);
assert(barn.children.every(x=>x.material.map),'all four major structures have procedurally textured surfaces');
assert(barn.children.every(x=>x.material.map.rx>0));
app.dispose();
for(let i=0;i<4;i++)assert.equal(barn.children[i].material,originals[i]);
console.log('PASS P0.8.0 non-destructive visual layer: PBR materials, floor texture, clean disposal');
