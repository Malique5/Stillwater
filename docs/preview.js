import {Euler,Matrix4,Vector3} from './t.js'
import {fish,tiers,model} from './fish.js'
export function preview(root){
const $=s=>root.querySelector(s),canvas=$('#view')
let active=true
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
let yaw,pitch,zoom,index,mesh,pending=false
// Only the active model is rigged. Store rest coordinates once to avoid drift.
let locked=false,joints=[],phase=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
function rig(faces){
 const unique=new Set()
 for(const [a,b,c] of faces){unique.add(a);unique.add(b);unique.add(c)}
 joints=Array.from(unique,p=>{
  const u=Math.max(0,(p.x+.21)/.71)
  return {p,x:p.x,y:p.y,z:p.z,u,amplitude:.082*u*u,fin:p.fin||0}
 })
}
function pose(){
 const rise=.009*Math.sin(phase*.41),stroke=Math.sin(phase*1.23)
 for(const {p,x,y,z,u,amplitude,fin} of joints){
  const bend=Math.sin(phase-3.7*u)
  p.x=x-.012*u*u*bend*bend
  p.y=y+rise+.006*u*u*Math.cos(phase-3.7*u)+Math.abs(fin)*.065*stroke
  p.z=z+amplitude*bend+fin*.125*stroke
 }
}
let buffer,fit=1.31
const normal=new Vector3(),edge=normal.clone()
function paint(target,faces,ay,ax,magnify,small=false){
 const w=target.width,h=target.height,ctx=target.getContext('2d')
 if(!buffer||buffer.w!==w||buffer.h!==h){
  const img=ctx.createImageData(w,h)
  buffer={w,h,img,buf:new Uint32Array(img.data.buffer),z:new Float32Array(w*h)}
 }
 const {img,buf,z}=buffer
 buf.fill(0);z.fill(0)
 const m=new Matrix4().makeRotationFromEuler(new Euler(ax,ay,0,'XYZ')).elements
 const scale=Math.min(w*(small?.91:.865),h*(small?1.38:fit))*magnify
 function project(v){
  const d=m[2]*v.x+m[6]*v.y+m[10]*v.z,s=scale*2.7/(2.7-d)
  return [w/2+s*(m[0]*v.x+m[4]*v.y+m[8]*v.z),h*(small?.5:.46)-s*(m[1]*v.x+m[5]*v.y+m[9]*v.z),1/(2.7-d)]
 }
 for(const [a,b,c,col] of faces){
  const A=project(a),B=project(b),C=project(c),[x,y,d]=A
  const u=B[0]-x,v=B[1]-y,r=C[0]-x,t=C[1]-y,det=u*t-r*v
  if(Math.abs(det)<.0001)continue
  const left=Math.max(0,Math.ceil(Math.min(x,B[0],C[0]))),right=Math.min(w-1,Math.max(x,B[0],C[0]))
  const top=Math.max(0,Math.ceil(Math.min(y,B[1],C[1]))),bottom=Math.min(h-1,Math.max(y,B[1],C[1]))
  if(left>right||top>bottom)continue
  const n=normal.subVectors(b,a).cross(edge.subVectors(c,a)).normalize()
  let nx=m[0]*n.x+m[4]*n.y+m[8]*n.z,ny=m[1]*n.x+m[5]*n.y+m[9]*n.z,nz=m[2]*n.x+m[6]*n.y+m[10]*n.z
  if(nz<0){nx=-nx;ny=-ny;nz=-nz}
  const light=.72+.38*ny-.19*nx+.31*nz,glint=40*Math.max(0,-.32*nx+.54*ny+.78*nz)**18
  const channel=(k,v)=>Math.min(255,((col>>k)&255)*light+glint+v*(1-nz)**3)|0
  const color=0xff000000|channel(16,28)|(channel(8,39)<<8)|(channel(0,40)<<16)
  for(let j=top;j<=bottom;j++){
   let p=((left-x)*t-(j-y)*r)/det,q=((j-y)*u-(left-x)*v)/det
   for(let i=left,k=j*w+left;i<=right;i++,k++,p+=t/det,q-=v/det){
    if(p<-.00001||q<-.00001||p+q>1.00001)continue
    let depth=d+p*(B[2]-d)+q*(C[2]-d)
    if(depth>z[k]){z[k]=depth;buf[k]=locked?0xff14100a:color}
   }
  }
 }
 ctx.putImageData(img,0,0)
}
function draw(){
 if(!active||pending)return
 pending=true
 requestAnimationFrame(()=>{
  pending=false
  if(!active||!mesh)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const ratio=Math.min(devicePixelRatio||1,Math.sqrt(1250000/(w*h)))
  if(canvas.width!==Math.round(w*ratio))canvas.width=Math.round(w*ratio)
  if(canvas.height!==Math.round(h*ratio))canvas.height=Math.round(h*ratio)
  pose()
  paint(canvas,mesh,yaw,pitch,zoom)
 })
}
function reset(){yaw=.22;pitch=.08;zoom=1;draw()}
$('#reset').onclick=reset;canvas.ondblclick=reset
function scale(f){zoom=clamp(zoom*f,.6,2.8);draw()}
$('#minus').onclick=()=>scale(1/1.2);$('#plus').onclick=()=>scale(1.2)
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0014))}
const pointers=new Map()
function span(){const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)}
canvas.onpointermove=e=>{
 const old=pointers.get(e.pointerId);if(!old)return
 const distance=pointers.size===2?span():0
 pointers.set(e.pointerId,e)
 if(distance){scale(span()/distance);return}
 yaw+=(e.clientX-old.clientX)*5/canvas.clientWidth
 pitch=clamp(pitch+(e.clientY-old.clientY)*4/canvas.clientHeight,-Math.PI/2,Math.PI/2)
 draw()
}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>pointers.delete(e.pointerId)
// Cap idle animation independently of interactive draws. Sleep off-screen.
let timer,last
function tick(){
 const now=performance.now()
 phase+=Math.min(.12,(now-last)/1000)*(index===14?2.4:index===11?3:3.8)
 last=now
 draw()
 timer=setTimeout(tick,1000/22)
}
function syncMotion(){
 clearTimeout(timer)
 const label=playing?'Pause animation':'Play animation'
 $('#motion').title=label
 $('#motion').setAttribute('aria-label',label)
 $('#symbol').setAttribute('d',playing?'M9 5v14M15 5v14':'M7 4l12 8-12 8Z')
 if(active&&mesh&&!locked&&playing&&!document.hidden){last=performance.now();tick()}
}
$('#motion').onclick=()=>{playing=!playing;syncMotion()}

 const resize=new ResizeObserver(draw)
 resize.observe(canvas)
 document.addEventListener('visibilitychange',syncMotion)
 return {
  show(i,hidden=false){
   index=i;locked=hidden;mesh=model(i);rig(mesh);phase=0
   if(root!==document){
    const height=joints.reduce((max,v)=>Math.max(max,Math.abs(v.y)),.17)
    fit=.407/height
   }
   canvas.style.filter=locked?'drop-shadow(0 0 12px #aac8a936)':''
   canvas.setAttribute('aria-label',hidden?'Unknown fish silhouette':fish[i][0]+' 3D model')
   $('#motion').style.visibility=hidden?'hidden':''
   reset();syncMotion()
  },
  thumbnail(target,i,hidden){
   locked=hidden;paint(target,model(i),0,0,1,true);locked=false
  },
  reset,scale,
  destroy(){active=false;clearTimeout(timer);resize.disconnect();document.removeEventListener('visibilitychange',syncMotion);mesh=buffer=null;joints=[];canvas.width=1}
 }
}
