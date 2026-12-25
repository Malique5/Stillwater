import {Vector3} from './t.js'
const down=new Vector3(0,-1,0)
const axis=new Vector3(),knee=new Vector3()
const reach=.66
function segment(mesh,a,b){
 mesh.position.lerpVectors(a,b,.5)
 mesh.quaternion.setFromUnitVectors(down,axis.subVectors(b,a).normalize())
}
const hip=new Vector3()
export function walkCycle(legs){
 let phase=.5,blend=0,dx=0,dz=-1,span=.76
 const parts=legs.map(leg=>{
  const [shin,boot,cuff]=leg.children
  const thigh=leg.children[3]||shin.clone()
  // Fixed half-lengths with a small visual overlap at the knee.
  shin.scale.y=thigh.scale.y=.36
  if(!thigh.parent)leg.add(thigh)
  return {leg,shin,thigh,boot,cuff,ankle:new Vector3()}
 })
 return function step(x,z,yaw,dt,aboard,rowing,seated=false){
  const distance=Math.hypot(x,z)
  const moving=!aboard&&distance>.06*dt&&distance<Math.max(.25,dt*7)
  if(moving){
   const forward=Math.cos(yaw),side=Math.sin(yaw)
   const k=blend?1-Math.exp(-dt*24):1
   dx+=((x*forward-z*side)/distance-dx)*k
   dz+=((x*side+z*forward)/distance-dz)*k
   span=.76-.12*Math.abs(dx)
   phase=(phase+distance/span)%2
  }
  blend=aboard?0:blend+((moving?1:0)-blend)*(1-Math.exp(-dt*26))
  if(blend<.002&&!moving){blend=0;phase=.5}
  // Shorter contact on a sidestep keeps the planted foot close to its hip.
  const contact=.94-.36*Math.abs(dx)
  const spread=Math.max(0,Math.abs(dx)*span*contact*.5-.025)*blend
  let drop=0
  for(let i=0;i<2;i++){
   const {leg,boot,ankle}=parts[i]
   leg.rotation.x=rowing?1.28:0
   const cycle=(phase+i)%2,u=Math.max(0,(cycle-contact)/(2-contact))
   const offset=blend*span*(cycle<=contact?contact*.5-cycle:-contact*.5*Math.cos(Math.PI*u))
   const lift=.15*blend*Math.sin(Math.PI*u)
   const side=dx*offset+(i?spread:-spread),depth=dz*offset
   ankle.set(side,-reach+lift,depth)
   drop=Math.max(drop,reach-lift-Math.sqrt(Math.max(0,reach*reach-side*side-depth*depth)))
   boot.rotation.x=-lift*dz
  }
  // Lower both hips together inside the coat. The feet stay at ground level.
  for(const {leg,shin,thigh,boot,cuff,ankle} of parts){
   leg.position.y=.78-drop
   ankle.y+=drop
   if(seated)ankle.set(0,-.48,-.34)
   boot.position.copy(ankle);boot.position.z-=.05
   // The knee lies on the perpendicular bisector, bending toward local -Z.
   const d2=ankle.lengthSq()
   knee.set(0,0,-1).addScaledVector(ankle,ankle.z/d2).normalize()
   knee.multiplyScalar(.5*Math.sqrt(Math.max(0,reach*reach-d2))).addScaledVector(ankle,.5)
   segment(thigh,hip,knee)
   segment(shin,knee,ankle)
   cuff.position.lerpVectors(knee,ankle,.58)
   cuff.quaternion.copy(shin.quaternion)
  }
 }
}
