// Distances in metres and times in seconds. The preview starts beyond the safe zone.
export const safeRadius=300, startDistance=480
export const eligible=(distance,fishing,aboard)=>distance>safeRadius&&fishing&&aboard
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const ease=x=>clamp(x)**2*(3-2*clamp(x))
export function encounter(event=()=>{},random=Math.random){
 const s={phase:'ready',time:0,hp:100,z:0,destination:0,target:0,number:0,long:false,auto:false,hits:0}
 function enter(phase){
  s.phase=phase;s.time=0;event(phase,s)
 }
 function begin(auto=false,distance=startDistance){
  if(!eligible(distance,true,true))return false
  Object.assign(s,{auto,distance,hp:100,z:0,destination:0,target:0,number:0,long:false,hits:0})
  enter('fishing');return true
 }
 function attack(){
  s.number++
  // Guarantee one long strike in the demo. During play, allow a cooldown.
  s.long=s.auto?s.number===3:s.number>1&&!s.long&&random()<.3
  s.contact=s.long?1.97:1.18
  s.damage=s.long?45:25
  s.target=s.z
  enter('attack')
 }
 function act(side=0){
  if(s.auto)return
  if(!side&&s.phase==='warning'&&s.time<1)enter('avoided')
  if(side&&['attack','recover'].includes(s.phase))s.destination=clamp(s.destination+side*2.55,-2.55,2.55)
 }
 function step(dt){
  if(s.phase==='ready')return
  s.time+=dt
  if(s.phase==='fishing'&&s.time>=3.4)enter('warning')
  else if(s.phase==='warning'&&s.time>=1)enter('chase')
  else if(s.phase==='chase'&&s.time>=1.45)attack()
  else if(s.phase==='attack'){
   if(s.auto&&s.number===2&&s.time>.4)s.destination=-2.55
   if(s.time>=s.contact){
    s.hit=Math.abs(s.z-s.target)<1.55
    if(s.hit){s.hp=Math.max(0,s.hp-s.damage);s.hits++}
    enter('recover')
   }
  }else if(s.phase==='recover'&&s.time>=1.85){
   if(!s.hp)enter('sunk')
   else if(s.number===5)enter('escaped')
   else attack()
  }
  s.z+=clamp(s.destination-s.z,-dt*5.8,dt*5.8)
 }
 return {s,begin,act,step}
}
