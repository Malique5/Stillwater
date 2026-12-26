import * as cabins from './cabins.js?v=2'
import {protectGameTouches} from './touch-guard.js'
import {buildSeats,seats,nearbySeat,watch,faceTV} from './stumps.js?v=facing1'
import {buildTV,television} from './tv.js?v=resume1'
import {viewport} from './viewport.js'
import {addPakDin} from './pakdin.js'
import {makePacks,wear} from './packs.js'
import {local as shopLocal,rodLength,apron,shopPath,shopFloor,shopBlocked,shopCamera,buildShop} from './shop.js'
import {luparAudio} from './lupar.js'
import {predator,spawnOptions,spawnDefaults} from './predator.js?v=admin'
import {atPier} from './channel-route.js'
import {stall,nearMat,addPeddler} from './peddler.js?v=4'
import {walkCycle} from './gait.js?v=seats'
import {Motion} from './motion.js?v=3'
import {setupOnline} from './online.js?v=homes1'
import {swell,windAt} from './water.js'
import {hook,struggle,distance as lineDistance,tug} from './fight.js'
import {fish as species,model,lipHeight} from './fish.js'
import {catchSparks} from "./sparks.js?v=2"
import {tier,chooseFish,weigh,sizeFor,sizes,rarity} from './collection.js'
import {storeCatch,setupInventory,data as catches} from './inventory.js?v=packs'
import {createGPU} from './gpu.js?v=stable'
import {skiffAudio} from './skiff.js'
import {movementAudio} from './movement.js'
import {lakeAudio} from './ambience.js?v=tv2'
import * as T from './t.js'
let flying=false
const sin=Math.sin,cos=Math.cos
const $=s=>document.getElementById(s),V=T.Vector3,scene=new T.Scene,cam=new T.PerspectiveCamera(43,1,.05,150),r=renderer()
document.body.prepend(r.domElement)
protectGameTouches(document,navigator)
const compact=matchMedia('(pointer:coarse),(max-width:760px),(max-height:500px)')
const upright=matchMedia('(orientation:portrait) and (pointer:coarse),(orientation:portrait) and (max-width:760px)')
const mobile=matchMedia('(pointer:coarse)')
const viewSize=viewport({mobile,compact,cam,renderer:r,screen:window,now:()=>performance.now()})
window.addEventListener('resize',viewSize.request)
window.visualViewport?.addEventListener('resize',viewSize.request)
window.addEventListener('pageshow',viewSize.request)
mobile.addEventListener('change',viewSize.request)
scene.fog=new T.FogExp2(0xe2afa0,.029)
scene.add(new T.HemisphereLight(0xffeee0,0x808ea6,1.55))
let sun=new T.DirectionalLight(0xffcf91,2.2);sun.position.set(4,7,-6);scene.add(sun)
let seed=75,R=()=> (seed=seed*16807%2147483647)/2147483647
const time={value:0}
const box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,8),cone=new T.ConeGeometry(1,1,7),rock=new T.DodecahedronGeometry(),mats={},world=new T.Group
// Static scenery stays separate from the animated scene graph.
function obj(g,c,x,y,z,a,b,h,parent=world){
let o=new T.Mesh(g,mats[c]??=new T.MeshStandardMaterial({color:c,flatShading:true}));o.position.set(x,y,z);o.scale.set(a,b,h);parent.add(o);return o}
function beam(a,b,width,c,parent=world){let v=b.clone().sub(a),mid=a.clone().lerp(b,.5),o=obj(cyl,c,...mid,width,v.length(),width,parent);o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o}
function pine(x,z,h){
const root=groundY(x,z)-.24
obj(cyl,0x281e1e,x,root+h*.3,z,.05*h,.65*h,.05*h).isPine=true
for(let i=0;i<3;i++){const crown=obj(cone,[0x0e2326,0x173334,0x234040][i],x,root+h*(.42+i*.19),z,h*(.25-i*.045),h*.55,h*(.25-i*.045));crown.isPine=true;crown.rotation.y=R()*4}}
import terrain from './shore.js'
const response=await fetch('./shore.bin')
const field=new Int8Array(await new Response(response.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
const W=terrain.w,H=terrain.h,S=1/terrain.step
function shore(x,z){
 const u=(x-terrain.x)*S,v=(z-terrain.z)*S,i=u|0,j=v|0
 if(u<0||v<0||i>=W-1||j>=H-1)return 24
 const k=j*W+i,a=u-i,b=v-j
 return ((field[k]*(1-a)+field[k+1]*a)*(1-b)+(field[k+W]*(1-a)+field[k+W+1]*a)*b)/6
}
// Signal tower
let X=8,Z=-27
obj(rock,0x263336,X,-.6,Z,4,1.65,2.6)
for(let i of [-1,1])for(let j of [-1,1]){
beam(new V(X+i,.3,Z+j),new V(X+i*.65,5,Z+j*.65),.09,0x302927)
beam(new V(X+i,1,Z+j),new V(X-i*.66,4.9,Z+j*.66),.048,0x302927)}
obj(box,0x302727,X,5,Z,2.6,.22,2.6)
obj(box,0x443232,X,5.48,Z,1.8,.85,1.8)
obj(box,0xffaf55,X,6,Z,1.74,.47,1.74).material.emissive.set(0xff8822)
for(let i=-1;i<=1;i++)obj(box,0x251e1e,X+i*.86,6,Z+.89,.09,.6,.1)
obj(new T.ConeGeometry(1.85,.99,4),0x2d2526,X,6.7,Z,1,1,1).rotation.y=Math.PI/4
obj(cyl,0x292627,X,7.5,Z,.034,1.8,.034)
// The boardwalk enters the clearing through the only opening in the shore fence.
const planks=[0x70503b,0x85634a,0x79563e,0x664934,0x8c6a50]
function plank(x,z,width){
 obj(box,planks[Math.floor(R()*planks.length)],x,.396+R()*.008,z,width,.18,.308)
 for(let side of [-1,1])obj(cyl,0x302721,x+side*(width/2-.17),.498,z,.022,.015,.022)
}
for(let i=0;i<45;i++)plank(0,4.32-i*.32,2.76+R()*.045)
for(let i=0;i<12;i++)for(let x of [-4.16,0,4.16])plank(x,-10.08-i*.32,4.15)
function piling(x,z){
 obj(cyl,0x402c21,x,.41,z,.124,1.5,.124)
 obj(cyl,0x916a49,x,1.17,z,.121,.022,.121)
 for(let y of [.90,.95,1])obj(cyl,0xb18b5a,x,y,z,.137,.044,.137)
}
for(let s of [-1,1]){
 obj(box,0x42291d,s*1.17,.225,-2.76,.19,.23,14.45)
 for(let i=0;i<=6;i++){
  let x=s*1.35,z=4.24-i*2.33
  piling(x,z)
  if(i<6)beam(new V(x,1,z),new V(x,1,z-2.33),.054,0x94744d)
 }
 for(let x of [2.88,6.07])for(let z of [-10.05,-13.54])piling(s*x,z)
 obj(box,0x402918,0,.21,-11.85+s*1.48,12.47,.19,.21)
}
function lantern(x,z){
obj(cyl,0x211d1c,x,1.18,z,.19,.1,.19)
obj(cyl,0xffdd77,x,1.45,z,.13,.46,.13).material.emissive.set(0xffb938)
obj(cone,0x211d1c,x,1.78,z,.24,.25,.24)
for(let a of [-1,1])obj(cyl,0x251e1d,x+a*.14,1.45,z,.019,.5,.019)
let light=new T.PointLight(0xff9636,6,4);light.position.set(x,1.45,z);scene.add(light)
}
lantern(-1.35,4.24);lantern(1.35,4.24)
lantern(-1.35,-5.08);lantern(1.35,-5.08)
lantern(-6.07,-13.54);lantern(6.07,-13.54)

// Mounted on the first open railing post, clear of the walking lane.
const mastX=-1.35,mastZ=2.88,mastBase=.45,mastHeight=7.84
const mastTop=mastBase+mastHeight,flagTop=mastTop-.2,flagHeight=1.6,flagBottom=flagTop-flagHeight
obj(cyl,0x68442e,mastX,mastBase+mastHeight/2,mastZ,.073,mastHeight,.073)
obj(cyl,0x352321,mastX,.9,mastZ,.106,.88,.106)
for(const y of [.56,1.25,flagBottom,flagTop,mastTop-.03])
 obj(cyl,0xc59951,mastX,y,mastZ,.117,.07,.117)
obj(rock,0xe4b563,mastX,mastTop+.11,mastZ,.125,.14,.125)
beam(new V(mastX+.1,1.27,mastZ),new V(mastX+.1,mastTop-.03,mastZ),.013,0xc3a36d)
for(const y of [flagBottom,flagTop])obj(cyl,0xecd39e,mastX,y,mastZ,.093,.13,.093)
const emblem=new Image()
emblem.src='./crocodile.webp'
const basketFish=new Image()
basketFish.src='./basket-fish.svg?v=2'
const mastPosition=new V(mastX,flagTop-flagHeight/2,mastZ)

// Heights and triangles share the same diagonal across each metre of ground.
const obstacles=[],pebbles=[]
// One height field controls the visible banks, the walking surface and scenery placement.
const grass=[],landTiles=[]
const pathCenter=z=>.38*sin((z-4)*.66)
function ramp(v){v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
function vertexY(x,z){
 const d=shore(x,z)
 if(d<=0)return Math.max(-2,d*1.45)
 const ridge=.5+.24*sin(x*.087+z*.054)+.16*cos(z*.137-x*.041)+.10*sin(x*.19+z*.081)
 const bluff=ramp(.47+.34*sin(x*.17-z*.11)+.26*cos(z*.22+x*.08)+.11*sin(z*.57+x*.51))
 const rough=.22*sin(.64*x+.39*z)+.14*cos(.94*z-.31*x)+.08*sin(x*1.61-z)
 const foothills=(2.7+ridge*8.7)*ramp(d/20)+(.6+ridge*2.4)*ramp(d/8)
 const bank=(.75+bluff*3.65)*ramp(d/(3.9-2.6*bluff))
 const wild=bank+foothills+rough*ramp(d/2)+.35*ramp(d/.6)
 // Keep the starting meadow nearly level, with a short bank and a ramp to the pier.
 const outside=ramp(Math.max(-59-x,x-36,-40-z,z-27,Math.min(-z-18,16-Math.abs(x)))/15)
 if(outside===1)return wild
 const meadow=1.65+.055*sin(.23*x+.14*z)+.04*cos(.33*z-.08*x)+.05*rough
 const bankTop=meadow*ramp(d/1.5)
 const trail=.47*ramp(d/1.2)
 const opening=ramp((Math.abs(x)-1.6)/5)
 const rise=ramp((z-4.5)/6)
 const approach=trail+(bankTop-trail)*(opening+(1-opening)*rise)
 const y=approach+(wild-approach)*outside
 const pad=ramp((2.9-Math.hypot(x-stall.x,z-stall.z))/.86)*ramp((x-1.1)/.9)
 return y+(stall.y-y)*pad+(1.4-y)*ramp(apron(x,z))
}
function groundY(x,z){
 const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j
 let b=vertexY(i+1,j),d=vertexY(i,j+1)
 return u+v<1?vertexY(i,j)*(1-u-v)+b*u+d*v:vertexY(i+1,j+1)*(u+v-1)+b*(1-v)+d*(1-u)
}
function buildLand(){
 const vertices=new Map()
 function point(x,z){
  const key=x*2048+z
  if(!vertices.has(key)){
   let v=new V(x,vertexY(x,z),z)
   v.bank=shore(x,z);v.screen=[0,0,0];v.stamp=0
   vertices.set(key,v)
  }
  return vertices.get(key)
 }
 for(let x=-136;x<280;x+=8)for(let z=-472;z<64;z+=8){
  const c=point(x+4,z+4)
  if(c.bank< -6)continue
  const faces=[]
  function face(a,b,d){
   if(Math.max(a.y,b.y,d.y)<=0)return
   const mx=(a.x+b.x+d.x)/3,mz=(a.z+b.z+d.z)/3
   const n=b.clone().sub(a).cross(d.clone().sub(a)).normalize()
   const edge=(a.bank+b.bank+d.bank)/3
   const variation=sin(mx*12.77+mz*31.39)*.052+.04*cos(mx*.63+mz*.52)
   const light=Math.max(.44,.80+n.x*.39-n.z*.34+variation)
   let path=mz>2&&mz<13+variation*5&&Math.abs(mx-pathCenter(mz))<1.29+variation
   path=path||shopPath(mx,mz)||cabins.path(mx,mz)
   let col=path?[157,119,83]:edge<.55?[103,85,71]:n.y<.71?[107,98,85]:edge<1.22?[146,120,83]:edge<8?[92,111,66]:[69,92,60]
   faces.push([a,b,d,col[0]*light,col[1]*light,col[2]*light])
  }
  if(c.bank<10||(x>=-64&&x<48&&z>=-48&&z<40)){
   for(let i=x;i<x+8;i++)for(let j=z;j<z+8;j++){
    const a=point(i,j),b=point(i+1,j),d=point(i,j+1),e=point(i+1,j+1)
    face(a,d,b);face(b,d,e)
   }
  }else{
   // Sample every edge metre so adjacent tiles share a continuous seam.
   for(let i=0;i<8;i++){
    face(c,point(x,z+i),point(x,z+i+1))
    face(c,point(x+i,z+8),point(x+i+1,z+8))
    face(c,point(x+8,z+i+1),point(x+8,z+i))
    face(c,point(x+i+1,z),point(x+i,z))
   }
  }
  if(faces.length)landTiles.push({center:c,faces})
 }
}
buildLand()
function tuft(x,z,size){
 let y=groundY(x,z)
 for(let k=0;k<6;k++){
  let a=k*2.4,l=size*(.54+R()*.66),dx=.19*cos(a),dz=.19*sin(a)
  let p=new V(x+dx*.4,y-.025,z+dz*.4)
  const color=[[80,92,40],[121,132,57],[150,148,74],[94,115,54],[172,152,84]][Math.floor(R()*5)]
  if(!cabins.reserved(x,z)&&!nearMat(x,z)&&apron(x,z)<.6&&!shopPath(x,z))grass.push([p,new V(x+dx*l*2,y+l,z+dz*l*2),new V(p.x+dz*.33,y-.025,p.z-dx*.33),...color])
 }
}
for(let i=0;i<960;i++){
 const x=R()*34-17,z=R()*16-2
 if(shore(x,z)<.42||Math.abs(x-pathCenter(z))<1.45)continue
 tuft(x,z,.12+R()**2*.32)
}
for(let i=0;i<135;i++){
 let x=R()*30-15,z=R()*14-1,r=.05+R()**3*.45
 if(shore(x,z)<.25||Math.abs(x)<1.95)continue
 let y=groundY(x,z)
 if(cabins.reserved(x,z)||nearMat(x,z)||apron(x,z)>.12||shopPath(x,z)){R();continue}
 obj(rock,[0x57574a,0x626459,0x767267,0x454a44][i%4],x,y,z,r,r*.81,r*.87).rotation.y=R()*5
 if(r<=.27)pebbles.push([x,z,r])
 if(r>.27)obstacles.push([x,z,r*.87])
}
function logWood(x,z,u,v,r){
 const a=new V(x,groundY(x,z)+r*.72,z),b=new V(u,groundY(u,v)+r*.72,v)
 const axis=b.clone().sub(a).normalize()
 beam(a,b,r,0x4c3021)
 for(const [p,s] of [[a,-1],[b,1]]){
  let tip=p.clone().addScaledVector(axis,s*.022)
  beam(p,tip,r*.88,0xc5955c)
  beam(tip,tip.clone().addScaledVector(axis,s*.012),r*.54,0x986138)
 }
 const n=Math.ceil(a.distanceTo(b)/.28)
 for(let j=0;j<=n;j++){let p=a.clone().lerp(b,j/n);obstacles.push([p.x,p.z,r])}
 for(let t of [.3,.68]){
  let p=a.clone().lerp(b,t)
  beam(p,p.clone().add(new V(.21,r+.22,t<.5?.19:-.19)),.083,0x543422)
 }
}
logWood(-20,14,-16,15,.33)
logWood(5.9,5.2,8.2,3.65,.27)
logWood(7.4,9.7,10.4,7.8,.36)
logWood(-13,1.85,-10.2,3.35,.25)
// Each bank follows its own shoreline. Sample the same signed distances used by the water.
function shoreRail(side){
 const points=[[1.48,3.56],[3.8,3.27],[6.2,2.57],[8.4,1.95],[10.4,.99],[12.2,.12]].map(([x,z])=>[x*side,z])
 for(let z=-2;z>=-40;z-=2){
  let x=0
  while(x<55&&shore(side*x,z)<1.12)x+=.1
  points.push([side*x,z])
 }
 return points
}
function subdivide(points){
 const dense=[points[0]]
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[x,z]=points[i]
  const n=Math.ceil(Math.hypot(x-a,z-b)/2.7)
  for(let j=1;j<=n;j++)dense.push([a+(x-a)*j/n,b+(z-b)*j/n])
 }
 return dense
}
const west=shoreRail(-1),east=shoreRail(1)
const treeline=[[-56,-40],[-56,-32],[-53,-23],[-48,-15],[-42,-4],[-38,6],[-30,15],[-18,22],[-9,26],[2,27],[13,25],[22,21],[29,14],[32,6],[34,-5],[36,-16],[33,-25],[34,-33],[36,-40]]
const enclosure=subdivide([...west,...treeline,...east.slice().reverse()])
function inClearing(x,z,margin){
 let inside=false
 for(let i=0,j=enclosure.length-1;i<enclosure.length;j=i++){
  const [u,v]=enclosure[j],[a,b]=enclosure[i]
  if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)inside=!inside
  if(i===0||Math.abs(x-u)>3.2||Math.abs(z-v)>3.2)continue
  let dx=a-u,dz=b-v
  const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
  if((x-u-t*dx)**2+(z-v-t*dz)**2<margin*margin)return false
 }
 return inside
}
// Keep a clear walking route between the rails on both banks.
for(let i=0;i<2700;i++){
 const x=R()*77-44,z=R()*49-42
 if((z> -1&&Math.abs(x)<16)||shore(x,z)<.55||shore(x,z)>12)continue
 if(i%11){
  tuft(x,z,.12+R()*.33)
 }else{
  const r=.10+R()*.33
  if(cabins.reserved(x,z)||nearMat(x,z)||apron(x,z)>.12||shopPath(x,z)){R();continue}
 obj(rock,[0x57574a,0x626459,0x767267][i%3],x,groundY(x,z),z,r,r*.82,r)
  if(r<=.3)pebbles.push([x,z,r])
  if(r>.3)obstacles.push([x,z,r*.82])
 }
}


logWood(24.2,-11,24.7,-14.6,.32)
logWood(26,-31,27.5,-34,.28)
const fenceStart=world.children.length
function fence(points){
 let last
 for(let [x,z] of points){
  let y=groundY(x,z),p=new V(x,y,z)
  obj(box,0x523924,x,y+.59,z,.18,1.36,.18).rotation.y=R()*.19
  obj(box,0x98714b,x,y+1.27,z,.205,.065,.205)
  if(last){
   for(let height of [.44,.97]){
    let a=last.clone(),b=p.clone();a.y+=height;b.y+=height
    let bar=beam(a,b,.084,0x755137)
    bar.geometry=box;bar.scale.x=.115;bar.scale.z=.158
   }
  }
  last=p
 }
}
fence(subdivide([...west,treeline[0]]))
fence(subdivide([...east,treeline.at(-1)]))
for(const part of world.children.slice(fenceStart))part.isFence=true
// Keep the open meadow free of forest obstacles. Trees mark the rear perimeter.
for(const [x,z,h] of terrain.trees){
 if(x>-60&&x<38&&z>=-40&&z<29&&inClearing(x,z,0))continue
 pine(x,z,h)
}
for(const [x,z,r] of terrain.rocks)if(!inClearing(x,z,0))obj(rock,0x253033,x,groundY(x,z)-.24*r,z,r,r*.91,r)
for(const [x,z,h] of terrain.hills)if(!inClearing(x,z,0))obj(cone,0x49505a,x,groundY(x,z),z,14,h,13)
for(const [x,z] of subdivide(treeline)){
 const h=5+R()*5
 pine(x,z,h)
 obstacles.push([x,z,.05*h])
}
for(let i=0;i<2700;i++){
 const x=R()*83-46,z=R()*66-39
 if((Math.abs(x)<15&&z<13)||shore(x,z)<10||!inClearing(x,z,0))continue
 tuft(x,z,.14+R()*.31)
}
buildSeats({obj,cyl,groundY,obstacles})
const screenTV=buildTV({obj,box,obstacles,V})
let preference=0,eyeView=false
try{preference=Number(localStorage.getItem('stillwater.cabin'))||0}catch{}
if(![0,1,2].includes(preference))preference=0
function rebuild(plot,style){
 if(plot.chunk&&plot.style===style)return
 plot.style=style
 plot.chunk=cabins.build(plot,style,obj,box,cyl)
 const design=cabins.styles[style]
 if(!plot.light){plot.light=new T.PointLight(0xffac42,2,2);scene.add(plot.light)}
 plot.light.position.set(plot.x-design.d/2+.65,plot.base+design.height+1.03,plot.z-design.w/2+1.38)
}
for(const p of cabins.plots){
 rebuild(p,p.id===1?preference:0)
 // Corner markers enclose a clear six-metre garden, with open access.
 for(const x of [p.x-3.5,p.x-9.5])for(const z of [p.z-3,p.z+3]){
  obj(box,0x68452f,x,groundY(x,z)+.32,z,.13,.74,.13)
  obj(box,0xc89059,x,groundY(x,z)+.71,z,.18,.07,.18)
 }
 p.marker=new V(p.x+4.92,groundY(p.x+4.92,p.z+1.76)-.045,p.z+1.76)
 obstacles.push([p.marker.x,p.marker.z,.1])
}
const plotSigns=new Image()
plotSigns.src='./plot-signs.svg'
const shopSign=buildShop({obj,box,cyl,beam,scene,world})
const signCanvas=document.createElement('canvas')
signCanvas.width=512;signCanvas.height=56
const lettering=signCanvas.getContext('2d')
lettering.fillStyle='#754226';lettering.fillRect(0,0,512,56)
lettering.fillStyle='#ffe1a2';lettering.textAlign='center'
lettering.font='bold 42px Georgia,serif'
lettering.fillText('KEDAI PANCING PAK DIN',256,42,484)
const seller=addPeddler({world,obj,beam,box,cyl,rock,obstacles})
const pakDin=addPakDin({world,obj,beam,cyl,rock,seller})
world.updateMatrixWorld(true);world.matrixWorldAutoUpdate=false;world.matrixAutoUpdate=false;world.children.forEach(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false})
// Sample the same sunset for the sky and its mirror image on the lake.
// Cache the highest apparent ridge along each sun ray, in water coordinates.
const sunset=new V(-.26,.09,-1)
sun.position.copy(sunset)
let visibilityMap
function buildSunlight(){
 const width=416,height=536,grid=new Float32Array(width*height)
 const visibility=visibilityMap=new Float32Array(grid.length)
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const x=i-136,z=j-472
  grid[j*width+i]=vertexY(x,z)
 }
 // Include the raised hills beyond the bank, the pier and the signal tower.
 for(const [x,z,h] of terrain.hills){
  if(inClearing(x,z,0))continue
  const top=groundY(x,z)+h*.5
  for(let v=Math.floor(z)-14;v<=z+14;v++)for(let u=Math.floor(x)-14;u<=x+14;u++){
   if(u< -136||u>=280||v< -472||v>=64)continue
   const r=Math.hypot((u-x)/14,(v-z)/13),k=(v+472)*width+u+136
   if(r<1)grid[k]=Math.max(grid[k],top-h*r)
  }
 }
 for(let z=-30;z<=5;z++)for(let x=-7;x<=12;x++){
  const k=(z+472)*width+x+136
  if(deck(x,z,.25))grid[k]=Math.max(grid[k],.5)
  if(Math.hypot(x-X,z-Z)<1.65)grid[k]=7
 }
 for(let j=1;j<height;j++)for(let i=1;i<width;i++){
  const k=j*width+i
  if(grid[k]>0)continue
  let slope=0
  // Fade distant casters into the same 59 m fog as the visible landscape.
  for(let d=1;d<=j&&d<59;d++){
   const u=i+sunset.x*d
   if(u<0)break
   const b=u|0,l=(j-d)*width+b
   slope=Math.max(slope,(grid[l]+(grid[l+1]-grid[l])*(u-b))*ramp((59-d)/16)/d)
   if(slope>=sunset.y+.045)break
  }
  const q=Math.min(1,Math.max(0,(sunset.y+.045-slope)/.09))
  visibility[k]=q*q*(3-2*q)
 }
 return function sunlight(x,z){
  const u=x+136,v=z+472,i=u|0,j=v|0
  if(u<0||v<0||i>=width-1||j>=height-1)return 0
  const k=j*width+i,a=u-i,b=v-j
  return (visibility[k]*(1-a)+visibility[k+1]*a)*(1-b)+(visibility[k+width]*(1-a)+visibility[k+width+1]*a)*b
 }
}
const sunlight=buildSunlight()
const man=new T.Group,rod=new T.Group
scene.add(man);man.add(rod);man.position.set(0,groundY(0,7.95)+.01,7.95)
const arms=[]
let yellow=0xd88a19,shoe=0x171d20,legs=[]
for(let a of [-1,1]){
let leg=new T.Group;man.add(leg);leg.position.set(.145*a,.78,0);legs.push(leg)
obj(cyl,0x233036,0,-.29,0,.122,.63,.13,leg)
obj(box,shoe,0,-.66,-.05,.23,.22,.4,leg)
obj(cyl,shoe,0,-.52,0,.131,.28,.14,leg)
const upper=beam(new V(a*.26,1.3,0),new V(a*.34,1,-.19),.118,yellow,man)
const lower=beam(new V(a*.34,1,-.19),new V(.14+a*.11,1.14,-.47),.106,yellow,man)
const glove=obj(rock,shoe,.14+a*.11,1.14,-.47,.108,.115,.13,man)
arms.push({a,upper,lower,glove})}
obj(new T.CylinderGeometry(.27,.38,.79,9),yellow,0,1,0,1,1,.77,man)
obj(rock,0xc6791a,0,1.37,.135,.34,.23,.25,man)
obj(rock,0xb06b49,0,1.57,-.04,.207,.246,.216,man)
obj(rock,0x362720,0,1.57,.07,.21,.213,.18,man)
obj(cyl,yellow,0,1.72,0,.369,.058,.36,man)
obj(new T.CylinderGeometry(.177,.225,.17,10),yellow,0,1.82,0,1,1,1,man)
obj(cyl,0x563821,0,1.766,0,.226,.042,.226,man)
const backpacks=makePacks({man,obj,box,cyl,beam})
wear(backpacks,catches.pack)
rod.position.set(.23,1.16,-.45)
beam(new V(0,0,.29),new V(0,0,-2.65),.023,0x271a12,rod)
for(let z of [-.6,-1.2,-1.8,-2.4])obj(box,0xe2b776,0,0,z,.045,.045,.068,rod)
obj(cyl,shoe,0,-.088,0,.11,.1,.11,rod).rotation.z=1.57
let float=new T.Group;scene.add(float)
obj(rock,0xff3322,0,.09,0,.1,.155,.1,float).material.emissive.set(0xbb2200)
obj(cyl,0xffedcc,0,.02,0,.106,.09,.106,float)
let line=new T.Line(new T.BufferGeometry().setFromPoints([new V,new V]),new T.LineBasicMaterial({color:0xffedcb,transparent:true,opacity:.65}))
scene.add(line)
let ripples=[0,1,2].map(()=>{let m=new T.Mesh(new T.RingGeometry(.974,1,28),new T.MeshBasicMaterial({color:0xffe5c7,transparent:true}));m.rotation.x=-Math.PI/2;scene.add(m);return m})
let birds=[]
for(let i=0;i<7;i++){let b=new T.Group;scene.add(b);birds.push(b)
for(let a of [-1,1])beam(new V,new V(a*.21,.084,0),.022,0x26262a,b)}
const places=['West reeds','Old pier','East channel']
let spot=1,state='idle',clock=0,dir=0,t=0,stress=0,progress=0,fish,muted=false,ac
document.body.dataset.mode="idle"
let lupar,ambience,footsteps,boatSound,output,volume=80
try{
 const prefs=JSON.parse(localStorage.stillVolume)
 if(Number.isInteger(prefs.volume)&&prefs.volume>0&&prefs.volume<=100){
  volume=prefs.volume;muted=!!prefs.muted
 }
}catch{}
let tvPlaying=false
const tv=television(playing=>{
 tvPlaying=playing
 ambience?.duck(playing)
},()=>{
 if(muted){muted=false;enableAudio();soundUI()}
})
function enableAudio(){
 if(muted||document.hidden||upright.matches||!window.AudioContext)return
 if(!ac){
  ac=new AudioContext()
  output=ac.createGain()
  output.gain.value=volume/100
  output.connect(ac.destination)
  lupar=luparAudio(ac,output)
  ambience=lakeAudio(ac,shore,groundY,output)
  ambience.duck(tvPlaying)
  footsteps=movementAudio(ac,output)
  boatSound=skiffAudio(ac,output)
 }
 if(ac.state!=='running')ac.resume().catch(()=>{})
 if(testingReach)lupar.prepare()
 ambience.setEnabled(true)
}
function soundUI(){
 const value=muted?0:volume
 tv.setVolume(value)
 $('waves').style.opacity=muted?0:1
 $('silent').style.opacity=muted?1:0
 $('volume').value=value
 $('amount').textContent=value+'%'
 $('mute').textContent=muted?'Unmute':'Mute'
 if(ac){
  output.gain.setTargetAtTime(value/100,ac.currentTime,.018)
  ambience.setEnabled(!muted&&!document.hidden)
 }
 try{localStorage.stillVolume=JSON.stringify({volume,muted})}catch{}
}
function showVolume(open){
 $('volumePanel').hidden=!open
 $('sound').setAttribute('aria-expanded',String(open))
}
$('sound').onclick=()=>{showVolume($('volumePanel').hidden);enableAudio()}
$('volume').oninput=e=>{
 const value=+e.target.value
 muted=value===0
 if(value)volume=value
 enableAudio();soundUI()
}
$('mute').onclick=()=>{muted=!muted;enableAudio();soundUI()}
soundUI()
addEventListener('pointerdown',e=>{
 if(!e.target.closest('#volumePanel,#sound'))showVolume(false)
},true)
addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!$('volumePanel').hidden){showVolume(false);$('sound').focus()}
 if(!e.target.closest?.('#volumePanel,#sound'))return
 if(e.target===$('sound')&&e.code!=='Enter')return
 if(e.target===$('volume')&&/^(Arrow|Home|End|Page)/.test(e.code)||/^(Space|Enter)/.test(e.code))e.stopImmediatePropagation()
 if(/^Key[WASD]$/.test(e.code)){showVolume(false);e.target.blur()}
},true)
function unlockSound(e){
 if(e.target?.closest?.('#sound')||e.repeat||ac?.state==='running')return
 enableAudio()
}
addEventListener('pointerdown',unlockSound,true)
addEventListener('keydown',unlockSound,true)
document.addEventListener('visibilitychange',()=>{
 tv.setVolume(document.hidden||muted?0:volume)
 if(document.hidden){ambience?.setEnabled(false);ac?.suspend().catch(()=>{})}
 else if(ac&&!muted)enableAudio()
})
function tone(f,d=.25){
if(muted||document.hidden)return
enableAudio()
if(!ac)return
let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(output);g.gain.value=.08;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d)}
const fullscreen=$('fullscreen'),root=document.documentElement
const fullElement=()=>document.fullscreenElement||document.webkitFullscreenElement
function screenChanged(){
 const active=!!fullElement()
 const label=active?'Exit fullscreen':'Enter fullscreen'
 fullscreen.setAttribute('aria-label',label)
 fullscreen.title=label
 fullscreen.setAttribute('aria-pressed',String(active))
 $('screenPath').setAttribute('d',active?'M3 9h6V3 M15 3v6h6 M21 15h-6v6 M9 21v-6H3':'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6')
 viewSize.request()
}
function screenHelp(){
 pauseMouse()
 const embedded=window.self!==window.top
 $('openGame').hidden=!embedded
 $('screenMessage').textContent=embedded?'This view cannot use fullscreen. Open Stillwater in your browser and tap the expand icon.':'This browser could not switch to fullscreen. On Android, open the game directly in Chrome. On iPhone, use Safari’s Share menu, choose Add to Home Screen, then open Stillwater from there. On desktop, try F11.'
 $('screenHelp').showModal()
}
fullscreen.onclick=async()=>{
 reset()
 showVolume(false)
 try{
  if(fullElement()){
   await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  }else if(root.requestFullscreen){
   await root.requestFullscreen()
  }else if(root.webkitRequestFullscreen){
   root.webkitRequestFullscreen()
  }else screenHelp()
 }catch(error){console.warn('Fullscreen',error.name,error.message,document.fullscreenEnabled);screenHelp()}
}
document.addEventListener('fullscreenchange',screenChanged)
document.addEventListener('webkitfullscreenchange',screenChanged)
$('screenClose').onclick=()=>$('screenHelp').close()

