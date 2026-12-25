import * as T from '../docs/t.js'
import {addPakDin} from '../docs/pakdin.js'
import {point,shop} from '../docs/shop.js'
import assert from 'node:assert/strict'
const world=new T.Group(),seller={parts:[],pose:Array(5)}
function obj(g,c,x,y,z,w,h,d,p){
 const o=new T.Mesh(g,new T.MeshBasicMaterial({color:c}))
 o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);return o
}
const din=addPakDin({world,seller,obj,beam:(a,b,r,c,p)=>obj(new T.BoxGeometry(),c,...a,r,r,r,p),cyl:new T.CylinderGeometry(),rock:new T.DodecahedronGeometry()})
world.updateMatrixWorld(true)
assert.ok(Math.abs(new T.Box3().setFromObject(world,true).max.y-shop.floor-1.70)<.001)
for(let i=0;i<510;i++){
 din.animate(i/30,1/30,point(.3,0,1.1))
 for(const [id,x,y,z] of [[5,0,1.35,-.108],[6,-.278,1.106,.086],[7,.278,1.106,.086]]){
  const joint=point(-.54+x,y,z)
  assert.ok(joint.distanceTo(joint.clone().applyMatrix4(seller.pose[id]))<1e-5)
 }
 const float=point(-.694,1.261,.371).applyMatrix4(din.hand)
 const head=point(-.54,1.5,-.081).applyMatrix4(din.head)
 assert.ok(head.distanceTo(float)>.19)
}
