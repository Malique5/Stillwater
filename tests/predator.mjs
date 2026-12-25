import {predator} from '../docs/predator.js'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import map from '../docs/shore.js'
const data=new Int8Array(inflateSync(readFileSync('docs/shore.bin')))
import {atPier} from '../docs/channel-route.js'
function shore(x,z){
 const u=(x-map.x)/map.step,v=(z-map.z)/map.step,i=u|0,j=v|0
 if(u<0||v<0||i>=map.w-1||j>=map.h-1)return 24
 const k=j*map.w+i,a=u-i,b=v-j
 return ((data[k]*(1-a)+data[k+1]*a)*(1-b)+(data[k+map.w]*(1-a)+data[k+map.w+1]*a)*b)/6
}
for(const fps of [20,60,120]){
 for(const mode of ['stop','sink','row','refuge','headland','escape']){
  let b={x:124,z:-340,a:2.35},events=[],attacks=[],speed=0,bank=-99
  const field=mode==='headland'?(x,z)=>x>120&&x<122&&z< -336?2:-14:mode==='row'||mode==='refuge'?()=>-14:shore
  let lastRush=-Infinity,lungeCount=0,now=0,rushes=0
  const h=predator(field,(e,s)=>{
   events.push(e)
   if(e==='impact')speed*=.26
   if(e==='strike'){attacks.push(s.long);lungeCount++}
   if(e==='rush'){
    assert.ok(lungeCount>=2&&now-lastRush>=12-1e-6)
    lastRush=now;lungeCount=0;rushes++
   }
  },()=>.1)
  assert.ok(!h.start({x:0,z:0},0,true))
  assert.ok(h.start(b,mode==="escape"?-3.92:-.62,true))
  for(let i=0;i<fps*(mode==='escape'?120:mode==='sink'?14:8);i++){
   const time=i/fps;now=time
   if(mode==='stop'&&i===fps/2-1)assert.ok(h.stop())
   if(mode==='row'&&time>.5)b.z+=5.8/fps
   if(mode==='refuge'&&time>.5)b.z=-240
   if(mode==='headland'&&time>.5)b.x=116
   b.speed=speed
   h.step(1/fps,b)
   if(mode==='sink'){
    assert.ok(h.packet()?.every(Number.isFinite))
    if(i===fps/2-1){
     assert.equal(h.s.mode,'pursue')
     assert.equal(h.stop(),false)
    }
   }
   if(mode==='headland')assert.ok(field(h.s.x,h.s.z)<0)
   if(mode==='escape'&&time>=.5){
    if(['dive','sinking'].includes(h.s.mode))break
    const target=h.pierTarget(b)
    if(!target){console.log('lost',b);break}
    const diff=Math.atan2(b.x-target.x,b.z-target.z)-b.a
    b.a+=Math.max(-1.47/fps,Math.min(1.47/fps,Math.atan2(Math.sin(diff),Math.cos(diff))))
    assert.ok(shore(h.s.x,h.s.z)<0)
    if((h.s.mode==='rush'&&h.s.age>.5)||(h.s.mode==='burst'&&h.s.age<.5))speed=0
    else speed+=(5.8-speed)*(1-Math.exp(-3/fps))
    b.x-=Math.sin(b.a)*speed/fps;b.z-=Math.cos(b.a)*speed/fps
    for(const [offset,r] of [[-1.54,.42],[-.7,.83],[.25,.87],[1.22,.81],[1.69,.67]]){
     const x=b.x+Math.sin(b.a)*offset,z=b.z+Math.cos(b.a)*offset
     assert.ok(shore(x,z)<=-r-.1&&Math.hypot((x-8)/(4.2+r),(z+27)/(2.9+r))>=1,JSON.stringify(b))
    }
    bank=Math.max(bank,shore(b.x,b.z))
   }
  }
  if(mode==='stop'){
   assert.deepEqual(attacks,[]);assert.equal(h.s.mode,'away')
  }else if(mode==='sink'){
   assert.deepEqual(attacks.slice(0,2),[false,true])
   assert.equal(h.s.mode,'dead')
   assert.equal(h.s.hp,0)
   assert.ok(!events.includes('rescue'))
   const deathPose=h.packet()
   for(let i=0;i<fps*20;i++)h.step(1/fps,b)
   assert.equal(h.s.mode,'dead')
   assert.notDeepEqual(h.packet(),deathPose)
   h.rescue();h.rescue()
   assert.equal(h.s.hp,100)
   assert.equal(events.filter(e=>e==='rescue').length,1)
   assert.equal(h.s.mode,'patrol')
   const before=h.packet()
   for(let i=0;i<fps*65;i++){
    h.step(1/fps,null)
    assert.ok(h.packet()?.every(Number.isFinite))
    assert.ok(h.s.depth> -1.82&&shore(h.s.x,h.s.z)<0)
    assert.ok(Math.hypot(h.s.x-b.x,h.s.z-b.z)<12)
   }
   h.dock()
   assert.equal(h.s.mode,'patrol')
   assert.notDeepEqual(h.packet(),before)
   assert.ok(h.eligible(b))
  }else if(mode==='escape'){
   assert.ok(atPier(b)&&h.s.hp>0&&bank< -1)
   assert.equal(h.s.mode,'dive')
   assert.ok(attacks.length>=10&&rushes>=2&&events.includes('burst')&&Math.hypot(h.s.x-b.x,h.s.z-b.z)<18)
  }else{
   assert.ok(!events.includes('dive')&&!events.includes('rescue'))
   if(mode==='sink'){
    assert.ok(h.packet()?.every(Number.isFinite))
    if(i===fps/2-1){
     assert.equal(h.s.mode,'pursue')
     assert.equal(h.stop(),false)
    }
   }
   if(mode==='headland')assert.ok(events.includes('impact'))
   if(mode==='row')assert.ok(attacks.length>=2)
   h.step(1/fps,{x:0,z:-16,a:0})
   assert.equal(h.s.mode,'dive')
  }
  console.log(fps,mode,h.s.mode,h.s.hp,attacks.length,rushes,Math.round(b.z),bank.toFixed(1),Math.round(h.s.z))
 }
}
// The same full-speed approach should hit once or miss purely on braking.
for(const fps of [20,60,120])for(const brake of [false,true]){
 const b={x:124,z:-340,a:0,speed:5.8,preview:true}
 let hits=0,initial,done=false
 const h=predator(()=>-14,(e,s)=>{
  if(e==='rush')initial=s.hp
  if(e==='impact'&&s.mode==='burst')hits++
  if(e==='recover'&&initial)done=true
 },()=>.7)
 h.start(b,-Math.PI/2,true)
 for(let i=0;i<fps*12&&!done;i++){
  h.step(1/fps,b)
  if(h.s.mode==='rush'&&h.s.age>.05)assert.ok(h.packet()[3]<-1.82)
  if(brake&&h.s.mode==='rush'&&h.s.age>.75)b.speed=0
  if(i>=fps/2)b.z-=b.speed/fps
 }
 assert.ok(done)
 assert.equal(hits,brake?0:1)
 assert.equal(initial-h.s.hp,brake?0:35)
}