const fields=[
 ['hits','Base green hits',2,10,1,4,''],
 ['width','Green zone',10,60,1,25,'%'],
 ['speed','One-way travel time',.4,2,.01,1.12,' s'],
 ['duration','Time per check',2,6,.1,2.6,' s'],
 ['penalty','Tension added',1,100,1,20,'%']
]
const defaults=Object.fromEntries(fields.map(([id,,,,,v])=>[id,v]))
let settings={...defaults},draft,previewStart=0,previewPos=1,previewTop=.375
try{
 const saved=JSON.parse(localStorage.stillTiming||'{}')
 for(const [id,,lo,hi] of fields)if(Number.isFinite(saved[id])&&saved[id]>=lo&&saved[id]<=hi)settings[id]=saved[id]
}catch{}
function positionAt(seconds,options){return Math.abs(1-(seconds/options.speed)%2)}
function green(pos,top,options){return pos>=top&&pos<=top+options.width/100}
function previewReset(){
 previewStart=performance.now()
 previewTop=.5-draft.width/200
 $('sampleZone').style.top=previewTop*100+'%'
 $('sampleZone').style.height=draft.width+'%'
 $('result').textContent='Tap to test'
}
function renderFields(){
 for(const [id,,,,,,unit] of fields){
  $(id).value=draft[id]
  $(id+'Out').textContent=draft[id]+unit
 }
 previewReset()
}
for(const [id,title,lo,hi,step] of fields){
 let label=document.createElement('label')
 label.innerHTML=title+'<output id="'+id+'Out"></output><input type="range" id="'+id+'" min="'+lo+'" max="'+hi+'" step="'+step+'">'
 $('fields').append(label)
 $(id).oninput=()=>{draft[id]=+$(id).value;renderFields()}
}
function previewTick(now){
 const elapsed=Math.max(0,(now-previewStart)/1000)
 if(elapsed>=draft.duration)previewReset()
 previewPos=positionAt(elapsed>=draft.duration?0:elapsed,draft)
 $('sampleNeedle').style.top=previewPos*100+'%'
}
function openAdmin(){
 pauseMouse();reset();draft={...settings};renderFields();crocDraft={...spawnRules};switchPage(false);$('panel').showModal()
}
$('sample').onclick=()=>{
 const hit=green(previewPos,previewTop,draft)
 $('result').textContent=hit?'Green hit':'+'+draft.penalty+'% tension'
 tone(hit?740:125)
}
$('restore').onclick=()=>{if(crocOpen){crocDraft={...spawnDefaults};paintCroc();return}draft={...defaults};renderFields()}
$('cancel').onclick=()=>$('panel').close()
$('apply').onclick=()=>{
 spawnRules=spawnOptions(crocDraft)
 hunter.configure(spawnRules)
 try{localStorage.stillCroc=JSON.stringify(spawnRules)}catch{}
 settings={...draft}
 try{localStorage.stillTiming=JSON.stringify(settings)}catch{}
 $('panel').close()
}
const sparks=catchSparks(),sparkCenter=new V()
let fight=null
let check=null,checkAt=0,notice='',noticeUntil=0
function prepareCheck(s){
 race=null
 $('race').hidden=true
 check=null
 checkAt=.35
 noticeUntil=0
 $('reaction').hidden=true
 if(s==='fight'){
  $('action').hidden=true
  keys.clear()
 }
}
// One winding stroke fits in the existing gap between checks.
const strokeTime=.48
function reelMotion(){
 const phase=clamp((clock-fight.lastHit)/strokeTime,0,1)
 const wound=T.MathUtils.smoothstep(phase,0,1)
 progress=(fight.hits-1+wound)/fight.required
 // Lift against the fish first, then lower the rod as the left hand takes up slack.
 return phase===1?0:sin(Math.PI*phase)**2
}
// A run interrupts the gap between two checks, never a live timing window.
let race=null
const tapsToWin=8
function raceTap(){
 if(race.won||menuOpen()||clock-race.start>=race.duration)return
 race.taps++
 $('playerRing').style.strokeDashoffset=100*(1-race.taps/tapsToWin)
 $('raceCount').textContent=race.taps+' / '+tapsToWin
 tone(290+45*race.taps,.075)
 if(race.taps===tapsToWin){
  race.won=true
  race.recovery=clock
  race.peak=race.out
  $('racePrompt').textContent='Held!'
  tone(920,.16)
 }
}
function raceTick(){
 if(!race){
  race={start:clock,duration:4.1-1.6*fight.power,taps:0,out:0,nextSplash:0}
  fight.runAt=null
  $('reaction').hidden=true
  $('race').hidden=false
  $('racePrompt').textContent=compact.matches?'Tap fast!':'Tap SPACE'
  $('raceCount').textContent='0 / '+tapsToWin
  $('playerRing').style.strokeDashoffset=100
  tone(180,.25)
 }
 const elapsed=clock-race.start
 if(race.won){
  const ease=T.MathUtils.smoothstep(clock-race.recovery,0,.65)
  race.out=race.peak*(1-ease)
  if(ease===1){
   race=null
   $('race').hidden=true
   checkAt=clock+.15
  }
  return
 }
 const blue=Math.min(1,elapsed/race.duration)
 $('fishRing').style.strokeDashoffset=100*(1-blue)
 // Pull back through water already covered by this cast.
 race.out=T.MathUtils.smoothstep(elapsed,0,.65)*(.45+.55*blue)
 if(elapsed>=race.nextSplash){
  waves.push({x:float.position.x,z:float.position.z,age:0,ring:true,power:1.2})
  race.nextSplash=elapsed+.29
 }
 if(blue>=1){
  change('idle','The fish broke free!')
  tone(96,.34)
 }
}
function strike(){
 if(race){raceTap();return}
 if(!check||clock<check.ready||stress>=1||$('book').open||$('panel').open||$('lobby').open||$('screenHelp').open)return
 const hit=green(check.pos,check.top,fight.options)
 tone(hit?740:125)
 if(hit){
  fight.hits++
  fight.lastHit=clock
  notice='Reeled in '+(fight.span/fight.required).toFixed(1)+' m'
  noticeUntil=checkAt=clock+strokeTime
  check=null
  $('remaining').textContent='✓ Green'
  $('strike').disabled=true
 }else{
  stress=Math.min(1,stress+fight.options.penalty/100)
  check.ready=clock+.24
  notice='Miss! +'+fight.options.penalty+'% tension'
  noticeUntil=clock+.48
 }
}
function reactionTick(){
 if(fight.hits===fight.required||stress>=1)return
 const options=fight.options
 if(!check){
  if(clock<checkAt)return
  if(race||fight.hits===fight.runAt){raceTick();return}
  check={start:clock,ready:clock,top:.1+Math.random()*(.8-options.width/100),pos:1}
  $('target').style.height=options.width+'%'
  $('target').style.top=check.top*100+'%'
  $('reaction').hidden=false
  tone(610,.12)
 }
 const elapsed=clock-check.start
 if(elapsed>=options.duration){stress=1;return}
 $('strike').disabled=clock<check.ready
 $('remaining').textContent=(Math.ceil((options.duration-elapsed)*10)/10).toFixed(1)+' s'
 $('timerFill').style.transform='scaleX('+(1-elapsed/options.duration)+')'
 check.pos=positionAt(elapsed,options)
 $('needle').style.top=(check.pos*100)+'%'
}
$('biteCue').onpointerdown=e=>{e.preventDefault();if(state==='bite')press()}
$('biteCue').onclick=e=>{if(!e.detail&&state==='bite')press()}
$('race').onpointerdown=e=>{e.preventDefault();if(race)raceTap()}
$('race').onclick=e=>{if(!e.detail&&race)raceTap()}
$('strike').onpointerdown=e=>{e.preventDefault();strike()}
$('strike').onclick=e=>{if(!e.detail)strike()}
function change(s,msg='',label='Hold to cast'){
landed=-1
if(s!=='fight')fight=null
document.body.dataset.mode=s;prepareCheck(s);state=s;clock=0;$('power').hidden=s!='charge';$('msg').textContent=msg;$('label').textContent=label;$('bars').hidden=s!='fight';$('walk').style.display=s=='idle'?'flex':'none'}
let delay,range=6,charge=0,flight=.62,started=0
// Trace only along the character's heading. The fence doesn't block a cast.
const bankReach=10,maxCast=22
let reelEnd=4.7
function fishWater(x,z){
 return (aboard||Math.abs(x-home.x)>1||Math.abs(z-home.z)>2)&&shore(x,z)<-.55&&!deck(x,z,.35)&&((x-X)/4.2)**2+((z-Z)/2.9)**2>=1
}
function castLane(p,angle){
 if(cabins.floorAt(p.x,p.z)!=null)return null
 const dx=-sin(angle),dz=-cos(angle)
 let start=0,end=0
 for(let d=.25;d<=maxCast;d+=.25){
  const x=p.x+dx*d,z=p.z+dz*d
  const water=fishWater(x,z)
  if(!water){
   if(start||d>=bankReach)break
   continue
  }
  if(!start)start=d
  end=d
 }
 if(end-start<1.5)return null
 const near=Math.min(end-1,Math.max(4.7,start+.5))
 return {near,short:Math.min(end,Math.max(6,near+1)),end}
}
// Nearby fishing grounds remember their remaining activity, even after a quick return.
const schools=[],grounds=[]
let nextSchool=0,aim=null,quiet=false
const starterWater=(x,z)=>x*x+(z+12)**2<=40**2
const pierLife={limit:1,visits:2,delay:26,jitter:8}
const lakeLife=[
 {limit:1,visits:3,delay:12,jitter:5},
 {limit:2,visits:5,delay:6,jitter:3},
 {limit:4,visits:9,delay:2.6,jitter:1.6}
]
function activity(x,z){
 // Broad bands of water with stable differences in density across the lake.
 const richness=sin(x/18+z/32)+cos(z/21-x/37)+.45*sin((x-z)/12)
 return lakeLife[richness<-.55?0:richness<.65?1:2]
}
function nearbyGround(p){
 let nearest=null,best=20**2
 for(let i=grounds.length-1;i>=0;i--){
  const g=grounds[i],d=(p.x-g.x)**2+(p.z-g.z)**2
  // A ground recovers only after 90 seconds outside its vicinity.
  if(t-g.lastNear>=90){grounds.splice(i,1);continue}
  if(d<=28**2)g.lastNear=t
  if(d<=best){nearest=g;best=d}
 }
 return nearest
}
let nextPierSpot=0
function updateSchools(p){
 for(let i=schools.length-1;i>=0;i--){
  const s=schools[i]
  if(s.until<=t||(s.x-p.x)**2+(s.z-p.z)**2>34**2)schools.splice(i,1)
 }
 if(flying||state!=='idle'||t<nextSchool)return
 nextSchool=t+.85
 let ground=nearbyGround(p)
 quiet=ground?.left===0&&!schools.length
 if(quiet||schools.length>=4||ground&&(ground.left===0||t<ground.next))return
 const starting=!aboard||starterWater(p.x,p.z)
 const life=starting?pierLife:activity(p.x,p.z)
 if(schools.length>=life.limit||starting&&t<nextPierSpot)return
 for(let i=0;i<4;i++){
  const angle=yaw+(Math.random()-.5)*(schools.length?1.65:.32)
  const lane=castLane(p,angle)
  if(!lane)continue
  const d=lane.short+(lane.end-lane.short)*(.2+.61*Math.random())
  const x=p.x-d*sin(angle),z=p.z-d*cos(angle)
  const starter=starting||starterWater(x,z)
  if(starter&&(t<nextPierSpot||schools.length))continue
  if(schools.some(s=>(s.x-x)**2+(s.z-z)**2<28))continue
  if(![0,1,2,3].every(k=>fishWater(x+cos(k*Math.PI/2)*1.3,z+sin(k*Math.PI/2)*1.3)))continue
  const profile=starter?pierLife:life
  if(!ground){
   ground={x:p.x,z:p.z,lastNear:t,left:profile.visits}
   grounds.push(ground)
  }
  // Spend one appearance on spawn so letting a spot expire also thins the school.
  ground.left--
  ground.next=t+profile.delay+Math.random()*profile.jitter
  if(starter)nextPierSpot=ground.next
  schools.push({x,z,born:t,until:t+10+Math.random()*6})
  break
 }
}
function chargeUp(){
 aim=null
 charge=Math.min(1,(performance.now()-started)/1500)
 const lane=castLane(man.position,yaw)
 $('power').value=charge
 if(!lane){$('msg').textContent='Face nearby water';return false}
 range=lane.short+(lane.end-lane.short)*charge
 reelEnd=lane.near
 castAngle=yaw
 const x=man.position.x-sin(yaw)*range,z=man.position.z-cos(yaw)*range
 const target=schools.find(s=>s.until>t&&(x-s.x)**2+(z-s.z)**2<=1.7**2)
 aim={x,z,target}
 $('msg').textContent=target?'Release now · '+Math.ceil(target.until-t)+' s':range.toFixed(1)+' m'
 return true
}
// Bujang Senang uses the regular skiff, shoreline, input and game clock.
const testingReach=new URLSearchParams(location.search).has('bujang')
let guaranteed=testingReach,castRisk=false,rig=null,loading=false,roarBuffer
function prepareBeast(){
 if(rig)return Promise.resolve(true)
 if(loading)return loading
 loading=import('./bujang.js?v=arc').then(({buildCroc})=>{
  rig=buildCroc();return true
 }).catch(()=>{loading=false;return false})
 return loading
}
function growl(){
 if(muted||!ac||!output)return
 if(!roarBuffer){
  const duration=1.35
  roarBuffer=ac.createBuffer(1,Math.floor(ac.sampleRate*duration),ac.sampleRate)
  const samples=roarBuffer.getChannelData(0)
  let phase=0
  for(let i=0;i<samples.length;i++){
   const u=i/ac.sampleRate
   phase+=Math.PI*2*(74+22*sin(u*4)-13*u+3*sin(u*89))/ac.sampleRate
   samples[i]=Math.min(1,u*15)*(1-u/duration)**.64*(.66+.28*sin(u*105)+.05*sin(u*77))*(.57*sin(phase)+.32*sin(2*phase)+.23*sin(3*phase)+.07*(Math.random()-.5))
  }
 }
 const src=ac.createBufferSource()
 src.buffer=roarBuffer;src.connect(output);src.start()
}
function vessel(){return {x:boat.position.x,z:boat.position.z,a:boat.rotation.y,speed,preview:testingReach}}
const hunter=predator(shore,(mode,s)=>{
 // Keep the synthesized warning available on a slow connection.
 if(!muted&&!lupar?.cue(mode,s.long)&&['warning','strike','rush','burst'].includes(mode))growl()
 if(mode==='sinking'||mode==='dive')lupar?.end()
 if(mode==='warning'){
  delay=null
  $('msg').textContent=''
  $('label').textContent='Pull in line'
 }else if(mode==='pursue'){
  if(state==="wait"||state==="idle")change("idle","Get back to the pier!")
 }else if(mode==='burst'){
  if(!muted)boatSound?.impact(false,6)
  for(const age of [0,.18,.34])waves.push({x:s.x,z:s.z,a:0,age,power:1.25,ring:true})
 }else if(mode==='strike'){
  waves.push({x:s.x,z:s.z,a:0,age:0,power:1,ring:true})
 }else if(mode==='impact'){
  if(!muted)boatSound?.impact(true,6)
  speed*=.26
  for(const age of [0,.27,.5])waves.push({x:s.x,z:s.z,a:0,age,power:1,ring:true})
 }else if(mode==='sinking'){
  pauseMouse();reset();showVolume(false);speed=0
  document.body.classList.add('wrecked')
  change('idle')
 }else if(mode==='dead'){
  $('death').showModal()
  $('respawn').focus()
 }else if(mode==='rescue'){
  $('death').close()
  document.body.classList.remove('wrecked')
  reset();aboard=rowing=false;speed=0
  boat.position.copy(home);boat.rotation.set(0,0,0)
  man.position.set(4,.5,-11.8);follow.copy(man.position);yaw=heading=0
  $('walk').querySelector('b').innerHTML='WASD · Walk<br>Drag · Look'
  change('idle','Back at the pier · Skiff repaired')
 }else if(mode==='dive'&&state==='idle')change('idle','Safe at the pier · Dock to repair')
})
const beast=hunter.s
let spawnRules=spawnOptions(),crocDraft,crocOpen=false
try{spawnRules=spawnOptions(JSON.parse(localStorage.stillCroc))}catch{}
hunter.configure(spawnRules)
const controls=[['distance','Safe radius',20,400,5,' m'],['ramp','Time to peak',5,300,5,' s'],['base','Initial odds',0,100,1,'%'],['peak','Peak odds',0,100,1,'%']]
for(const [key,title,min,max,step] of controls){
 const label=document.createElement('label')
 label.innerHTML=title+'<output id="riskOut'+key+'"></output><input type=range min="'+min+'" max="'+max+'" step="'+step+'" id="risk'+key+'">'
 $('crocFields').append(label)
 $('risk'+key).oninput=e=>{
  crocDraft[key]=+e.target.value
  if(key==='peak')crocDraft.base=Math.min(crocDraft.peak,crocDraft.base)
  crocDraft=spawnOptions(crocDraft);paintCroc()
 }
}
$('crocEnabled').onchange=e=>{crocDraft.enabled=e.target.checked;paintCroc()}
function switchPage(croc){
 crocOpen=croc
 $('timingPage').hidden=croc;$('crocPage').hidden=!croc
 $('timingTab').setAttribute('aria-pressed',String(!croc))
 $('crocTab').setAttribute('aria-pressed',String(croc))
 if(croc){paintCroc();prepareBeast();lupar?.prepare()}
 else previewReset()
}
$('timingTab').onclick=()=>switchPage(false)
$('crocTab').onclick=()=>switchPage(true)
function paintCroc(){
 $('crocEnabled').checked=crocDraft.enabled
 for(const [key,,,,,unit] of controls){
  $('risk'+key).value=crocDraft[key]
  $('riskOut'+key).textContent=crocDraft[key]+unit
 }
 const busy=!['away','patrol'].includes(beast.mode),here=aboard&&!nearPier()
 $('crocState').textContent=busy?beast.mode:!aboard?'On shore':beast.cool>0?'Cooldown '+Math.ceil(beast.cool)+' s':hunter.eligible(vessel())?'Live odds '+Math.round(hunter.chance()*100)+'%':'Outside zone'
 const blocked=busy?'Encounter in progress':flying?'Land before testing':!['idle','wait'].includes(state)?'Finish fishing first':''
 $('forceCroc').disabled=!!blocked
 $('forceCroc').textContent=here?'Spawn now':'Launch & spawn'
 $('crocNote').textContent=blocked||(here?'Test here in open water. Ignores odds and cooldown.':'Moves you and your skiff to deep water and starts a live chase.')
}
$('forceCroc').onclick=async()=>{
 const launch=!aboard||nearPier()
 $('forceCroc').disabled=true
 enableAudio();lupar?.prepare()
 const ready=await prepareBeast()
 if(!$('panel').open||!crocOpen)return
 if(!ready){paintCroc();$('crocNote').textContent='Could not load Bujang Senang. Try again.';return}
 const b=launch?{x:124,z:-340,a:2.35,speed:0}:vessel()
 if(!hunter.start(b,Math.atan2(-cos(b.a),-sin(b.a)),true,true)){
  paintCroc();$('crocNote').textContent='Row farther from the pier and banks for a clear approach.';return
 }
 if(launch)launchSkiff()
 guaranteed=castRisk=false
 if(state==='idle')change('idle','Bujang Senang!','Pull back')
 $('panel').close()
}
$('death').oncancel=e=>e.preventDefault()
$('respawn').onclick=()=>hunter.rescue()
function pursued(){return beast.mode!=='patrol'&&beast.mode!=='away'&&beast.mode!=='dive'&&beast.mode!=='warning'}
function riverTick(dt){
 if(!aboard){
  if(beast.mode==='patrol')hunter.step(dt,null)
  return
 }
 const b=vessel()
 if(Math.hypot(b.x-home.x,b.z-home.z)>spawnRules.distance-35){
  if(!rig)prepareBeast()
  if(!muted)lupar?.prepare()
 }
 if(castRisk&&state==='wait'&&clock>=flight+.12){
  castRisk=false
  if(hunter.start(b,Math.atan2(-cos(castAngle),-sin(castAngle)),guaranteed)){
   guaranteed=false
   return
  }
 }
 hunter.step(dt,b)
 if(!pursued()||!beast.hp)return
 const gap=Math.hypot(b.x-beast.x,b.z-beast.z)
 if(!muted)lupar?.update(beast.mode,beast.hp,gap)
 if(t>=wakeAt&&beast.mode!=='recover'&&beast.mode!=='rush'){
  wakeAt=t+.16
  waves.push({x:beast.x,z:beast.z,a:-Math.PI/2-beast.a,age:0,power:.92})
 }
 if(t>=pulseAt&&!muted&&ac&&output){
  pulseAt=t+.51+Math.min(.47,gap*.034)
  for(const delay of [0,.145]){
   const start=ac.currentTime+delay,osc=ac.createOscillator(),g=ac.createGain()
   osc.type='triangle'
   osc.frequency.setValueAtTime(delay?87:104,start)
   osc.frequency.exponentialRampToValueAtTime(44,start+.15)
   g.gain.setValueAtTime(0,start)
   g.gain.linearRampToValueAtTime(delay?.105:.18,start+.018)
   g.gain.exponentialRampToValueAtTime(.0001,start+.2)
   osc.connect(g);g.connect(output);osc.start(start);osc.stop(start+.21)
  }
 }
}
let pulseAt=0,wakeAt=0
function hullUI(){
 const hud=$('hull')
 hud.hidden=!aboard||(!pursued()&&beast.hp===100)
 const active=aboard&&pursued()&&beast.hp>0
 $('danger').style.opacity=active?Math.max(beast.shock,(beast.mode==='strike'||beast.mode==='burst')?.54:0):0
 if(hud.hidden)return
 $('pierRoute').hidden=!active
 if(active){
  const p=boat.position,next=hunter.pierTarget(p)||home
  const angle=Math.atan2(next.x-p.x,p.z-next.z)+boat.rotation.y
  $('pierArrow').style.transform='rotate('+angle+'rad)'
 }
 $('hullBar').style.width=beast.hp+'%'
 $('hullBar').style.background=beast.hp<=35?'#f27d56':'#efce8b'
 $('hullNum').textContent=beast.hp+' / 100'
}

