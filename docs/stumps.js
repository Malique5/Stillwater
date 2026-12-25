// Front of the TV is at z=18.74. The ends of the row curve toward it.
export const seats=[-2.7,-.9,.9,2.7].map((x,index)=>{
 const z=18.74-Math.sqrt(7.55**2-x*x)
 return {x,z,yaw:Math.atan2(x,z-18.74),mode:7+index}
})
// A cloned avatar can have half-turns on X and Z even when the original
// only changed yaw. Reset all axes before applying the seated heading.
export function faceTV(body,seat){
 body.rotation.set(0,seat.yaw,0)
}
export function buildSeats({obj,cyl,groundY,obstacles}){
 for(const seat of seats){
  const {x,z,mode}=seat,y=groundY(x,z)
  seat.y=y
  obstacles.push([x,z,.37])
  const wood=(height,r,h,c)=>obj(cyl,c,x,y+height,z,r,h,r)
  wood(.16,.415,.42,0x54321e)
  wood(.314,.375,.37,0x794627)
  wood(.497,.34,.024,0xe0ad69)
  wood(.51,.26,.006,0xb87b46)
  wood(.514,.23,.006,0xd8a262)
  wood(.518,.115,.005,0xbc8249)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,dx=Math.sin(a),dz=Math.cos(a)
   const root=obj(cyl,i%2?0x633a21:0x462919,x+.37*dx,y+.16,z+.37*dz,.084,.43,.085)
   root.rotation.set(-.37,a,0,'YXZ')
   if((i+mode)%3===0)obj(cyl,0x4e2a18,x+.36*dx,y+.358,z+.36*dz,.038,.24,.038)
  }
 }
}
export function nearbySeat(p,peers){
 let best=null,distance=1.42
 for(const seat of seats){
  const d=Math.hypot(p.x-seat.x,p.z-seat.z)
  if(d>=distance)continue
  let occupied=false
  for(const peer of peers.values())if(peer.s?.[4]===seat.mode){occupied=true;break}
  if(!occupied){best=seat;distance=d}
 }
 return best
}
export function watch(cam,seat){
 // Work back from the screen size to keep its edges and controls clear of the HUD.
 const distance=Math.max(8.4,13.65/cam.aspect)
 cam.position.set(seat.x*.26,4.1,18.74-distance)
 cam.lookAt(0,5.94,18.74)
}
