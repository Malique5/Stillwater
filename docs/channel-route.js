// Both the safe area and the docking action use the same pier footprint.
export function atPier({x,z}){
 return Math.hypot(Math.max(0,Math.abs(x)-6.24),Math.max(0,Math.abs(z+11.84)-1.92))<3.5
}
export function channelRoute(shore){
 const width=402,size=width*521,water=new Uint8Array(size)
 const key=(x,z)=>Math.round(x)+130+(Math.round(z)+468)*width
 const X=i=>i%width-130,Z=i=>Math.floor(i/width)-468
 const queue=new Int32Array(size),previous=new Int32Array(size),home=new Int32Array(size)
 const dirs=[1,-1,width,-width,width+1,width-1,1-width,-1-width]
 function open(x,z,margin){
  return shore(x,z)<-margin&&Math.hypot((x-8)/(4.2+margin),(z+27)/(2.9+margin))>1&&
   !(Math.abs(x)<6.24+margin&&Math.abs(z+11.84)<1.92+margin)&&
   !(Math.abs(x)<1.39+margin&&z>=-10-margin&&z<4.48+margin)
 }
 function visible(a,b,margin=.42){
  const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.hypot(dx,dz)*4)
  for(let i=1;i<=n;i++)if(!open(a.x+dx*i/n,a.z+dz*i/n,margin))return false
  return true
 }
 function nearest(p,level){
  const cell=key(p.x,p.z)
  if(water[cell]>=level)return cell
  let best=-1,dist=Infinity
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
   const k=cell+i+j*width
   if(water[k]>=level&&i*i+j*j<dist&&visible(p,{x:X(k),z:Z(k)},.2)){
    best=k;dist=i*i+j*j
   }
  }
  return best
 }
 function flood(parent,start,stop,level){
  parent.fill(-1)
  if(start<0)return
  let first=0,end=1;queue[0]=start;parent[start]=start
  while(first<end){
   const k=queue[first++]
   if(k===stop)return
   for(const dir of dirs){
    const i=k+dir
    if(water[i]>=level&&parent[i]===-1){
     if(Math.abs(dir)>width-2&&Math.abs(dir)!==width){
      const side=dir-Math.sign(dir)*width
      if(water[k+side]<level||water[i-side]<level)continue
     }
     queue[end++]=i;parent[i]=k
    }
   }
  }
 }
 for(let i=0;i<size;i++){
  const x=X(i),z=Z(i)
  if(i%width!==0&&i%width!==width-1&&open(x,z,.55))water[i]=open(x,z,2.15)?2:1
 }
 flood(home,key(0,-16),-1,2)
 function waypoint(p,tree,level,range){
  let i=nearest(p,level)
  if(i<0||tree[i]===-1)return null
  let target={x:X(i),z:Z(i)}
  for(let j=0;j<range&&tree[i]!==i;j++){
   i=tree[i]
   const next={x:X(i),z:Z(i)}
   if(!visible(p,next,level===2?1.34:.25))break
   target=next
  }
  return target
 }
 return {
  visible,open,
  pier(p){return waypoint(p,home,2,13)},
  follow(p,b){
   const dest=nearest(b,1),start=nearest(p,1)
   if(start<0||dest<0)return null
   flood(previous,dest,start,1)
   return waypoint(p,previous,1,7)
  }
 }
}