function release(){
 if(state!='charge')return
 if(!chargeUp()){change('idle','Face nearby water');return}
 flight=.6+.56*charge
 castRisk=aboard&&hunter.eligible(vessel())
 const school=aim.target
 if(school)schools.splice(schools.indexOf(school),1)
 // Only a live spot at release can schedule a bite for this cast.
 delay=school ? flight+.5+Math.random()*.45 : null
 change('wait',school?'On the spot! Watch the float…':'No fish here · Aim for ripples','Pull back')
 tone(220)
}
function press(){
if(seated){openTV();return}
if(pursued())return
if(hunter.stop()){change('idle','You pulled in the line.');return}
if(state==='landed'||flying||$('book').open||$('panel').open)return
if(catches.pending){$('log').click();return}
if(state==='fight')return
if(state=='idle'){
if((aboard&&rowing)||!castLane(man.position,yaw)){return}
progress=0;keys.clear();started=performance.now()
change('charge','','Release to cast');chargeUp()}
else if(state=='wait'&&clock>flight)change('idle',delay===null?'Aim for the ripples':'Too soon. The fish scattered.')
else if(state=='bite'){
const x=man.position.x-sin(castAngle)*range,z=man.position.z-cos(castAngle)*range
fish=chooseFish(x,z,-shore(x,z))
fight=hook(fish,weigh(fish),range,reelEnd,settings)
stress=0;progress=0;change('fight','Strike on green!');tone(320)}
}
const keys=new Set(),clamp=T.MathUtils.clamp
const minPitch=-.18
let yaw=0,heading=yaw,pitch=.29,drag=null,castAngle=0,zoom=0,walkTime=0
const follow=man.position.clone()
function deck(x,z,pad=0){
 return (Math.abs(x)<=1.39+pad&&z>=-10-pad&&z<=4.48+pad)||(Math.abs(x)<=6.24+pad&&z>=-13.76-pad&&z<=-9.92+pad)
}
function allowed(x,z){
 if(z< -13.45&&Math.abs(x)<6.25)return false
 if(z>=-13.45&&z<=-10.24&&Math.abs(x)<=5.87)return true
 if(z>=-10.24&&z<4.13&&Math.abs(x)<=1.04)return true
 return inClearing(x,z,.41)
}
// Put each footprint into all 4m cells it touches. Movement only needs
// one lookup, including for obstacles that cross a cell boundary.
function footprintTest(items,margin){
 const cells=new Map()
 for(const [x,z,r] of items){
  const radius=r+margin
  for(let i=Math.floor((x-radius)/4);i<=Math.floor((x+radius)/4);i++)
   for(let j=Math.floor((z-radius)/4);j<=Math.floor((z+radius)/4);j++){
    const key=i+','+j
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push([x,z,radius*radius])
   }
 }
 return (x,z)=>{
  const nearby=cells.get(Math.floor(x/4)+','+Math.floor(z/4))
  return !!nearby&&nearby.some(([u,v,r2])=>(u-x)**2+(v-z)**2<r2)
 }
}
const blocked=footprintTest(obstacles,.27),onStone=footprintTest(pebbles,.15)
function clearPath(x,z){
 return allowed(x,z)&&!blocked(x,z)&&!shopBlocked(x,z)&&!cabins.blocked(x,z)
}
function walkTo(p,x,z){
 if(!clearPath(x,z)){
  if(z!==p.z&&clearPath(p.x,z))x=p.x
  else if(x!==p.x&&clearPath(x,p.z))z=p.z
  else return
 }
 p.set(x,deck(x,z)?.5:(cabins.floorAt(x,z)??shopFloor(x,z)??groundY(x,z))+.01,z)
}
// The skiff's local bow points down -Z. Each station defines half-beam and sheer.
const boat=new T.Group, blades=[], skiffLight=new T.PointLight(0xffac42,3,3)
scene.add(boat,skiffLight)
const home=new V(7.55,0,-12.3)
boat.position.copy(home)
let aboard=false,speed=0,stroke=0,rowing=false
{
 const oak=0xad7042,iron=0x372f29,brass=0xb78039
 const stations=[[-1.85,.028,.58],[-1.32,.51,.48],[-.65,.75,.43],[.36,.79,.42],[1.25,.735,.44],[1.8,.635,.47]]
 function panel(a,b,c,d,color){
  const g=new T.BufferGeometry().setFromPoints([a,b,c,a,c,d,c,b,a,d,c,a])
  obj(g,color,0,0,0,1,1,1,boat)
 }
 function pt([z,w,y],s,r){return new V(s*w*(.74+.26*r),-.15+(y+.15)*r,z)}
 function rail(a,b,r,c){beam(a,b,r,c,boat)}
 const bands=[0,.27,.52,.78,.9,1],paint=[0x242d2c,0x214342,0x305956,0xe2c791,oak]
 for(let i=1;i<stations.length;i++){
  const a=stations[i-1],b=stations[i]
  for(let s of [-1,1]){
   for(let j=0;j<5;j++){
    let l=bands[j],u=bands[j+1]
    panel(pt(a,s,l),pt(b,s,l),pt(b,s,u),pt(a,s,u),paint[j])
   }
   const inner=(v,r)=>pt(v,s,r).add(new V(-s*.023,0,0))
   panel(inner(a,.23),inner(b,.23),inner(b,.99),inner(a,.99),0x75492e)
   rail(pt(a,s,1),pt(b,s,1),.049,0xcb9154)
   rail(inner(b,.26),inner(b,.98),.041,0x573522)
  }
  for(let j=0;j<8;j++){
   const floor=(v,k)=>new V(v[1]*.85*(k/4-1),.098,v[0])
   panel(floor(a,j),floor(a,j+1),floor(b,j+1),floor(b,j),[0x926039,0xa56e40,0x895734][j%3])
  }
 }
 for(let v of [stations[0],stations.at(-1)]){
  for(let j=0;j<5;j++){
   const l=bands[j],u=bands[j+1]
   panel(pt(v,-1,l),pt(v,1,l),pt(v,1,u),pt(v,-1,u),paint[j])
  }
  rail(pt(v,-1,1),pt(v,1,1),.043,oak)
 }
 panel(pt(stations[0],-1,1),pt(stations[0],1,1),pt(stations[1],1,1),pt(stations[1],-1,1),oak)
 for(const z of [.18,1.49]){
  obj(box,oak,0,.37,z,z>1?1.26:1.47,.092,.36,boat)
  for(let s of [-1,1])obj(cyl,iron,s*(z>1?.54:.64),.42,z,.025,.015,.025,boat)
 }
 for(let s of [-1,1]){
  const pivot=new T.Group;boat.add(pivot);pivot.position.set(s*.78,.48,.18)
  obj(cyl,brass,s*.78,.463,.18,.064,.118,.064,boat)
  obj(cyl,0xc48a4d,s*.31,0,0,.033,1.93,.033,pivot).rotation.z=Math.PI/2
  obj(box,0xaf6d35,s*1.38,0,0,.52,.055,.18,pivot)
  obj(box,iron,s*1.49,0,0,.048,.059,.185,pivot)
  blades.push(pivot)
 }
 for(let i=0;i<3;i++)obj(new T.TorusGeometry(.117-i*.026,.016,4,12),0xd1ab70,.185,.511,-1.42,1,1,1,boat).rotation.x=1.4
 const lamp=(g,c,y,r,h)=>obj(g,c,-.09,y,-1.52,r,h,r,boat)
 lamp(cyl,iron,.55,.143,.072)
 lamp(cyl,0xffc651,.708,.099,.255).material.emissive.set(0xffae45)
 lamp(cone,brass,.889,.158,.144)
 lamp(cyl,iron,.964,.045,.068)
 for(let s of [-1,1])obj(cyl,iron,-.09+s*.112,.71,-1.52,.014,.29,.014,boat)
}
// Check bow, stern and beam against the same shoreline used for casting.
function afloat(x,z,a){
 for(const [d,r] of [[-1.54,.42],[-.7,.83],[.25,.87],[1.22,.81],[1.69,.67]]){
  const u=x+sin(a)*d,v=z+cos(a)*d
  if(shore(u,v)>-r-.1||deck(u,v,r+.1)||((u-X)/(4.2+r))**2+((v-Z)/(2.9+r))**2<1)return false
 }
 return true
}
function nearPier(){return atPier(boat.position)}
function canBoard(){
 if(!beast.hp)return false
 const {x,z}=man.position
 return !flying&&state==='idle'&&(aboard?nearPier():deck(x,z)&&z<-9.9&&Math.hypot(x-home.x,z-home.z)<3.6)
}
function atStall(){
 return !aboard&&!flying&&state==='idle'&&Math.hypot(man.position.x-stall.x,man.position.z-stall.z)<2.85
}
function atShop(){
 if(flying||aboard||state!=='idle'||man.position.x> -2)return false
 const [u,v]=shopLocal(man.position.x,man.position.z)
 return Math.abs(u)<1.6&&v>.8&&v<2.8
}
function atTV(){
 const {x,z}=man.position
 return !aboard&&!flying&&state==='idle'&&Math.abs(x)<6&&z>=10&&z<19
}
let seated=null,restLegs
function openTV(){pauseMouse();reset();showVolume(false);tv.open()}
function stand(){
 if(!seated)return
 const {origin,angle,tilt}=seated
 seated=null;reset()
 document.body.classList.remove('watching')
 man.position.copy(origin);follow.copy(origin);man.rotation.y=yaw=heading=angle;pitch=tilt
 restLegs(0,0,angle,0,true,false)
 rod.visible=true
}
function sit(seat){
 resumeLook=false;freeMouse();reset()
 seated={...seat,origin:man.position.clone(),angle:yaw,tilt:pitch}
 document.body.classList.add('watching')
 onFoot=false;footsteps?.stop()
 man.position.set(seat.x-.12*sin(seat.yaw),seat.y-.18,seat.z-.12*cos(seat.yaw))
 faceTV(man,seat)
 restLegs??=walkCycle(legs)
 restLegs(0,0,seat.yaw,0,true,false,true)
 rod.visible=false
 poseArms(man,arms,blades,false,true)
 $('board').hidden=false;$('boatLabel').textContent='Stand up'
 $('action').hidden=false;$('action').disabled=false
 $('action').querySelector('kbd').textContent='SPACE'
 $('label').textContent='Lake TV'
}
function atCabin(){
 if(flying||aboard||seated||state!=='idle')return false
 const p=cabins.plots[(mySeat||1)-1],v=man.position.x-p.x
 return Math.abs(man.position.z-p.z)<3.7&&v>3.1&&v<7.6
}
function pickCabin(){
 reset();pauseMouse()
 const dialog=$('cabinPicker')
 $('plotTitle').textContent='Your cabin · Plot '+(mySeat||1)
 $('cabinOptions').replaceChildren(...cabins.styles.map((style,i)=>{
  const option=document.createElement('button')
  option.textContent='ABC'[i]+'   '+style.name+'   ·   '+style.w+' × '+style.d+' m'+(preference===i?'   ✓':'')
  option.onclick=()=>{
   preference=i
   try{localStorage.setItem('stillwater.cabin',i)}catch{}
   const plot=cabins.plots[(mySeat||1)-1]
   rebuild(plot,i)
   man.position.set(plot.x+5.5,groundY(plot.x+5.5,plot.z)+.01,plot.z)
   follow.copy(man.position);yaw=heading=man.rotation.y=Math.PI/2
   dialog.close()
  }
  return option
 }))
 dialog.showModal()
}
function board(){
 if(atCabin()){pickCabin();return}
 if(seated){stand();return}
 if(atTV()){
  const seat=nearbySeat(man.position,peers)
  if(seat)sit(seat)
  else openTV()
  return
 }
 if(atShop()){openGear();return}
 if(atStall()){openStall();return}
 if(!canBoard())return
 reset()
 aboard=!aboard;hullContact=false
 if(!muted)boatSound?.board(aboard)
 speed=0
 yaw=heading=0
 if(!aboard){
  lupar?.end();hunter.dock()
  const {x,z}=boat.position
  man.position.set(clamp(x,-5.65,5.65),.5,clamp(z,-13.2,-10.5))
  boat.position.copy(home);boat.rotation.set(0,0,0)
 }else man.position.copy(boat.position)
 follow.copy(man.position)
 $('walk').querySelector('b').innerHTML=aboard?'W/S · Row<br>A/D · Steer':'WASD · Walk<br>Drag · Look'
 change('idle',aboard?'Stop rowing to fish':'')
}
$('board').onclick=board
function poseArms(manBody=man,limbs=arms,paddles=blades,paddling=rowing,resting=false){
 function bend(part,u,v){
  part.position.lerpVectors(u,v,.5)
  part.scale.y=u.distanceTo(v)
  part.quaternion.setFromUnitVectors(new V(0,1,0),v.clone().sub(u).normalize())
 }
 limbs.forEach(({a,upper,lower,glove},i)=>{
  const shoulder=new V(a*.26,1.3,0)
  const hand=paddling?manBody.worldToLocal(paddles[i].localToWorld(new V(-a*.52,0,0))):new V(.14+a*.11,1.14,-.47)
  const elbow=paddling?new V(a*.47,1.02,hand.z*.5+.10):new V(a*.34,1,-.19)
  if(resting){hand.set(.17*a,.9,-.31);elbow.set(.34*a,1,-.08)}
  if(manBody===man&&fight){
   hand.y+=rod.position.y-1.16
   hand.z+=rod.position.z+.45
   if(a<0){
    const angle=progress*fight.required*2*Math.PI
    hand.y+=.065*(cos(angle)-1)
    hand.z+=.065*sin(angle)
   }
   elbow.y+=(hand.y-1.14)*.45
   elbow.z+=(hand.z+.47)*.55
  }
  glove.position.copy(hand)
  bend(upper,shoulder,elbow);bend(lower,elbow,hand)
 })
}
// Leave wave fronts in world space so a turn bends the wake and stopping
// lets the last ripples spread out independently of the hull.
const waves=[]
let wakeDistance=0
function disturb(dt,moved){
 for(let i=waves.length-1;i>=0;i--){
  const wave=waves[i]
  wave.age+=dt
  if(wave.age>2.7)waves.splice(i,1)
 }
 wakeDistance+=moved
 if(wakeDistance>=.48){
  wakeDistance%=.48
  const a=state==='fight'?castAngle:boat.rotation.y+(speed<0?Math.PI:0)
  const p=boat.position
  waves.push({x:p.x+sin(a)*.38,z:p.z+cos(a)*.38,a,age:0,power:Math.min(1,Math.abs(speed)/5)})
 }
 for(let i=0;i<2;i++){
  const o=blades[i],tip=o.localToWorld(new V((i?1:-1)*1.48,0,0))
  const wet=rowing&&tip.y<.07
  if(wet&&!o.wet)waves.push({x:tip.x,z:tip.z,age:0,ring:true,power:.85})
  if(aboard&&!muted&&wet!==!!o.wet){
   const pan=(i?1:-1)*.62*cos(boat.rotation.y-yaw)
   boatSound?.blade(wet,pan)
  }
  o.wet=wet
 }
}
function floatHull(hull){
 const p=hull.position,r=hull.rotation
 // Sample the water under bow, stern and both sides of the hull.
 const dx=cos(r.y),dz=sin(r.y)
 const bow=swell(p.x-1.5*dz,p.z-1.5*dx,t),stern=swell(p.x+1.5*dz,p.z+1.5*dx,t)
 p.y=.5*swell(p.x,p.z,t)+.25*(bow+stern)
 r.order='YXZ'
 r.z=(swell(p.x+.7*dx,p.z-.7*dz,t)-swell(p.x-.7*dx,p.z+.7*dz,t))*.42
 r.x=(bow-stern)/3
}
function poseOars(blades,rowing,stroke,a,b){
 for(let i=0;i<2;i++){
  const s=i*2-1,o=blades[i]
  o.rotation.order='YXZ'
  o.position.x=s*(rowing?.78:.59)
  o.rotation.y=rowing?s*.55*sin(stroke)*(b||s*a):s*1.57
  o.rotation.z=rowing?-s*(.20+.19*cos(stroke)):0
 }
}
let hullContact=false
function sail(dt,a,b){
 const oldX=boat.position.x,oldZ=boat.position.z
 const p=boat.position,r=boat.rotation
 const moving=aboard&&beast.hp>0&&state==='idle'&&(a||b)
 rowing=!!moving
 if(aboard){
  if(moving){
   const turnBy=-a*dt*1.47
   if(afloat(p.x,p.z,r.y+turnBy)){r.y+=turnBy;turn(turnBy)}
   speed+=((b>0?b*5.8:b*3.5)-speed)*(1-Math.exp(-dt*3))
   const x=p.x-sin(r.y)*speed*dt,z=p.z-cos(r.y)*speed*dt
   if(afloat(x,z,r.y)){if(Math.hypot(x-p.x,z-p.z)>.001)hullContact=false;p.x=x;p.z=z}
   else{
    if(!muted&&!hullContact)boatSound?.impact(deck(x,z,2.55),Math.abs(speed))
    hullContact=true;speed=0
   }
   stroke+=dt*4.3
  }else{
   speed=0
   if(state==='fight'&&progress<1&&stress<1){
    const move=tug(fight,dt)
    const x=p.x-sin(castAngle)*move,z=p.z-cos(castAngle)*move
    if(move>0&&afloat(x,z,r.y)){
     p.x=x;p.z=z;fight.drift+=move
    }
   }
  }
 }
 floatHull(boat)
 if(aboard){
  boat.rotation.z+=beast.shock*.26*cos(beast.age*22)
  if(!beast.hp){
   const sink=beast.mode==='dead'?1:clamp(beast.age/1.6,0,1)
   boat.position.y-=sink*sink*4.3;boat.rotation.z+=sink*.65
  }
 }
 poseOars(blades,rowing,stroke,a,b)
 disturb(dt,Math.hypot(p.x-oldX,p.z-oldZ))
 skiffLight.position.copy(boat.localToWorld(new V(-.09,.71,-1.52)))
 if(aboard){
  man.position.copy(boat.localToWorld(new V(0,rowing?-.33:.11,rowing?.18:-.51)))
  man.rotation.y=rowing?r.y:heading
 }
 rod.visible=!rowing
 legs.forEach(l=>l.rotation.x=rowing?1.28:0)
 const btn=$('board')
 const trading=atStall(),shopping=atShop()
 btn.hidden=!atCabin()&&!atTV()&&!shopping&&!trading&&!canBoard()
 $('boatLabel').textContent=atCabin()?'Choose cabin':atTV()?(nearbySeat(man.position,peers)?'Sit down':'Lake TV'):shopping?'Pak Din · Bags':trading?'Fish peddler':aboard?'Dock skiff':'Board skiff'
}

