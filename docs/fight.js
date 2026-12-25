import {tier} from './collection.js'

// Relative rarity and actual mass both matter, even within a size bracket.
export function hook(id,kg,range,end,settings){
 const power=.56*tier(id)/3+.44*Math.log1p(kg)/Math.log(56)
 const options={...settings,
  width:Math.max(9,settings.width*(1-.43*power)),
  speed:Math.max(.38,settings.speed*(1-.29*power))}
 const required=settings.hits+Math.round(3*power)
 const runAt=Math.random()<.28+.50*power?1+Math.floor(Math.random()*(required-1)):null
 return {kg,power,span:range-end,options,hits:0,lastHit:-1,
  required,runAt,
  time:0,next:.65+Math.random()*.36,pull:0,side:0,dir:1,drift:0}
}
export function distance(f,range,progress){
 return range-progress*f.span
}
// Runs tug the boat and move the float sideways. Only successful checks wind in line.
export function struggle(f,dt){
 const p=f.power
 f.time+=dt
 let burst=false
 if(f.time>=f.next){
  f.start=f.time;f.duration=.76+.54*p+Math.random()*.24
  f.next=f.start+f.duration+1.95-.95*p+Math.random()*.9
  f.dir=Math.random()<.5?-1:1
  burst=true
 }
 const phase=f.start===undefined?1:Math.min(1,(f.time-f.start)/f.duration)
 const strength=Math.max(.22,1-f.time*.034)
 const pull=f.pull=Math.sin(Math.PI*phase)**2*strength
 f.side=f.dir*pull*(.38+1.1*p)+.13*Math.sin(f.time*3.5)
 return burst
}
export function tug(f,dt){
 return Math.max(0,Math.min(.35+1.25*f.power-f.drift,dt*f.pull*(.19+.64*f.power)))
}
