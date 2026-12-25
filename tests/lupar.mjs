import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {luparAudio} from '../docs/lupar.js'
const voices=[],gains=[],requests=[]
const param=()=>({setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v}})
const ctx={
 currentTime:1,decodeAudioData:async data=>data,
 createGain(){const gain=param();gains.push(gain);return {gain,connect(){}}},
 createBufferSource(){return {playbackRate:param(),connect(){},start(){voices.push(this)},stop(t){this.stopTime=t}}}
}
globalThis.fetch=url=>{
 const file=readFile(url).then(bytes=>{assert.ok(bytes.length>10000);return url.pathname.split('/').pop()})
 requests.push(file)
 return {ok:true,arrayBuffer:()=>file}
}
const audio=luparAudio(ctx,{})
audio.prepare();audio.prepare()
assert.equal(requests.length,6)
await Promise.all(requests);await new Promise(resolve=>setImmediate(resolve))
audio.cue('warning')
assert.deepEqual(voices.map(s=>s.buffer),['under.mp3'])
audio.update('pursue',100,15)
const level=gains[1].value
for(const [mode,long] of [['strike',false],['strike',true],['rush'],['burst']])audio.cue(mode,long)
ctx.currentTime+=1
audio.update('rush',50,3)
assert.ok(gains[1].value<level*.4)
assert.deepEqual(voices.map(s=>s.buffer),['under.mp3','pursuit.mp3','snap.mp3','bellow.mp3','surge.mp3','breach.mp3'])
assert.equal(voices.filter(s=>s.loop).length,1)
audio.pause(true);assert.equal(gains[0].value,0)
audio.pause(false);assert.equal(gains[0].value,1)
audio.cue('dive');assert.equal(gains[1].value,0)
assert.ok(voices[1].stopTime>ctx.currentTime)
audio.update('pursue',100,5);audio.cue('sinking')
assert.ok(voices.at(-1).stopTime>ctx.currentTime)