let flySpeed=12
const lastGround=man.position.clone()
function toggleFlight(){
 stand()
 if(state==='landed')return
 if(aboard){change("idle","Dock before flying");return}
 reset()
 const p=man.position
 if(!flying){
  lastGround.copy(p)
  change('idle')
  p.y+=1.5
  zoom=0
 }else{
  if(clearPath(p.x,p.z))p.y=deck(p.x,p.z)?.5:(cabins.floorAt(p.x,p.z)??groundY(p.x,p.z))+.01
  else p.copy(lastGround)
 }
 flying=!flying
 follow.copy(p)
 document.body.classList.toggle('flying',flying)
 lookHint()
}
function adjustSpeed(n){flySpeed=clamp(flySpeed+n,2,40)}
addEventListener('wheel',e=>{
 if(!flying||$('panel').open||$('book').open||e.ctrlKey)return
 e.preventDefault()
 adjustSpeed(-Math.sign(e.deltaY)*2)
},{passive:false})
function turn(amount){
 if(seated)return
 if((state!='idle'&&state!='charge')||!amount)return
 yaw+=amount
 heading=yaw
}
const stick=$('stick'),knob=stick.querySelector('i')
let stickId=null,actionId=null,axisX=0,axisY=0
function centreStick(){
 stickId=null
 axisX=axisY=0
 knob.style.transform=''
}
function moveStick(e){
 if(e.pointerId!==stickId)return
 const box=stick.getBoundingClientRect(),radius=box.width*.29
 if(!radius)return
 const dx=e.clientX-box.left-box.width/2,dy=box.top+box.height/2-e.clientY
 const dist=Math.hypot(dx,dy),scale=Math.min(1,radius/(dist||1))
 knob.style.transform='translate('+dx*scale+'px,'+(-dy*scale)+'px)'
 const strength=clamp((dist/radius-.14)/.86,0,1)
 axisX=dx/(dist||1)*strength
 axisY=dy/(dist||1)*strength
 // A straight push should keep the skiff on course and the walker on the pier.
 if(Math.abs(axisX)<.22*Math.abs(axisY))axisX=0
 if(Math.abs(axisY)<.22*Math.abs(axisX))axisY=0
}
stick.onpointerdown=e=>{
 e.preventDefault()
 if(stickId!==null)return
 stickId=e.pointerId
 stick.setPointerCapture(stickId)
 moveStick(e)
}
stick.onpointermove=moveStick
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{
 if(stickId===e.pointerId)centreStick()
}
function reset(){
 if(state==='charge')change('idle')
 keys.clear();drag=null;actionId=null;centreStick()
}
$('action').onpointerdown=e=>{
 e.preventDefault()
 if(actionId!==null)return
 actionId=e.pointerId
 e.currentTarget.setPointerCapture(actionId)
 centreStick()
 press()
}
$('action').onpointerup=e=>{
 if(actionId!==e.pointerId)return
 actionId=null
 release()
}
$('action').onpointercancel=$('action').onlostpointercapture=e=>{
 if(actionId===e.pointerId)reset()
}
for(let b of $('walk').querySelectorAll('div button')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.id)}
 b.onpointerup=b.onpointercancel=()=>keys.delete(b.id)}
