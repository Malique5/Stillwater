// Store recent poses so even a skipped poll preserves turns and short steps.
export function recorder(snapshot){
 const samples=[]
 function sample(){
  const now=Math.round(performance.timeOrigin+performance.now())
  if(now-(samples.at(-1)?.[0]??0)>=34)samples.push([now,...snapshot().slice(0,11)])
  while(samples.length>10||samples[0]?.[0]<now-650)samples.shift()
 }
 return {sample,clear(){samples.length=0},read(){sample();return samples}}
}

const continuous=[0,1,2,3,5,6,7,8,9]
const wrap=d=>Math.atan2(Math.sin(d),Math.cos(d))
// Play back in the sender's time domain. The earliest observed transit time
// includes clock skew. Never reset the playhead on a duplicate response.
export class Motion {
 frames=[]
 out=[]
 offset=Infinity
 buffer=155
 lastArrival=0
 push(player,now){
  const batch=player.trail?.length?player.trail:[[player.seen||now,...player.state]]
  const stamp=batch.at(-1)[0],last=this.frames.at(-1)
  if(last&&stamp<=last[0]&&now-this.lastArrival<2000)return
  const transit=now-stamp
  if(!last||now-this.lastArrival>1400||stamp-last[0]>1400||stamp<=last[0]){
   this.frames.length=0
   this.offset=transit
   this.buffer=155
   this.cursor=stamp-this.buffer
   this.clock=now
  }else{
   this.offset=Math.min(transit,this.offset+.4)
   const want=Math.max(120,Math.min(490,now-this.lastArrival+15))
   this.buffer+=(want-this.buffer)*(want>this.buffer?.42:.05)
  }
  this.lastArrival=now
  for(const frame of batch)if(frame[0]>(this.frames.at(-1)?.[0]??-Infinity))this.frames.push(frame)
  if(this.frames.length>32)this.frames.splice(0,this.frames.length-32)
 }
 read(now){
  const q=this.frames,dt=now-this.clock
  this.clock=now
  const goal=now-this.offset-this.buffer
  this.cursor=dt>700?goal:this.cursor+dt+Math.max(-dt*.12,Math.min(dt*.15,(goal-this.cursor-dt)*.08))
  while(q.length>2&&q[1][0]<=this.cursor)q.shift()
  const a=q[0],b=q[1]||a,s=this.out
  const span=b[0]-a[0],elapsed=this.cursor-a[0]
  const discrete=this.cursor>=b[0]?b:a
  s[4]=discrete[5];s[10]=discrete[11]
  const cut=span>650||a[11]!==b[11]||Math.hypot(b[1]-a[1],b[2]-a[2],b[3]-a[3])>10
  const u=span?Math.max(0,elapsed/span):0
  for(const i of continuous){
   const start=a[i+1],end=b[i+1]
   if(cut){s[i]=discrete[i+1];continue}
   const diff=i===3||i===5?wrap(end-start):end-start
   let f=Math.min(1,u)
   // Coast briefly on a late packet, then stop without indefinite drift.
   if(u>1&&span>=25&&i<=5&&(s[4]===1||s[4]===2)){
    const late=elapsed-span,brake=Math.min(140,Math.max(0,late-110))
    f+=(Math.min(110,late)+brake*(1-brake/280))/span
   }
   s[i]=start+diff*f
  }
  if(this.cursor>b[0]+250&&(s[4]===1||s[4]===2))s[4]=0
  return s
 }
}
