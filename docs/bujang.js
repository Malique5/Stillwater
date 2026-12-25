import * as T from './t.js'

// Metres. X runs from the snout to the tip of the tail. Y is up.
export function buildCroc(){
 const root=new T.Group(),torso=new T.Group(),head=new T.Group(),jaw=new T.Group()
 root.scale.setScalar(10/7)
 torso.scale.set(1,1.16,1.22)
 root.add(torso);torso.add(head);head.add(jaw)
 const {sin,cos,PI,abs,pow}=Math, tau=2*PI
 let seed=347,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.76})
 const batches=new Map()
 let target=torso
 function tri(a,b,c,col,gain=1){
  if(!batches.has(target))batches.set(target,{p:[],c:[]})
  const buf=batches.get(target),color=new T.Color(col).multiplyScalar(gain*(.87+rand()*.24))
  buf.p.push(...a,...b,...c)
  for(let i=0;i<3;i++)buf.c.push(color.r,color.g,color.b)
 }
 function strip(a,b,color){
  for(let i=0;i<a.length;i++){
   let j=(i+1)%a.length,c=typeof color==='function'?color(i):color
   tri(a[i],a[j],b[j],c);tri(a[i],b[j],b[i],c)
  }
 }
 function loft(rows,color){
  for(let i=1;i<rows.length;i++)strip(rows[i-1],rows[i],color)
  for(let ring of [rows[0],rows.at(-1)])for(let i=2;i<ring.length;i++)tri(ring[0],ring[i-1],ring[i],typeof color==='function'?color(0):color)
 }
 function oval(x,y,z,l,h,w,c,n=8){
  loft([-.999,-.65,0,.65,.999].map(u=>Array.from({length:n},(_,i)=>{
   let a=tau*i/n,r=Math.sqrt(1-u*u);return [x+l*u,y+h*r*cos(a),z+w*r*sin(a)]
  })),c)
 }
 function limb(a,b,r,s,c,n=7){
  const dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize(),v=new T.Vector3(0,1,0)
  if(abs(dir.y)>.95)v.set(1,0,0)
  const u=v.clone().cross(dir).normalize();v.crossVectors(dir,u)
  loft([a,b].map((p,k)=>Array.from({length:n},(_,i)=>new T.Vector3(...p).addScaledVector(u,(k?s:r)*cos(i*tau/n)).addScaledVector(v,(k?s:r)*sin(i*tau/n)).toArray())),c)
 }
 const dark=0x242727,skin=0x514f39,gold=0x926137,belly=0xb18756,ivory=0xd5c6a7
 function plate(x,y,z,l,w,h,angle,col){
  const pt=(i,j,k)=>[x+i*l,y+k*h*cos(angle)-j*w*sin(angle),z+j*w*cos(angle)+k*h*sin(angle)]
  const base=[[-.55,-.27],[-.27,-.5],[.48,-.41],[.61,0],[.48,.41],[-.27,.5],[-.55,.27]]
  const ring=base.map(([i,j])=>pt(i,j,-.27)),rim=base.map(([i,j])=>pt(i*.89,j*.89,.25))
  strip(ring,rim,dark)
  for(let i=0;i<7;i++)tri(rim[i],rim[(i+1)%7],pt(.29,0,1),col,i<3?.88:1)
 }
 const sections=[[-2.36,.62,.26,.32],[-2.12,.60,.34,.39],[-1.8,.58,.39,.46],[-1.46,.56,.405,.51],[-1.04,.54,.43,.56],[-.6,.5,.418,.55],[-.21,.48,.38,.49],[.15,.46,.345,.42],[.43,.434,.32,.33],[.9,.389,.28,.265],[1.48,.34,.245,.201],[2.1,.284,.194,.135],[2.65,.211,.14,.092],[3.15,.14,.089,.052],[3.51,.095,.007,.006]]
 function profile(x){
  let i=sections.findIndex(s=>s[0]>=x);if(i<=0)return i?sections.at(-1):sections[0]
  const a=sections[i-1],b=sections[i];return a.map((v,j)=>v+(b[j]-v)*(x-a[0])/(b[0]-a[0]))
 }
 function surface(x,a){
  let [,y,h,w]=profile(x)
  return [x,y+h*cos(a),w*sin(a)]
 }
 const rings=Array.from({length:55},(_,k)=>Array.from({length:16},(_,i)=>surface(-2.36+5.87*k/54,tau*i/16)))
 for(let k=1;k<rings.length;k++)strip(rings[k-1],rings[k],i=>{
  const f=cos(tau*(i+.5)/16)
  return f<-.67?belly:f<-.15?gold:k>26&&k%5<2?dark:f>.5?dark:skin
 })
 for(let x=-2.24;x<3.42;){
  const [,y,h,w]=profile(x),l=.097+.18*w
  for(let j=-5;j<=5;j++){
   const a=j*.346,[,py,pz]=surface(x,a),ridge=abs(j)===1&&x<1.65||!j&&x>=1.65
   let c=!j&&x<2.66&&rand()>.1?ivory:abs(j)>=4?(rand()>.5?0x84643c:skin):[0x434132,0x30332d,0x534d38,0x292c27][Math.floor(rand()*4)]
   if(x>1.6&&abs(j)>2)continue
   plate(x,py,pz,l,.37*(w*cos(a)**2+h*sin(a)**2),ridge?(x>.3?.61:.32)*h:(!j?.19:.108)*h,a,c)
  }
  x+=l*1.03
 }
 // Broad skull, raised nares and scalloped bite line.
 const skull=[[-3.49,.56,.645,.096],[-3.43,.535,.71,.167],[-3.32,.53,.715,.195],[-3.21,.566,.69,.183],[-3.12,.526,.70,.204],[-2.98,.552,.735,.216],[-2.82,.566,.8,.244],[-2.68,.541,.887,.306],[-2.52,.524,.948,.349],[-2.36,.48,.93,.363],[-2.17,.46,.835,.327]]
 const shape=[[1,0],[.94,.62],[.63,.94],[.15,1],[0,.91],[0,0],[0,-.91],[.15,-1],[.63,-.94],[.94,-.62]]
 target=head;head.scale.set(1,1.16,1.19);head.position.set(-2.15,.59,0)
 function muzzle(lower){
  loft(skull.map(([x,b,t,w])=>shape.map(([a,z])=>[x,(lower?b-.024-(t-b)*.49*a-.058*a:b+(t-b)*a),w*z*(lower?.966:1)])),i=>i===4||i===5?0x441b1d:lower?belly:i===3||i===6?gold:skin)
 }
 muzzle(false)
 const eyes=[],legs=[]
 for(let d of [-1,1]){
  oval(-3.365,.706,.105*d,.074,.037,.058,skin)
  oval(-3.38,.737,.11*d,.036,.009,.024,0x171613)
  oval(-2.629,.833,.225*d,.175,.118,.101,dark)
  oval(-2.674,.863,.306*d,.073,.043,.026,0xff770c,10)
  oval(-2.687,.863,.33*d,.014,.042,.008,0x190f08)
  oval(-2.705,.889,.329*d,.012,.009,.009,0xffedb7,5)
  // A sloping bony shelf shadows the front of the eye.
  limb([-2.82,.815,.221*d],[-2.55,.967,.265*d],.046,.081,0x413c2c)
  limb([-2.764,.873,.298*d],[-2.556,.949,.294*d],.029,.055,0x362f25)
  limb([-2.745,.809,.297*d],[-2.565,.838,.319*d],.021,.028,0x322f23)
  limb([-2.56,.952,.265*d],[-2.32,.874,.278*d],.067,.03,skin)
  const lid=new T.Group();lid.name="eyelid"
  // The eye centres are in model space, but lids inherit the head pivot.
  lid.position.set(-2.674,.863,.306*d).sub(head.position)
  head.add(lid);eyes.push(lid);target=lid
  oval(0,0,0,.092,.064,.045,skin)
  target=head
  for(let i=1;i<9;i++){
   let [x,b,t,w]=skull[i]
   plate(x,t-.009,.37*w*d,.128,w*.55,.026,d*.31,0x766a46)
   if(i>4)plate(x,b+.095,w*.965*d,.139,.107,.034,d*1.22,0x876c44)
  }
  for(let i=0;i<17;i++){
   let j=Math.floor(i/2),[x,y,,z]=skull[j],b=skull[j+1],f=i%2?.74:.24
   x+=(b[0]-x)*f;y+=(b[1]-y)*f;z=(z+(b[3]-z)*f)*.987
   const low=i%2===1,h=[2,5,8,12].includes(i)?.134:.057+.03*rand()
   target=low?jaw:head
   const base=y-(low?.045:0),sign=low?1:-1
   const mid=[x+.004,base+sign*h*.56,(z+.014)*d]
   limb([x,base,z*d],mid,Math.min(.029,h*.31),h*.14,0xd0af78,6)
   limb(mid,[x+.023,base+sign*h,(z+.011)*d],h*.14,.001,0xf6e6bc,6)
  }
  target=head
 }
 // Shorter front teeth continue the bite around the nose.
 for(let i=-2;i<=2;i++){
  const lower=i%2!==0
  target=lower?jaw:head
  limb([-3.48,lower?.51:.574,i*.039],[-3.501,lower?.598:.481,i*.04],.018,.001,ivory,6)
 }
 target=jaw;muzzle(true);oval(-2.945,.523,0,.438,.059,.14,0x822f31)
 jaw.position.set(-2.32,.518,0).sub(head.position)
 for(let d of [-1,1])for(let rear of [false,true]){
  const pivot=new T.Group();torso.add(pivot);legs.push({pivot,d,rear});target=pivot
  const x=rear?.057:-1.73,z=rear?.318:.389
  pivot.position.set(x,.473,z*d)
  const knee=[rear?-.21:.227,-.211,d*.296],heel=[rear?.075:-.15,-.39,d*.41]
  limb([0,0,0],knee,.245,.185,skin)
  oval(...knee,.174,.159,.163,0x514a36)
  limb(knee,heel,.169,.105,skin)
  oval(...heel,.16,.078,.122,0x584731)
  for(let i=0;i<(rear?4:5);i++){
   let a=(i-1.6)*.385+(rear?.75:.18),p=[heel[0]-.208*cos(a),-.438,d*(.41+.21*sin(a))]
   limb(heel,p,.047,.027,0x816139)
   limb(p,[p[0]-.056*cos(a),-.47,p[2]+d*.056*sin(a)],.026,.003,0x342920)
  }
 }
 let tail,rest
 for(let [group,{p,c}] of batches){
  let geo=new T.BufferGeometry()
  if(group===head||group===jaw){
   let offset=group===head?head.position:head.position.clone().add(jaw.position)
   for(let i=0;i<p.length;i+=3){p[i]-=offset.x;p[i+1]-=offset.y;p[i+2]-=offset.z}
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,material);group.add(mesh)
  if(group===torso){tail=geo.attributes.position;rest=tail.array.slice();tail.setUsage(T.DynamicDrawUsage)}
 }
 // Integrate a travelling bend along the tail to keep its length constant.
 const spine=Array.from({length:102},()=>({}))
 function pose(t,swim,open,surge,bend=0){
  torso.position.y=.011*sin(t*2.2)
  torso.rotation.y=.065*swim*sin(t*3)
  head.rotation.z=-.018*sin(t*2.2)-.33*open
  head.rotation.y=.04*sin(t*1.4)-torso.rotation.y
  jaw.rotation.z=.67*open+.042+.014*(1+sin(2*t))
  const blink=Math.max(0,1-abs((t+1)%4.5-2.25)*8)
  for(const lid of eyes)lid.scale.setScalar(blink>0?1:0).setY(blink)
  for(const {pivot,d,rear} of legs){
   pivot.rotation.x=-d*swim*(.32+.06*sin(3*t+d))
   pivot.rotation.y=d*swim*((rear?1.18:1.42)+.12*sin(3*t+d))
  }
  let x=.24,z=0,y=0
  for(let i=0;i<spine.length;i++){
   let a=i/100,theta=a*(.32+.115*sin(1.5*t-5*a)+swim*.88*sin(3*t-5*a)+surge*.38)
   // Pitch each segment in its local frame so the tail trails the hips.
   const pitch=bend*a
   let p=spine[i];p.x=x;p.z=z;p.y=y;p.c=cos(theta);p.s=sin(theta)
   p.up=sin(pitch);p.forward=cos(pitch)
   p.axis=.45-.36*a
   x+=.033*p.c*p.forward;z+=.033*p.s*p.forward;y+=.033*p.up
  }
  for(let i=0;i<rest.length;i+=3){
   if(rest[i]<.24)continue
   let f=(rest[i]-.24)/.033,k=Math.floor(f),p=spine[k],u=(f-k)*.033
   const offset=rest[i+1]-p.axis
   const along=p.forward*u-offset*p.up
   tail.array[i]=p.x+p.c*along-rest[i+2]*p.s
   tail.array[i+1]=rest[i+1]+p.y+p.up*u+offset*(p.forward-1)
   tail.array[i+2]=p.z+p.s*along+rest[i+2]*p.c
  }
  tail.needsUpdate=true
 }
 return {root,pose}
}