const pointerCaptured=()=>document.pointerLockElement===root
let mouseLook=false,resumeLook=false
const menuOpen=()=>$('cabinPicker').open||$('lakeTV').open||!beast.hp||$('book').open||$('panel').open||$('lobby').open||$('screenHelp').open
function lookHint(){
 root.classList.toggle('mouseLook',mouseLook)
 const hint=mouseLook?'Esc · Free mouse':'Click · Look'
 $('walk').querySelector('b').innerHTML=(flying?'WASD · Fly':'WASD · Walk')+'<br>'+hint
}
function enterMouseLook(){
 mouseLook=true
 lookHint()
 // Keep relative movement within the game even if the host denies pointer lock.
 if(!pointerCaptured()){
  try{root.requestPointerLock?.()?.catch(()=>{})}catch{}
 }
}
function pauseMouse(){
 if(!mouseLook)return
 resumeLook=true
 freeMouse()
}
for(const id of ['cabinPicker','book','panel','lobby','screenHelp','death','lakeTV']){
 $(id).addEventListener('close',()=>{
  if(!resumeLook||menuOpen())return
  resumeLook=false
  if(!document.hidden&&document.hasFocus())enterMouseLook()
 })
}
function freeMouse(){
 if(mouseLook){
  mouseLook=false
  reset()
  lookHint()
 }
 if(pointerCaptured())document.exitPointerLock()
}
document.addEventListener('pointerlockchange',()=>{
 if(!pointerCaptured()||!mouseLook||menuOpen()||document.hidden)freeMouse()
})
lookHint()
// Pointer lock supplies relative motion even after the physical mouse crosses a screen edge.
addEventListener('mousemove',e=>{
 if(!mouseLook||menuOpen())return
 turn(-e.movementX*.003)
 pitch=clamp(pitch+e.movementY*.003,minPitch,.88)
})
onpointerdown=e=>{
 if(seated||menuOpen())return
 if(mouseLook&&e.pointerType==='mouse'){
  if(e.button!==0||flying)return
  if(fight)strike()
  else if(state!=='charge'){
   press()
   if(state==='charge'){
    actionId=e.pointerId
    if(!pointerCaptured())e.target.setPointerCapture(e.pointerId)
   }
  }
  return
 }
 if(drag||e.target.closest('button,aside,dialog,footer,nav'))return
 if(e.pointerType==='mouse'&&e.button===0){
  enterMouseLook()
  return
 }
 drag=[e.pointerId,e.clientX,e.clientY]
 e.target.setPointerCapture(e.pointerId)
}
onpointermove=e=>{
 if(mouseLook||drag?.[0]!==e.pointerId)return
 const touch=e.pointerType==='touch'
 turn((drag[1]-e.clientX)*(touch?3.65/Math.min(innerWidth,605):.006))
 pitch=clamp(pitch+(e.clientY-drag[2])*(touch?1.65/Math.min(innerHeight,510):.004),minPitch,.88)
 drag=[e.pointerId,e.clientX,e.clientY]
}
onpointerup=onpointercancel=e=>{
 if(drag?.[0]===e.pointerId)drag=null
 if(mouseLook&&actionId===e.pointerId){
  actionId=null
  if(e.type==='pointercancel')reset()
  else release()
 }
}
onblur=()=>{freeMouse();reset()}
addEventListener('visibilitychange',()=>{if(document.hidden){resumeLook=false;freeMouse();reset()}})
upright.addEventListener('change',()=>{
 reset()
 if(upright.matches){
  showVolume(false)
  if(ac)ac.suspend().catch(()=>{})
 }else{
  viewSize.request()
  if(ac&&!muted)enableAudio()
 }
})
onkeydown=e=>{
 if($('cabinPicker').open)return
 if($('lakeTV').open)return
 if(!beast.hp){
  if(e.repeat||e.code==='Space'||e.code==='Escape')e.preventDefault()
  return
 }
 if($('lobby').open)return
 if(e.code==='KeyV'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!menuOpen()&&(!$('tvUnlock').hidden||!$('tvListen').hidden)){
  e.preventDefault();$('tvUnlock').click();return
 }
 if(e.code==='KeyM'&&!e.repeat&&!e.ctrlKey&&!menuOpen()){$('online').click();return}
 if(e.code==='Escape'&&mouseLook){freeMouse();return}
 if(e.ctrlKey&&e.code==='KeyF'&&!e.altKey&&!e.shiftKey){
  e.preventDefault()
  if(!e.repeat&&!$('book').open&&!$('panel').open)toggleFlight()
  return
 }
 if($('book').open||$('panel').open||$('lobby').open||$('screenHelp').open)return
 if(fight&&(e.code==='Space'||e.code==='KeyE')){
  e.preventDefault()
  if(!e.repeat)strike()
  return
 }
 if(e.code==='KeyF'&&!e.repeat){board();return}
 if(flying){
  if(e.code==='Equal'||e.code==='NumpadAdd'){adjustSpeed(2);return}
  if(e.code==='Minus'||e.code==='NumpadSubtract'){adjustSpeed(-2);return}
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 }else if(e.code=='Space'){e.preventDefault();if(!e.repeat)press()}
 if(e.code=='F2'){e.preventDefault();if(!e.repeat)openAdmin();return}
 if(e.code==='KeyJ'&&!e.repeat){$('options').click();$('ency')?.click()}
 else if(e.code==='KeyB'&&!e.repeat)$('log').click()
 else keys.add(e.code)}
onkeyup=e=>{keys.delete(e.code);if(!flying&&e.code=='Space')release()}
function delta(a,b){return Math.atan2(sin(b-a),cos(b-a))}
function surface(x,z){
 if(deck(x,z)||cabins.floorAt(x,z)!==null||shopFloor(x,z)!==null)return 'wood'
 if(onStone(x,z))return 'stone'
 if(z>2&&z<13&&Math.abs(x-pathCenter(z))<1.29)return 'dirt'
 return 'grass'
}
let onFoot=false
function step(dt){
 if(seated)return
 let p=man.position
 const beforeX=p.x,beforeZ=p.z
 const down=(a,b)=>+(keys.has(a)||keys.has(b))
 turn(dt*1.75*(down('KeyQ')-down('KeyE')))
 let a=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),b=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')
 a=clamp(a+axisX,-1,1);b=clamp(b+axisY,-1,1)
 if(flying){
  onFoot=false
  const up=down('Space')-down('KeyC')
  const speed=flySpeed*(down('ShiftLeft','ShiftRight')?3:1)
  const stride=speed*dt/Math.max(1,Math.hypot(a,b,up))
  p.x+=(a*cos(yaw)-b*sin(yaw))*stride
  p.z-=(b*cos(yaw)+a*sin(yaw))*stride
  p.y=clamp(p.y+up*stride,Math.max(.55,groundY(p.x,p.z)+.15),160)
  man.rotation.y+=delta(man.rotation.y,yaw)*(1-Math.exp(-dt*16))
  legs.forEach((leg,i)=>leg.rotation.x=-.16+.08*sin(t*2+i*Math.PI))
  $('loc').textContent='NOCLIP  ·  '+speed+' m/s  ·  '+Math.round(p.y)+' m high'
  return
 }
 riverTick(dt)
 sail(dt,a,b)
 let walking=!aboard&&state=='idle'&&(a||b)
 if(walking){
  let travel=yaw-Math.atan2(a,b)
  const stride=dt*4.35*Math.min(1,Math.hypot(a,b))
  let x=p.x-sin(travel)*stride,z=p.z-cos(travel)*stride
  walkTo(p,x,z)
  walking=p.x!==beforeX||p.z!==beforeZ
 }
 if(walking){
  if(!onFoot)walkTime=0
  const previous=walkTime
  walkTime+=Math.hypot(p.x-beforeX,p.z-beforeZ)*11/4.35
  // The forward boot contacts the ground at each extreme of the leg swing.
  if(Math.floor(previous/Math.PI+.5)!==Math.floor(walkTime/Math.PI+.5)&&!muted)
   footsteps?.step(surface(p.x,p.z))
 }else if(onFoot&&!aboard&&!muted&&walkTime>Math.PI/2)footsteps?.stop()
 onFoot=!!walking
 spot=Math.abs(p.x)<2.15?1:p.x<0?0:2
 $('loc').textContent=aboard?'◆  Lake skiff   /   '+places[spot]:'◆  '+places[spot]+'   /   Dusk'
 const homePlot=cabins.plotAt(p.x,p.z)
 if(homePlot&&!aboard)$('loc').textContent=(homePlot.id===(mySeat||1)?'Your cabin':'Plot '+homePlot.id)+' / '+cabins.styles[homePlot.style].name
 $('gesture').textContent=aboard?'ROW / STEER':'DRAG TO LOOK'
 $('action').hidden=(!aboard&&cabins.floorAt(p.x,p.z)!=null)||pursued()||rowing||state==='landed'||state==='fight'
 const walkingHint=beast.mode!=='warning'&&state=='idle'&&!castLane(p,yaw)
 $('action').disabled=walkingHint||!!check
 $('action').querySelector('kbd').textContent=walkingHint?'WASD':'SPACE'
 if(state=='idle'){
  $('label').textContent=beast.mode==='warning'?'Pull back':walkingHint?'Face nearby water':'Hold to cast'
 }
 man.rotation.y+=delta(man.rotation.y,state=='idle'||state=='charge'?heading:castAngle)*(1-Math.exp(-dt*14))
 poseArms()
 if(!aboard)legs.forEach((l,i)=>l.rotation.x=walking?sin(walkTime+i*Math.PI)*.56:0)
}
function camera(dt,active){
 const p=man.position
 const focus=aboard?new V(boat.position.x,.11,boat.position.z):p
 if(flying)follow.copy(p)
 else follow.lerp(focus,1-Math.exp(-dt*9))
 if(follow.distanceToSquared(focus)<.00001)follow.copy(focus)
 zoom+=((active?1:0)-zoom)*(1-Math.exp(-dt*6))
 if(Math.abs(zoom-Math.round(zoom))<.001)zoom=Math.round(zoom)
 const narrow=cam.aspect<1
 let theta=yaw+delta(yaw,castAngle+(narrow?.16:.39))*zoom
 const orbitPitch=Math.max(.13,pitch)
 let tilt=(aboard?.13*(1-zoom):0)+orbitPitch+(.39-orbitPitch)*zoom,dist=(narrow?7:8.6)-2.75*zoom
 let target=follow.clone().add(new V(0,.96,0))
 cam.position.copy(target).add(new V(sin(theta)*cos(tilt),sin(tilt),cos(theta)*cos(tilt)).multiplyScalar(dist))
 let offset=aboard?(narrow?.18:.63)*(1-zoom):(narrow?.25:1.23)*(1-zoom)
 cam.position.x+=cos(theta)*offset
 cam.position.z-=sin(theta)*offset
 target.x+=cos(theta)*offset-sin(castAngle)*zoom*2
 target.z-=sin(theta)*(narrow?.25:1.23)*(1-zoom)+cos(castAngle)*zoom*2
 target.y-=zoom*.4
 if(!flying){
  const floor=groundY(cam.position.x,cam.position.z)
  cam.position.y=Math.max(cam.position.y,floor+1.15)
 }
 // Keep the collar above the lower HUD, including while the camera follows a slope.
 if(pitch<.13){
  const depth=Math.max(1,(cam.position.x-p.x)*sin(theta)+(cam.position.z-p.z)*cos(theta))
  const collar=Math.atan2(p.y+1.38-cam.position.y,depth)
  const margin=Math.atan(.72*Math.tan(cam.fov*Math.PI/360))
  const maxY=cam.position.y+Math.hypot(cam.position.x-target.x,cam.position.z-target.z)*Math.tan(collar+margin)
  target.y+=Math.min(Math.max(0,maxY-target.y),dist*Math.tan(.13-pitch)*(1-zoom))
 }
 cam.lookAt(target)
}
function update(dt){
wear(backpacks,catches.pack)
clock+=dt;t+=dt;time.value=t
// Keep the catch pose separate from idle, which enables walking and rowing.
if(state==='landed'&&clock>=2){
 reset()
 change('idle')
}
const lift=fight&&fight.hits?reelMotion():0
rod.position.y=1.16+.09*lift
rod.position.z=-.45+.075*lift
const ticks=Math.ceil(dt/.05)||1
for(let k=0;k<ticks;k++)step(dt/ticks)
let p=man.position
updateSchools(p)
if(state=='charge')chargeUp()
hullUI()
if(beast.mode==='rush')$('msg').textContent='Brake · Stop rowing'
else if(pursued()&&beast.hp&&clock>2)$('msg').textContent=''
if(state==='idle'&&clock>4&&!pursued())$('msg').textContent=quiet&&!rowing&&!flying?(aboard?'Quiet water · Row farther':'Quiet water · Try another shore or the skiff'):''
if(state==='wait'&&beast.mode!=='warning'&&delay===null&&clock>flight+1.15)change('idle','Aim for the ripples')
if(state==='wait'&&beast.mode!=='warning'&&delay!==null&&clock>delay){change('bite','','Hook now!');tone(880,.7);setTimeout(()=>tone(1175),120)}
if(state=='bite'&&clock>1.8)change('idle','It got away.')
if(state==='fight')reactionTick()
const surge=race?.out||0
const reach=fight?lineDistance(fight,range,progress)+surge*Math.min(fight.span*progress,2+fight.power*2):range
if(state=='fight'){
for(let i=0;i<ticks&&progress<1&&stress<1;i++){
 if(struggle(fight,dt/ticks))waves.push({x:float.position.x,z:float.position.z,age:0,ring:true,power:.9})
}
$('tension').value=stress;$('gain').value=progress
$('hitsOut').textContent=fight.hits+' / '+fight.required
$('lineOut').textContent=reach.toFixed(1)+' m'
$('msg').textContent=race?(race.won?'Fish held!':'Fish running! Fill red first'):clock<noticeUntil?notice:'Strike on green!'
if(stress>=1){change('idle',check&&clock-check.start>=fight.options.duration?'Time up! Line snapped.':'Too much tension! Line snapped.');tone(95)}
else if(progress>=1){
// Start the landing at the last water position, with the rod still in its fighting pose.
landingFloat.copy(float.position)
landingRod.copy(rod.rotation)
const kg=fight.kg,size=sizeFor(fish,kg)
const complete=!catches.best[fish]&&catches.best.filter(Boolean).length===14
storeCatch(fish,kg)
if(mySeat){lastFish=fish;weight=kg;total++}
const note=catches.pending?' · Bag full':complete?' · 15 / 15!':''
reset()
$('action').hidden=true
change('landed',species[fish][0]+' · '+rarity(fish)+' · '+sizes[size]+' · '+kg.toFixed(2)+' kg'+note)
landed=size;localMesh=mountFish(fish);sparks.start(tier(fish),t)
tone(523);setTimeout(()=>tone(784,.8),180)}}
let active=state!=='idle'&&state!=='charge'&&state!=='landed',casting=state=='wait'?Math.min(1,clock/flight):1
if(!seated)rod.visible=!rowing&&(state!=='idle'||aboard||flying||!cabins.stowed(p))
rod.scale.z=(!aboard&&!flying&&state==='idle')?rodLength(p):1
rod.rotation.x=.48+.03*Math.sin(t*2)+(fight?(.04+.29*lift)-.19*fight.pull-surge*(.22+.055*sin(clock*17)):0)+(state=='charge'?charge*.93:state=='wait'?charge*.93*Math.max(0,1-casting*5):0)
trophy.visible=state==='landed'
rod.rotation.y=-.29+(fight?.side||0)*.07
if(trophy.visible){
 const raise=T.MathUtils.smoothstep(clock,0,.56)
 rod.rotation.x=landingRod.x+(.72+.026*sin(clock*3)-landingRod.x)*raise
 rod.rotation.y=landingRod.y+(-.65-landingRod.y)*raise
}
float.rotation.set(0,0,0)
let tip=rod.localToWorld(new V(0,0,-2.65))
let side=fight?fight.side+surge*.95*sin(clock*5):0
const fx=p.x-sin(castAngle)*reach,fz=p.z-cos(castAngle)*reach
if(fight){
 // Sweep the lateral kick in small steps to avoid cutting through a pier or spit.
 const steps=Math.ceil(Math.abs(side)/.12)
 for(let i=1;i<=steps;i++){
  const d=side*i/steps
  if(!fishWater(fx+cos(castAngle)*d,fz-sin(castAngle)*d)){side*= (i-1)/steps;break}
 }
}
float.position.set(fx+cos(castAngle)*side,state=='bite'?-.09:.025+.035*sin(t*4)-(fight?.pull||0)*.085+surge*.065*sin(clock*21),fz-sin(castAngle)*side)
const surfaceY=active?swell(float.position.x,float.position.z,t):0
float.position.y+=surfaceY
if(trophy.visible)hangCatch(tip)
else if(!active)float.position.copy(tip).y-=.84
else if(casting<1){float.position.lerp(tip,1-casting);float.position.y+=4*casting*(1-casting)*(1.1+charge*2.2)}
line.geometry.setFromPoints([tip,float.position]);line.geometry.attributes.position.needsUpdate=true;line.frustumCulled=false
ripples.forEach((o,i)=>{o.visible=active&&casting==1;let k=(t*(state=='bite'?1.4:.47)+i/3)%1;o.position.copy(float.position);o.position.y=surfaceY+.02;o.scale.setScalar(.12+k*1.25);o.material.opacity=.8*(1-k)})
birds.forEach((b,i)=>{b.position.set(-16+i*1.25+Math.sin(t*.09)*5,4.8+Math.sin(i*4)*.72,-23-i);b.scale.y=1.2*Math.sin(t*4+i)})
const wasClose=eyeView
eyeView=false
if(seated)watch(cam,seated)
else camera(dt,active)
if(!seated&&!flying&&!aboard){
 shopCamera(cam,p)
 if(p.x< -8&&p.z<15){
  const target=p.clone();target.y+=1.35
  const hit=cabins.boomLimit(target,cam.position)
  if(hit<1){
   const length=target.distanceTo(cam.position)
   const available=Math.max(0,length*hit-.13)
   // Stay in eye view through small reversals at the porch or corner.
   if(available<(wasClose?1.95:1.55)){
    eyeView=true
    cam.position.copy(p);cam.position.y+=1.58
    cam.lookAt(p.x-sin(yaw),cam.position.y-Math.tan(pitch-.12),p.z-cos(yaw))
   }else{
    cam.position.lerpVectors(target,cam.position,available/length)
    cam.lookAt(target)
   }
  }
 }
 // Lower the chase camera beneath the elevated screen as it crosses the frame.
 if(Math.abs(cam.position.x)<4.7&&Math.abs(cam.position.z-19)<2){
  const blend=1-T.MathUtils.smoothstep(Math.abs(cam.position.z-19),.55,2)
  const drop=Math.max(0,cam.position.y-3.24)*blend
  if(drop){
   const focus=cam.getWorldDirection(new V()).multiplyScalar(8.6).add(cam.position)
   cam.position.y-=drop
   cam.lookAt(focus)
  }
 }
}
const viewAngle=eyeView?68:cam.aspect<1?61:43
if(cam.fov!==viewAngle){cam.fov=viewAngle;cam.updateProjectionMatrix()}
if(!beast.hp){
 const rise=beast.mode==='dead'?1:T.MathUtils.smoothstep(beast.age,0,1.65)
 const p=boat.position
 cam.position.lerp(new V(p.x+sin(yaw)*8,11,p.z+cos(yaw)*8),rise)
 cam.lookAt(follow.clone().add(new V(0,.96,0)))
}
ambience?.update(p,cam.matrix.elements[0],cam.matrix.elements[2])
if(boatSound&&!muted){
 const d=boat.position.clone().sub(p)
 const distance=aboard?0:d.length()
 const pan=aboard?0:.76*(d.x*cam.matrix.elements[0]+d.z*cam.matrix.elements[2])/Math.max(1,distance)
 boatSound.update(distance,pan,speed,blades.filter(o=>o.wet).length,rowing)
}
if(peers.size){recordPose();movePeers(dt)}
if(Math.abs(cam.position.x-stall.x)<65&&Math.abs(cam.position.z-stall.z)<65)seller.animate(t,dt,man.position)
pakDin.animate(t,dt,man.position)
const startRender=performance.now()
r.render(scene,cam)
viewSize.track(performance.now()-startRender)
sparks.frame(t,trophy.visible?sparkCenter.set(0,-.43,0).applyMatrix4(catchBody.matrixWorld).project(cam):null)
for(const peer of peers.values()){
 const c=peer.catch
 if(!c)continue
 const center=sparkCenter.set(0,-.43,0).applyMatrix4(c.body.matrixWorld)
 const distance=center.distanceTo(cam.position)
 c.sparks.frame(t,center.project(cam),clamp(5/Math.max(1,distance),.22,1),!peer.group.visible)
 if(t-c.start>2.7)clearPeerCatch(peer)
}
}
// The viewer and the hook share the same model. Only prepare a mesh on landing.
const landingFloat=new V(),landingRod=rod.rotation.clone()
const trophy=new T.Group(),catchBody=new T.Group()
scene.add(trophy);trophy.add(catchBody);trophy.visible=false
const lengths=[.46,.69,.94,1.22]
let landed=-1,localMesh
function mountFish(id){
 const vertices=new Map()
 function vertex(v){
  if(!vertices.has(v)){
   const u=Math.max(0,(v.x+.21)/.71)
   vertices.set(v,{base:v,world:new V(),u,screen:null})
  }
  return vertices.get(v)
 }
 const catchFaces=model(id).map(([a,b,c,color])=>[vertex(a),vertex(b),vertex(c),color])
 return {fish:id,catchFaces,catchPoints:Array.from(vertices.values())}
}
function buildCatch(){
 // Fixed-size leader and J hook terminate exactly at the lip.
 const path=[[0,.17],[0,.055],[-.017,.032],[-.014,.01],[0,0],[.022,.012],[.026,.033]]
 for(let i=1;i<path.length;i++)beam(new V(...path[i-1],0),new V(...path[i],0),i===1?.004:.009,i===1?0xeee0be:0xc7b394,trophy)
}
buildCatch()
function hangCatch(tip,clockLocal=clock,angle=yaw,hook=trophy,mesh=catchBody,bobber=float,size=landed,origin=landingFloat){
 const swing=.24*sin(clockLocal*5.2)*Math.exp(-clockLocal*.56)+.045*sin(clockLocal*3)
 const length=.73
 const right=length*sin(swing),down=length*cos(swing)
 hook.position.set(tip.x+right*cos(angle),tip.y-down,tip.z-right*sin(angle))
 const raise=T.MathUtils.smoothstep(clockLocal,0,.56)
 hook.position.lerp(origin,1-raise)
 hook.position.y-=.17*(1-raise)
 hook.rotation.set(0,angle,swing,'YXZ')
 // The float is above the hook on the same taut line.
 bobber.position.set(0,.17,0).applyQuaternion(hook.quaternion).add(hook.position)
 bobber.rotation.copy(hook.rotation)
 mesh.scale.setScalar(lengths[size])
 mesh.rotation.set(0,.39*sin(clockLocal*4),.13*sin(clockLocal*6-.6),'YXZ')

}
const {market:openStall,gear:openGear}=setupInventory(()=>{pauseMouse();reset();showVolume(false)},openAdmin)
const peers=new Map(),colours=['#ffbe57','#73ddcb','#ffa799','#c6b5ff']
const coats=[mats[yellow],...[0x279c92,0xd9543d,0x8d76cf].map(color=>new T.MeshStandardMaterial({color}))]
const coatParts=man.children.filter(o=>o.material===mats[yellow])
let mySeat=0,lastFish=-1,weight=0,total=0
function snapshot(){
 const mode=seated?seated.mode:rowing?2:fight?5:state==='landed'?6:state==='charge'?3:state==='wait'||state==='bite'?4:onFoot?1:0
 return [...man.position,man.rotation.y,mode,boat.rotation.y,rod.rotation.x,...float.position,+aboard,lastFish,weight,total].map(v=>Math.round(v*1000)/1000)
}
const peerActivity=['','Walking','Rowing','Casting','Fishing','Reeling','Landed',...seats.map(()=>'Watching TV')]
function describe(s){
 return s[11]>=0?s[13]+' caught · '+species[s[11]][0]+' '+s[12].toFixed(2)+' kg':peerActivity[s[4]]||(s[10]?'Aboard':'On foot')
}
function newPeer(p){
 const group=new T.Group,body=man.clone(),skiff=boat.clone(),bob=float.clone()
 group.add(body,skiff,bob);scene.add(group)
 for(const o of coatParts)body.children[man.children.indexOf(o)].material=coats[p.seat-1]
 body.position.fromArray(p.state);body.rotation.set(0,p.state[3],0)
 bob.position.fromArray(p.state,7)
 const cord=obj(cyl,0xead8ac,0,0,0,.009,1,.009,group)
 // Clone transforms only. Geometry and materials stay shared across the room.
 const oars=blades.map(pivot=>skiff.children[boat.children.indexOf(pivot)])
 const part=o=>body.children[man.children.indexOf(o)]
 const limbs=arms.map(({a,upper,lower,glove})=>({a,upper:part(upper),lower:part(lower),glove:part(glove)}))
 const lamp=skiffLight.clone()
 lamp.visible=skiff.visible=false
 scene.add(lamp)
 skiff.rotation.set(0,p.state[5],0,'YXZ')
 // Hide the tiny rope coils and fasteners beyond reading distance.
 const details=skiff.children.filter(o=>o.geometry?.type==='TorusGeometry'||(o.geometry===cyl&&o.scale.x<.03))
 const tag=document.createElement('span');tag.className='peer';tag.hidden=true
 tag.style.borderColor=colours[p.seat-1];document.body.append(tag)
 return {packs:backpacks.map(part),walk:walkCycle(legs.map(part)),motion:new Motion(),limbs,lamp,details,phase:0,body,group,skiff,tag,bob,cord,oars,target:new V(),bait:new V()}
}
// Interpolate the hull centre, independent of the switch between the bench and deck.
function hullFrame(frame,i){
 if(!frame[i+10])return frame
 const pose=frame.slice(),z=pose[i+4]===2?.18:-.51
 pose[i]-=sin(pose[i+5])*z
 pose[i+2]-=cos(pose[i+5])*z
 return pose
}
function clearPeerCatch(peer){
 if(!peer.catch)return
 peer.group.remove(peer.catch.hook)
 peer.catch.sparks.dispose()
 peer.catch=null
}
function updatePeerCatch(peer,mode,row){
 const event=peer.pendingCatch
 // Wait for the buffered rod pose. A late packet can skip the entire landed mode.
 if(event&&(mode===6||t-event.at>=.55)){
  peer.pendingCatch=null
  if(peer.group.visible&&!row){
   clearPeerCatch(peer)
   const hook=trophy.clone(),body=hook.children[0],sparks=catchSparks()
   hook.visible=true
   peer.group.add(hook)
   const origin=peer.bob.position.clone()
   if(!peer.bob.visible||origin.distanceTo(peer.body.position)>6)
    origin.copy(peer.body.position).add(new V(0,1,0))
   peer.catch={hook,body,sparks,origin,start:t,size:sizeFor(event.id,event.kg),mesh:mountFish(event.id)}
   sparks.start(tier(event.id),t)
  }
 }
 const c=peer.catch
 if(!c)return null
 if(row||!peer.group.visible){clearPeerCatch(peer);return null}
 c.hook.visible=t-c.start<2
 return c.hook.visible?c:null
}
function session(seat,players){
 for(const plot of cabins.plots){
  const owner=players.find(p=>p.seat===plot.id)
  const style=plot.id===(seat||1)?preference:owner?.cabin||0
  if(plot.style===style)continue
  rebuild(plot,style)
  const p=man.position
  if(!aboard&&!flying&&cabins.plotAt(p.x,p.z)===plot){
   if(cabins.blocked(p.x,p.z))p.set(plot.x+5.5,0,plot.z)
   p.y=(cabins.floorAt(p.x,p.z)??groundY(p.x,p.z))+.01
  }
 }
 if(seat!==mySeat){
  mySeat=seat;lastFish=-1;weight=total=0
  for(const o of coatParts)o.material=coats[(seat||1)-1]
  const x=[0,-1.85,1.85,-3.7][seat-1]
  if(seat>1&&!aboard&&!flying&&state==='idle'&&Math.hypot(man.position.x,man.position.z-7.95)<.5&&clearPath(x,7.95))
   man.position.set(x,(shopFloor(x,7.95)??groundY(x,7.95))+.01,7.95)
 }
 for(const [id,o] of peers)if(!players.some(p=>p.seat===id)){
  clearPeerCatch(o);scene.remove(o.group,o.lamp);o.tag.remove();peers.delete(id)
 }
 for(const p of players)if(p.seat!==seat){
  const o=peers.get(p.seat)||newPeer(p),s=p.state
  peers.set(p.seat,o)
  // Already occupied seats are skipped locally. Break simultaneous claims by room slot.
  if(seated&&s[4]===seated.mode&&p.seat<seat)stand()
  o.beastGoal=p.beast
  wear(o.packs,p.pack??0)
  if(!o.beast||!p.beast)o.beast=p.beast?.slice()
  if(s[11]>=0&&s[13]>0&&(o.s?s[13]>o.s[13]:s[4]===6)){
   o.celebrate=t+4
   o.pendingCatch={id:s[11],kg:s[12],at:t}
  }
  o.motion.push({seen:p.seen,state:hullFrame(s,0),trail:p.trail?.map(f=>hullFrame(f,1))},performance.now());o.s=s
  const suffix=o.celebrate>t||s[4]===6?describe(s):peerActivity[s[4]]
  const label=p.name+(suffix?' · '+suffix:'')
  if(o.tag.textContent!==label)o.tag.textContent=label
 }
}
function movePeers(dt){
 const k=1-Math.exp(-dt*19),now=performance.now()
 for(const peer of peers.values()){
  const {motion,body,skiff,group,cord,bob,oars,target,bait,lamp,limbs,details}=peer
  if(peer.beast)for(let i=0;i<8;i++){
   const v=peer.beast[i],goal=peer.beastGoal[i]
   peer.beast[i]+=k*(i===2?delta(v,goal):goal-v)
  }
  const s=motion.read(now)
  target.fromArray(s);bait.fromArray(s,7)
  const stump=seats[s[4]-7],resting=!!stump
  const row=s[4]===2,pole=body.children[0],boarding=!skiff.visible&&s[10]
  skiff.visible=!!s[10]
  // Keep the 152-part hull out of scene matrix updates while on foot.
  if(skiff.visible&&!skiff.parent)group.add(skiff)
  else if(!skiff.visible&&skiff.parent)group.remove(skiff)
  const pos=skiff.visible?skiff.position:body.position
  const prevX=pos.x,prevZ=pos.z
  const snap=boarding||target.distanceToSquared(pos)>100
  pos.lerp(target,snap?1:1-Math.exp(-dt*30))
  if(resting)faceTV(body,stump)
  else body.rotation.y+=delta(body.rotation.y,s[3])*k
  const dist2=pos.distanceToSquared(cam.position)
  group.visible=dist2<46*46
  lamp.visible=group.visible&&skiff.visible
  const caught=updatePeerCatch(peer,s[4],row)
  if(!group.visible)continue
  const age=caught?t-caught.start:0
  pole.visible=!row&&!resting&&(s[10]||s[4]>1||!cabins.stowed(pos))
  pole.scale.z=(!s[10]&&s[4]<=1)?rodLength(pos):1
  pole.rotation.x+=((caught?.72+.026*sin(age*3):s[6])-pole.rotation.x)*k
  pole.rotation.y+=((caught?-.65:-.29)-pole.rotation.y)*k
  peer.walk(snap?0:pos.x-prevX,snap?0:pos.z-prevZ,body.rotation.y,dt,skiff.visible||resting,row,resting)
  if(skiff.visible){
   skiff.rotation.y+=delta(skiff.rotation.y,s[5])*(boarding?1:k)
   floatHull(skiff)
   for(const detail of details)detail.visible=dist2<16*16
   if(row)peer.phase+=dt*4.3
   poseOars(oars,row,peer.phase,0,1)
   lamp.position.set(-.09,.71,-1.52);skiff.localToWorld(lamp.position)
   body.position.set(0,row?-.33:.11,row?.18:-.51);skiff.localToWorld(body.position)
   if(row)body.rotation.y=skiff.rotation.y
  }
  poseArms(body,limbs,oars,row,resting)
  bob.visible=cord.visible=pole.visible
  if(cord.visible){
   const tip=pole.localToWorld(new V(0,0,-2.65))
   if(caught)hangCatch(tip,age,body.rotation.y,caught.hook,caught.body,bob,caught.size,caught.origin)
   else if(s[4]===4||s[4]===5)bob.position.lerp(bait,k)
   else bob.position.copy(tip).y-=.84
   const v=bob.position.clone().sub(tip)
   cord.position.copy(tip).lerp(bob.position,.5);cord.scale.y=v.length()
   cord.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())
  }
 }
}
const recordPose=setupOnline({tv,restoreSeat(mode){
 const seat=seats.find(s=>s.mode===mode)
 if(seat&&!seated&&!aboard&&!flying&&state==='idle')sit(seat)
},pack:()=>catches.pack,beast:hunter.packet,cabin:()=>preference,snapshot,session,describe,colours,prepare(){pauseMouse();reset();showVolume(false)}})

