import * as T from './t.js'
export const styles=[
 {name:'Pondok Senja',w:5,d:4,porch:1,height:.42,steps:2,roof:0xb4492c,wood:0xbb7142},
 {name:'Rumah Panggung',w:6,d:4,porch:1.5,height:1,steps:5,roof:0x374054,wood:0xb97a44},
 {name:'Kabin Rimba',w:4,d:5,porch:0,height:.42,steps:2,roof:0x38604e,wood:0x965438}
]
export const plots=[[-23,1],[-27,-9],[-35,-19],[-42,-30]].map(([x,z],i)=>({x,z,id:i+1,style:0,base:1.65}))
const trail=[[0,12],[-14,12],[-17,6],[-17,1],[-20,-9],[-28,-19],[-35,-30],[-35,-34]]
export function path(x,z){
 if(x>0||x< -37||z>14||z< -36)return false
 return trail.some(([a,b],i)=>{
  if(!i)return false
  const dx=trail[i-1][0]-a,dz=trail[i-1][1]-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return (x-a-t*dx)**2+(z-b-t*dz)**2<1.45
 })||plots.some(p=>x>p.x&&x<p.x+7&&Math.abs(z-p.z+.6)<.89)
}
export function reserved(x,z){
 return x< -1&&(path(x,z)||plots.some(p=>Math.abs(p.z-z)<4.55&&x>=p.x-10&&x<p.x+6))
}
export function plotAt(x,z){
 return x< -12&&plots.find(p=>Math.abs(p.z-z)<5&&Math.abs(p.x-x)<9)
}
// Local u goes right when looking at the facade. v points toward the water.
export function floorAt(x,z){
 const p=plotAt(x,z)
 if(!p)return null
 const u=p.z-z,v=x-p.x,{w,d,height,steps,porch}=styles[p.style]
 const edge=d/2+porch
 if(v< -d/2)return null
 const side=p.style===2&&u>=2&&u<=4&&v>=-1
 if(!side&&Math.abs(u)>w/2)return null
 if(v<=edge)return p.base+height
 if(Math.abs(u-(side?3:p.style===2?0:.6))>.84||v>=edge+steps*.31)return null
 return p.base+height*(steps-Math.floor((v-edge)/.31))/(steps+1)
}
export function blocked(x,z){
 const p=plotAt(x,z)
 if(!p)return false
 const {w,d,porch}=styles[p.style],u=p.z-z,v=x-p.x,a=w/2,b=d/2,door=p.style===2?0:.6
 if(p.style===2&&u>2&&u<4.25&&v> -1.28&&v<2.6){
  if(u>3.21&&v>-.51&&v<1.77)return true
  if(Math.abs(u-3.89)<.32&&(Math.abs(v+.8)<.32||Math.abs(v-2.3)<.32))return true
 }
 if(p.style===1&&v>b&&v<b+porch+.25&&Math.abs(u)>a-.32&&Math.abs(u)<a+.22)return true
 if(v>b+.3){
  if(p.style===1&&Math.abs(u)<a+.2&&Math.abs(u-door)>.75&&v>b+porch-.32&&v<b+porch+.24)return true
  return Math.abs(Math.abs(u)-(a-.09))<.27&&Math.abs(v-b-porch+.1)<.3&&porch>0
 }
 if(p.style===2&&u< -a&&u> -2.99&&v>=-b-.32)return true
 if(Math.abs(u)>a+.27||v< -b-.27)return false
 if(Math.abs(u)>a-.32||v< -b+.32||(v>b-.31&&Math.abs(u-door)>.33))return true
 return (u< -a+1.44&&v< -b+2.4)||(u>a-1.76&&v< -b+1.5)||
   (u< -a+1.48&&v>b-1.05)||(u>a-.86&&v>b-1.91)
}
// Sweep the complete camera boom against the walls, eaves and side canopy.
// A continuous entry fraction avoids the old 32-step jump near a wall.
export function boomLimit(p,end){
 let hit=1
 const dx=end.x-p.x,dz=end.z-p.z
 function sweep(x0,x1,z0,z1){
  let lo=0,hi=hit
  for(const [origin,delta,min,max] of [[p.x,dx,x0,x1],[p.z,dz,z0,z1]]){
   if(Math.abs(delta)<1e-7){if(origin<min||origin>max)return;continue}
   const a=(min-origin)/delta,b=(max-origin)/delta
   lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b))
   if(hi<lo)return
  }
  hit=lo
 }
 for(const plot of plots){
  const {x,z,style}=plot,{w,d,porch}=styles[style]
  const side=w/2+.5
  sweep(x-d/2-.5,x+d/2+porch+.5,z-side,z+(style===2?3.05:side))
  if(style===2)sweep(x-1.35,x+2.88,z-4.35,z-1.8)
 }
 return hit
}
export function stowed(p){
 const plot=plotAt(p.x,p.z)
 if(!plot)return false
 const {w,d,porch}=styles[plot.style]
 const v=p.x-plot.x,u=plot.z-p.z
 return (Math.abs(u)<w/2+1.15&&v> -d/2-1.15&&v<d/2+porch+1.15)||
   (plot.style===2&&u>1&&u<4.6&&v> -1.6&&v<3.3)
}
export function build(p,style,obj,box,cyl){
 const {w,d,height,steps,porch,roof,wood}=styles[style],a=w/2,b=d/2,H=2.55
 const root=new T.Group()
 root.position.set(p.x,p.base+height,p.z);root.rotation.y=Math.PI/2
 const dark=0x593521,trim=0x764226,brass=0xe4b16a,teal=0x28736c
 const block=(color,x,y,z,s,h,l)=>obj(box,color,x,y,z,s,h,l,root)
 const post=(x,y,z,h,r=.12)=>block(dark,x,y,z,r,h,r)
 function lamp(u,y,v){
  block(0xffb843,u,y,v,.16,.24,.16).material.emissive.set(0xffbf52)
  for(const sign of [-1,1])block(dark,u,y+sign*.14,v,.21,.04,.21)
  for(const sign of [-1,1])block(dark,u+sign*.08,y,v,.018,.27,.18)
 }
 const door=style===2?0:.6,edge=b+porch
 for(let i=0;i<Math.round((d+porch)*4);i++)block([0x9e603e,0xa96940,0xa1623c][i%3],0,-.074,-b+.125+i*.25,w,.148,.25)
 for(const s of [-1,1]){
  for(const v of new Set([-b+.1,edge-.1,b-.1]))post(s*(a-.1),-height/2-.05,v,height+.1,.21)
  block(dark,s*(a-.09),-.21,porch/2,.16,.16,d+porch-.03)
  if(porch)post(s*(a-.09),1.23,edge-.1,2.46)
  if(style===1){
   const u=s<0?-1.6:2.1,L=s<0?2.6:1.6
   for(let i=0;i<9;i++)post(u-L/2+i*L/8,.43,edge-.1,.86,.07)
   block(wood,u,.9,edge-.1,L+.12,.11,.15)
   block(wood,s*(a-.1),.9,b+.7,.1,.1,1.45)
  }
 }
 function stairs(u){
  for(let j=0;j<steps;j++){
   const h=height*(steps-j)/(steps+1)
   block(trim,u,h-height-.09,edge+.15+j*.31,1.64,.08,.30)
   block(wood,u,h-height-.025,edge+.155+j*.31,1.72,.05,.31)
  }
 }
 stairs(door)
 if(style===2){
  block(wood,3,-.1,.75,2,.2,3.5);stairs(3)
  for(const v of [-.8,2.3])post(3.89,1,v,3.1)
  block(roof,3,2.6,.75,2.37,.13,3.85).rotation.z=-.19
  block(trim,3.59,.45,.62,.49,.14,1.65)
  block(wood,3.8,.82,.62,.1,.55,1.65)
  for(const v of [0,1.2])post(3.6,.2,v,.42)
 }
 for(const side of [-1,1]){
  const v=side*b,win=side>0?-1.25:0,half=style===2?.43:.56
  for(let i=0;i<12;i++){
   const y=(i+.5)*H/12,color=wood-(i%3)*0x050303
   let start=-a
   const gaps=[]
   if(i>=4&&i<9)gaps.push([win-half,win+half])
   if(side>0&&i<10)gaps.push([door-.58,door+.58])
   for(const [l,r] of [...gaps,[a,a]]){
    if(l>start)block(color,(l+start)/2,y,v,l-start,H/12,.13)
    start=r
   }
   block(color,side*a,y,0,.13,H/12,d)
  }
  for(const s of [-1,1]){
   post(s*a,H/2,v,H,.19)
   block(dark,win+s*half,1.38,v,.09,1.2,.23)
   block(dark,win,1.38+s*.55,v,2*half+.17,.105,.23)
   if(side>0&&style!==2)block(teal,win+s*(half+.25),1.38,v+.1,.37,1.02,.055)
  }
  block(trim,win,1.38,v,.05,1.1,.11)
  block(trim,win,1.38,v,2*half,.05,.09)
  block(dark,0,H,v,w+.22,.18,.21)
 }
 for(const s of [-1,1])post(door+s*.6,1.1,b,2.2,.145)
 block(dark,door,2.18,b,1.4,.15,.2)
 lamp(door+.87,1.83,b+.21)
 // Gable rises along the depth for the two traditional huts, along width for the A-frame.
 const peak=[1.02,1.94,2.12][style],span=style===2?a:b,slope=peak/span
 for(const s of [-1,1]){
  for(let j=0;j<12;j++){
   const len=2*span*(1-j/12),y=H+peak*(j+.5)/12
   if(style===2)block(wood,0,y,s*b,len,peak/12,.13)
   else block(wood,s*a,y,0,.13,peak/12,len)
  }
  const run=span+.32,L=Math.hypot(run,run*slope),ribRise=.085*Math.hypot(1,slope)
  const panel=style===2?block(roof,s*run/2,H+peak-run*slope/2,0,L,.14,d+.72):block(roof,0,H+peak-run*slope/2,s*run/2,w+.75,.14,L)
  if(style===2)panel.rotation.z=-s*Math.atan(slope)
  else panel.rotation.x=s*Math.atan(slope)
  for(let i=-4;i<=4;i++){
   const rib=style===2?block(0x263f35,s*run/2,H+peak-run*slope/2+ribRise,i*.68,L-.08,.06,.046):block(style?0x222d40:0x8f3624,i*w/8,H+peak-run*slope/2+ribRise,s*run/2,.05,.055,L-.08)
   rib.rotation.copy(panel.rotation)
  }
 }
 if(style===2){
  // Continue the two roof slopes past the eaves, leaving the interior walkable.
  for(const s of [-1]){
   block(roof,s*2.46,1.17,0,2.93,.15,d+.69).rotation.z=-s*1.31
   for(const v of [-b-.34,b+.34])block(dark,s*2.46,1.17,v,2.94,.21,.14).rotation.z=-s*1.31
  }
  block(0xf4af55,0,3.28,b+.09,1.04,.69,.07)
  block(dark,0,3.28,b+.15,.07,.74,.07)
  block(dark,0,3.28,b+.15,1.12,.07,.07)
 }
 if(porch)block(roof,0,2.54,b+porch*.55,w+.55,.14,porch+.48).rotation.x=.19
 // Bed, writing desk, stool, lamp, notebook, woven mat and brass-bound tackle chest.
 const bed=-a+.71
 block(trim,bed,.27,-b+1.16,1.12,.35,2.06)
 block(teal,bed,.52,-b+1.16,1.09,.23,2.03)
 block(0xffedd4,bed,.68,-b+.52,.86,.14,.43)
 block(0x438f83,bed,.68,-b+1.92,1.09,.09,.36)
 for(const s of [-1,1])for(const v of [.18,2.1])post(bed+s*.55,.4,-b+v,.8,.09)
 const desk=a-.91
 block(wood,desk,.79,-b+.54,1.43,.11,.78)
 for(const s of [-1,1])for(const v of [.27,.82])post(desk+s*.58,.38,-b+v,.76,.09)
 lamp(desk-.47,1.02,-b+.48)
 block(0xffe6af,desk,.87,-b+.62,.37,.042,.24).rotation.y=.18
 obj(cyl,0xe2dfcb,desk+.42,.94,-b+.53,.08,.18,.08,root)
 block(wood,desk,.47,-b+1.13,.45,.1,.44);post(desk,.22,-b+1.13,.45,.26)
 block(0xd7a461,0,.017,.29,1.61,.034,1.36)
 for(const s of [-1,1])for(const q of [.65,.71])block(0xa54433,s*q,.041,.29,.035,.014,1.34)
 block(dark,bed,.29,b-.56,1.12,.58,.65)
 block(trim,bed,.55,b-.56,1.17,.15,.69)
 for(const s of [-1,1])block(brass,bed+s*.4,.334,b-.56,.052,.64,.74)
 block(brass,bed,.46,b-.92,.13,.15,.05)
 for(const h of [.12,.65])block(trim,a-.31,h,b-.99,.37,.13,1.36)
 for(let j=0;j<3;j++){
  const v=b-.56-j*.43
  block(0x342628,a-.46,1.14,v,.034,2.14,.034).rotation.z=-.092
  block(brass,a-.52,.49,v,.12,.14,.13)
 }
 root.updateMatrixWorld(true)
 return {objects:root.children,tiles:[],grass:[]}
}
