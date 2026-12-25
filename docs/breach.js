// Ten metres span seven viewer units. Join the ballistic arc to the
// underwater push and recovery with matching velocities at both ends.
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function path(t,a,b,start,end,v0,v1){
 const u=(t-a)/(b-a)
 return start+(end-start)*ease(u)+(b-a)*u*(1-u)*((1-u)*v0-u*v1)
}
export function breach(seconds){
 const t=seconds%5.6
 const ramp=(a,b)=>ease((t-a)/(b-a))
 const dt=t-1.53
 const speed=5.6/1.52
 const x=t<.53?2.8:t<1.01?path(t,.53,1.01,2.8,.52*speed,0,-speed):
  t<2.05?-speed*dt:t<2.44?path(t,2.05,2.44,-.52*speed,-2.8,-speed,0):
  -2.8+5.6*ramp(3.38,4.68)
 // Gravity in viewer units, with the centre of mass at the top at 1.53 s.
 const height=1.56-3.43*.52**2,velocity=6.86*.52
 const y=t<.64?-.16-.25*ramp(.1,.64):
  t<1.01?path(t,.64,1.01,-.41,height,0,velocity):
  t<2.05?1.56-3.43*dt*dt:
  t<2.64?path(t,2.05,2.64,height,-.61,-velocity,0):
  -.61-.65*ramp(2.64,3.32)+1.1*ramp(4.72,5.55)
 const tilt=-.39*ramp(.63,1.04)+.73*ramp(1.04,2.02)-.34*ramp(2.02,2.82)
 const bend=-.74*(ramp(.84,1.52)-ramp(1.72,2.39))+.18*(ramp(2.12,2.45)-ramp(2.45,2.84))
 return {t,x,y,tilt,bend,
  gape:1.43*(ramp(.8,1.27)-ramp(1.76,1.96)),
  kick:ramp(.44,.88)-ramp(1.08,1.57)}
}