if(!testingReach&&new URLSearchParams(location.search).has('shop')){
 yaw=heading=man.rotation.y=1.08;pitch=.115
}
function launchSkiff(){
 speed=0;rowing=false;hullContact=false
 aboard=true
 boat.position.set(124,0,-340);boat.rotation.y=yaw=heading=2.35
 man.position.copy(boat.position);follow.copy(boat.position)
 $('walk').querySelector('b').innerHTML='W/S · Row<br>A/D · Steer'
}
if(testingReach){
 prepareBeast();launchSkiff()
 change('idle','Cast into the channel')
}
let last=performance.now()
r.setAnimationLoop(now=>{
 const paused=$('cabinPicker').open||$('lakeTV').open||document.hidden||upright.matches||$('lobby').open||$('screenHelp').open||$('panel').open||$('book').open
 lupar?.pause(muted||paused)
 if(muted||paused)boatSound?.pause()
 if(!paused&&beast.hp&&catches.pending&&state==='idle')$('log').click()
 if($('panel').open&&!crocOpen)previewTick(now)
 if(!paused&&!$('book').open&&viewSize.begin())update(clamp((now-last)/1000,0,.32))
 else if(!document.hidden&&!upright.matches&&r.needsFallback()&&viewSize.begin())r.render()
 last=now
})
function renderer(){
let canvas=document.createElement('canvas'),gpu,c,flightCanvas,lost=false
const display=canvas
try{gpu=createGPU(canvas)}catch(error){console.warn('GPU initialization failed',error)}
function switchCanvas(next){
 canvas.replaceWith(next)
 r.domElement=canvas=next
 r.setSize(w,h)
}
function fallback(){
 lost=false
 if(flightCanvas===canvas){gpu=null;return}
 const old=canvas
 canvas=document.createElement('canvas')
 c=canvas.getContext('2d');gpu=null
 if(old.isConnected){
  old.replaceWith(canvas)
  r.domElement=canvas
  r.setSize(w,h)
 }
}
if(!gpu){canvas=document.createElement('canvas');c=canvas.getContext('2d')}
else canvas.addEventListener('webglcontextlost',()=>{lost=true},{once:true})
let w,h,f,frame,zbuf,pixels,staticFrame,staticDepth,lastKey,water=[]
function rgb(a,b,d){return 0xff000000|(clamp(d,0,255)<<16)|(clamp(b,0,255)<<8)|clamp(a,0,255)}
function project(v){
 v.applyMatrix4(cam.matrixWorldInverse)
 return [w*.5-v.x*f/v.z,h*.5+v.y*f/v.z,-v.z]}
// Anchor to the waterline so dipping the float never moves the hint over the bait.
function positionBiteCue(){
 const [px,py]=waterPoint(float.position.x,0,float.position.z)
 const x=px*innerWidth/w,y=py*innerHeight/h
 const gap=clamp(innerHeight*.035,20,42)
 const flip=x+gap+130>innerWidth
 const left=flip?x-gap:x+gap
 const top=clamp(y-12,innerHeight<500?87:105,innerHeight-45)
 $('biteCue').style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px) translate('+(flip?'-100%':'0')+',-50%)'
}
function triangle(A,B,C,color){
 if(accelerated){gpu.add(A,color);gpu.add(B,color);gpu.add(C,color);return}
 let [x,y,z]=A,dx=B[0]-x,dy=B[1]-y,ex=C[0]-x,ey=C[1]-y
 let det=dx*ey-dy*ex
 if(det>=-.001)return
 let left=Math.max(0,Math.ceil(Math.min(x,B[0],C[0]))),right=Math.min(w-1,Math.floor(Math.max(x,B[0],C[0])))
 let top=Math.max(0,Math.ceil(Math.min(y,B[1],C[1]))),bottom=Math.min(h-1,Math.floor(Math.max(y,B[1],C[1])))
 if(left>right||top>bottom)return
 let u=ey/det,v=-dy/det,iz=1/z,d1=1/B[2]-iz,d2=1/C[2]-iz
 for(let j=top;j<=bottom;j++){
 let a=(left-x)*u-(j-y)*ex/det,b=(left-x)*v+(j-y)*dx/det,k=j*w+left
 for(let i=left;i<=right;i++,k++,a+=u,b+=v){
 if(a<-.0001||b<-.0001||a+b>1.0001)continue
 let depth=iz+a*d1+b*d2
 if(depth>zbuf[k]){zbuf[k]=depth;pixels[k]=color}
 }}
}
// Clip a face against the camera instead of dropping it as one corner passes the lens.
function clipFace(a,b,d,color){
 const polygon=[a,b,d].map(v=>v.clone().applyMatrix4(cam.matrixWorldInverse))
 const points=[],near=-.05
 let prev=polygon[2]
 for(const cur of polygon){
  if((prev.z<=near)!=(cur.z<=near))
   points.push(prev.clone().lerp(cur,(near-prev.z)/(cur.z-prev.z)))
  if(cur.z<=near)points.push(cur)
  prev=cur
 }
 const pts=points.map(v=>[w*.5-v.x*f/v.z,h*.5+v.y*f/v.z,-v.z])
 for(let i=2;i<pts.length;i++)triangle(pts[0],pts[i-1],pts[i],color)
}
let pineDepth,pinePixels
const foreground=[]
function smooth(v){v=clamp(v,0,1);return v*v*(3-2*v)}
function blend(a,b,q){
 const r=(a&255)+((b&255)-(a&255))*q
 const g=((a>>>8)&255)+(((b>>>8)&255)-((a>>>8)&255))*q
 const blue=((a>>>16)&255)+(((b>>>16)&255)-((a>>>16)&255))*q
 return 0xff000000|(blue<<16)|(g<<8)|(r|0)
}
// Combine all foreground branches once so overlapping needles cannot stack opacity.
// Rebuild the candidate list only when crossing a 16m grid boundary.
// Include the entire cell margin and preserve draw order for equal depths.
let nearby=[],cellX,cellZ,cellRange
let accelerated=false
// Index once and query a bounded set of 16m chunks around the camera.
const regions=new Map()
function region(x,z){
 const id=Math.floor(x/16)+','+Math.floor(z/16)
 if(!regions.has(id))regions.set(id,{objects:[],tiles:[],grass:[]})
 return regions.get(id)
}
function indexWorld(){
 world.children.forEach((o,i)=>{o.order=i;region(o.position.x,o.position.z).objects.push(o)})
 landTiles.forEach((tile,i)=>{tile.order=i;region(tile.center.x,tile.center.z).tiles.push(tile)})
 for(const tri of grass)region(tri[0].x,tri[0].z).grass.push(tri)
}
function around(x,z,range){
 if(!regions.size)indexWorld()
 const set=new Set()
 for(let i=Math.floor((x-range)/16);i<=Math.floor((x+range)/16);i++)
 for(let j=Math.floor((z-range)/16);j<=Math.floor((z+range)/16);j++){
  const part=regions.get(i+','+j)
  if(part)set.add(part)
 }
 return set
}
function buildChunk(part){
 const solids=[],plants=[],trees=[]
 function face(out,a,b,d,r,g,blue,flag=1){
  for(const v of [a,b,d])out.push(v.x,v.y,v.z,r,g,blue,flag)
 }
 for(const tile of part.tiles)for(const [a,b,d,r,g,blue] of tile.faces)face(solids,a,b,d,r/255,g/255,blue/255)
 for(const [a,b,d,r,g,blue] of part.grass)face(plants,a,b,d,r/255,g/255,blue/255,0)
 for(const o of part.objects){
  const attr=o.geometry.attributes.position,indices=o.geometry.index?.array
  const {vs,light,base}=bake(o,attr,indices)
  baked.delete(o)
  for(let i=0;i<light.length;i++){
   const k=i*3,l=light[i]
   face(o.isPine||o.isFence?trees:solids,vs[indices?indices[k]:k],vs[indices?indices[k+1]:k+1],vs[indices?indices[k+2]:k+2],base[0]*l,base[1]*l,base[2]*l,o.sellerBone||1)
  }
 }
 return [solids,plants,trees]
}
let activeChunks,chunkX,chunkZ,chunkRange
const frustum=new T.Frustum(),viewProjection=new T.Matrix4()
function startGPU(){
 frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 const x=Math.floor(cam.position.x/16)*16+8,z=Math.floor(cam.position.z/16)*16+8
 if(x!==chunkX||z!==chunkZ||chunkRange!==sight){
  chunkX=x;chunkZ=z;chunkRange=sight
  activeChunks=around(x,z,sight+32)
 }
 const player=project(man.position.clone().add(new V(0,1,0)))
 gpu.begin(cam,f,sight,t,player,flying,mobile.matches?13:22,terrain,field,visibilityMap,new Set([...activeChunks,...cabins.plots.map(p=>p.chunk)]),buildChunk,frustum.planes,seller.pose)
}
let localTiles=[],localGrass=[]

