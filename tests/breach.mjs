import assert from 'node:assert/strict'
import {breach} from '../docs/breach.js'
import {buildCroc} from '../docs/bujang.js'
import {Vector3,Group} from '../docs/t.js'
const {root,pose}=buildCroc(),stage=new Group()
stage.scale.setScalar(.7);stage.add(root)
assert.ok(Math.abs((breach(0).x-breach(2.44).x)/.7-8)<1e-6)
assert.deepEqual(breach(0),breach(5.6))
for(const t of [0,1.53,3.4,4.6]){
 const j=breach(t)
 stage.position.set(j.x,j.y,0);stage.rotation.z=j.tilt
 pose(t,.63+.52*j.kick,j.gape,j.kick,j.bend);stage.updateMatrixWorld()
 let above=0,count=0,p=new Vector3()
 stage.traverse(obj=>{
  if(!obj.geometry)return
  const attr=obj.geometry.attributes.position
  for(let i=0;i<attr.count;i++){
   p.fromBufferAttribute(attr,i).applyMatrix4(obj.matrixWorld)
   count++
   if(p.y>.63)above++
  }
 })
 console.log(t,above/count)
 if(t===1.53){assert.ok(above/count>.7);assert.ok(j.gape>1.4)}
 if(t>3)assert.equal(above,0)
}
// Equal horizontal steps and constant gravity through the exposed section.
const samples=Array.from({length:11},(_,i)=>breach(1.03+i*.1))
for(let i=1;i<10;i++){
 const [a,b,c]=samples.slice(i-1,i+2)
 assert.ok(Math.abs(c.x-2*b.x+a.x)<1e-6)
 assert.ok(Math.abs(c.y-2*b.y+a.y+.0686)<1e-6)
}
assert.ok(samples[0].tilt<0&&samples[10].tilt>0&&samples[5].bend<-.6)
for(const time of [.53,.64,1.01,2.05,2.44,2.64]){
 for(const axis of ['x','y']){
  const h=.00001
  assert.ok(Math.abs(breach(time-h)[axis]-2*breach(time)[axis]+breach(time+h)[axis])/h<.001)
 }
}
