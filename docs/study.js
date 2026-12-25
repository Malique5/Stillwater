import {breach} from './breach.js?v=arc'
import {software} from './study-cpu.js?v=breach'
import * as T from './t.js'
import {buildCroc} from './bujang.js?v=arc'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas')
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.05,100)
const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
const renderer=context?new T.WebGLRenderer({canvas,context,antialias:true,alpha:true}):software(canvas)
const {root:model,pose}=buildCroc()
// Keep camera and ripple coordinates in studio units.
const root=new T.Group()
root.add(model);root.scale.setScalar(7/10)
scene.add(root,new T.HemisphereLight(0xfff7db,0x9c7258,.96))
function light(x,y,z,c,p){
 const sun=new T.DirectionalLight(c,p);sun.position.set(x,y,z);scene.add(sun)
}
light(-4,6,3,0xffdfb0,2.35);light(1,3,-5,0xffca83,3.6);light(5,2,3,0xb1dbed,.64)
function plane(size,mat){
 const m=new T.Mesh(new T.PlaneGeometry(size,size),mat);m.rotation.x=-Math.PI/2;scene.add(m);return m
}
const shadow=plane(2,new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.01,.03,.03,.76*pow(max(0.,1.-dot(v,v)),2.));}'}))
shadow.scale.set(4.55,1.32,1);shadow.position.x=-.51
const water=plane(45,new T.ShaderMaterial({transparent:true,uniforms:{time:{value:0},cx:{value:0}},vertexShader:`
varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,fragmentShader:`
varying vec3 v;uniform float time,cx;
void main(){
 vec2 p=v.xz;float t=time;
 float wave=sin(p.x*14.+t+sin(p.y*9.+t))*sin(p.y*43.-t*2.)*.36+sin(24.*p.y+sin(5.*p.x+t)*2.+t)*.5;
 float radius=length((p-vec2(cx-.6,0.))*vec2(.42,1.))+.018*wave;
 float wake=pow(max(0.,cos(19.*radius-t*3.)),9.)*exp(-abs(radius-1.)*2.);
 vec3 color=mix(vec3(.085,.21,.21),vec3(.37,.53,.48),.36+wave*.16+wake*.48);
 color+=vec3(.34,.26,.14)*pow(max(0.,wave),5.);
 gl_FragColor=vec4(color,(1.-smoothstep(3.8,10.,length(p)))*.94);
}`}))
// Spray stays at the launch and impact sites as the animal travels.
const spray=new T.Group()
scene.add(spray)
const dropGeo=new T.OctahedronGeometry(1)
const colors=new Float32Array(dropGeo.attributes.position.count*3)
for(let i=0;i<colors.length;i+=3)colors.set([.45,.77,.74],i)
dropGeo.setAttribute('color',new T.BufferAttribute(colors,3))
const dropMat=new T.MeshBasicMaterial({vertexColors:true})
function splash(jump){
 spray.visible=Boolean(jump&&river)
 if(!spray.visible)return
 if(!spray.children.length)for(let i=0;i<144;i++)spray.add(new T.Mesh(dropGeo,dropMat))
 spray.children.forEach((drop,i)=>{
  const land=i>=54,seed=i*2.39996
  const age=jump.t-(land?1.87:.89)-.29*((i*37%97)/97)
  const life=.34+.57*(i*17%71)/71
  const u=age/life
  drop.visible=u>0&&u<1
  if(!drop.visible)return
  const size=(.017+.024*(i%7)/6)*(1-u*u)
  const radius=.4+age*(1.3+i%4*.48)
  drop.position.set((land?-4.04:2.14)+Math.cos(seed)*radius*1.48,.63+5.4*age*(life-age),Math.sin(seed)*radius)
  drop.scale.set(size,size*(1+2*Math.abs(1-2*u)),size)
  drop.rotation.z=Math.cos(seed)*(2*u-1)
 })
}
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
$('plus').innerHTML=icon('M5 12H19M12 5V19')
$('minus').innerHTML=icon('M5 12H19')
$('reset').innerHTML=icon('M4 5V11H10M4 11A8 8 0 1 1 6 18')
let yaw,pitch,zoom,river=false,move=0,playing,t=0,elapsed=0
function reset(){yaw=-.65;pitch=.205;zoom=1}
reset();$('reset').onclick=reset
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function magnify(n){zoom=clamp(zoom*n,.65,4.2)}
$('plus').onclick=()=>magnify(1.22);$('minus').onclick=()=>magnify(1/1.22)
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.001))}
const touches=new Map(),gap=()=>{let [a,b]=touches.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,e)}
canvas.onlostpointercapture=e=>touches.delete(e.pointerId)
canvas.onpointermove=e=>{
 const prev=touches.get(e.pointerId);if(!prev)return
 const old=touches.size===2?gap():0;touches.set(e.pointerId,e)
 if(old)magnify(gap()/old)
 else{yaw-=(e.clientX-prev.clientX)*.009;pitch=clamp(pitch+(e.clientY-prev.clientY)*.009,-1.43,1.52)}
}
function setPlaying(value){
 playing=value;$('play').innerHTML=icon(value?'M9 6V18M15 6V18':'M7 5L18 12L7 19Z')
 $('play').ariaLabel=value?'Pause':'Play'
}
$('play').onclick=()=>setPlaying(!playing)
function environment(wet){
 river=wet;water.visible=wet;shadow.visible=!wet
 $('wet').ariaPressed=String(wet);$('dry').ariaPressed=String(!wet)
}
$('dry').onclick=()=>environment(false);$('wet').onclick=()=>environment(true)
const names=['Idle','Swim','Surface','Submerge','Threat','Lunge','Long Lunge']
const paths=['M2 12Q12 2 22 12Q12 22 2 12ZM10 12A2 2 0 1 0 14 12A2 2 0 1 0 10 12','M2 9Q5 6 9 9T16 9T23 9M2 15Q5 12 9 15T16 15T23 15','M3 18H21M12 14V4M7 9L12 4L17 9','M3 6H21M12 10V20M7 15L12 20L17 15','M3 6L21 11L3 19M7 7L9 11L11 8M7 17L9 14L11 16','M3 12H20M14 6L20 12L14 18M3 8H8M3 16H8','M2 16Q8 3 21 9M17 3L22 9L15 13M2 20H12']
names.forEach((name,i)=>{
 const btn=document.createElement('button');btn.innerHTML=icon(paths[i])+name
 btn.onclick=()=>{
  move=i;elapsed=0;setPlaying(true)
  if(i===2||i===3||i===6)environment(true)
  if(i===6){zoom=1;pitch=.15;yaw=-.3}
  Array.from($('moves').children).forEach((b,j)=>b.ariaPressed=String(j===i))
 }
 $('moves').append(btn)
})
environment(false);$('moves').children[location.hash==='#long-lunge'?6:0].click();setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches)
let distance,shift
function resize(){
 let w=innerWidth,h=innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(w,h)
 camera.aspect=w/h
 distance=Math.max(13.62/camera.aspect,h<540?8.15:7.0)
 shift=(document.querySelector('section').getBoundingClientRect().top+document.querySelector('header').offsetHeight)/2
 camera.setViewOffset(w,h,0,h/2-shift,w,h)
}
window.onresize=resize;resize()
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
let last=0,previous=''
function draw(now){
 requestAnimationFrame(draw)
 const dt=Math.min(move===6?.12:.05,(now-last)*.001);last=now
 if(playing){elapsed+=dt;t+=dt}
 const state=[yaw,pitch,zoom,river,move,t,innerWidth,innerHeight].join(',')
 if(previous===state)return
 previous=state
 const cycle=elapsed%5,attack=elapsed%3.8
 let surge=move===5?smooth((attack-.72)/.32)-smooth((attack-1.33)/1.65):0
 let gape=move===4?smooth((cycle-.2)/.64)-smooth((cycle-3.12)/.88):move===5?smooth((attack-.3)/.54)-smooth((attack-.98)/.16):0
 let swim=move===1||move===2||move===3?1:river?.52:surge
 let rise=smooth((cycle-.25)/2.5)-smooth((cycle-3.75)/1.25)
 let height=move===2?1.52-.74*rise:move===3?.78+.74*rise:.79
 const jump=move===6?breach(elapsed):null
 if(jump){
  gape=jump.gape
  swim=.63+.52*jump.kick
  surge=jump.kick
 }
 pose(t,swim,gape,surge,jump?.bend)
 root.rotation.z=jump?jump.tilt:0
 splash(jump)
 root.position.x=move===5?.41-1.08*surge:0
 root.position.y=river?.63-height+.025*Math.sin(t*2)+.21*surge:0
 if(jump){
  root.position.x=jump.x
  root.position.y=river?jump.y:Math.max(.05,jump.y+.49)
 }
 water.position.y=.63;water.material.uniforms.time.value=t;water.material.uniforms.cx.value=root.position.x
 shadow.position.x=root.position.x-.51;shadow.visible=!river&&pitch>0
 const p=river?Math.max(.14,pitch):pitch
 let r=Math.max(distance+(move===5?1.32:0),5.4+Math.abs(Math.sin(yaw)*Math.sin(p))*12)/zoom
 const center=new T.Vector3(-.39-(move===5?.11:0)-2.47*clamp(1-1/zoom,0,1),river?.71:.62+.12*gape,0)
 if(jump){
  // Follow partway so the distance travelled stays visible.
  r=Math.max(21.6/camera.aspect,12.2+6*Math.abs(Math.sin(yaw)*Math.sin(p)),innerHeight<540?14.6:0)/zoom
  center.x+=jump.x*.28
  center.y=river?1.88:2.20
 }
 camera.position.set(Math.sin(yaw)*Math.cos(p)*r,Math.sin(p)*r,Math.cos(yaw)*Math.cos(p)*r).add(center)
 camera.lookAt(center);renderer.render(scene,camera,root,water,t,spray)
}
requestAnimationFrame(draw)
