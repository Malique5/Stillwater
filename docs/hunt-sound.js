export function sound(){
 let ac,out,noise,muted=false
 function unlock(){
  if(ac){ac.resume();return}
  ac=new AudioContext()
  out=ac.createGain();out.gain.value=muted?0:.5;out.connect(ac.destination)
  noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const water=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
  water.buffer=noise;water.loop=true;filter.frequency.value=620;gain.gain.value=.09
  water.connect(filter).connect(gain).connect(out);water.start()
 }
 function voice(type,from,to,life,volume,delay=0){
  if(!ac)return
  const t=ac.currentTime+delay,g=ac.createGain(),n=type==='noise',src=n?ac.createBufferSource():ac.createOscillator()
  let f
  if(n){src.buffer=noise;const band=ac.createBiquadFilter();band.type='lowpass';src.connect(band).connect(g);f=band.frequency}
  else{src.type=type;src.connect(g);f=src.frequency}
  f.setValueAtTime(from,t);f.exponentialRampToValueAtTime(to,t+life)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+Math.min(.08,life*.13));g.gain.exponentialRampToValueAtTime(.0001,t+life)
  g.connect(out);src.start(t);src.stop(t+life)
 }
 function growl(){
  if(!ac)return
  const start=ac.currentTime,duration=1.35
  const throat=ac.createBuffer(1,Math.floor(ac.sampleRate*duration),ac.sampleRate),d=throat.getChannelData(0)
  let phase=0
  for(let i=0;i<d.length;i++){
   let t=i/ac.sampleRate,f=74+22*Math.sin(t*4)-13*t+3*Math.sin(t*89)
   phase+=2*Math.PI*f/ac.sampleRate
   d[i]=Math.min(1,t*15)*(1-t/duration)**.64*(.66+.28*Math.sin(t*105)+.05*Math.sin(t*77))*(.57*Math.sin(phase)+.32*Math.sin(2*phase)+.23*Math.sin(3*phase)+.1*Math.random())
  }
  const src=ac.createBufferSource();src.buffer=throat;src.connect(out);src.start(start)
  voice('noise',460,80,1.4,1.3)
 }
 function splash(power=1){voice('noise',3300,290,.99,.59*power);voice('sine',118,43,.44,.35*power)}
 function hit(){splash();voice('triangle',219,38,.47,.82);voice('noise',1600,100,.24,.85,.06)}
 return {unlock,growl,splash,hit,mute(){muted=!muted;if(ac)out.gain.value=muted?0:.5;return muted},pause(p){if(ac)p?ac.suspend():ac.resume()}}
}
