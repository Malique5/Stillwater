import assert from 'node:assert/strict'
import {viewport} from '../docs/viewport.js'
let now=0,draws=0,blank=true
const sizes=[],mobile={matches:true},compact={matches:true}
const screen={innerWidth:844,innerHeight:390,devicePixelRatio:3}
const cam={updateProjectionMatrix(){}}
const renderer={domElement:{},setSize(width,height){
 Object.assign(this.domElement,{width,height})
 sizes.push(width*height);blank=true
}}
const v=viewport({mobile,compact,cam,renderer,screen,now:()=>now})
function frame(ms=10){
 if(v.begin()){draws++;blank=false;v.track(ms)}
 assert.equal(blank,false,'presented a cleared canvas')
 now+=16
}
for(let i=0;i<18;i++)frame(40)
assert.equal(sizes.length,1,'slow frame must survive presentation')
for(let i=0;i<18;i++)frame(40)
frame()
assert.deepEqual(sizes.map(s=>Math.round(s/1000)),[240,180,135])
for(let i=0;i<70;i++){screen.innerHeight=390+i;v.request();frame()}
assert.equal(sizes.length,3)
now+=200;frame();assert.equal(sizes.length,4)
for(let i=0;i<40;i++){v.request();now+=180;frame()}
assert.equal(sizes.length,4)
screen.innerHeight=0;v.request();now+=150
const before=draws
frame();assert.equal(draws,before)
screen.innerHeight=390;now+=160;frame()
assert.equal(cam.aspect,844/390)
screen.innerWidth=960;v.request();now+=1000
assert.equal(blank,false,'menu must retain scene until play resumes')
frame();assert.equal(cam.aspect,960/390)
mobile.matches=compact.matches=false
screen.innerWidth=1920;screen.innerHeight=1080;v.request();frame()
assert.equal(sizes.at(-1),2073600)
