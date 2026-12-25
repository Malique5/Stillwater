import {atPier,channelRoute} from './channel-route.js'
import {breach} from './breach.js?v=arc'
const {sin,cos,hypot,atan2,PI}=Math
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const ease=t=>clamp(t)**2*(3-2*clamp(t))
export const spawnDistance=190
export const spawnDefaults={enabled:true,distance:spawnDistance,base:18,peak:60,ramp:120}
export function spawnOptions(values){
 const bounded=(key,min,max)=>Number.isFinite(values?.[key])?clamp(Math.round(values[key]),min,max):spawnDefaults[key]
 const base=bounded('base',0,100)
 return {enabled:values?.enabled!==false,distance:bounded('distance',20,400),base,peak:Math.max(base,bounded('peak',0,100)),ramp:bounded('ramp',5,300)}
}
const warningSeconds=.5
// Use the snout as the navigation point. The hull is a capsule along its keel.
function touches(s,b){
 const x=s.x-b.x,z=s.z-b.z
 const u=clamp(x*sin(b.a)+z*cos(b.a),-1.18,1.18)
 return hypot(x-u*sin(b.a),z-u*cos(b.a))<1.18
}
export function predator(shore,event,random=Math.random){
 const s={mode:'away',hp:100,cool:0,age:0,x:0,z:0,a:0,depth:-1,tilt:0,bend:0,gape:0,kick:0,shock:0}
 let blocked=0,route,waypoint,repath=0,ambush,untilRush,rushCooldown=0
 // Vary the combo length, with a separate time floor for rapid attacks.
 const comboLength=()=>random()<.5?2:3
 function pierTarget(b){return route?.pier(b)}
 function change(mode){
  s.mode=mode;s.age=0;event(mode,s)
 }
 let options=spawnOptions()
 function configure(values){
  options=spawnOptions(values)
  exposure=options.enabled?Math.min(exposure,options.ramp):0
 }
 let exposure=0,wreck,landing
 function inTerritory(b){
  return options.enabled&&hypot(b.x-7.55,b.z+12.3)>options.distance&&shore(b.x,b.z)<-2
 }
 function chance(){return options.enabled?(options.base+(options.peak-options.base)*exposure/options.ramp)/100:0}
 function eligible(b){
  return (s.mode==='away'||s.mode==='patrol')&&s.cool<=0&&inTerritory(b)
 }
 function start(b,angle,forced=false,manual=false){
  if(manual){
   if(!['away','patrol'].includes(s.mode)||atPier(b)||shore(b.x,b.z)>=-2)return false
  }else if(!eligible(b)||(!forced&&random()>=chance()))return false
  for(const offset of [.25,-.25,.65,-.65,0,1.1,-1.1,1.55,-1.55,PI]){
   const a=angle+offset,dx=cos(a),dz=sin(a)
   let clear=true
   for(let k=2;k<=15.6;k+=.65)if(shore(b.x+k*dx,b.z+k*dz)>-1.25){clear=false;break}
   if(!clear)continue
   // Reuse the nearby animal instead of popping it to the other side of the boat.
   if(s.mode==='patrol'&&hypot(s.x-b.x,s.z-b.z)<24&&route.visible(s,b,.25)){
    s.long=false;s.gape=s.bend=s.tilt=s.kick=0
   }else Object.assign(s,{x:b.x+5.55*dx,z:b.z+5.55*dz,a:a+PI,depth:-1.86,tilt:0,bend:0,kick:0,gape:0,long:false})
   route??=channelRoute(shore)
   waypoint=null;repath=0;blocked=0
   rushCooldown=0
   untilRush=b.preview?1:comboLength()
   exposure=0
   change('warning')
   return true
  }
  return false
 }
 function withdraw(){
  s.from=s.depth;s.cool=55;change('dive')
 }
 function stop(){
  if(s.mode!=='warning'||s.age>=warningSeconds-1e-9)return false
  withdraw();return true
 }
 function rescue(){
  if(s.mode!=='dead')return
  s.hp=100;s.shock=0;s.cool=60
  change('patrol');event('rescue',s)
 }
 function dock(){exposure=0;s.hp=100;if(s.mode!=='patrol')s.mode='away';s.shock=0}
 function packet(){
  if(s.mode==='away')return null
  return [s.x,s.z,s.a,s.depth,s.tilt,s.bend,s.gape,s.kick].map(v=>Math.round(v*1000)/1000)
 }
 function hit(amount){
  s.hit=true;s.hp=Math.max(0,s.hp-amount);s.shock=1;event('impact',s)
  if(!s.hp){
   wreck={x:s.x,z:s.z}
   landing={depth:s.depth,tilt:s.tilt,bend:s.bend,kick:s.kick,gape:s.gape}
   change('sinking')
  }
 }
 // Lock the interception point before diving. Neither braking nor steering
 // can pull the ambush onto the skiff once the shadow starts moving.
 function planRush(b){
  if(!(b.speed>3.8)||hypot(b.x-s.x,b.z-s.z)>17)return null
  const fx=-sin(b.a),fz=-cos(b.a),first=random()<.5?1:-1
  for(const side of [first,-first]){
   const rx=-fz*side,rz=fx*side
   const point=(u,v)=>({x:b.x+fx*u+rx*v,z:b.z+fz*u+rz*v})
   let duration=1.25,lead,entry
   // Estimated time to overtake, then curve inwards across the bow.
   for(let i=0;i<6;i++){
    lead=b.speed*(duration+.46)
    entry=point(lead-2.5,6)
    duration=Math.max(1.12,(hypot(entry.x-s.x,entry.z-s.z)+PI*1.25)/17.5)
   }
   const origin={x:s.x,z:s.z}
   function path(u){
    if(u<.78){
     const k=u/.78
     return {x:origin.x+(entry.x-origin.x)*k,z:origin.z+(entry.z-origin.z)*k}
    }
    const a=(u-.78)*PI/.44
    return point(lead-2.5+2.5*sin(a),3.5+2.5*cos(a))
   }
   const cross=t=>point(lead,3.5-7.6*t)
   if(atPier(cross(.46))||!route.visible(origin,entry,.45)||!route.visible(path(1),cross(1),.9))continue
   let clear=true
   for(let j=0;j<=12;j++){
    const p=path(.78+.22*j/12)
    if(!route.open(p.x,p.z,.9))clear=false
   }
   if(clear)return {duration,path,cross,a:atan2(-rz,-rx)}
  }
 }
 function step(dt,b){
  s.age+=dt;s.cool=Math.max(0,s.cool-dt);s.shock*=Math.exp(-dt*4.8)
  if(s.mode==='away'||s.mode==='patrol'){
   // Carry risk across casts. A short detour into the shallows won't erase it.
   if(s.cool<=0)exposure=clamp(exposure+(b&&inTerritory(b)?dt:-3*dt),0,options.ramp)
   if(s.mode==='away')return
  }
  rushCooldown=Math.max(0,rushCooldown-dt)
  const t=s.age
  function swim(distance){
   const x=s.x+cos(s.a)*distance,z=s.z+sin(s.a)*distance
   // No strikes across peninsulas, even if the skiff turns around a headland.
   if(!route.visible(s,{x,z},.25))return false
   blocked=0;s.x=x;s.z=z;return true
  }
  if(s.mode==='sinking'){
   // Carry the lunge through the hull, settle at the surface, then swim on.
   const u=ease(t/.66)
   swim(dt*(1.65+5.6*Math.exp(-5*t)))
   s.depth=landing.depth*(1-u)+(-.69+.05*sin(t*4))*u
   s.gape=landing.gape*(1-ease(t/.34))
   s.tilt=landing.tilt*(1-u)+.17*sin(PI*u)
   s.bend=landing.bend*(1-u);s.kick=landing.kick*(1-u)
   if(t>=1.65)change('dead')
   return
  }
  if(s.mode==='patrol'||s.mode==='dead'){
   // Orbit the impact site, independent of the rescued player's new position.
   const x=s.x-wreck.x,z=s.z-wreck.z
   const desired=atan2(z,x)+PI/2+Math.atan((hypot(x,z)-4)*.65)
   const turn=atan2(sin(desired-s.a),cos(desired-s.a))
   s.a+=clamp(turn,-dt*1.3,dt*1.3)
   if(!swim(dt*1.7))s.a+=dt*2.9
   s.a=atan2(sin(s.a),cos(s.a))
   s.depth=-.69+.05*sin(2.3*t)
   return
  }
  const dx=b.x-s.x,dz=b.z-s.z,d=hypot(dx,dz)
  if(s.mode==='dive'){
   s.depth=s.from+(-3.2-s.from)*ease(t/1.4);s.gape*=Math.exp(-9*dt)
   if(t>=1.4)change('away')
   return
  }
  if(s.mode==='warning'){
   swim(1.6*dt)
   if(t>=warningSeconds-1e-9)change('pursue')
   return
  }
  if(atPier(b)){withdraw();return}
  if(s.mode==='rush'){
   const u=clamp(t/ambush.duration),p=ambush.path(u)
   s.a=atan2(p.z-s.z,p.x-s.x);s.x=p.x;s.z=p.z
   s.depth=-2.04;s.gape=s.kick=s.bend=s.tilt=0
   if(u>=1){s.a=ambush.a;s.hit=false;change('burst')}
   return
  }
  if(s.mode==='burst'){
   const u=clamp(t),p=ambush.cross(u)
   s.x=p.x;s.z=p.z
   const arc=4*u*(1-u)
   s.depth=-2.04+3.48*arc;s.tilt=-.5*cos(PI*u)*sin(PI*u)**.5
   s.kick=arc;s.bend=-.58*arc
   s.gape=1.44*(ease(u/.32)-ease((u-.52)/.25))
   if(!s.hit&&u>.2&&u<.81&&touches(s,b)&&route.visible(s,b,.24))hit(35)
   if(s.hp&&u===1){
    s.from=s.depth;s.nextLong=false;change('recover')
   }
   return
  }
  const clearPath=route.visible(s,b,.32)
  if(s.mode==='pursue'){
   // Keep following navigable water, even out of sight or inside the spawn exclusion.
   repath-=dt
   if(clearPath)waypoint=null
   else if(repath<=0||!waypoint||hypot(waypoint.x-s.x,waypoint.z-s.z)<.6){
    waypoint=route.follow(s,b)
    repath=.34
   }
   const target=waypoint||b
   const desired=atan2(target.z-s.z,target.x-s.x)
   const turn=atan2(sin(desired-s.a),cos(desired-s.a))
   s.a+=clamp(turn,-dt*4.2,dt*4.2)
   s.a=atan2(sin(s.a),cos(s.a))
   s.depth+=(-1.05-s.depth)*(1-Math.exp(-dt*5))
   const reach=s.long?9.35:5.45
   if(clearPath&&d<=reach&&Math.abs(turn)<.24){
    if(t>.32){
     s.distance=0;s.hit=false
     change('strike')
    }
   }else if(Math.abs(turn)<1.2){
    const chaseSpeed=d>14?11.2:8.3+1.1*sin(4*t)
    const advance=Math.min(dt*chaseSpeed,hypot(target.x-s.x,target.z-s.z))
    if(!swim(advance)){
     s.a=desired
     if(!swim(advance)){
      blocked+=dt
      if(blocked<.15){waypoint=null;repath=0;return}
      // A coarse route sample can miss the inner lip of a bend.
      // Steer into open water before trying the same waypoint again.
      for(const offset of [.45,-.45,.9,-.9,1.45,-1.45,2,-2]){
       const a=desired+offset
       if(!route.open(s.x+cos(a)*.55,s.z+sin(a)*.55,.34))continue
       s.a=a
       if(swim(advance))break
      }
      waypoint=null;repath=0;blocked=0
     }
    }
   }
   return
  }
  if(s.mode==='strike'){
   // Once launched, the jaws follow a fixed course. Rowing can make them miss.
   let distance
   if(s.long){
    const j=breach(t*1.32)
    distance=(2.8-j.x)*10/7+4.45*t
    s.gape=j.gape;s.bend=j.bend;s.tilt=j.tilt;s.kick=j.kick;s.depth=(j.y-.63)*10/7
   }else{
    const thrust=ease((t-.23)/.65)
    distance=4.65*thrust+3.62*t
    s.gape=1.04*(ease(t/.41)-ease((t-.72)/.19))
    s.kick=sin(PI*thrust);s.tilt=-.12*s.kick
    s.depth=-1.09+.74*s.kick
   }
   const clear=swim(distance-s.distance)
   s.distance=distance
   if(!s.hit&&clear&&clearPath&&t>(s.long?1.02:.19)&&touches(s,b)){
    hit(s.long?45:25)
    if(!s.hp)return
   }
   if(s.hit||!clear||t>=(s.long?1.75:.91)){
    untilRush--
    s.from=s.depth;s.nextLong=!s.long&&random()<.3
    change('recover')
   }
   return
  }
  if(s.mode==='recover'){
   s.depth=s.from+(-1.04-s.from)*ease(t/.63)
   s.gape*=Math.exp(-dt*10);s.tilt*=Math.exp(-dt*6);s.bend*=Math.exp(-dt*6);s.kick*=Math.exp(-dt*6)
   if(s.long&&s.hit&&t<.35)swim(3.4*dt*(1-ease(t/.35)))
   else if(d<(s.nextLong?9.1:5.3))swim(-(s.nextLong?6.3:3.8)*dt)
   if(t>(s.nextLong?1.16:.89)){
    if(untilRush<=0&&rushCooldown===0&&(ambush=planRush({...b}))){
     untilRush=comboLength();rushCooldown=12
     s.long=false;change('rush');return
    }
    s.long=s.nextLong
    change('pursue')
   }
  }
 }
 return {s,configure,eligible,chance,start,step,stop,dock,rescue,packet,pierTarget}
}
