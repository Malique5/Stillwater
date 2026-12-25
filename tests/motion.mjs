import assert from 'node:assert/strict'
import {Motion} from '../docs/motion.js'
const m=new Motion(),deltas=[],oldDeltas=[]
let next=0,latest=0,oldNext=0,old=0,oldTarget=0,last=0,i=0
for(let now=0;now<=20000;now+=10){
 if(now>=next){
  const stamp=now-100-[0,50,20,80,10][i%5]
  const trail=[]
  for(let j=9;j>=0;j--){
   const t=stamp-50*j
   trail.push([100000+t,t*.003,0,0,0,1,0,0,0,0,0,0])
  }
  m.push({trail},now)
  next+=[180,210,190,360,170,180,160,190][i++%8]
 }
 if(now>=oldNext){oldTarget=(now-100)*.003;oldNext+=460}
 const step=(oldTarget-old)*(1-Math.exp(-.06))
 old+=step
 latest=m.read(now)[0]
 if(now>2000){deltas.push(latest-last);oldDeltas.push(step)}
 last=latest
}
const rms=arr=>Math.sqrt(arr.reduce((n,v)=>n+(v/.03-1)**2,0)/arr.length)
console.log('Relative RMS step error for steady walk',rms(oldDeltas),rms(deltas))
assert.ok(rms(deltas)<.2)
assert.ok(Math.min(...deltas)>0)
const stop=m.read(21000)[0]
assert.equal(stop,m.read(23000)[0])
assert.equal(m.read(23000)[4],0)
const turn=new Motion()
turn.push({trail:[[1000,0,0,0,3.1,1,0,0,0,0,0,0],[1100,0,0,0,-3.1,1,0,0,0,0,0,0]]},0)
assert.ok(Math.abs(turn.read(210)[3])>3.13)
