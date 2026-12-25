import * as T from '../docs/t.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const src=readFileSync('docs/game.js','utf8')
const V=T.Vector3,cam=new T.PerspectiveCamera(43,16/9,.05,150),man={position:new V()},boat={position:new V()},follow=new V(),flying=false,groundY=()=>floor,cos=Math.cos,sin=Math.sin,delta=()=>0,castAngle=0
let floor,zoom=0,yaw,aboard
eval(src.slice(src.indexOf('const minPitch='),src.indexOf('let yaw=0'))+'let pitch=minPitch;'+src.slice(src.indexOf('function camera(dt'),src.indexOf('function update(dt'))+`
for(aboard of [false,true])for(yaw of [0,1,2,3])for(floor of [0,1.75,3])for(const aspect of [16/9,19.5/9,4/3]){
 cam.aspect=aspect;cam.updateProjectionMatrix()
 man.position.set(0,aboard?-.33:.5,0)
 follow.set(0,aboard?.11:.5,0)
 camera(.016,false);cam.updateMatrixWorld()
 for(const y of [1.38,1.6,1.92]){
 const p=man.position.clone();p.y+=y;p.project(cam)
 assert.ok(Math.abs(p.x)<1&&p.y>-.74&&p.y<1)
 }
}
console.log('Collar to hat visible at maximum upward tilt in 72 camera setups')
`)
