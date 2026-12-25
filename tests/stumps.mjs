import assert from 'node:assert/strict'
import * as T from '../docs/t.js'
import {seats,nearbySeat,watch,faceTV} from '../docs/stumps.js'
import {walkCycle} from '../docs/gait.js'
assert.equal(seats.length,4)
const occupied=new Map()
for(const seat of seats){
 assert.equal(nearbySeat({x:seat.x,z:seat.z-.85},occupied),seat)
 occupied.set(seat.mode,{s:[0,0,0,0,seat.mode]})
 assert.notEqual(nearbySeat(seat,occupied),seat)
 for(const aspect of [4/3,16/9,19.5/9,21/9]){
  const cam=new T.PerspectiveCamera(43,aspect,.05,150)
  watch(cam,seat);cam.updateMatrixWorld()
  for(const x of [-4,4])for(const y of [3.8,8.3]){
   const p=new T.Vector3(x,y,18.74).project(cam)
   assert.ok(Math.abs(p.x)<.9&&Math.abs(p.y)<.8&&p.z<1,JSON.stringify(p))
  }
 }
}
assert.equal(nearbySeat({x:0,z:11.4},occupied),null)
const legs=[new T.Group(),new T.Group()]
for(const leg of legs)leg.add(new T.Group(),new T.Group(),new T.Group())
const pose=walkCycle(legs)
pose(0,0,0,0,true,false,true)
for(const leg of legs){
 assert.equal(leg.children.length,4)
 const knee=leg.children[3].position.clone().multiplyScalar(2)
 assert.ok(knee.z<-.29)
 assert.ok(Math.abs(leg.position.y-.18+leg.children[1].position.y-.11)<.02)
}
const cloned=legs.map(l=>l.clone())
walkCycle(cloned)(0,0,0,0,true,false)
assert.equal(cloned[0].children.length,4)
assert.equal(cloned[0].children[1].position.y,-.66)
console.log('Four seats, 16 camera views, occupied spots, sitting and standing passed')

// Both the local angler and every remote copy must point their boots at
// the screen, including when the observer was already seated at join time.
for(const observer of seats){
 const local=new T.Group()
 faceTV(local,observer)
 for(const seat of seats){
  const remote=local.clone()
  faceTV(remote,seat)
  const forward=new T.Vector3(0,0,-1).applyQuaternion(remote.quaternion)
  const toTV=new T.Vector3(-seat.x,0,18.74-seat.z).normalize()
  assert.ok(forward.dot(toTV)>.99999)
  remote.rotation.y=0
  assert.ok(new T.Vector3(0,0,-1).applyQuaternion(remote.quaternion).z<-.99999)
 }
}
console.log('Remote facing and standing after all 16 stump pairings passed')
