// Continuous stereo beds and intermittent calls share the game's sound toggle.
export function lakeAudio(ctx,shore,groundY,output=ctx.destination){
 const master=ctx.createGain()
 master.gain.value=0
 master.connect(output)
 const beds={},calls=[],samples=new Map()
 const random=(a,b)=>a+Math.random()*(b-a)
 let enabled=false,next=0
 function fade(param,value,seconds=.65){
  param.setTargetAtTime(value,ctx.currentTime,seconds)
 }
 function load(name){
  if(!samples.has(name))samples.set(name,fetch(new URL('./ambience/'+name+'.wav',import.meta.url))
   .then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer()})
   .then(data=>ctx.decodeAudioData(data)).catch(()=>{samples.delete(name);return null}))
  return samples.get(name)
 }
 function voice(buffer,loop,rate){
  const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
  source.buffer=buffer;source.loop=loop;source.playbackRate.value=rate
  source.connect(gain).connect(pan).connect(master)
  gain.gain.value=0
  source.onended=()=>{source.disconnect();gain.disconnect();pan.disconnect()}
  return {source,gain:gain.gain,pan:pan.pan}
 }
 async function bed(name){
  const buffer=await load(name)
  if(!buffer)return
  beds[name]=[-1,1].map((side,i)=>{
   const v=voice(buffer,true,random(.95,1.04))
   v.pan.value=side*.56
   v.source.start(0,(.13+i*.5)*buffer.duration)
   return v
  })
 }
 for(const name of ['pines','lap','leaves','crickets'])bed(name)
 const events=[
 // sample, habitat, interval in seconds, volume, audible radius
  ['bird','woods',9,23,.21,55],['frog','edge',7,18,.16,20],
  ['splash','water',11,28,.31,33],['crow','woods',42,98,.13,65],
  ['pecker','woods',37,79,.17,44],['branch','woods',19,39,.14,24],
  ['drop','cliff',4,9,.21,13],['thunder','sky',150,330,.14,250]
 ].map(([name,habitat,min,max,level,radius])=>({name,habitat,min,max,level,radius,due:ctx.currentTime+random(min*.3,min)}))
 function site(p,e){
  for(let i=0;i<32;i++){
   const a=random(0,Math.PI*2),r=random(e.radius*.19,e.radius*.78)
   const x=p.x+r*Math.sin(a),z=p.z+r*Math.cos(a),d=shore(x,z)
   if(e.habitat==='sky'||e.habitat==='woods'&&d>6&&!(Math.abs(x)<16&&z>0&&z<20)||
      e.habitat==='edge'&&Math.abs(d)<1.6||e.habitat==='water'&&d< -2||
      e.habitat==='cliff'&&d>0&&d<4&&groundY(x,z)>2.6)return {x,z}
  }
 }
 async function trigger(e,point,p,rightX,rightZ,low){
  const buffer=await load(e.name==='bird'?'bird'+Math.floor(random(0,3)):e.name)
  if(!buffer||!enabled)return
  const v=voice(buffer,false,random(.88,1.11))
  const call={...point,...v,e,volume:e.level*random(.69,1),until:ctx.currentTime+buffer.duration/v.source.playbackRate.value}
  position(call,p,rightX,rightZ,low,true)
  calls.push(call)
  v.source.start()
 }
 function position(v,p,rightX,rightZ,low,initial=false){
  const dx=v.x-p.x,dz=v.z-p.z,r=Math.hypot(dx,dz)
  const pan=.86*(dx*rightX+dz*rightZ)/Math.max(1,r)
  const level=v.volume*Math.max(0,1-r/v.e.radius)*(v.e.habitat==='sky'?1:low)
  if(initial){v.pan.value=pan;v.gain.value=level}
  else{fade(v.pan,pan,.09);fade(v.gain,level,.025)}
 }
 function update(p,rightX,rightZ){
  const now=ctx.currentTime
  if(!enabled||now<next)return
  next=now+.075
  const d=shore(p.x,p.z),height=Math.max(0,p.y-Math.max(0,groundY(p.x,p.z)))
  const low=1/(1+height*.07),woods=Math.min(1,Math.max(0,(d+16)/26)),near=Math.exp(-Math.abs(d)*.125)
  const levels={pines:.112+.108*woods,leaves:.136*woods*low,
   lap:low*(.037+.193*near+(d<0?.083:0)),crickets:low*(.012+.047*woods+.019*near)}
  for(const name in beds)for(const v of beds[name])fade(v.gain,levels[name])
  for(const e of events){
   if(now<e.due)continue
   e.due=now+random(e.min,e.max)
   const point=site(p,e)
   if(point&&calls.length<3)trigger(e,point,p,rightX,rightZ,low)
  }
  for(let i=calls.length-1;i>=0;i--){
   const v=calls[i]
   if(now>=v.until){calls.splice(i,1);continue}
   position(v,p,rightX,rightZ,low)
  }
 }
 let ducked=false
 function mix(){
  fade(master.gain,enabled?(ducked?.10:.82):0,enabled?.15:.015)
 }
 return {update,duck(value){
  if(ducked===value)return
  ducked=value
  mix()
 },setEnabled(value){
  if(value===enabled)return
  enabled=value
  mix()
 }}
}
