// Pre-rendered instruments and calls keep the chase cheap on phones.
export function luparAudio(ctx,output){
 const buffers=new Map(),loading=new Set()
 const mix=ctx.createGain(),score=ctx.createGain()
 score.connect(mix);mix.connect(output)
 let track=null,paused=false,lastUpdate=-1,nextLoad=0
 async function load(name){
  if(buffers.has(name)||loading.has(name))return
  loading.add(name)
  try{
   const res=await fetch(new URL('./lupar/'+name+'.mp3',import.meta.url))
   if(res.ok)buffers.set(name,await ctx.decodeAudioData(await res.arrayBuffer()))
  }catch{}finally{loading.delete(name)}
 }
 function prepare(){
  if(ctx.currentTime<nextLoad)return
  nextLoad=ctx.currentTime+8
  for(const name of ['under','snap','surge','breach','bellow','pursuit'])load(name)
 }
 function play(name,volume,rate=1,loop=false){
  const buffer=buffers.get(name)
  if(!buffer)return null
  const src=ctx.createBufferSource()
  src.buffer=buffer;src.loop=loop;src.playbackRate.value=rate
  if(loop)src.connect(score)
  else{
   const gain=ctx.createGain()
   gain.gain.value=volume
   src.connect(gain);gain.connect(mix)
  }
  src.start()
  return src
 }
 function end(){
  if(!track)return
  const now=ctx.currentTime
  score.gain.setTargetAtTime(0,now,.16)
  track.stop(now+.8);track=null
 }
 function cue(mode,long){
  const rate=.91+Math.random()*.15
  switch(mode){
   case 'warning':return play('under',.69,rate)
   case 'strike':return play(long?'bellow':'snap',.55,rate)
   case 'rush':return play('surge',.49,1)
   case 'burst':return play('breach',.63,rate)
   case 'dive':case 'sinking':case 'away':end()
  }
 }
 function update(mode,hp,gap){
  const now=ctx.currentTime
  if(!track){
   if(!buffers.has('pursuit'))return
   score.gain.setValueAtTime(0,now)
   track=play('pursuit',1,1,true)
   lastUpdate=-1
  }
  if(now-lastUpdate<.06)return
  lastUpdate=now
  const danger=Math.max(0,1-gap/19),damage=1-hp/100
  // Hollow out the music for the passing shadow, then restore the pulse.
  const duck=mode==='rush'?.18:mode==='burst'||mode==='strike'?.54:1
  score.gain.setTargetAtTime((.28+.085*danger+.06*damage)*duck,now,duck<1?.045:.18)
  track.playbackRate.setTargetAtTime(.95+.055*danger+.085*damage,now,1.35)
 }
 function pause(value){
  if(value===paused)return
  paused=value;mix.gain.setTargetAtTime(value?0:1,ctx.currentTime,.04)
 }
 return {prepare,cue,update,end,pause}
}
