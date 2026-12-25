import {encounter,eligible} from '../docs/hunt.js'
import assert from 'node:assert/strict'
assert.ok(!eligible(250,true,true)&&!eligible(480,false,true)&&!eligible(480,true,false))
for(const mode of ['early','late','watch','dodge']){
 const order=[],g=encounter((e,s)=>{if(e==='attack')order.push(s.long)},()=>0),s=g.s
 assert.equal(g.begin(false,100),false)
 g.begin(mode==='watch')
 for(let i=0;i<3600;i++){
  if(mode==='early'&&s.phase==='warning'&&s.time>.94)g.act()
  if(mode==='late'&&s.phase==='chase')g.act()
  if(mode==='dodge'&&s.phase==='attack'&&s.time===0)g.act(s.z<0?1:-1)
  g.step(1/100)
 }
 console.log(mode,s.phase,s.hp,order)
 if(mode==='early')assert.equal(s.phase,'avoided')
 else assert.equal(order[0],false)
 if(mode==='watch')assert.deepEqual(order,[false,false,true,false,false])
 if(mode==='late'||mode==='watch')assert.equal(s.phase,'sunk')
 if(mode==='dodge'){assert.equal(s.phase,'escaped');assert.equal(s.hp,100)}
}
