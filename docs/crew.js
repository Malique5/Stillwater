import * as T from './t.js'
// Standalone study using the lake's angler and skiff geometry.
export function crew(scene){
const V=T.Vector3
const box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,8),cone=new T.ConeGeometry(1,1,7),rock=new T.DodecahedronGeometry(),mats={},world=new T.Group
// Static scenery stays separate from the animated scene graph.
function obj(g,c,x,y,z,a,b,h,parent=world){
let o=new T.Mesh(g,mats[c]??=new T.MeshStandardMaterial({color:c,flatShading:true}));o.position.set(x,y,z);o.scale.set(a,b,h);parent.add(o);return o}
function beam(a,b,width,c,parent=world){let v=b.clone().sub(a),mid=a.clone().lerp(b,.5),o=obj(cyl,c,...mid,width,v.length(),width,parent);o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o}
const man=new T.Group,rod=new T.Group
scene.add(man);man.add(rod);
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
obj(box,0x47372c,0,1.07,.29,.45,.48,.23,man)
obj(box,0x735339,0,1.22,.326,.49,.2,.25,man)
for(let x of [-.15,.15])obj(box,0x241e19,x,1.06,.46,.046,.41,.03,man)
rod.position.set(.23,1.16,-.45)
beam(new V(0,0,.29),new V(0,0,-2.65),.023,0x271a12,rod)
for(let z of [-.6,-1.2,-1.8,-2.4])obj(box,0xe2b776,0,0,z,.045,.045,.068,rod)
obj(cyl,shoe,0,-.088,0,.11,.1,.11,rod).rotation.z=1.57
let float=new T.Group;scene.add(float)
obj(rock,0xff3322,0,.09,0,.1,.155,.1,float).material.emissive.set(0xbb2200)
obj(cyl,0xffedcc,0,.02,0,.106,.09,.106,float)
const boat=new T.Group, blades=[], skiffLight=new T.PointLight(0xffac42,3,3)
scene.add(boat,skiffLight)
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

boat.add(man)
return {boat,man,rod,blades, bob:float}
}
