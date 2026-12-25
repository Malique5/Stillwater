import * as T from './t.js'
import {crew} from './crew.js'
import {buildCroc} from './bujang.js?v=arc'
import {breach} from './breach.js?v=arc'
import {raster} from './hunt-raster.js'
import {clamp,ease} from './hunt.js'

const {sin,cos,PI}=Math,V=T.Vector3
export function channel(canvas){
 const ctx=canvas.getContext('2d'),layer=document.createElement('canvas'),back=document.createElement('canvas')
 const gl=layer.getContext('webgl2',{alpha:true,antialias:true})
 const renderer=gl?new T.WebGLRenderer({canvas:layer,context:gl,alpha:true,antialias:true}):raster(layer)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,100)
 const {boat,man,rod,blades,bob}=crew(scene)
 const {root:croc,pose}=buildCroc()
 scene.add(croc)
 // Both renderers use the same vertex colours and waterline.
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,
 vertexShader:`varying vec3 pos;varying vec3 tint;void main(){
  tint=color;vec4 world=modelMatrix*vec4(position,1.);pos=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;}`,
 fragmentShader:`varying vec3 pos;varying vec3 tint;void main(){
  vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
  float sun=max(0.,dot(n,normalize(vec3(-4.,6.,3.))));
  float edge=max(0.,dot(n,normalize(vec3(1.,3.,-5.))));
  vec3 lit=tint*(vec3(.46,.43,.34)+sun*vec3(.92,.8,.66)+edge*vec3(1.15,.94,.7));
  if(pos.y< -2.9)discard;
  gl_FragColor=pos.y<0.?vec4(.027,.09,.125,max(0.,.6+pos.y*.192)):vec4(pow(lit,vec3(.455)),1.);
 }`})
 scene.traverse(o=>{
  if(!o.geometry)return
  if(!o.geometry.attributes.color){
   const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   const a=new Float32Array(geo.attributes.position.count*3)
   for(let i=0;i<a.length;i+=3)o.material.color.toArray(a,i)
   geo.setAttribute('color',new T.BufferAttribute(a,3));o.geometry=geo
  }
  o.material=mat
 })
 let w,h,time=0,travel=0,particles=[],lastPhase='',cameraWidth=11
 const v=new V()
 function project(x,y,z){
  v.set(x,y,z).project(camera)
  return [(v.x+1)*w/2,(1-v.y)*h/2]
 }
 function resize(){
  let ratio=Math.min(devicePixelRatio,1650/innerWidth,1050/innerHeight)
  w=canvas.width=back.width=Math.round(innerWidth*ratio);h=canvas.height=back.height=Math.round(innerHeight*ratio)
  camera.aspect=w/h;camera.updateProjectionMatrix()
  renderer.setSize(w,h)
  const c=back.getContext('2d'),g=c.createLinearGradient(0,0,0,h)
  for(let [f,col] of [[0,'#6b727e'],[.14,'#d79579'],[.25,'#f8c78d'],[.29,'#b8937e'],[.3,'#8c9086'],[.46,'#496672'],[.75,'#274952'],[1,'#102c34']])g.addColorStop(f,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  const glow=c.createRadialGradient(.64*w,.195*h,0,.64*w,.195*h,.42*h)
  glow.addColorStop(0,'#ffe6aa');glow.addColorStop(1,'#ffa96a00')
  c.fillStyle=glow;c.fillRect(0,0,w,h*.31)
  c.fillStyle='#ffedbb';c.beginPath();c.arc(.64*w,.195*h,.048*h,0,2*PI);c.fill()
  let seed=441,r=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let j=0;j<4;j++){
   c.fillStyle=['#74646870','#655d60a0','#404b50ca','#263c41'][j]
   let base=h*(.276+j*.012)
   c.beginPath();c.moveTo(0,base)
   for(let i=0;i<=128;i++){
    let u=i/128,x=w*u,edge=Math.pow(Math.abs(u-.62)*1.7,1.4)
    let y=base-h*(.035+(.28-j*.024)*edge+.024*sin(18*u+j)+.014*sin(37*u+3*j)+r()*.009)
    if(j===3)y+=.105*h
    y=Math.min(base,y)
    c.lineTo(x,y)
    if(y<base&&j>1)for(let k=0;k<4;k++){
     let a=x+k*w/512,b=h*(.008+r()*.046)
     c.lineTo(a-b*.2,y);c.lineTo(a,y-b);c.lineTo(a+b*.2,y)
    }
   }
   c.lineTo(w,base);c.fill()
  }
  const mist=c.createLinearGradient(0,.21*h,0,.41*h)
  mist.addColorStop(0,'#edc3ac00');mist.addColorStop(.5,'#f9d4b574');mist.addColorStop(1,'#efc4b300')
  c.fillStyle=mist;c.fillRect(0,0,w,h)
  for(let i=0;i<3000;i++){
   const y=.31+.69*r(),x=r(),len=r()*y*w*.045
   c.fillStyle=r()<.52?'#cee3e60b':'#10253310';c.fillRect(x*w,y*h,len,Math.max(1,y*h*.003))
  }
 }
 resize();window.addEventListener('resize',resize)
 function water(){
  ctx.drawImage(back,0,0)
  for(let i=1;i<980;i++){
   const u=(i*.381966)%1,f=u*u,y=h*(.312+.688*f)
   const x=((i*.73205+travel*(.003+.027*f)+.01*sin(i+time*1.3))%1)*w
   const glint=Math.abs(x/w-.64)<(.016+f*.15)*(.9+.7*sin(i))
   ctx.fillStyle=glint?'#ffcd8d':'#cee3eb'
   ctx.globalAlpha=(.6+.4*sin(time*2+i*3.5))*(glint?.58:.16)
   ctx.fillRect(x,y,(.004+.029*f)*w*(1+.55*sin(i)),Math.max(1,h*f*.003))
  }
  ctx.globalAlpha=1
 }
 function oval(x,z,rx,rz,fill,stroke,width=1){
  ctx.beginPath()
  for(let i=0;i<=32;i++)ctx.lineTo(...project(x+rx*cos(i*PI/16),.015,z+rz*sin(i*PI/16)))
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
 }
 function foam(x,z,n,power){
  for(let i=0;i<n;i++){
   let a=Math.random()*PI*2,r=Math.random()
   particles.push({x:x+cos(a)*r,y:0,z:z+sin(a)*r,vx:(Math.random()-.3)*3,vy:(1+r*4)*power,vz:sin(a)*3,size:1+Math.random()*2})
  }
 }
 function draw(s,dt){
  const p=s.phase,t=s.time,attack=p==='attack',recover=p==='recover',chase=['chase','attack','recover','escaped','sunk'].includes(p)
  const fishing=['ready','fishing','warning'].includes(p),failed=!s.hp
  const moving=chase&&!failed&&p!=='escaped'
  const run=p==='chase'?ease(t/1.25):chase?1:p==='avoided'?ease(t):0
  time+=dt;travel+=dt*(moving?2.6: .15)
  const impact=recover&&s.hit?Math.exp(-t*4):0
  const sink=failed?ease((recover?t:2)/1.75):0
  const strike=attack||recover,age=attack?t:recover?t+s.contact:0
  const far=strike&&s.long,aim=attack?s.target:recover?s.target+(s.z-s.target)*ease((t-.41)/1.4):s.z
  // In the boat's moving reference frame the crocodile closes on the stern.
  let x=9.5,y=-1.1,tilt=0,bend=0,gape=0,kick=0,z=aim
  croc.visible=!['sunk','escaped'].includes(p)
  if(!chase){
   const sweep=p==='ready'?.4+.09*sin(time*.68):p==='fishing'?ease(t/3.4):1
   x=10.4-6*sweep;z=2.4-.95*sweep;y=-2.12+.58*sweep
   if(p==='warning'){x-=t*1.1;y+=.12*t}
   if(p==='avoided'){x-=t*3;y-=t*1.9}
  }else if(p==='chase'){
   x=3.3+6.2*ease(t/1.18);z=1.45*(1-ease(t/1.26));y=-1.42-.65*sin(PI*run)+.32*run
  }else if(strike){
   if(far){
    const j=breach(age)
    const wind=ease(age/.73)
    x=9.5+wind*3.18+(j.x-2.8)*10/7
    y=(j.y-.63)*10/7;tilt=j.tilt;bend=j.bend;gape=j.gape;kick=j.kick
    // Brake at the stern instead of sending the head through the hull.
    x+=1.09*ease((age-1.97)/.47)
    if(age>2.48){
     const fade=ease((age-2.48)/1.34)
     x=5.77+3.73*fade
     y+=( -1.1-y)*fade-.5*sin(PI*fade)
     tilt*=1-fade
    }
   }else{
    const thrust=ease((age-.53)/.73)
    x=9.5-3.45*thrust;y=-1.1-.28*sin(PI*ease(age/.69))+.67*thrust
    tilt=-.11*thrust;gape=1.05*(ease((age-.52)/.52)-ease((age-1.11)/.17));kick=thrust
    if(recover){
     const f=ease((t-.15)/1.7)
     x+=3.45*f;y-=.67*f+.94*sin(PI*f);tilt*=1-f;kick*=1-f
    }
   }
   if(recover&&(failed||s.number===5))y-=ease(t/1.8)*2
  }
  pose(time, .75,gape,kick,bend)
  croc.position.set(x,y,z);croc.rotation.z=tilt
  boat.position.set(-impact*.44,-.014+.04*sin(time*2.6)-sink*2.8,s.z)
  boat.rotation.set(.028*sin(time*2)+.26*impact+sink*.45,PI/2+.13*(s.destination-s.z),.025*sin(time*1.75)+impact*.31,'YXZ')
  man.position.set(0,.11-run*.39,-.51+run*.64);man.rotation.y=-2.21*(1-run)
  rod.visible=bob.visible=fishing
  rod.rotation.x=.46+.04*sin(time*1.9)
  bob.position.set(2.79,.04+.033*sin(time*5),3.22)
  for(const [i,b] of blades.entries()){b.rotation.y=(i?1:-1)*(1.34*(1-run)+run*.64*sin(time*4.4));b.rotation.z=(i?1:-1)*(.07+run*.29*cos(time*4.4))}
  const wide=far?(attack?ease(t/.8):1-ease((t-.23)/1.6)):0
  const targetWidth=Math.max(11.7+8.4*run+3*wide,(6.45+3.5*wide)*camera.aspect)
  cameraWidth+=(targetWidth-cameraWidth)*(1-Math.exp(-5*dt))
  const distance=cameraWidth/(.65*camera.aspect)
  const focus=new V(1.36+run*3.33+wide*.72,.61+wide*.91,s.z*.43)
  const angle=.48-.21*run
  camera.position.set(-.32*distance,distance*sin(angle),distance*cos(angle)).add(focus)
  camera.position.y+=.1*impact*sin(64*t)
  camera.lookAt(focus);camera.updateMatrixWorld()
  renderer.render(scene,camera)
  water()
  if(!failed)oval(0,s.z,2,.84,'#071a22a0')
  if(fishing){
   oval(bob.position.x,bob.position.z,.11+time%1,.11+time%1,null,'#efdfc690')
   const tip=rod.localToWorld(new V(0,0,-2.65))
   ctx.beginPath();ctx.moveTo(...project(...tip));ctx.lineTo(...project(...bob.position));ctx.strokeStyle='#fff4dcce';ctx.lineWidth=1.25;ctx.stroke()
  }
  if(moving){
   for(let i=0;i<8;i++){
    let f=(time*1.4+i/8)%1
    ctx.globalAlpha=(1-f)*.65
    oval(1.44+4*f,s.z,1+f,.63+1.1*f,null,'#c2e8e7',1.6)
   }
   ctx.globalAlpha=1
  }
  if(attack)oval(0,s.target,2.35,1.4,'#db482b28','#ff986d',2)
  if(croc.visible&&y> -1.8){
   for(let i=0;i<3;i++){
    let f=(time*.72+i/3)%1
    ctx.globalAlpha=.55*(1-f)
    oval(x-.5,z,3.65+f,1.02+f*.9,null,'#e3e4d2',1.7)
   }
   ctx.globalAlpha=1
  }
  ctx.drawImage(layer,0,0,w,h)
  if(p!==lastPhase){
   if(recover)foam(1.7,s.target,95,1.36)
   if(p==='warning')foam(.9,1.8,25,.39)
   if(p==='ready'||p==='fishing')particles=[]
   lastPhase=p
  }
  if(attack&&age>.68&&age<1.32)foam(x-2,z,Math.ceil(dt*40),1)
  ctx.fillStyle='#e2f5e6c0'
  particles=particles.filter(a=>{
   a.x+=a.vx*dt;a.z+=a.vz*dt;a.y+=a.vy*dt;a.vy-=12*dt
   if(a.y<0)return false
   let [u,v]=project(a.x,a.y,a.z);ctx.fillRect(u,v,a.size,a.size*1.7);return true
  })
  if(sink<.36){
   const lamp=boat.localToWorld(new V(-.09,.71,-1.52)),[u,v]=project(...lamp),r=w*.45/cameraWidth
   const g=ctx.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,'#ffdd82fa');g.addColorStop(.21,'#ffb04074');g.addColorStop(1,'#ffae3700')
   ctx.fillStyle=g;ctx.fillRect(u-r,v-r,2*r,2*r)
  }
 }
 return draw
}