// Western Bends, using the same shoreline sample as the game.
for(const fps of [20,60,120]){
 const b={x:-9,z:-230},south={x:2,z:-199}
 const h=predator(shore,()=>{},()=>.45)
 const spend=(p,seconds)=>{for(let i=0;i<fps*seconds;i++)h.step(1/fps,p)}
 const odds=n=>assert.ok(Math.abs(h.chance()-n)<1e-8)
 assert.ok(h.eligible(b)&&!h.eligible(south))
 spend(south,150);odds(.18)
 assert.ok(!h.start(b,-Math.PI/2))
 spend(b,60);odds(.39)
 spend(south,10);odds(.285)
 spend(b,100);odds(.60)
 assert.ok(h.start(b,-Math.PI/2));odds(.18)
 assert.ok(h.stop());spend(b,30);odds(.18)
 assert.ok(!h.eligible(b))
 spend(b,60);assert.ok(h.chance()>.18)
 h.dock();odds(.18)
}
// The lethal hit can land in mid-air. Do not drop the local/online pose.
for(const move of ['strike','burst']){
 const h=predator(()=>-14,()=>{},()=>.1)
 const b={x:124,z:-340,a:0,speed:5.8,preview:true}
 h.start(b,-Math.PI/2,true)
 for(let i=0;i<1200&&h.s.hp;i++){
  if(move==='strike'&&h.s.mode==='strike'&&h.s.long)h.s.hp=40
  if(move==='burst'&&h.s.mode==='burst')h.s.hp=30
  h.step(1/60,b)
  if(move==='burst'&&i>=30)b.z-=b.speed/60
 }
 assert.equal(h.s.mode,'sinking')
 assert.equal(h.s.long,move==='strike')
 const landing=h.packet()
 assert.ok(landing&&landing[3]>0)
 for(let i=0;i<105;i++){
  h.step(1/60,b)
  assert.ok(h.packet()?.every(Number.isFinite))
 }
 assert.equal(h.s.mode,'dead')
 h.rescue()
 assert.equal(h.s.mode,'patrol')
 assert.notDeepEqual(h.packet(),landing)
}
