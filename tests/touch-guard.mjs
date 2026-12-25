import assert from 'node:assert/strict'
import {protectGameTouches} from '../docs/touch-guard.js'
const listeners={}
const doc={addEventListener(type,handler,options){
 assert.equal(options.passive,false)
 assert.equal(options.capture,true)
 listeners[type]=handler
}}
const target=(...names)=>({closest:selector=>names.some(name=>selector.split(',').includes(name))})
const world=target('body'),stick=target('#stick','button'),tap=target('#race','button')
const menu=target('dialog'),input=target('input','dialog'),icon=target('nav','button')
function prevented(type,element,touches=[element],cancelable=true){
 let count=0
 listeners[type]({target:element,touches:touches.map(target=>({target})),cancelable,preventDefault(){count++}})
 return count===1
}
protectGameTouches(doc,{userAgent:'Android',platform:'Linux',maxTouchPoints:5})
protectGameTouches(doc,{userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:0})
assert.equal(Object.keys(listeners).length,0)
for(const device of [{userAgent:'iPhone Safari'},{userAgent:'iPhone CriOS'},{userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:5}]){
 protectGameTouches(doc,device)
 for(const type of ['gesturestart','gesturechange','touchend']){
  for(const el of [world,stick,tap,target('#action','button'),target('#strike','button'),target('#biteCue','button')]){
   assert.ok(prevented(type,el))
   assert.ok(!prevented(type,el,[],false))
  }
  for(const el of [menu,input,icon,target('button'),target('a'),target('canvas','dialog')])assert.ok(!prevented(type,el))
 }
 for(const type of ['touchstart','touchmove']){
  assert.ok(prevented(type,world,[stick,world]))
  assert.ok(prevented(type,tap,[world,tap]))
  assert.ok(!prevented(type,stick))
  assert.ok(!prevented(type,menu,[menu,menu]))
 }
}
console.log('iPhone and iPad touches, simultaneous controls, menu clicks and scroll passed')
