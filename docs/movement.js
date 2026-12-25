export function movementAudio(ctx,output){
 const clips={},last={}
 const counts={dirt:4,grass:4,stone:4,wood:4,coat:3,gear:3,shuffle:3}
 for(const [kind,count] of Object.entries(counts)){
  for(let i=0;i<count;i++){
   const name=kind+i
   fetch(new URL('./movement/'+name+'.wav',import.meta.url))
    .then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
    .then(buffer=>{clips[name]=buffer}).catch(()=>{})
  }
 }
 function play(kind,volume,pan,delay=0){
  const count=counts[kind]
  const index=((last[kind]??0)+1+Math.floor(Math.random()*(count-1)))%count
  last[kind]=index
  const buffer=clips[kind+index]
  if(!buffer)return
  const src=ctx.createBufferSource(),gain=ctx.createGain(),position=ctx.createStereoPanner()
  src.buffer=buffer
  src.playbackRate.value=.93+.14*Math.random()
  gain.gain.value=volume*(.84+.22*Math.random())
  position.pan.value=pan
  src.connect(gain).connect(position).connect(output)
  src.onended=()=>{src.disconnect();gain.disconnect();position.disconnect()}
  src.start(ctx.currentTime+delay)
 }
 let side=-1,nextGear=0
 return {
  step(surface){
   side=-side
   play(surface,surface==='wood'?.39:.33,side*.13)
   play('coat',.086,-side*.12,.035)
   if(ctx.currentTime>nextGear){
    play('gear',surface==='wood'?.012:.052,.24,.093)
    nextGear=ctx.currentTime+1.3+Math.random()*2.5
   }
  },
  stop(){play('shuffle',.135,side*.09,.045)}
 }
}
