import assert from 'node:assert/strict'
import {videoID,playhead,screenTransform,television} from '../docs/tv.js'
const id='M7lc1UVf-VE'
for(const link of [id,'https://youtu.be/'+id+'?si=test','www.youtube.com/watch?v='+id,'https://m.youtube.com/shorts/'+id])assert.equal(videoID(link),id)
for(const link of ['https://example.com/watch?v='+id,'javascript:alert(1)','bad','https://youtube.com.evil.test/embed/'+id])assert.equal(videoID(link),null)
assert.equal(playhead([id,2,true],1500),3.5)
assert.equal(playhead([id,2,false],1500),2)
const q=[[100,50,2],[300,80,4],[100,250,2],[300,180,4]]
const m=screenTransform(q,1,1).slice(9,-1).split(',').map(Number)
for(let i=0;i<4;i++){
 const x=i%2*800,y=(i>>1)*450
 const project=k=>x*m[k]+y*m[k+4]+m[k+12]
 for(let k=0;k<2;k++)assert.equal(Math.round(project(k)/project(3)),q[i][k])
}
const els={}
global.document={getElementById:key=>els[key]??={classList:{remove(){},add(){}},style:{setProperty(){}},
 addEventListener(key,fn){this['on'+key]=fn},showModal(){this.open=true},close(){this.open=false;this.onclose()}}}
global.innerWidth=800;global.innerHeight=450
let active,ducked
global.window={YT:{Player:class{
 constructor(key,{events}){active=this;this.events=events;queueMicrotask(events.onReady)}
 isMuted(){return this.muted} getVolume(){return this.volume}
 mute(){this.muted=true} unMute(){this.muted=false} setVolume(level){this.volume=level} getPlaybackRate(){return 1} destroy(){active=null}
 playVideo(){this.playing=true}
 pauseVideo(){this.playing=false}
 seekTo(t){this.t=t;this.seeks=(this.seeks||0)+1}
 getPlayerState(){return this.playing?1:2}
 getCurrentTime(){return this.t||0}
}}}
global.location={origin:'https://example.org'}
const timer=global.setTimeout
global.setTimeout=(...args)=>timer(...args).unref()
const tv=television(value=>ducked=value,()=>tv.setVolume(65))
const receive=(t,playing)=>tv.receive(2,{tv:[id,t,playing],seen:1500},1900,100)
receive(42,true)
assert.equal(active,undefined)
tv.open()
await new Promise(r=>setImmediate(r))
assert.ok(active.playing&&Math.abs(active.t-42.5)<.15)
assert.equal(active.muted,false)
els.lakeTV.close()
tv.project(q,800,450)
active.events.onStateChange({data:1})
assert.equal(active.muted,false)
assert.equal(ducked,true)
tv.setVolume(0)
assert.ok(active.muted&&!ducked)
assert.equal(els.tvUnlock.hidden,false)
els.tvUnlock.onclick()
assert.equal(els.tvUnlock.hidden,true)
tv.setVolume(65)
assert.ok(!active.muted&&active.volume===65)
active.events.onAutoplayBlocked()
assert.ok(active.muted&&!ducked)
assert.equal(els.tvUnlock.hidden,false)
const seeks=active.seeks
els.tvUnlock.onclick()
assert.equal(active.seeks,seeks)
assert.equal(els.tvUnlock.hidden,true)
// Simulate a browser accepting video playback but silently ignoring unMute.
active.muted=true
await new Promise(r=>timer(r,680))
assert.ok(!els.tvUnlock.hidden&&!ducked)
els.tvUnlock.onclick()
assert.equal(active.seeks,seeks)
assert.equal(els.tvUnlock.hidden,true)
active.volume=0
await new Promise(r=>timer(r,680))
assert.equal(els.tvUnlock.hidden,false)
els.tvListen.onclick()
assert.equal(active.volume,65)
assert.ok(!active.muted&&ducked)
tv.hide()
assert.ok(active.muted&&!active.playing)
tv.project(q,800,450)
assert.ok(!active.muted&&active.playing)
receive(4,false)
assert.ok(!active.playing&&active.t===4)
receive(225,true)
assert.ok(active.playing&&Math.abs(active.t-225.5)<.15)
assert.equal(tv.packet(),null)
tv.receive(2,undefined,2000,100)
assert.equal(active,null)
assert.equal(ducked,false)
tv.leave()
tv.open()
els.tvLink.value=id
els.tvForm.onsubmit({preventDefault(){}})
await new Promise(r=>setImmediate(r))
active.events.onStateChange({data:1})
els.lakeTV.close()
tv.project(q,800,450)
assert.ok(ducked&&!active.muted&&active.playing)
tv.open()
els.lakeTV.close()
assert.ok(!active.muted)
tv.hide()
assert.ok(active.muted&&active.playing&&!ducked)
tv.project(q,800,450)
assert.ok(!active.muted&&ducked)
active.events.onStateChange({data:2})
assert.equal(ducked,false)
els.tvOff.onclick()
assert.equal(active,null)
console.log('TV outdoor audio, ambience ducking, mute and autoplay recovery passed')
console.log('TV links, perspective, simulated guest late start, pause, seek, resume and host departure passed')
const realNow=Date.now
let elapsed=0
Date.now=()=>realNow()+elapsed
els.tvLink.value=id
tv.open()
els.tvForm.onsubmit({preventDefault(){}})
await new Promise(r=>setImmediate(r))
active.t=20
active.events.onStateChange({data:1})
document.hidden=true
tv.background(true)
assert.equal(active.playing,false)
elapsed=180000
assert.ok(Math.abs(tv.packet()[1]-200)<.2&&tv.packet()[2])
document.hidden=false
tv.background(false)
assert.ok(active.playing&&Math.abs(active.t-200)<.2)
active.events.onStateChange({data:1})
active.pauseVideo()
active.events.onStateChange({data:2})
const paused=tv.packet()
tv.background(true)
elapsed+=100000
tv.background(false)
assert.deepEqual(tv.packet(),paused)
tv.restore({tv:[id,38,true],seen:1000},11000,100)
await new Promise(r=>setImmediate(r))
assert.ok(active.playing&&Math.abs(active.t-48.1)<.2)
active.events.onStateChange({data:1})
active.getDuration=()=>60
tv.background(true)
elapsed+=900000
assert.deepEqual(tv.packet(),[id,60,false])
tv.background(false)
assert.equal(active.playing,false)
Date.now=realNow
console.log('Suspended host clock, paused return, reload and end of video passed')
