export function skiffAudio(ctx,output){
 const clips={},loops={},last={}
 const random=(a,b)=>a+Math.random()*(b-a)
 let nextCreak=0,nextLock=0,nextImpact=0
 function voice(buffer,rate,volume,pan,loop=false,delay=0){
  const source=ctx.createBufferSource(),gain=ctx.createGain(),position=ctx.createStereoPanner()
  source.buffer=buffer
  source.playbackRate.value=rate
  source.loop=loop
  gain.gain.value=volume
  position.pan.value=pan
  source.connect(gain).connect(position).connect(output)
  source.onended=()=>{source.disconnect();gain.disconnect();position.disconnect()}
  source.start(ctx.currentTime+delay,loop?random(0,buffer.duration):0)
  return {gain:gain.gain,pan:position.pan,rate:source.playbackRate}
 }
 async function load(name,loop=false){
  const path=name.startsWith('wood')?'movement':'skiff'
  const res=await fetch(new URL('./'+path+'/'+name+'.wav',import.meta.url))
  if(!res.ok)throw Error(name)
  const clip=await ctx.decodeAudioData(await res.arrayBuffer())
  if(loop)loops[name]=voice(clip,1,0,0,true)
  else clips[name]=clip
 }
 for(const name of ['pull','hull','wake'])load(name,true).catch(console.warn)
 for(const kind of ['wood','knock','dip','drip','strain','bump']){
  for(let i=0;i<3;i++)load(kind+i).catch(console.warn)
 }
 function hit(kind,level,pan=0,rate=1,delay=0){
  const i=((last[kind]??0)+1+Math.floor(Math.random()*2))%3
  last[kind]=i
  const clip=clips[kind+i]
  if(clip)voice(clip,rate*random(.93,1.07),level*random(.9,1.06),pan,false,delay)
 }
 function layer(name,level,pan,rate,decay){
  const v=loops[name]
  if(!v)return
  v.gain.setTargetAtTime(level,ctx.currentTime,decay)
  v.pan.setTargetAtTime(pan,ctx.currentTime,.07)
  v.rate.setTargetAtTime(rate,ctx.currentTime,.14)
 }
 return {
  board(aboard){
   if(aboard){
    hit('wood',.32,0,.83)
    hit('dip',.29,-.3,.68,.08)
    hit('strain',.15,.21,.78,.12)
   }else{
    hit('knock',.39,.26,.91)
    hit('dip',.14,.32,.71,.06)
    hit('wood',.31,-.1,1,.26)
   }
   nextCreak=ctx.currentTime+random(5,12)
  },
  blade(wet,pan){
   hit(wet?'dip':'drip',wet?.23:.13,pan,1,pan>0?.026:0)
   if(wet&&ctx.currentTime>=nextLock){
    hit('strain',.098,pan*.5,1.2,.055)
    nextLock=ctx.currentTime+1
   }
  },
  impact(pier,speed){
   if(ctx.currentTime<nextImpact||speed<.65)return
   const power=Math.min(speed/5.8,1)
   hit(pier?'knock':'bump',.18+.26*power)
   hit('dip',.15*power,.05,.74,.04)
   nextImpact=ctx.currentTime+.9
  },
  update(distance,pan,speed,wet,rowing){
   const near=Math.max(0,1-distance/13)**2
   const power=Math.min(1,Math.abs(speed)/5.8)
   layer('wake',power*.227,0,.8+power*.32,.29)
   layer('pull',wet*(.094+power*.042),0,.91+.16*power,.052)
   layer('hull',near*(.15-.085*power),pan,.84,.4)
   if(near>.06&&!rowing&&ctx.currentTime>=nextCreak){
    hit('strain',.105*near,pan,.66)
    nextCreak=ctx.currentTime+random(9,23)
   }
  },
  pause(){
   for(const v of Object.values(loops))v.gain.setTargetAtTime(0,ctx.currentTime,.05)
  }
 }
}
