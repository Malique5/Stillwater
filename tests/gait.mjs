import assert from 'node:assert/strict'
import {Group,Vector3} from '../docs/t.js'
import {walkCycle} from '../docs/gait.js'
for(const fps of [24,30,60,120])for(const direction of [0,Math.PI,Math.PI/2,-Math.PI/2,.65]){
 const body=new Group(),legs=[new Group(),new Group()]
 body.rotation.y=.75
 legs.forEach((leg,i)=>{
  leg.position.set(i?.145:-.145,.78,0)
  leg.add(new Group(),new Group(),new Group())
  body.add(leg)
 })
 const walk=walkCycle(legs)
 const delta=new Vector3(Math.sin(direction),0,-Math.cos(direction)).applyQuaternion(body.quaternion).multiplyScalar(4.35/fps)
 const boots=legs.map(l=>l.children[1]),contacts=[0,0],lifts=[0,0]
 let last=[]
 for(let f=0;f<fps*3;f++){
  body.position.add(delta)
  walk(delta.x,delta.z,body.rotation.y,1/fps,false,false)
  assert.ok(legs[0].position.x+boots[0].position.x<legs[1].position.x+boots[1].position.x)
  for(const leg of legs){
   const [shin,boot,,thigh]=leg.children
   const knee=thigh.position.clone().multiplyScalar(2)
   const ankle=boot.position.clone()
   ankle.z+=.05
   assert.ok(Math.abs(knee.length()-.33)<1e-8)
   assert.ok(Math.abs(ankle.distanceTo(knee)-.33)<1e-8)
   assert.equal(shin.scale.y,.36)
   assert.equal(thigh.scale.y,.36)
   assert.ok(Math.abs(ankle.x)<.36)
  }
  const current=boots.map(b=>b.getWorldPosition(new Vector3()))
  current.forEach((p,i)=>{
   if(p.y>.13)lifts[i]++
   if(f>fps&&p.y<.120001&&last[i].y<.120001){
    assert.ok(p.distanceTo(last[i])<.001)
    contacts[i]++
   }
  })
  last=current
 }
 assert.ok([...contacts,...lifts].every(n=>n>4))
 for(let i=0;i<fps;i++)walk(0,0,0,1/fps,false,false)
 for(const boot of boots)assert.deepEqual(boot.position.toArray().map(x=>x||0),[0,-.66,-.05])
 walk(0,0,0,1/fps,true,true)
 assert.ok(legs.every(l=>l.rotation.x===1.28))
}
console.log('Both boots plant, lift, stop and sit at 24–120 fps across five directions')