function nearbyObjects(){
 const x=Math.floor(cam.position.x/16)*16+8,z=Math.floor(cam.position.z/16)*16+8
 const range=flying?380:mobile.matches?66:99
 if(x!==cellX||z!==cellZ||range!==cellRange){
  cellX=x;cellZ=z;cellRange=range
  // Release geometry left behind on long boat trips.
  for(const o of nearby)if(Math.abs(o.position.x-x)>range+8||Math.abs(o.position.z-z)>range+8)baked.delete(o)
  if(!cells.size)indexCells()
  localGrass=[]
  for(let i=Math.floor((x-31)/6);i<=Math.floor((x+31)/6);i++)
   for(let j=Math.floor((z-31)/6);j<=Math.floor((z+31)/6);j++){
    const cell=cells.get((i*6+3)*1000+j*6+3)
    if(cell)localGrass.push(cell)
   }
  localGrass.sort((a,b)=>a.order-b.order)
  nearby=[]
  for(const part of around(x,z,range+8))for(const o of part.objects)
   if(Math.abs(o.position.x-x)<=range+8&&Math.abs(o.position.z-z)<=range+8)nearby.push(o)
  nearby.sort((a,b)=>a.order-b.order)
  const radius=Math.ceil(((flying?370:sight)+14)*Math.hypot(1,w/(2*f),h/(2*f))+43)
  localTiles=Array.from(around(x,z,radius)).flatMap(part=>part.tiles).sort((a,b)=>a.order-b.order)
 }
 return nearby
}
function drawForest(){
 foreground.length=0
 const torso=man.position.clone().add(new V(0,1,0))
 const [mx,my,depth]=project(torso)
 for(const o of nearbyObjects()){
  if(o.sellerBone)continue
  if((o.isPine||o.isFence)&&Math.abs(o.position.x-cam.position.x)<18&&Math.abs(o.position.z-cam.position.z)<18){
   const z=-o.position.clone().applyMatrix4(cam.matrixWorldInverse).z
   const radius=Math.max(o.scale.x,o.scale.y*.5)
   if(z+radius*1.5<0)continue
   if(z-radius*1.5<depth+1){foreground.push(o);continue}
  }
  draw(o)
 }
 if(!foreground.length)return
 const base=pixels,baseDepth=zbuf
 pixels=pinePixels;zbuf=pineDepth;zbuf.fill(0)
 for(const o of foreground)draw(o)
 pixels=base;zbuf=baseDepth
 const unit=f/depth
 for(let k=0;k<pineDepth.length;k++){
  const iz=pineDepth[k]
  if(iz<=zbuf[k])continue
  const z=1/iz
  const spread=1+.36*(1-smooth(z/6))
  const dx=(k%w-mx)/(unit*2.5*spread),dy=((k/w|0)-my)/(unit*2.85*spread)
  const cover=1-smooth((Math.sqrt(dx*dx+dy*dy)-.28)/.72)
  const front=smooth((depth+.2-z)/1.3)
  const opacity=(1-.94*cover*front)*(.14+.86*smooth((z-.05)/4.5))
  pixels[k]=opacity>=1?pinePixels[k]:blend(base[k],pinePixels[k],opacity)
  if(opacity>.55)zbuf[k]=iz
 }
}
function farTree(o){
 const p=o.position,size=o.scale.y/.65
 const center=project(p.clone())
 if(center[2]<1||center[2]>sight+10||center[0]<-60||center[0]>w+60||center[1]<-140||center[1]>h+140)return
 const tip=project(new V(p.x,p.y+size*.76,p.z)),r=size*.28
 const base=[[-r,0],[0,r],[r,0],[0,-r]].map(([dx,dz])=>project(new V(p.x+dx,p.y+size*.09,p.z+dz)))
 const fog=mist(center[2])
 for(let i=0;i<4;i++)triangle(tip,base[i],base[(i+1)%4],blend([0xff3b4d21,0xff36411e,0xff465f32,0xff506c38][i],rgb(211,181,165),fog))
}
// Reuse projected points and bake world-space vertices and face lighting
// only for static meshes that reach the camera frustum.
const baked=new WeakMap()
function bake(o,attr,indices){
 const vs=[],pts=[],light=[]
 for(let i=0;i<attr.count;i++){
  vs.push(new V().fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld))
  pts.push([0,0,0])
 }
 for(let k=0;k<(indices?.length||attr.count);k+=3){
  const a=vs[indices?indices[k]:k],b=vs[indices?indices[k+1]:k+1],d=vs[indices?indices[k+2]:k+2]
  const n=b.clone().sub(a).cross(d.clone().sub(a)).normalize()
  light.push(o.stallLight ? .81+.23*n.y+.09*n.x+.042*n.z:o.material.emissive.r?1.55:.68+.34*n.y+.23*n.x-.19*n.z)
 }
 const result={vs,pts,light,base:o.material.color.clone().convertLinearToSRGB().toArray()}
 baked.set(o,result)
 return result
}
const scratchPoint=new V()
function drawCatch({fish,catchPoints,catchFaces},catchBody,clock){
 const pulse=Math.sin(clock*13)*Math.exp(-clock*.42)
 for(const p of catchPoints){
  const {base:v,world,u}=p
  // Rotate the nose from -X to +Y, keeping the lip centred on the hook.
  world.set(lipHeight(fish)-v.y,-(v.x+.518),v.z+.092*u*u*pulse).applyMatrix4(catchBody.matrixWorld)
  p.screen=project(world.clone())
 }
 const n=new V(),edge=new V()
 for(const [a,b,c,col] of catchFaces){
  const A=a.screen,B=b.screen,C=c.screen
  if(Math.min(A[2],B[2],C[2])<.05)continue
  n.subVectors(b.world,a.world).cross(edge.subVectors(c.world,a.world)).normalize()
  if(n.dot(edge.subVectors(cam.position,a.world))<0)n.negate()
  const light=.92+.32*n.y+.16*n.x
  const color=rgb((col>>>16)*light,((col>>8)&255)*light,(col&255)*light)
  if((B[0]-A[0])*(C[1]-A[1])<(B[1]-A[1])*(C[0]-A[0]))triangle(A,B,C,color)
  else triangle(A,C,B,color)
 }
}
function draw(o){
 let geom=o.geometry;if(!geom)return
 let attr=geom.attributes.position,indices=geom.index?.array,vs,pts,base,cache
 if(o.parent===world){
 const far=flying?380:mobile.matches?66:99
 if(Math.abs(o.position.x-cam.position.x)>far||Math.abs(o.position.z-cam.position.z)>far)return
 if(flying&&o.isPine&&o.position.distanceToSquared(cam.position)>3600){
  if(o.geometry===cyl)farTree(o)
  return
 }
 let m=scratchPoint.copy(o.position).applyMatrix4(cam.matrixWorldInverse),r=Math.max(o.scale.x,o.scale.y,o.scale.z)*1.3
 if(-m.z>sight+r||m.z>r||Math.abs(m.x)>-m.z*w/(2*f)+r*2||Math.abs(m.y)>-m.z*h/(2*f)+r*2)return
 cache=baked.get(o)||bake(o,attr,indices)
 vs=cache.vs;pts=cache.pts;base=cache.base
 for(let i=0;i<vs.length;i++){
  const v=scratchPoint.copy(vs[i]),p=pts[i]
  if(o.sellerBone)v.applyMatrix4(seller.pose[o.sellerBone])
  v.applyMatrix4(cam.matrixWorldInverse)
  p[0]=w*.5-v.x*f/v.z;p[1]=h*.5+v.y*f/v.z;p[2]=-v.z
 }
 }else{
 vs=[];pts=[]
 for(let i=0;i<attr.count;i++){
 let v=new V().fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld)
 vs.push(v);pts.push(project(v.clone()))}
 base=o.material.color.clone().convertLinearToSRGB().toArray()
 }
 for(let k=0;k<(indices?.length||attr.count);k+=3){
 let a=indices?indices[k]:k,b=indices?indices[k+1]:k+1,d=indices?indices[k+2]:k+2
 let A=pts[a],B=pts[b],D=pts[d]
 const clip=Math.min(A[2],B[2],D[2])<.05
 if(clip&&Math.max(A[2],B[2],D[2])<.05)continue
 if(!clip&&(B[0]-A[0])*(D[1]-A[1])>(B[1]-A[1])*(D[0]-A[0]))continue
 const z=(A[2]+B[2]+D[2])/3
 let light,fog
 if(cache){light=cache.light[k/3];fog=mist(z)}
 else{
  const n=vs[b].clone().sub(vs[a]).cross(vs[d].clone().sub(vs[a])).normalize()
  light=o.material.emissive.r?1.55:.68+.34*n.y+.23*n.x-.19*n.z
  fog=o.parent===boat||blades.includes(o.parent)||birds.includes(o.parent)?mist(z):0
 }
 let l=255*light*(1-fog)
 const color=rgb(base[0]*l+211*fog,base[1]*l+181*fog,base[2]*l+165*fog)
 if(clip)clipFace(vs[a],vs[b],vs[d],color)
 else triangle(A,B,D,color)
 }}
function glow(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#ff922000');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
let sight=59
function mist(d){
 const start=flying?sight*.53:9
 let k=clamp((d-start)/(sight-start),0,1)
 return k*k*(3-2*k)
}
const cells=new Map()
function indexCells(){for(const list of [grass])for(const tri of list){
 const a=tri[0],x=Math.floor(a.x/6)*6+3,z=Math.floor(a.z/6)*6+3,key=x*1000+z
 if(!cells.has(key))cells.set(key,{x,z,y:groundY(x,z),order:cells.size,tufts:[]})
 const cell=cells.get(key)
 cell.tufts.push(tri)
}
}
let stamp=0
function screenPoint(v){
 if(v.stamp!==stamp){
  const m=cam.matrixWorldInverse.elements,x=v.x,y=v.y,z=v.z
  const d=-(m[2]*x+m[6]*y+m[10]*z+m[14])
  v.screen[0]=w*.5+f*(m[0]*x+m[4]*y+m[8]*z+m[12])/d
  v.screen[1]=h*.5-f*(m[1]*x+m[5]*y+m[9]*z+m[13])/d
  v.screen[2]=d;v.stamp=stamp
 }
 return v.screen
}
function drawClearing(){
 stamp++
 for(const tile of localTiles){
  const c=screenPoint(tile.center),z=c[2]
  if(z< -14||z>sight+14||Math.abs((c[0]-w*.5)*z)>w*.5*z+f*21||Math.abs((c[1]-h*.5)*z)>h*.5*z+f*21)continue
  for(const [a,b,d,r,g,blue] of tile.faces){
   const A=screenPoint(a),B=screenPoint(b),C=screenPoint(d)
   if(Math.max(A[2],B[2],C[2])<=.05)continue
   const haze=mist((A[2]+B[2]+C[2])/3)
   const col=rgb(r+(211-r)*haze,g+(181-g)*haze,blue+(165-blue)*haze)
   if(Math.min(A[2],B[2],C[2])<.05)clipFace(a,b,d,col)
   else triangle(A,B,C,col)
  }
 }
 if(!cells.size)indexCells()
 const grassRange=mobile.matches?13:22
 for(const cell of localGrass){
 const m=new V(cell.x,cell.y,cell.z).applyMatrix4(cam.matrixWorldInverse)
 if(m.z>10||m.z< -(mobile.matches?26:sight+10)||Math.abs(m.x)>-m.z*w/(2*f)+15||Math.abs(m.y)>-m.z*h/(2*f)+15)continue
 for(const [a,b,d,r,g,blue] of cell.tufts){
  if(Math.abs(a.x-cam.position.x)>grassRange||Math.abs(a.z-cam.position.z)>grassRange)continue
  const A=project(a.clone())
  if(A[2]<1||A[0]<-60||A[0]>w+60||A[1]<-30||A[1]>h+160)continue
  const B=project(b.clone()),C=project(d.clone()),col=rgb(r,g,blue)
  triangle(A,B,C,col);triangle(A,C,B,col)
 }
}
}
// Each strip bends from the previous strip, keeping the cloth length constant.
const flagCols=22,flagRows=6,flagPoints=[]
let flagPixels
function drawFlag(){
 if(!emblem.naturalWidth||cam.position.distanceToSquared(mastPosition)>(sight+3)**2)return
 const center=project(mastPosition.clone())
 if(center[2]<-3||center[2]>4&&(center[0]<-4*f/center[2]||center[0]>w+4*f/center[2]))return
 const gust=.29+.12*sin(t*1.6)+.055*cos(t*3.2)
 for(let j=0;j<=flagRows;j++){
  const v=j/flagRows
  let x=mastX-.07,z=mastZ
  for(let i=0;i<=flagCols;i++){
   const u=i/flagCols,phase=u*8.2-t*3.7+v*.68
   const angle=.12+gust*sin(phase)+.16*u*sin(phase*1.9-t*.9)
   if(i){
    x-=2.4/flagCols*cos(angle)
    z+=2.4/flagCols*sin(angle)
   }
   const y=flagTop-v*flagHeight+u*(-.14+.085*sin(phase-.9)+.045*sin(t*1.7))
   const p=project(new V(x,y,z))
   p.push(1-u,v,.89+.16*sin(angle*3))
   flagPoints[j*(flagCols+1)+i]=p
  }
 }
 if(accelerated){gpu.flag(emblem,flagPoints,flagCols,flagRows);return}
 if(!flagPixels){
  const tmp=document.createElement('canvas')
  tmp.width=512;tmp.height=341
  const ctx=tmp.getContext('2d')
  ctx.drawImage(emblem,0,0,512,341)
  flagPixels=ctx.getImageData(0,0,512,341).data
 }
 for(let j=0;j<flagRows;j++)for(let i=0;i<flagCols;i++){
  const a=j*(flagCols+1)+i,b=a+flagCols+1
  flagFace(flagPoints[a],flagPoints[a+1],flagPoints[b])
  flagFace(flagPoints[b],flagPoints[a+1],flagPoints[b+1])
 }
}
let basketPixels
let signPixels
// One transparent, mipmapped image atlas includes the post and lettering.
// Face the viewer around the vertical axis so the numbers never mirror.
let plotPixels
function drawPlotSigns(){
 if(!plotSigns.naturalWidth)return
 for(const {marker,id} of cabins.plots){
  const dx=cam.position.x-marker.x,dz=cam.position.z-marker.z
  const distance=Math.hypot(dx,dz)
  if(distance>Math.min(sight,42)||distance<.15)continue
  const q=[]
  for(let i=0;i<4;i++){
   const u=i%2,v=i>>1,offset=(u-.5)*1.32/distance
   const point=new V(marker.x+dz*offset,marker.y+(1-v)*1.32,marker.z-dx*offset)
   q.push([...project(point),u,(id-1+v)/4,1])
  }
  if(q.some(pt=>pt[2]<.05))continue
  if(accelerated){gpu.flag(plotSigns,q,1,1);continue}
  if(!plotPixels){
   const atlas=document.createElement('canvas')
   atlas.width=512;atlas.height=2048
   const ctx=atlas.getContext('2d')
   ctx.drawImage(plotSigns,0,0)
   plotPixels=ctx.getImageData(0,0,512,2048).data
  }
  flagFace(q[0],q[1],q[2],plotPixels,2047)
  flagFace(q[2],q[1],q[3],plotPixels,2047)
 }
}
function drawShopSign(){
 if(cam.position.distanceToSquared(shopSign[0])>38*38)return
 const q=shopSign.map((p,i)=>[...project(p.clone()),i%2,i>>1,1])
 if(q.some(p=>p[2]<.05))return
 if(accelerated){gpu.flag(signCanvas,q,1,1);return}
 signPixels??=lettering.getImageData(0,0,512,56).data
 flagFace(q[0],q[1],q[2],signPixels,55)
 flagFace(q[2],q[1],q[3],signPixels,55)
}
function drawBasket(){
 if(!basketFish.naturalWidth||cam.position.distanceToSquared(stall.print[0])>28*28)return
 const points=stall.print.map((p,i)=>[...project(p.clone()),i%2,i>>1,1])
 if(accelerated){gpu.flag(basketFish,points,1,1);return}
 if(!basketPixels){
  const tmp=document.createElement('canvas')
  tmp.width=tmp.height=512
  const ctx=tmp.getContext('2d')
  ctx.drawImage(basketFish,0,0)
  basketPixels=ctx.getImageData(0,0,512,512).data
 }
 flagFace(points[0],points[1],points[2],basketPixels,511)
 flagFace(points[2],points[1],points[3],basketPixels,511)
}
function flagFace(a,b,c,tex=flagPixels,maxY=340){
 if(Math.min(a[2],b[2],c[2])<.05)return
 const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex
 if(Math.abs(det)<.0001)return
 const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.max(a[0],b[0],c[0]))
 const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.max(a[1],b[1],c[1]))
 const haze=mist((a[2]+b[2]+c[2])/3)
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  const u=((x-a[0])*ey-(y-a[1])*ex)/det,v=((y-a[1])*dx-(x-a[0])*dy)/det
  if(u<-.0001||v<-.0001||u+v>1.0001)continue
  const A=(1-u-v)/a[2],B=u/b[2],C=v/c[2],d=A+B+C,k=y*w+x
  if(d<=zbuf[k])continue
  const tx=Math.round(511*(A*a[3]+B*b[3]+C*c[3])/d),ty=Math.round(maxY*(A*a[4]+B*b[4]+C*c[4])/d)
  const n=(tx+ty*512)*4,l=(A*a[5]+B*b[5]+C*c[5])/d
  if(tex[n+3]<128)continue
  pixels[k]=blend(rgb(tex[n]*l,tex[n+1]*l,tex[n+2]*l),0xffa5b5d3,haze)
  zbuf[k]=d
 }
}
function waterStroke(a,b,color,alpha){
 if(a[2]<.5||b[2]<.5)return
 if(accelerated){gpu.add(a,color,alpha);gpu.add(b,color,alpha);return}
 const dx=b[0]-a[0],dy=b[1]-a[1],steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)))
 for(let i=0;i<steps;i++){
  const u=i/steps,x=Math.round(a[0]+dx*u),y=Math.round(a[1]+dy*u)
  if(x<0||x>=w||y<0||y>=h)continue
  const k=y*w+x
  if(zbuf[k]<=(1-u)/a[2]+u/b[2]+.0005)pixels[k]=blend(pixels[k],color,alpha)
 }
}
function waterPoint(x,y,z){
 return project(new V(x,y+(accelerated?swell(x,z,t):0),z))
}
function waterRing(x,z,radius,color,alpha){
 let prev=waterPoint(x+radius,.034,z)
 for(let i=1;i<=28;i++){
  const a=i*Math.PI/14,pt=waterPoint(x+radius*cos(a),.034,z+radius*sin(a))
  waterStroke(prev,pt,color,alpha)
  prev=pt
 }
}
// Lay the submerged silhouette on the same water pass as the schools.
function shadowBeast([x,z,a,depth,tilt,bend,gape,kick]){
 const fade=clamp((depth+3)*1.2,0,1)*clamp(-depth+.12,.12,1)
 if(fade<=0||Math.hypot(x-cam.position.x,z-cam.position.z)>36)return
 const dx=cos(a),dz=sin(a)
 function point(u,v){
  v+=.74*sin(u*1.08-3*t)*(u/10)**3
  return waterPoint(x-dx*u+dz*v,.022,z-dz*u-dx*v)
 }
 const count=Math.max(360,Math.min(1400,Math.ceil(h*1.7)))
 for(let i=0;i<count;i++){
  const u=10*i/count
  const width=u<1.8?.25+.22*u:u<5.5?.64+.37*sin((u-1.8)*.85):.76*(10-u)/4.5
  const foot=Math.max(0,1-Math.min(Math.abs(u-2.6),Math.abs(u-5.1))*2.6)*.55
  waterStroke(point(u,-width-foot),point(u,width+foot),0xff211508,(depth< -1.99?.53:.28)*fade)
 }
 if(depth>-1.86){
  for(let i=0;i<3;i++){
   const r=(t*.7+i/3)%1
   waterRing(x-dx*1.2,z-dz*1.2,.45+r*1.7,0xffe5ede2,(1-r)*.6*fade)
  }
 }
}
// Flat-shade the viewer rig directly into the lake's existing depth buffer.
const worldVerts=[new V(),new V(),new V()],screenVerts=[[0,0,0],[0,0,0],[0,0,0]]
const normal=new V(),edge=new V(),viewPoint=new V(),scaleColour=new T.Color()
function beastPart(mesh){
 if(!mesh.geometry)return
 const {position,color}=mesh.geometry.attributes
 let palette=mesh.userData.palette
 if(!palette){
  palette=mesh.userData.palette=new Uint8Array(position.count)
  for(let i=0;i<position.count;i+=3){
   scaleColour.fromBufferAttribute(color,i).convertLinearToSRGB()
   palette[i]=255*scaleColour.r;palette[i+1]=255*scaleColour.g;palette[i+2]=255*scaleColour.b
  }
 }
 for(let i=0;i<position.count;i+=3){
  let high=-100,near=100
  for(let j=0;j<3;j++){
   const v=worldVerts[j].fromBufferAttribute(position,i+j).applyMatrix4(mesh.matrixWorld)
   high=Math.max(high,v.y)
  }
  if(high<-.05)continue
  for(let j=0;j<3;j++){
   const p=screenVerts[j],v=viewPoint.copy(worldVerts[j]).applyMatrix4(cam.matrixWorldInverse)
   p[0]=w*.5-v.x*f/v.z;p[1]=h*.5+v.y*f/v.z;p[2]=-v.z
   near=Math.min(near,-v.z)
  }
  if(near<.08)continue
  const [A,B,C]=screenVerts
  if(Math.max(A[0],B[0],C[0])<0||Math.min(A[0],B[0],C[0])>w||Math.max(A[1],B[1],C[1])<0||Math.min(A[1],B[1],C[1])>h)continue
  const reverse=(B[0]-A[0])*(C[1]-A[1])>(C[0]-A[0])*(B[1]-A[1])
  normal.subVectors(worldVerts[1],worldVerts[0]).cross(edge.subVectors(worldVerts[2],worldVerts[0])).normalize()
  if(reverse)normal.negate()
  const light=.73+.36*normal.y+.19*normal.x-.14*normal.z
  const c=rgb(palette[i]*light,palette[i+1]*light,palette[i+2]*light)
  triangle(A,reverse?C:B,reverse?B:C,c)
 }
}
function paintBeast([x,z,a,depth,tilt,bend,gape,kick]){
 if(!rig||depth< -1.82||Math.hypot(x-cam.position.x,z-cam.position.z)>36)return
 const {root,pose}=rig
 pose(t,.69+.37*kick,gape,kick,bend)
 root.position.set(x-cos(a)*4.95,depth,z-sin(a)*4.95)
 root.rotation.set(0,Math.PI-a,tilt,'YXZ')
 root.updateMatrixWorld()
 root.traverse(beastPart)
}

