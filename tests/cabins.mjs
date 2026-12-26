import assert from 'node:assert/strict'
import {plots,styles,blocked,floorAt,boomLimit,stowed} from '../docs/cabins.js'
assert.equal(plots.length,4)
for(const p of plots)for(const [i,style] of styles.entries()){
 p.style=i
 const z=p.z-(i===2?0:.6)
 let last=p.base
 for(let x=p.x+6;x>=p.x-1;x-=.03){
  assert.ok(!blocked(x,z))
  const floor=floorAt(x,z)??p.base
  assert.ok(Math.abs(floor-last)<.22)
  last=floor
 }
 assert.equal(last,p.base+style.height)
 assert.ok(blocked(p.x-style.d/2,p.z))
 assert.ok(blocked(p.x,p.z+style.w/2))
 for(let x=p.x-9.5;x<=p.x-3.5;x+=.25)for(let u=-3;u<=3;u+=.25){
  assert.ok(!blocked(x,p.z+u))
  assert.equal(floorAt(x,p.z+u),null)
 }
}
for(const p of plots)for(const [i,style] of styles.entries()){
 p.style=i
 const front={x:p.x+8,z:p.z}
 assert.equal(boomLimit(p,front),0)
 assert.equal(boomLimit(front,{...front,x:p.x+9}),1)
 const contact=boomLimit(front,{x:p.x-2,z:p.z})
 assert.ok(Math.abs(contact-(8-style.d/2-style.porch-.5)/10)<1e-6)
 assert.ok(stowed(p))
 assert.ok(!stowed(front))
 if(i===2){
  const z=p.z-3.6
  assert.ok(Math.abs(boomLimit({x:p.x+6,z},{x:p.x,z})-(6-2.88)/6)<1e-6)
  assert.ok(blocked(p.x+.65,z))
  assert.ok(!blocked(p.x+.65,p.z-2.95))
 }
}
