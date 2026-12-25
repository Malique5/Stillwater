import * as T from './t.js'
const V=T.Vector3
// Local +Z faces the path. All dimensions are metres, measured from porch level.
const x=-6.35,z=6.4,angle=1.21,c=Math.cos(angle),s=Math.sin(angle)
export const shop={x,z,floor:1.85,width:5,depth:3.5,counter:1.04,clearance:2.4}
export function local(X,Z){return [(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c]}
export function point(u,y,v){return new V(x+u*c+v*s,shop.floor+y,z-u*s+v*c)}
export function apron(X,Z){
 if(Math.abs(X-x)>5||Math.abs(Z-z)>5)return 0
 const [u,v]=local(X,Z)
 return Math.max(0,Math.min(1,3.9-Math.abs(u),3.25+v,4-v))
}
export function shopPath(X,Z){
 return X<0&&X> -4.6&&Math.abs(Z-(8.27+.12*X))<1.08
}
export function shopFloor(X,Z){
 const [u,v]=local(X,Z)
 if(Math.abs(u)<=2.5&&Math.abs(v)<=1.75)return shop.floor
 if(Math.abs(u)<=1.36&&v>1.75&&v<=2.51)return shop.floor-(v<=2.13?.15:.30)
 return null
}
export function shopBlocked(X,Z){
 if(Math.abs(X-x)>4||Math.abs(Z-z)>4)return false
 const [u,v]=local(X,Z),a=Math.abs(u)
 // Walk up the steps and onto the porch, stopping at the customer side.
 return (a<2.75&&v> -2.01&&v<(a>1.36?1.99:.91))
}
export function rodLength(p){
 if(Math.abs(p.x-x)>6||Math.abs(p.z-z)>6)return 1
 const [u,v]=local(p.x,p.z)
 const d=Math.max(Math.abs(u)-2.5,v-.65,-v-1.75)
 return Math.min(1,Math.max(.24,d/3.1))
}
// Shorten the camera boom where it crosses the building.
export function shopCamera(cam,p){
 if(Math.abs(p.x-x)>14||Math.abs(p.z-z)>14)return
 const [u,v]=local(p.x,p.z),[a,b]=local(cam.position.x,cam.position.z)
 let near=0,far=1
 for(const [start,delta,lo,hi] of [[u,a-u,-2.54,2.54],[v,b-v,-1.84,.67],[p.y+1.25,cam.position.y-p.y-1.25,1.48,6.18]]){
  if(Math.abs(delta)<1e-6){if(start<lo||start>hi)return;continue}
  const l=(lo-start)/delta,r=(hi-start)/delta
  near=Math.max(near,Math.min(l,r));far=Math.min(far,Math.max(l,r))
  if(far<=near)return
 }
 const target=new V(p.x,p.y+1.25,p.z)
 cam.position.lerp(target,1-Math.max(.025,near-.024))
 cam.lookAt(target)
}
export function buildShop({obj,box,cyl,beam,scene,world}){
 const group=new T.Group()
 group.position.set(x,shop.floor,z);group.rotation.y=angle
 const wood=0x79452b,dark=0x482819,rim=0xb5773a,metal=0x28231f
 const block=(color,u,y,v,w,h,d)=>obj(box,color,u,y,v,w,h,d,group)
 const stick=(a,b,r,color)=>beam(new V(...a),new V(...b),r,color,group)
 const boards=[0x895134,0x78442b,0x854d31,0x945a37]
 const glow=(o)=>{o.material.emissive.set(0xffa53a);return o}
 // Joists, floorboards and stairs.
 block(dark,0,-.13,0,5,.18,3.5)
 for(let i=0;i<14;i++)block([0xb4784d,0xa56944,0xac7049][i%3],0,-.035,-1.625+i*.25,5,.07,.244)
 for(let i=1;i<=2;i++)block(i===1?0xa96841:0xb47b4e,0,-.15*i-.096,1.56+i*.38,2.72,.192,.388)
 for(const side of [-1,1]){
  for(const v of [-1.54,0,1.48])block(dark,2.24*side,-.35,v,.24,.49,.24)
  for(const v of [-1.56,.33,1.39]){
   block(wood,side*2.23,1.39,v,.18,2.78,.18)
   block(dark,side*2.23,.155,v,.26,.31,.26)
  }
  for(let j=0;j<10;j++)block(boards[j%4],side*2.27,.135+.27*j,-.62,.09,.264,2.02)
  block(rim,side*2.21,2.45,1.04,.13,.13,.96).rotation.x=-.74
 }
 for(let i=0;i<10;i++)block(boards[(i+2)%4],0,.135+i*.27,-1.6,4.43,.264,.11)
 block(dark,0,2.69,0,4.65,.16,3.24)
 // Open counter with recessed shelves.
 block(dark,0,.48,.29,3.12,.96,.54)
 for(let j=0;j<13;j++)block(boards[j%4],(j-6)*.237,.49,.578,.23,.88,.055)
 block(0xc48a53,0,.984,.32,3.32,.112,.765)
 block(dark,0,.09,.595,3.16,.13,.07)
 for(let i=0;i<3;i++){
  const y=.8+.48*i
  block(rim,0,y,-1.29,3.97,.068,.54)
  for(let j=0;j<6;j++){
   if((j+2*i)%5===1)continue
   const h=.21+.065*((j+i)%3),a=(j-2.5)*.6
   block([0xd49856,0x935732,0xb87942,0x52665a][(i+j)%4],a,y+.034+h/2,-1.28,.53,h,.37)
   block(0xd69a58,a,y+.04+h,-1.28,.55,.046,.39)
  }
 }
 // Gables, corrugated metal and ochre rake boards.
 const slope=Math.atan(1.57/2.74),span=Math.hypot(1.57,2.74)
 const gable=new T.Shape()
 gable.moveTo(-2.63,0);gable.lineTo(2.63,0);gable.lineTo(0,1.51);gable.closePath()
 for(const side of [-1,1]){
  obj(new T.ExtrudeGeometry(gable,{depth:.08,bevelEnabled:false}),wood,0,2.71,side*1.46-.04,1,1,1,group)
  for(let j=0;j<7;j++)block(boards[j%4],0,2.81+.187*j,side*1.555,4.62-.65*j,.19,.115)
  block(0x1b4443,side*1.37,3.5,0,span,.13,4.18).rotation.z=-side*slope
  for(let j=0;j<15;j++)block(0x326462,side*1.37,3.591,(j-7)*.28,span,.074,.056).rotation.z=-side*slope
  for(const end of [-1,1])block(0xde963e,side*1.37,3.51,end*2.107,span+.08,.17,.105).rotation.z=-side*slope
  block(rim,side*2.72,2.68,0,.115,.16,4.23)
 }
 block(0xca8837,0,4.334,0,.2,.18,4.34)
 block(dark,0,2.675,1.64,4.56,.55,.18)
 // A cutout fish and painted sign, both fixed to the timber.
 const shape=new T.Shape()
 shape.moveTo(-.53,0)
 for(const [u,v] of [[-.27,-.18],[.07,-.18],[.3,-.055],[.51,-.19],[.51,.19],[.3,.055],[.07,.18],[-.27,.18]])shape.lineTo(u,v)
 shape.closePath()
 obj(new T.ExtrudeGeometry(shape,{depth:.06,bevelEnabled:false}),0xffdb85,0,3.42,1.635,1,1,1,group)
 block(dark,-.26,3.45,1.7,.057,.058,.02)
 const print=[[-2.21,2.91],[2.21,2.91],[-2.21,2.44],[2.21,2.44]].map(([u,y])=>point(u,y,1.742))
 for(const side of [-1,1]){
  const u=side*1.93
  block(metal,u,2.28,1.61,.034,.25,.034)
  for(const y of [1.91,2.21])block(metal,u,y,1.61,.28,.052,.26)
  glow(block(0xffbf51,u,2.06,1.61,.203,.27,.2))
  for(const k of [-1,1])block(metal,u+.108*k,2.06,1.71,.019,.29,.02)
  const lamp=new T.PointLight(0xffab49,3,2)
  lamp.position.copy(point(u,2.06,1.74));scene.add(lamp)
 }
 // Rod rack, cork floats and woven creel.
 for(const y of [.1,.69])block(rim,-1.85,y,.88,.57,.1,.26)
 for(let j=-1;j<=1;j++){
  const a=-1.85+j*.155,h=2.08-.12*Math.abs(j)
  stick([a,.08,.89],[a-.12,h,.72],.025,metal)
  for(const f of [.32,.76,.94])stick([a-.12*f,h*f,.89-.17*f],[a-.12*f,h*f+.05,.89-.17*f],.029,0xedb44f)
  const u=1.46+j*.23,y=1.98+.13*j
  stick([u,y,.49],[u,2.7,.49],.008,0xefd89a)
  for(const k of [-1,1])obj(new T.CylinderGeometry(k===1?.035:.10,k===1?.10:.035,.17,8),k===1?0xee4930:0xffe7b4,u,y+k*.085,.49,1,1,1,group)
 }
 obj(cyl,0x955126,1.85,.315,.84,.28,.63,.28,group)
 for(let i=0;i<6;i++)obj(cyl,0xcb8e46,1.85,.08+i*.109,.84,.297,.038,.297,group)
 obj(cyl,dark,1.85,.636,.84,.243,.018,.243,group)
 group.updateMatrixWorld(true)
 for(const mesh of [...group.children]){
  world.attach(mesh)
  if(!mesh.material.emissive.r)mesh.stallLight=true
 }
 return print
}