function drawSchools(){
 if(flying)return
 for(const {x,z,born,until} of schools){
  const center=project(new V(x,0,z)),depth=center[2]
  if(depth<1||center[0]<-2*f/depth||center[0]>w+2*f/depth)continue
  const age=t-born,fade=Math.min(1,age*3,(until-t)/2)*(1-mist(depth))
  const a=age*.95+x,dx=cos(a),dz=sin(a)
  // Tapered body and a flicking tail just below the ripples.
  function point(u,v){return waterPoint(x+dx*u-dz*(v+.3),.014,z+dz*u+dx*(v+.3))}
  for(let j=-10;j<=10;j++){
   const v=j/10,l=Math.sqrt(1-v*v)
   waterStroke(point(-.55*l,.19*v),point(.62*l,.19*v),0xff21190b,fade*.59)
   waterStroke(point(-.43,0),point(-.81,v*.17+.1*sin(8*age)),0xff21190b,fade*.46)
  }
  for(let j=0;j<3;j++){
   const u=(age*.55+j/3)%1
   waterRing(x,z,.24+1.47*u,0xffeffff3,fade*(1-u)*.92)
  }
  for(let j=0;j<7;j++){
   const u=(age*.94+j*.41)%1
   const b=waterPoint(x+.45*sin(j*5),.03+.23*u,z+.48*cos(j*4))
   const radius=Math.max(1,f*(.032+.045*u)/b[2])
   let prev=[b[0]+radius,b[1],b[2]]
   for(let k=1;k<=8;k++){
    const pt=[b[0]+radius*cos(k*Math.PI/4),b[1]+radius*sin(k*Math.PI/4),b[2]]
    waterStroke(prev,pt,0xfffaffef,fade*(1-u*u))
    prev=pt
   }
  }
 }
 if(state==='charge'&&aim){
  const color=aim.target?0xff52ccff:0xfffbf7eb
  waterRing(aim.x,aim.z,.44,color,.96)
  waterRing(aim.x,aim.z,.36,color,.86)
 }
}
function drawWaves(){
 for(const wave of waves){
  const {x,z,a,age,power,ring}=wave
  const fade=power*(1-age/2.7)**2
  if(fade<.012)continue
  for(let s of [-1,1]){
   let prev=null
   for(let j=0;j<=14;j++){
    const u=j/14
    let wx,wz
    if(ring){
     const radius=.09+age*.76
     wx=x+s*radius*sin(u*Math.PI);wz=z+radius*cos(u*Math.PI)
    }else{
     const side=s*(.7+age*(.75+.55*power)+u*.44+.07*sin(5*u+age*4)+.07*sin(wave.z*2+wave.x*3+s))
     const back=(u-.4)*1.15+age*.3
     wx=x+cos(a)*side+sin(a)*back;wz=z-sin(a)*side+cos(a)*back
    }
    if(shore(wx,wz)>-.08){prev=null;continue}
    const pt=waterPoint(wx,.012,wz)
    if(pt[2]<.5){prev=null;continue}
    if(prev&&accelerated){
     const alpha=fade*(ring?.48:.68*sin(u*3.14))*(1-mist(pt[2]))
     for(const p of [prev,pt])gpu.add(p,0xffe2f4fa,alpha)
     if(!ring){
      for(const p of [prev,pt])gpu.add([p[0],p[1]+1,p[2]],0xff442b16,alpha*.52)
      for(const p of [prev,pt])gpu.add([p[0]-s*f*(.045+.085*age)/p[2],p[1],p[2]],0xffebf5fa,alpha*.52)
     }
    }else if(prev){
     const dx=pt[0]-prev[0],dy=pt[1]-prev[1],steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)))
     const alpha=fade*(ring?.48:.68*sin(u*3.14))*(1-mist(pt[2]))
     for(let n=0;n<steps;n++){
      const r=n/steps,i=Math.round(prev[0]+dx*r),j=Math.round(prev[1]+dy*r)
      if(i<0||i>=w||j<1||j>=h-1)continue
      const k=j*w+i,depth=(1-r)/prev[2]+r/pt[2]
      if(zbuf[k]>depth+.0005)continue
      pixels[k]=blend(pixels[k],0xffe2f4fa,alpha)
      if(!ring){
       const gap=Math.round(f*(.045+.085*age)/pt[2])
       if(zbuf[k+w]<=depth+.001)pixels[k+w]=blend(pixels[k+w],0xff442b16,alpha*.52)
       const echo=k-s*gap
       if(i>gap&&i<w-gap&&zbuf[echo]<=depth+.0005)pixels[echo]=blend(pixels[echo],0xffebf5fa,alpha*.52)
      }
     }
    }
    prev=pt
   }
  }
 }
}
// Share a wave sample across a small tile in the software fallback.
// Test against the cached water plane to leave the shore and scenery untouched.
function movingWater(){
 const m=cam.matrixWorld.elements,p=cam.position
 const step=w>1100?5:3
 for(let j=0;j<h;j+=2){
  const up=(h*.5-j)/f,dy=m[5]*up-m[9],d=-p.y/dy
  if(d<0||d>43)continue
  const depth=1/d,below=depth+m[5]/(f*p.y),visibility=1-mist(d)
  const baseX=p.x+(up*m[4]-m[8])*d,baseZ=p.z+(up*m[6]-m[10])*d
  for(let i=0;i<w;i+=step){
   const k=j*w+i
   if(Math.abs(zbuf[k]-depth)>.00001)continue
   const off=(i-w*.5)*d/f,x=baseX+off*m[0],z=baseZ+off*m[2]
   const slope=.43*cos(.52*x+1.22*z-1.62*t)-.21*cos(1.64*x-.74*z-1.94*t)
    +1.65*windAt(x*8.32+z*2.432-t*3.456,z*24.96-x*5.248-t*12.288)
    +.85*windAt(x*17.024-z*6.016+t*4.992,z*51.2+x*23.04-t*19.584)
   const face=smooth((slope-.36)/.58)
   const light=(20*slope+28*face*face)*visibility
   const tint=light>0?0xffedf3f0:0xff251905
   const alpha=light>0?light/185:Math.min(.68,-light/68)
   const end=k+Math.min(step,w-i)
   for(let q=k;q<end;q++){
    if(Math.abs(zbuf[q]-depth)<.00001)pixels[q]=blend(pixels[q],tint,alpha)
    if(Math.abs(zbuf[q+w]-below)<.00001)pixels[q+w]=blend(pixels[q+w],tint,alpha)
   }
  }
 }
}
function landscape(){
 const m=cam.matrixWorld.elements,p=cam.position
 let [sx,sy,sz]=project(sunset.clone().add(p)),horizon=h*.5-f*m[9]/m[5]
 water.length=0
 for(let j=0;j<h;j++){
 let up=(h*.5-j)/f,dy=m[5]*up-m[9],d=-p.y/dy
 const sky=clamp((horizon-j)/(.32*f),0,1)
 const haze=mist(d),v=1-haze,rowLight=clamp((d-5)/25,0,1)
 const reflect=sz>0&&d>3&&d<sight
 const skyRow=dy>=0||d>sight+5
 if(skyRow&&(sz<=0||Math.abs(j-sy)>f/3.5)){
  pixels.fill(rgb(211-106*sky,181-69*sky,165-35*sky),j*w,(j+1)*w)
  zbuf.fill(0,j*w,(j+1)*w)
  continue
 }
 for(let i=0;i<w;i++){
 let k=j*w+i
 if(skyRow){
 let g=Math.sqrt((i-sx)**2+(j-sy)**2)/f
 let light=Math.max(0,1-g*3.5)
 pixels[k]=g<.045?rgb(255,238,173):rgb(211-106*sky+100*light*sky,181-69*sky+49*light*sky,165-35*sky)
 zbuf[k]=0;continue}
 let side=(i-w*.5)/f,dx=side*m[0]+up*m[4]-m[8],dz=side*m[2]+up*m[6]-m[10]
 let x=p.x+dx*d,z=p.z+dz*d
 zbuf[k]=1/d
 let wave=((Math.floor((x+z)*1.7)*109^Math.floor((z-x)*4)*317)&31)*.1-1.5
 let g=flying?clamp(.72+shore(x,z)*.03,.24,.7):rowLight
 pixels[k]=rgb((24+94*g+wave)*v+211*haze,(60+80*g+wave)*v+181*haze,(70+79*g+wave)*v+165*haze)
 if(reflect){
  // Compare the reflected viewing ray with the sun, allowing for small wave slopes.
  const along=-dz+sunset.x*dx,across=dx+sunset.x*dz
  if(along<=0||Math.abs(across)>.16*along)continue
  const az=across/along,el=-dy*1.0676/along-sunset.y
  const lobe=1-az*az*48-el*el*15
  if(lobe<=0||shore(x,z)>=0)continue
  const light=sunlight(x,z)*v*lobe*lobe
  if(light>.005)water.push(k,light,x,z)
 }
 }}
 nearbyObjects()
 drawClearing()
 drawForest()
 staticFrame.set(pixels);staticDepth.set(zbuf)
}
return {domElement:canvas,needsFallback:()=>lost,setSize(a,b){
w=a;h=b
if(canvas.width!==w)canvas.width=w
if(canvas.height!==h)canvas.height=h
lastKey=null;cellRange=null
if(gpu&&canvas===display)return
pineDepth=new Float32Array(w*h);pinePixels=new Uint32Array(w*h);frame=c.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);zbuf=new Float32Array(w*h);staticFrame=new Uint32Array(w*h);staticDepth=new Float32Array(w*h)},
setAnimationLoop(cb){function tick(now){cb(now);requestAnimationFrame(tick)}requestAnimationFrame(tick)},
render(){
 if(lost)fallback()
 cam.updateMatrixWorld();scene.updateMatrixWorld()
 sight=flying?Math.min(370,125+cam.position.y*1.6):mobile.matches?44:59
 // The long-range developer flight camera uses the software terrain LOD.
 if(gpu&&flying&&canvas===display){
  flightCanvas=document.createElement('canvas')
  c=flightCanvas.getContext('2d')
  switchCanvas(flightCanvas)
 }else if(gpu&&!flying&&canvas!==display){
  switchCanvas(display)
  flightCanvas=c=frame=pixels=zbuf=staticFrame=staticDepth=pineDepth=pinePixels=null
 }
 f=h/2/Math.tan(cam.fov*Math.PI/360)
 if(state==='bite')positionBiteCue()
 accelerated=!!gpu&&!flying
 if(accelerated){
  try{startGPU()}catch(error){console.warn('GPU unavailable',error);fallback();accelerated=false}
 }
 if(!accelerated){
 let id=String(flying)+cam.matrixWorld.elements.join()
 if(id!==lastKey){landscape();lastKey=id}
 else{pixels.set(staticFrame);zbuf.set(staticDepth)}
 if(!flying)movingWater()
 for(let n=0;n<water.length;n+=4){
  const k=water[n],x=water[n+2],z=water[n+3]
  const m=cam.matrixWorld.elements
  if(Math.abs(zbuf[k]+(m[5]*(h*.5-(k/w|0))/f-m[9])/cam.position.y)>.00001)continue
  const crest=sin(13*z+3.1*x+t*2.3+sin(x*3+z*1.7))+.58*sin(21*z-1.3*x-t*2.8)+.33*sin(8*x+6*z+t)
  const sparkle=smooth((crest-.35)*1.32)
  pixels[k]=blend(pixels[k],0xff99d9ff,water[n+1]*(.12+.88*sparkle))
 }
 }
 const threats=[]
 const local=hunter.packet()
 if(local)threats.push(local)
 for(const peer of peers.values())if(peer.beast&&Math.hypot(peer.beast[0]-cam.position.x,peer.beast[1]-cam.position.z)<36){
  prepareBeast();threats.push(peer.beast)
 }
 for(const monster of threats)shadowBeast(monster)
 drawSchools()
 drawWaves()
 if(accelerated)gpu.solid()
 for(const monster of threats)paintBeast(monster)
 drawFlag()
 drawBasket()
 drawShopSign()
 drawPlotSigns()
 if(cam.position.z<18.7&&cam.position.distanceToSquared(screenTV.points[0])<50**2){
  const q=screenTV.points.map((p,i)=>[...project(p.clone()),i%2,i>>1,1])
  if(q.every(p=>p[2]>.1)){
   if(accelerated)gpu.flag(screenTV.poster,q,1,1)
   else{
    flagFace(q[0],q[1],q[2],screenTV.pixels,287)
    flagFace(q[2],q[1],q[3],screenTV.pixels,287)
   }
   tv.project(q,w,h)
  }else tv.hide()
 }else tv.hide()
 if(!accelerated){
  for(const part of seller.parts)draw(part)
  for(const plot of cabins.plots)if(Math.hypot(plot.x-cam.position.x,plot.z-cam.position.z)<sight+6)
   for(const piece of plot.chunk.objects)draw(piece)
 }
 const foot=man.position
 if(!seated&&!flying&&!aboard)for(let i=0;i<16;i++){
  const a=i*Math.PI/8,b=(i+1)*Math.PI/8
  const point=q=>{const x=foot.x+.43*cos(q),z=foot.z+.26*sin(q);return project(new V(x,deck(x,z)?.506:groundY(x,z)+.022,z))}
  triangle(project(foot.clone().add(new V(0,.009,0))),point(b),point(a),rgb(45,37,32))
 }
 if(boat.position.distanceTo(cam.position)<sight)boat.traverse(draw)
 for(const {group,body,tag,catch:caught} of peers.values()){
  const [x,y,d]=project(body.position.clone().add(new V(0,2.16,0)))
  tag.hidden=!!seated||!group.visible||d<1||d>32||x<0||x>w||y<0||y>h||body.position.distanceToSquared(man.position)<.22
  if(!tag.hidden){tag.style.left=x*100/w+'%';tag.style.top=y*100/h+'%'}
  if(group.visible&&d>0&&d<sight&&x>-4*f/d&&x<w+4*f/d&&y>-5*f/d&&y<h+5*f/d){
   group.traverseVisible(draw)
   if(caught?.hook.visible)drawCatch(caught.mesh,caught.body,t-caught.start)
  }
 }
 for(let o of [...birds.filter(b=>b.position.distanceTo(cam.position)<55),...(seated||eyeView?[]:[man]),...(!rod.visible||seated||eyeView?[]:[float]),...(trophy.visible?[trophy]:[])])o.traverseVisible(draw)
 if(trophy.visible)drawCatch(localMesh,catchBody,clock)
 if(accelerated){
  gpu.overlay()
  if(rod.visible&&!seated&&!eyeView){
   const a=project(rod.localToWorld(new V(0,0,-2.65))),b=project(float.position.clone())
   if(a[2]>.05&&b[2]>.05){gpu.add(a,0xffceeaff,.68);gpu.add(b,0xffceeaff,.68)}
   for(const o of ripples)if(o.visible){
    const [x,y,z]=project(o.position.clone()),rad=o.scale.x*f/z
    for(let i=0;i<32;i++)for(const j of [i,i+1]){
     const a=j*Math.PI/16
     gpu.add([x+rad*cos(a),y+rad*.23*sin(a),z-.025],0xffc0e7ff,o.material.opacity)
    }
   }
  }
  gpu.flush(true)
  gpu.lights(scene.children.filter(o=>o.isPointLight&&o.visible).map(o=>project(o.position.clone())),f)
  return
 }
 c.putImageData(frame,0,0)
 for(let o of scene.children)if(o.isPointLight&&o.visible){let [x,y,z]=project(o.position.clone());if(z>1&&z<45&&x>0&&x<w&&y>0&&y<h&&zbuf[(y|0)*w+(x|0)]<1/(z-.4))glow(x,y,f*.87/z,'#ffae43bb')}
 if(!rod.visible||seated||eyeView)return
 let [a,b]=[rod.localToWorld(new V(0,0,-2.65)),float.position.clone()].map(project)
 // Depth-test the fishing line too, including when the rod points into a pine.
 const steps=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])))
 c.strokeStyle='#ffeacead';c.lineWidth=1;c.beginPath()
 let visible=false
 for(let i=0;i<=steps;i++){
  const q=i/steps,x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q
  if(x<0||x>=w||y<0||y>=h||zbuf[(y|0)*w+(x|0)]>(1-q)/a[2]+q/b[2]+.0005){visible=false;continue}
  if(visible)c.lineTo(x,y);else c.moveTo(x,y)
  visible=true
 }
 c.stroke()
 for(let o of ripples)if(o.visible){let [x,y,z]=project(o.position.clone()),rad=o.scale.x*f/z;c.strokeStyle='rgba(255,231,192,'+o.material.opacity+')';c.beginPath();c.ellipse(x,y,rad,rad*.23,0,0,7);c.stroke()}
}}
}
