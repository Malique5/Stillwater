import {shop,shopBlocked,shopFloor,local,point,buildShop,shopCamera} from '../docs/shop.js'
import * as T from '../docs/t.js'
import assert from 'node:assert/strict'
const world=new T.Group(),scene=new T.Scene(),box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,8)
function obj(g,c,x,y,z,w,h,d,p){
 const o=new T.Mesh(g,new T.MeshStandardMaterial({color:c}))
 o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);return o
}
buildShop({obj,box,cyl,beam:()=>{},world,scene})
world.updateMatrixWorld()
const close=(a,b)=>Math.abs(a-b)<.001
function dimensions(o){
 const [u,v]=local(o.position.x,o.position.z)
 return {u,v,top:o.position.y+o.scale.y/2-shop.floor,bottom:o.position.y-o.scale.y/2-shop.floor}
}
const counter=world.children.find(o=>close(o.scale.x,3.32))
const sign=world.children.find(o=>close(o.scale.x,4.56))
assert.ok(close(dimensions(counter).top,1.04))
assert.ok(dimensions(sign).bottom>1.905+.45)
for(const [v,y] of [[2.32,1.55],[1.94,1.7],[1.3,1.85],[.95,1.85]]){
 const p=point(0,0,v)
 assert.ok(close(shopFloor(p.x,p.z),y)&&!shopBlocked(p.x,p.z))
}
for(const [u,v] of [[0,.83],[2.2,1.38],[0,-1.8],[-2,0]]){
 const p=point(u,0,v)
 assert.ok(shopBlocked(p.x,p.z))
}
for(let z=0;z<14;z+=.25)assert.ok(!shopBlocked(0,z))
const cam=new T.PerspectiveCamera()
cam.position.copy(point(0,3,-4))
shopCamera(cam,point(0,0,3))
assert.ok(local(cam.position.x,cam.position.z)[1]>.67)
console.log('Counter and hat clearance, steps, collision, pier path and camera passed')
