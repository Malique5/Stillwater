import * as T from './t.js'
import {point,local} from './shop.js'
const V=T.Vector3,M=T.Matrix4
export function addPakDin({world,obj,beam,cyl,rock,seller}){
 const root=new T.Group(),offset=-.54
 root.position.copy(point(offset,0,0))
 const front=point(offset,0,1).sub(root.position)
 root.rotation.y=Math.atan2(front.x,front.z)
 const ivory=0xfff5e6,skin=0xd98a50,hair=0xada498,silver=0xe1d8c8,ink=0x371d16
 let bone=0
 function part(o){o.stallLight=true;if(bone)o.sellerBone=bone;return o}
 const blob=(col,x,y,z,w,h,d)=>part(obj(rock,col,x,y,z,w,h,d,root))
 const rod=(col,a,b,r)=>part(beam(new V(...a),new V(...b),r,col,root))
 function mesh(col,pts){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3))
  return part(obj(g,col,0,0,0,1,1,1,root))
 }
 // Octagonal sections with a flat front for the face and a folded fabric silhouette.
 function shape(col,rows){
  const pts=[],rings=rows.map(([y,w,d,z])=>[[-.46,1],[.46,1],[1,.44],[1,-.44],[.46,-1],[-.46,-1],[-1,-.44],[-1,.44]].map(([u,v])=>[u*w,y,z+d*v]))
  for(let i=0;i<8;i++){
   const j=(i+1)%8
   for(let k=1;k<rings.length;k++){
    const a=rings[k-1],b=rings[k]
    pts.push(a[i],a[j],b[j],a[i],b[j],b[i])
   }
   for(const k of [0,rows.length-1]){
    const [y,,,z]=rows[k],a=rings[k]
    pts.push([0,y,z],a[k?i:j],a[k?j:i])
   }
  }
  mesh(col,pts)
 }
 for(const s of [-1,1]){
  blob(0x533525,s*.119,.033,-.188,.093,.038,.16)
  blob(skin,s*.119,.078,-.19,.076,.104,.135)
  blob(0x74412a,s*.119,.092,-.134,.083,.05,.071)
 }
 const cloth=y=>[y,.237-.038*y,.173-.023*y,-.207]
 const ys=[.134,.213,.226,.398,.411,.584,.597,.77,.784,.872]
 for(let i=1;i<ys.length;i++)shape(i%2===0?0xcb9c42:i%4===1?0x214342:0x192f42,[cloth(ys[i-1]),cloth(ys[i])])
 for(const s of [-1,1])rod(0xd0a54c,[s*.091,.134,-.036],[s*.079,.86,-.053],.007)
 shape(0x374b35,[[.82,.214,.165,-.21],[.89,.209,.163,-.21]])
 shape(ivory,[[.855,.19,.151,-.21],[.928,.24,.204,-.215],[1.06,.238,.202,-.216],[1.235,.218,.151,-.167],[1.304,.175,.113,-.148],[1.324,.097,.097,-.14]])
 blob(skin,0,1.332,-.125,.101,.111,.094)
 for(const s of [-1,1]){
  rod(ivory,[s*.154,1.235,-.16],[s*.256,1.17,-.038],.102)
  rod(skin,[s*.251,1.178,-.045],[s*.278,1.106,.086],.065)
  blob(skin,s*.278,1.106,.086,.066,.064,.067)
 }
 bone=7
 rod(skin,[.278,1.106,.086],[.074,1.111,.273],.059)
 blob(skin,.052,1.111,.292,.082,.066,.069)
 blob(skin,.045,1.15,.26,.054,.033,.035)
 bone=5
 shape(skin,[[1.356,.081,.094,-.072],[1.402,.136,.128,-.075],[1.498,.154,.142,-.081],[1.611,.14,.134,-.092],[1.643,.111,.108,-.092]])
 blob(hair,0,1.516,-.159,.161,.165,.119)
 shape(ivory,[[1.575,.164,.165,-.105],[1.648,.153,.153,-.105],[1.696,.112,.111,-.105],[1.70,.074,.075,-.105]])
 for(const s of [-1,1]){
  blob(skin,s*.153,1.461,-.085,.036,.05,.032)
  blob(hair,s*.141,1.531,-.074,.023,.061,.052)
  rod(0x94887b,[s*.027,1.547,.063],[s*.086,1.538,.048],.014)
  const line=(col,a,b,r)=>rod(col,[s*a[0],...a.slice(1)],[s*b[0],...b.slice(1)],r)
  line(ink,[.031,1.493,.064],[.05,1.507,.065],.007)
  line(ink,[.05,1.507,.065],[.063,1.506,.065],.007)
  line(ink,[.063,1.506,.065],[.078,1.494,.056],.007)
  line(ink,[0,1.407,.059],[.036,1.414,.06],.007)
  line(ink,[.036,1.414,.06],[.061,1.433,.06],.006)
  blob(silver,s*.039,1.44,.077,.052,.019,.025).rotation.z=-s*.15
 }
 blob(skin,0,1.469,.065,.037,.032,.039)
 shape(silver,[[1.334,.012,.012,.047],[1.374,.033,.024,.048],[1.39,.024,.015,.048]])
 bone=6
 rod(skin,[-.278,1.106,.086],[-.176,1.114,.323],.057)
 blob(skin,-.158,1.115,.357,.069,.069,.079)
 blob(skin,-.116,1.149,.36,.033,.043,.044)
 rod(ink,[-.154,1.155,.371],[-.154,1.314,.371],.007)
 for(const [y,c] of [[1.216,0xffebbb],[1.261,0xf24b24]])part(obj(cyl,c,-.154,y,.371,.033,.045,.033,root))
 root.updateMatrixWorld(true)
 const base=root.matrixWorld.clone(),inv=base.clone().invert()
 const parts=[...root.children]
 for(const m of parts){world.attach(m);if(m.sellerBone)seller.parts.push(m)}
 const head=new M(),hand=new M(),free=new M()
 seller.pose.push(head,hand,free)
 const pivot=(out,x,y,z)=>out.setPosition(x,y,z).multiply(new M().makeTranslation(-x,-y,-z)).premultiply(base).multiply(inv)
 let yaw=0,greet=0,near=false
 const wave=x=>Math.sin(Math.PI*Math.min(1,Math.max(0,x)))**2
 function animate(t,dt,p){
  if(p.distanceToSquared(root.position)>45*45)return
  const [u,v]=local(p.x,p.z),distance=Math.hypot(u-offset,v)
  if(!near&&v>0&&distance<3){near=true;greet=1}
  if(distance>4||v<0)near=false
  greet=Math.max(0,greet-dt)
  const phase=t%17,inspect=wave((phase-4)/4),chin=wave((phase-12)/2.7)
  const target=near?T.MathUtils.clamp(Math.atan2(u-offset,v),-.62,.62):.13*Math.sin(.52*t)
  yaw+=(target-yaw)*(1-Math.exp(-4*dt))
  head.makeRotationFromEuler(new T.Euler(.046*Math.sin(t*1.7)+.22*wave(greet)+.32*inspect,yaw*(1-inspect)-.44*inspect,.06*Math.cos(t)+.085*chin,'YXZ'))
  pivot(head,0,1.35,-.108)
  hand.makeRotationFromEuler(new T.Euler(-1.03*inspect,-.52*inspect,0,'YXZ'))
  pivot(hand,-.278,1.106,.086)
  free.makeRotationFromEuler(new T.Euler(-1.39*chin,-.13*chin,-.14*chin+.028*chin*Math.sin(t*13),"YXZ"))
  pivot(free,.278,1.106,.086)
 }
 return {animate,parts,head,hand,free}
}
