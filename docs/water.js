// Two long crossing swells in metres. Keep these phases in sync with the lake shader.
export function swell(x,z,t){
 return .041*Math.sin(.52*x+1.22*z-1.62*t)+.021*Math.sin(1.64*x-.74*z-1.94*t)
}

// A seamless wind field. Both renderers sample this same small tile at two scales.
export const wind=new Uint8Array(128*128)
let seed=917
const noise=Float32Array.from(wind,()=>((seed=seed*16807%2147483647)/2147483647)-.5)
function sample(a,x,y,mask){
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
 const left=i&mask,right=(i+1)&mask,row=(j&mask)*128,next=((j+1)&mask)*128
 return (a[row+left]*(1-u)+a[row+right]*u)*(1-v)+(a[next+left]*(1-u)+a[next+right]*u)*v
}
for(let y=0;y<128;y++)for(let x=0;x<128;x++){
 const a=sample(noise,x/8,y/8,15),b=sample(noise,x/4,y/4,31)
 wind[y*128+x]=Math.min(255,Math.max(0,128+156*a+98*b+58*sample(noise,x/2,y/2,63)))
}
export function windAt(x,z){
 return sample(wind,x,z,127)/255-.5
}
