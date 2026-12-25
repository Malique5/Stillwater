import * as T from './t.js'
export const stall={x:3.4,z:6.2,y:1.22,angle:-.70,scale:.77}
export function nearMat(x,z){return Math.hypot(x-stall.x,z-stall.z)<1.95}
export function addPeddler({world,obj,beam,box,cyl,rock,obstacles}){
 const root=new T.Group,V=T.Vector3
 root.scale.setScalar(stall.scale)
 root.position.set(stall.x,stall.y,stall.z);root.rotation.y=stall.angle
 const piece=(g,c,x,y,z,w,h,d)=>obj(g,c,x,y,z,w,h,d,root)
 const brick=(...v)=>piece(box,...v),oval=(...v)=>piece(rock,...v)
 const tube=(a,b,r,c)=>beam(new V(...a),new V(...b),r,c,root)
 const disk=(color,x,y,z,r,h)=>piece(cyl,color,x,y,z,r,h,r)
 const taper=(c,x,y,z,top,bottom,h)=>piece(new T.CylinderGeometry(top,bottom,h,12),c,x,y,z,1,1,1)
 const ring=(c,x,y,z,r,width)=>{const m=piece(new T.TorusGeometry(r,width,4,16),c,x,y,z,1,1,1);m.rotation.x=Math.PI/2;return m}
 const skin=0xffaf71,hair=0x412326,linen=0xf3cf9e,blue=0x48466b,pants=0x7b493c,red=0xb94733,reed=0xe6ad55
 // Woven mat with a double red border.
 brick(0xcd924d,0,.012,.14,2.64,.04,1.72)
 for(let i=-12;i<=12;i++)brick(i%2?0xf1c17a:0xe9b568,i*.103,.034,.14,.102,.012,1.67)
 for(const s of [-1,1]){
  brick(red,0,.043,.14+s*.72,2.54,.009,.042)
  brick(red,s*1.18,.043,.14,.042,.009,1.6)
 }
 // Horizontal cross sections give the garments and head continuous silhouettes.
 function surface(color,rows){
  const points=[]
  for(let j=1;j<rows.length;j++)for(let i=1;i<rows[j].length;i++){
   const a=rows[j-1][i-1],b=rows[j-1][i],c=rows[j][i],d=rows[j][i-1]
   points.push(a,b,d,b,c,d)
  }
  return piece(new T.BufferGeometry().setFromPoints(points),color,0,0,0,1,1,1)
 }
 function profile(color,levels,n=16){
  return surface(color,levels.map(([y,w,d,z=0,x=0])=>Array.from({length:n+1},(_,i)=>{
   const a=i*2*Math.PI/n
   return new V(x+w*Math.sin(a),y,z+d*Math.cos(a))
  })))
 }
 function limb(a,b,start,end,color){
  const v=new V(...b).sub(new V(...a)),p=new V(...a).lerp(new V(...b),.5)
  const mesh=piece(new T.CylinderGeometry(end,start,v.length(),10),color,...p,1,1,1)
  mesh.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())
 }
 function cloth(c,x,y,z,w,h,d,a=0){
  const m=brick(c,x,y,z,w,h,d);m.rotation.z=a;return m
 }
 const fold=0xb88761,navy=0x29283f
 disk(0x93613c,0,.05,.227,.719,.008).scale.z=.49
 // Raised right knee, folded left leg and leather sandals.
 oval(pants,0,.25,0,.453,.24,.368)
 limb([-.15,.255,.03],[-.348,.562,.383],.19,.163,pants)
 oval(pants,-.348,.562,.383,.168,.164,.176)
 limb([-.35,.57,.4],[-.326,.425,.514],.165,.149,pants)
 limb([-.325,.447,.506],[-.245,.15,.687],.112,.076,skin)
 limb([.128,.25,.042],[.507,.226,.33],.189,.145,pants)
 oval(pants,.51,.223,.335,.147,.149,.149)
 limb([.513,.23,.334],[.292,.185,.505],.147,.131,pants)
 limb([.305,.18,.499],[-.054,.145,.553],.098,.071,skin)
 for(const [x,z,a] of [[-.243,.742,.05],[-.111,.537,-1.47]]){
  oval(hair,x,.083,z,.128,.047,.181).rotation.y=a
  oval(skin,x,.134,z,.11,.074,.156).rotation.y=a
  oval(0x643829,x,.173,z,.117,.059,.052).rotation.y=a
 }
 const chest=root.children.length
 profile(linen,[[.39,.317,.215],[.48,.363,.244],[.7,.354,.251],[.883,.412,.21],[.967,.271,.164],[.998,.139,.137]])
 profile(skin,[[.748,.01,.01,.252],[.898,.129,.045,.192],[.974,.154,.151,.04],[1.168,.139,.139,.026]])
 for(const s of [-1,1]){
  // Wrapped indigo vest with an open front and a folded linen collar.
  const jacket=[[.431,.377,.281,.31],[.65,.392,.282,.34],[.86,.431,.25,.37],[.943,.336,.197,.533],[.98,.234,.166,.67]]
  surface(blue,jacket.map(([y,w,d,start])=>Array.from({length:12},(_,i)=>{
   const a=start+(Math.PI-start)*(s>0?i:11-i)/11
   return new V(s*w*Math.sin(a),y,d*Math.cos(a))
  })))
  limb([s*.019,.739,.248],[s*.138,.969,.164],.022,.038,0xffdda5)
  limb([s*.126,.448,.252],[s*.194,.89,.218],.016,.02,navy)
 }
 profile(red,[[.359,.346,.259],[.394,.383,.274],[.446,.376,.272],[.466,.352,.25]])
 oval(0x8c3030,.066,.419,.267,.084,.066,.061)
 cloth(red,.033,.311,.32,.088,.202,.042,-.21)
 cloth(0x96352d,.134,.32,.314,.07,.188,.045,.29)
 // Rolled sleeves, a resting forearm and relaxed, tapered hands.
 function sleeve(shoulder,elbow){
  oval(linen,...shoulder,.146,.14,.151)
  limb(shoulder,elbow,.144,.133,linen)
  const v=new V(...elbow).sub(new V(...shoulder)).normalize()
  const at=d=>new V(...elbow).addScaledVector(v,d).toArray()
  limb(at(-.059),at(.014),.156,.155,0xffdaaa)
  limb(at(.014),at(.03),.148,.143,fold)
 }
 sleeve([-.342,.85,.012],[-.513,.785,.302])
 sleeve([.342,.853,.003],[.488,.578,.187])
 limb([-.512,.78,.3],[-.09,.743,.529],.107,.068,skin)
 oval(skin,-.099,.735,.522,.078,.072,.071)
 limb([.487,.58,.19],[.259,.338,.526],.106,.068,skin)
 function hand(x,y,z,s){
  oval(skin,x,y,z,.087,.112,.067)
  for(let i=0;i<4;i++){
   const u=x+(i-1.5)*.037
   const end=y-.142+.014*Math.abs(i-1.4)
   limb([u,y-.032,z+.027],[u+s*.014,end,z+.048],.024,.017,skin)
   oval(skin,u+s*.014,end,z+.048,.017,.019,.018)
  }
  limb([x+s*.052,y+.017,z+.018],[x+s*.09,y-.066,z+.059],.035,.023,skin)
 }
 hand(-.066,.676,.548,-1)
 hand(.253,.295,.554,1)
 // Towel draped over the shoulder, curving forward over the vest.
 const towel=[[.582,.226,.309],[.616,.232,.307],[.637,.236,.305],[.656,.239,.303],[.669,.24,.302],[.86,.266,.257],[.983,.279,.192],[1.015,.275,.036],[.96,.28,-.123],[.744,.279,-.233]]
 const strip=([y,x,z])=>[-1,-.5,0,.46,1].map((k,i)=>new V(x+.091*k,y-.012*k,z+[0,.013,.005,.019,0][i]))
 for(let i=1;i<towel.length;i++)surface(i===2||i===4?0xc76548:0xffdfae,[strip(towel[i-1]),strip(towel[i])])
 // Sculpt the face in a tilted local frame. Features follow the cheek surface.
 const first=root.children.length
 const face=[[.995,.079,.112,.062],[1.034,.155,.174,.07],[1.108,.224,.222,.067],[1.218,.264,.247,.065],[1.316,.267,.25,.058],[1.438,.248,.236,.045],[1.512,.183,.171,.036],[1.54,.016,.024,.026]]
 profile(skin,face,20)
 function cheek(x,y,extra=0){
  const i=face.findIndex(r=>r[0]>=y),a=face[i-1],b=face[i],f=(y-a[0])/(b[0]-a[0])
  const mix=k=>a[k]+f*(b[k]-a[k])
  return new V(x,y,mix(3)+mix(2)*Math.sqrt(Math.max(0,1-(x/mix(1))**2))+extra)
 }
 function mark(color,path,depth=.008){
  const line=path.slice().sort((a,b)=>a[0]-b[0])
  const eyeStart=root.children.length
  surface(color,[-1,1].map(s=>line.map(([x,y,w])=>cheek(x,y+s*w,depth))))
  if(color===0x321920)root.children[eyeStart].sellerBone=4
 }
 profile(hair,[[1.066,.136,.118,-.071],[1.182,.252,.194,-.063],[1.37,.293,.232,-.031],[1.488,.253,.243,.02],[1.555,.151,.169,.04]])
 for(const s of [-1,1]){
  oval(skin,s*.26,1.209,.066,.067,.091,.054)
  oval(0xb86138,s*.278,1.207,.105,.03,.053,.022)
  oval(hair,s*.239,1.335,.141,.041,.109,.051).rotation.z=s*-.21
  const side=path=>path.map(([x,y,r])=>[s*x,y,r])
  mark(hair,side([[.046,1.351,.01],[.088,1.368,.018],[.141,1.369,.015],[.184,1.35,.003]]))
  mark(0x321920,side([[.061,1.267,.003],[.085,1.288,.009],[.113,1.293,.01],[.142,1.283,.008],[.16,1.264,.002]]))
  mark(0xd67c4d,side([[.126,1.228,.003],[.166,1.229,.014],[.199,1.235,.002]]),.005)
  mark(hair,side([[0,1.197,.011],[.034,1.199,.022],[.093,1.203,.019],[.132,1.214,.003]]),.015)

 }
 mark(0x5a2822,[[-.115,1.173,.002],[-.07,1.145,.018],[0,1.134,.026],[.07,1.145,.018],[.115,1.173,.002]],.014)
 mark(0xfff3d2,[[-.094,1.164,.002],[-.055,1.149,.009],[0,1.142,.01],[.055,1.149,.009],[.094,1.164,.002]],.021)
 oval(0xf6a061,0,1.239,.314,.043,.034,.042)
 // A short, continuous chin patch following the actual jaw surface.
 surface(0x492b21,[[1.002,.041,.008],[1.019,.076,.012],[1.047,.086,.017],[1.07,.058,.012],[1.081,.038,.008]].map(([y,w,d])=>
  [-1,-.6,0,.6,1].map(k=>cheek(k*w,y+.012*k*k,d))))
 // Broad, upswept woven brim with a bound edge.
 profile(0xb47436,[[1.446,.591,.591,-.043],[1.487,.598,.598,-.043],[1.507,.525,.525,-.043]])
 profile(0xf1b958,[[1.478,.605,.605,-.043],[1.553,.465,.465,-.043],[1.767,.104,.104,-.043],[1.793,.02,.02,-.043]],20)
 ring(0xffcd72,0,1.48,-.043,.594,.016)
 disk(0xc68638,0,1.791,-.043,.035,.023)
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5
  tube([.094*Math.cos(a),1.772,-.043+.094*Math.sin(a)],[.601*Math.cos(a),1.482,-.043+.601*Math.sin(a)],.005,0xcf913e)
 }
 const tilt=new T.Quaternion().setFromEuler(new T.Euler(-.18,.27,.056,'YXZ'))
 const neck=new V(0,1.048,.049)
 for(const m of root.children.slice(first)){
  m.position.sub(neck).applyQuaternion(tilt).add(neck)
  m.quaternion.premultiply(tilt)
 }
 root.children.forEach((m,i)=>{
  m.stallLight=true
  if(i>=chest&&!m.sellerBone)m.sellerBone=i>=first?3:2
 })
 root.updateMatrix()
 const rest=root.matrix.clone()
 const inverse=rest.clone().invert()
 const around=(pivot,matrix)=>new T.Matrix4().makeTranslation(...pivot).multiply(matrix)
  .multiply(new T.Matrix4().makeTranslation(-pivot.x,-pivot.y,-pivot.z))
 const eyeLine=new V(0,1.278,.34).sub(neck).applyQuaternion(tilt).add(neck)
 const faceFrame=new T.Matrix4().makeRotationFromQuaternion(tilt)
 const untilt=faceFrame.clone().invert()
 const pose=[null,null,new T.Matrix4(),new T.Matrix4(),new T.Matrix4()]
 let greeted=false,greeting=-10,look=0
 function animate(time,dt,player){
  const x=player.x-stall.x,z=player.z-stall.z,d=Math.hypot(x,z)
  if(d>4)greeted=false
  if(d<2.85&&!greeted){greeting=time;greeted=true}
  const angle=Math.atan2(x,z)-stall.angle-.27
  const target=d<4&&Math.cos(angle)>0?T.MathUtils.clamp(angle,-.53,.53):0
  look+=(target-look)*(1-Math.exp(-dt*4))
  const breath=Math.sin(time*1.85)*.014
  const nod=Math.sin(Math.PI*Math.min(1,(time-greeting)/1.08))**2
  const blink=Math.max(0,1-Math.abs(time%4.37-2.4)/.13)
  const torso=new T.Matrix4().makeTranslation(0,breath,0)
  const head=torso.clone().multiply(around(neck,new T.Matrix4().makeRotationFromEuler(
    new T.Euler(.207*nod+.032*Math.sin(time*1.41),look+.047*Math.sin(time*.84),.023*Math.cos(time*1.28),'YXZ'))))
  const lids=head.clone().multiply(around(eyeLine,faceFrame.clone().multiply(new T.Matrix4().makeScale(1,1-.87*blink,1)).multiply(untilt)))
  for(const [i,m] of [[2,torso],[3,head],[4,lids]])pose[i].copy(rest).multiply(m).multiply(inverse)
 }

 function basket(x,z,r,h,open){
  const y=.049+h
  taper(0xba7335,x,.049+h/2,z,r,r*.75,h)
  for(let i=1;i<=5;i++)ring(i%2?0xd7984c:0xac632b,x,.049+h*i/6,z,r*(.75+i/24),.017)
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,dx=r*Math.cos(a),dz=r*Math.sin(a)
   tube([x+dx*.76,.055,z+dz*.76],[x+dx,y,z+dz],.011,reed)
  }
  ring(reed,x,y,z,r,.035)
  if(!open){
   taper(0xf0bc6a,x,y+.052,z,.078,r,.10)
   disk(0x9c602c,x,y+.135,z,.065,.09)
   ring(0x713f25,x,y-.033,z,r,.022)
   return
  }
  disk(0x533423,x,y+.006,z,r*.96,.018)
  disk(0xbd7c39,x,y+.23,z-.412,r,.046).rotation.x=1.16
  ring(reed,x,y+.23,z-.412,r,.027).rotation.x=1.16-Math.PI/2
  // One flat, rim-clipped fish print. UV order matches the image corners.
  const half=r*.997
  root.updateMatrixWorld(true)
  stall.print=[[0,0],[1,0],[0,1],[1,1]].map(([u,v])=>
   root.localToWorld(new V(x+(2*u-1)*half,y+.021,z+(2*v-1)*half)))
 }
 basket(-.88,-.134,.347,.742,false)
 basket(-.977,.544,.253,.39,false)
 basket(.895,.422,.426,.434,true)
 // Flatten the hierarchy once into the game's existing static terrain batches.
 root.updateMatrixWorld(true)
 for(const mesh of [...root.children]){
  mesh.matrixWorld.decompose(mesh.position,mesh.quaternion,mesh.scale)
  world.add(mesh)
 }
 for(const [x,z,r] of [[-.88,.04,.49],[-.93,.58,.28],[0,.22,.59],[.89,.39,.47]]){
  const p=root.localToWorld(new V(x,0,z));obstacles.push([p.x,p.z,r*stall.scale])
 }
 return {pose,animate,parts:world.children.filter(o=>o.sellerBone)}
}
