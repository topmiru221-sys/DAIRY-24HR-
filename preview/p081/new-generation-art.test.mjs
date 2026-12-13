// DAIRY 24HR P0.8.1 | Non-WebGL regression: sculpted cows/persons replace old visible meshes.
import assert from 'node:assert/strict';
import {installNewGenerationArt} from './new-generation-art.mjs';
class V{
 constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}
 set(x,y,z){this.x=x;this.y=y;this.z=z;return this}
 copy(v){return this.set(v.x,v.y,v.z)}
 clone(){return new V(this.x,this.y,this.z)}
 sub(v){return this.set(this.x-v.x,this.y-v.y,this.z-v.z)}
 add(v){return this.set(this.x+v.x,this.y+v.y,this.z+v.z)}
 multiplyScalar(n){return this.set(this.x*n,this.y*n,this.z*n)}
 length(){return Math.hypot(this.x,this.y,this.z)}
 normalize(){return this.multiplyScalar(1/this.length())}
}
class Object3D{
 constructor(){this.children=[];this.name='';this.position=new V();this.rotation={x:0,y:0,z:0};
  this.scale=new V(1,1,1);this.quaternion={setFromUnitVectors(){}};this.isGroup=true;this.visible=true}
 add(obj){obj.parent=this;this.children.push(obj)}
 traverse(fn){fn(this);for(const o of this.children)o.traverse(fn)}
 clone(){const o=new Object3D();o.name=this.name;o.material=this.material;o.geometry=this.geometry;return o}
}
class Geometry{
 setAttribute(){}setIndex(){}computeVertexNormals(){}
}
class Material{
 constructor(data={}){Object.assign(this,data);this.color={set(){}};this.side=data.side??0}
 clone(){return new Material({...this})}
 dispose(){}
}
class Mesh extends Object3D{
 constructor(geometry,material){super();this.isMesh=true;this.isGroup=false;this.material=material;this.geometry=geometry}
 clone(){const m=new Mesh(this.geometry,this.material);m.name=this.name;return m}
}
class Texture{dispose(){}}
const THREE={Group:Object3D,Mesh,Vector3:V,BoxGeometry:Geometry,SphereGeometry:Geometry,
 CylinderGeometry:Geometry,PlaneGeometry:Geometry,CircleGeometry:Geometry,
 BufferGeometry:Geometry,Float32BufferAttribute:Geometry,CanvasTexture:Texture,
 MeshStandardMaterial:Material,MeshBasicMaterial:Material,SRGBColorSpace:'srgb',DoubleSide:2,FrontSide:0};
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({
 fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},
 set globalAlpha(v){this.alpha=v}
})})};
const lactating=new Object3D(),heifer=new Object3D();
const sampleCow=new Object3D();sampleCow.add(new Mesh(new Geometry(),new Material()));lactating.add(sampleCow);
const roof=new Mesh(new Geometry(),new Material({opacity:.15}));roof.name='Translucent pitched roof panel';lactating.add(roof);
const grower=new Object3D();grower.name='Holstein 77';grower.add(new Mesh(new Geometry(),new Material()));heifer.add(grower);
const createPerson=name=>{const root=new Object3D();root.add(new Mesh(new Geometry(),new Material()));return {name,root,limbs:{}}};
const [player,meiling,worker]=['你','美玲姐','阿力'].map(createPerson);
const parlor={group:new Object3D()};parlor.group.add(new Mesh(new Geometry(),new Material()));
const ci={id:1201,behavior:'feeding',root:sampleCow,head:new Object3D(),tail:new Object3D(),legs:[]};
const a=installNewGenerationArt({THREE,scene:new Object3D(),
 master:{interiors:new Map([['lactating',lactating],['heifer',heifer]])},
 fieldContent:{lactating:{cowInfo:[ci]}},player,meiling,worker,cattle:[parlor],
 renderer:{capabilities:{getMaxAnisotropy:()=>8}},mobile:true});
assert.equal(a.stats.adultWorkers,3);
assert.equal(a.stats.totalNewCows,3);
assert.equal(a.stats.lactatingCowCount,1);
assert.match(player.root.children.at(-1).name,/Sculpted adult dairy/);
assert.match(sampleCow.children.at(-1).name,/NewGen sculpted Holstein/);
assert.equal(sampleCow.children[0].visible,false);
a.setViewMode('explore');assert(roof.material.opacity>.8);
a.setViewMode('overview');assert(roof.material.opacity<.2);
a.update(5,.016);
console.log('PASS P0.8.1 3D characters, Holstein replacement, texture reuse, roof and animation integration');
