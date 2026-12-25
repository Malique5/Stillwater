import assert from 'node:assert/strict'
import {buildCroc} from '../docs/bujang.js'
import {Vector3} from '../docs/t.js'
const {root,pose}=buildCroc()
const head=root.children[0].children[0]
const lids=head.children.filter(g=>g.name==='eyelid')
assert.equal(lids.length,2)
for(const t of [0,1.19,1.25,1.34,5.75]){
 for(const args of [[0,0,0],[1,0,0],[0,1,0],[1,1,1]]){
  pose(t,...args)
  root.updateMatrixWorld()
  for(const lid of lids){
   const center=new Vector3(-.524,.273,.306*Math.sign(lid.position.z)).applyMatrix4(head.matrixWorld)
   assert.ok(lid.getWorldPosition(new Vector3()).distanceTo(center)<1e-6)
   if(t===0)assert.equal(lid.scale.y,0)
   if(t===1.25)assert.equal(lid.scale.y,1)
  }
 }
}
console.log('Both eyelids aligned in 20 poses')
