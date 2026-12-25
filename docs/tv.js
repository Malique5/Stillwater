export function buildTV({obj,box,obstacles,V}){
 const slab=(x,y,z,w,h,d,c)=>obj(box,c,x,y,z,w,h,d)
 for(const s of [-1,1]){
  const x=s*3.46
  slab(x,4.8,19.32,.36,7.1,.4,0x543924)
  slab(x,1.85,19.32,.69,.85,.7,0x555750)
  slab(x,2.35,19.32,.4,.16,.45,0xaf8550)
  obstacles.push([x,19.32,.38])
  slab(s*4.22,6.05,19,.17,4.94,.53,0x875430)
  for(const y of [3.72,8.38])slab(s*4.22,y,18.72,.2,.22,.08,0xdbac67)
 }
 slab(0,6.05,19,8.38,4.91,.46,0x191e20)
 for(const y of [3.57,8.53])slab(0,y,19,8.75,.16,.66,0x614128)
 slab(0,3.69,18.75,.44,.045,.06,0xffca77)
 const poster=document.createElement('canvas')
 poster.width=512;poster.height=288
 const g=poster.getContext('2d'),bg=g.createLinearGradient(0,0,0,288)
 bg.addColorStop(0,'#183635');bg.addColorStop(1,'#071819')
 g.fillStyle=bg;g.fillRect(0,0,512,288)
 g.fillStyle='#ebc888';g.beginPath();g.arc(256,93,29,0,7);g.fill()
 g.fillStyle='#122727';g.beginPath();g.moveTo(250,81);g.lineTo(268,93);g.lineTo(250,105);g.fill()
 g.textAlign='center';g.fillStyle='#f6e4c4';g.font='35px Georgia';g.fillText('L A K E   T V',256,175)
 g.font='16px monospace';g.fillStyle='#cfbc94';g.fillText('S T I L L W A T E R',256,214)
 return {poster,pixels:g.getImageData(0,0,512,288).data,
  points:[0,1,2,3].map(i=>new V(i%2?-4:4,i<2?8.3:3.8,18.74))}
}

export function videoID(input){
 const raw=input.trim(),valid=id=>/^[\w-]{11}$/.test(id||'')?id:null
 if(valid(raw))return raw
 try{
  const u=new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw)
  const host=u.hostname.replace(/^(www|m|music)\./,''),[,type,id]=u.pathname.split('/')
  if(host==='youtu.be')return valid(type)
  if(host==='youtube.com'||host==='youtube-nocookie.com'){
   if(type==='watch')return valid(u.searchParams.get('v'))
   if(['shorts','embed','live'].includes(type))return valid(id)
  }
 }catch{}
 return null
}
export function playhead([,seconds,playing],ageMs){
 return seconds+(playing?Math.max(0,ageMs)/1000:0)
}

// A suspended tab has no reliable timers. Advance the room timeline from wall time.
export function advance(packet,elapsed,duration=0){
 const time=playhead(packet,elapsed)
 const end=duration>0&&time>=duration
 return [packet[0],end?duration:time,packet[2]&&!end]
}

// Perspective divide using the same four camera-space depths as the lake renderer.
export function screenTransform(q,w,h){
 const [a,b,c]=q.map(([x,y,d])=>[x*d/w,y*d/h,d])
 const axis=(p,size)=>[(p[0]-a[0])/size,(p[1]-a[1])/size,0,(p[2]-a[2])/size]
 return 'matrix3d('+[...axis(b,800),...axis(c,450),0,0,1,0,a[0],a[1],0,a[2]].join(',')+')'
}

let api
function youtube(){
 if(window.YT?.Player)return Promise.resolve(window.YT)
 if(!api)api=new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  const timer=setTimeout(()=>tag.onerror(),15000)
  tag.onerror=()=>{clearTimeout(timer);tag.remove();api=null;reject()}
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);resolve(window.YT)}
  tag.src='https://www.youtube.com/iframe_api'
  document.head.append(tag)
 })
 return api
}

export function television(onAudio=()=>{},enableSound=()=>{}){
 const $=id=>document.getElementById(id),panel=$('lakeTV'),note=$('tvStatus')
 let guest=false,id=null,player,ready=false,visible=false,stamp=0,target=null
 let version=0,loading=false,failed=false,blocked=false,lastSeek=-Infinity
 let volume=80,playing=false,needsTap=false,applied=-1
 let away=false,anchor=null,anchorTime=0,duration=0,catchingUp=false
 let verifyTimer
 const watching=()=>!away&&ready&&!failed&&(panel.open||visible)&&!document.hidden
 function displaySound(){
  const watchingNow=watching()
  const silent=needsTap||blocked||!volume
  $('tvListen').hidden=!watchingNow||!volume
  $('tvUnlock').hidden=!guest||!watchingNow||panel.open||!silent
  $('tvUnlockLabel').textContent=volume?'Enable TV sound':'Unmute game & TV'
  $('tvJoin').textContent=failed?'Retry':!volume?'Unmute game & TV':silent?'Enable TV sound':'Sync with host'
  onAudio(watchingNow&&playing&&!silent)
 }
 // YouTube applies commands asynchronously. Check the actual player after
 // starting or returning to the screen, including silent autoplay fallbacks.
 function verifySound(){
  clearTimeout(verifyTimer)
  if(!guest||!watching()||!volume)return
  verifyTimer=setTimeout(()=>{
   if(!watching()||!volume)return
   needsTap=player.isMuted()||player.getVolume()===0
   displaySound()
   normal()
  },600)
 }
 function mix(force=false){
  const level=watching()&&!needsTap?volume:0
  displaySound()
  if(!ready||(!force&&level===applied))return
  applied=level
  if(!level){player.mute();return}
  player.setVolume(level)
  player.unMute()
  verifySound()
 }
 const status=msg=>{note.textContent=msg}
 function normal(){
  if(guest&&ready&&id){
   if(!volume)return status('Game sound is muted')
   if(needsTap||blocked)return status('Tap to enable TV sound')
  }
  status(!id?(guest?'Waiting for the host':'Choose a YouTube video'):guest?'Following host':'Host controls')
 }
 function stop(){
  anchor=null;duration=0;catchingUp=false
  clearTimeout(verifyTimer)
  version++;ready=loading=failed=blocked=playing=needsTap=false
  applied=-1;mix()
  player?.destroy();player=null;id=null;target=null;lastSeek=-Infinity
  panel.classList.remove('projected')
  if(!$('tvMount')){
   const mount=document.createElement('div');mount.id='tvMount';$('tvFrame').append(mount)
  }
  normal()
 }
 function follow(force=false){
  if(away||document.hidden||!guest||!ready||!target||(!panel.open&&!visible)||failed)return
  const now=performance.now(),state=player.getPlayerState()
  const [,t,running]=advance(target,now-stamp,player.getDuration?.())
  if(!running&&state===0&&t>=player.getDuration?.())return
  if(!force&&now-lastSeek<1200)return
  if(force||Math.abs(player.getCurrentTime()-t)>(target[2]?1.1:.35)){
   player.seekTo(t,true);lastSeek=now
  }
  if(running&&state!==1&&state!==3&&!blocked){player.playVideo();lastSeek=now}
  if(!running&&(state===1||state===3||force))player.pauseVideo()
 }
 function packet(){
  if(guest)return null
  if(anchor)return advance(anchor,Date.now()-anchorTime,duration)
  if(!ready||failed)return null
  const current=player.getVideoData?.()?.video_id
  if(current&&videoID(current))id=current
  return [id,player.getCurrentTime()||0,player.getPlayerState()===1]
 }
 function resumeHost(){
  if(guest||away||document.hidden||!ready||!anchor||catchingUp||(!visible&&!panel.open))return
  duration=player.getDuration?.()||duration
  const [,seconds,running]=packet()
  catchingUp=true
  player.seekTo(seconds,true)
  if(running)player.playVideo()
  else{player.pauseVideo();anchor=null;catchingUp=false}
 }
 function background(hidden){
  if(hidden===away)return
  if(hidden&&!guest&&!anchor){
   anchor=packet();anchorTime=Date.now()
   // The iframe may have paused before our visibility event was delivered.
   if(anchor&&playing&&player.getPlayerState()===2)anchor[2]=true
   duration=ready?player.getDuration?.()||0:0
  }
  away=hidden;catchingUp=false
  if(hidden){
   if(ready){player.pauseVideo();playing=false;mix()}
   return
  }
  mix(true)
  if(guest){lastSeek=-Infinity;return}
  resumeHost()
 }
 async function start(){
  if(!id||failed||loading||player)return
  const key=++version
  loading=true;status('Connecting to YouTube…')
  const error=()=>{
   if(key!==version)return
   failed=true;loading=false;mix();status('YouTube unavailable. Check your connection or try another video.')
  }
  try{
   const YT=await youtube()
   if(key!==version)return
   player=new YT.Player('tvMount',{videoId:id,width:'100%',height:'100%',
    playerVars:{playsinline:1,origin:location.origin,controls:1,disablekb:guest?1:0,fs:0},
    events:{
     onReady(){
      if(key!==version)return
      ready=true;loading=false;normal()
      mix()
      if(guest)follow(true)
      else if(anchor)resumeHost()
      else if(!away&&!document.hidden)player.playVideo()
     },
     onStateChange(e){
      if(key!==version)return
      if(away||document.hidden)return
      if(catchingUp&&(e.data===1||e.data===0)){
       catchingUp=false;anchor=null
      }
      playing=e.data===1;mix()
      if(e.data===1){
       blocked=false;displaySound();verifySound();normal()
       if(!panel.open&&guest&&!visible)player.pauseVideo()
       if(!guest&&player.getPlaybackRate()!==1)player.setPlaybackRate(1)
      }
     },
     onPlaybackRateChange(e){if(key===version&&e.data!==1)player.setPlaybackRate(1)},
     onAutoplayBlocked(){
      if(key!==version)return
      if(away||document.hidden)return
      // Retry silently once on browsers requiring an explicit sound gesture.
      if(!needsTap&&volume){
       clearTimeout(verifyTimer)
       needsTap=true;mix()
       if(!guest||target?.[2])player.playVideo()
       status(guest?'Tap Enable TV sound':'Press play on the video')
      }else{blocked=true;displaySound();status(guest?'Tap Enable TV sound':'Press play on the video')}
     },
     onError:error
    }})
   setTimeout(()=>{if(!ready)error()},18000)
  }catch{error()}
 }
 $('tvForm').onsubmit=e=>{
  e.preventDefault()
  if(guest)return
  const next=videoID($('tvLink').value)
  if(!next){status('Paste a valid YouTube video link');return}
  stop();id=next;start()
 }
 $('tvOff').onclick=()=>{if(!guest){stop();$('tvLink').value=''}}
 $('tvUnlock').onclick=$('tvListen').onclick=$('tvJoin').onclick=()=>{
  if(!id)return
  if(failed){
   const saved=id,packet=target
   stop();id=saved;target=packet;start();return
  }
  if(ready){
   if(!volume)enableSound()
   const resume=blocked
   blocked=needsTap=false;mix(true)
   // Keep the sound gesture local. Seeking again here can restart buffering
   // and lose the user activation. Ordinary room updates correct drift.
   if(guest){
    if(target?.[2]&&player.getPlayerState()!==1)player.playVideo()
   }else if(resume)player.playVideo()
   normal()
  }
 }
 $('tvClose').onclick=()=>panel.close()
 panel.addEventListener('close',()=>{
  panel.inert=true
  mix();verifySound()
 })
 function hide(){
  if(panel.open||!visible)return
  visible=false;panel.classList.remove('projected')
  mix()
  if(guest&&ready)player.pauseVideo()
 }
 return {
  setVolume(value){if(value&&!volume)needsTap=false;volume=value;mix()},
  open(){
   panel.classList.remove('projected');panel.inert=false
   $('tvForm').hidden=guest;$('tvJoin').hidden=!guest
   panel.showModal()
   if(!id)normal()
   needsTap=false;mix(true)
   if(ready&&!failed)normal()
   start();resumeHost();follow()
  },
  packet,background,
  restore(host,now,latency){
   if(!host?.tv)return
   stop();guest=false
   anchor=advance(host.tv,now-host.seen+latency);anchorTime=Date.now()
   id=anchor[0]
   if(panel.open||visible)start()
  },
  receive(seat,host,now,latency){
   if(seat===1)return
   const packet=host?.tv
   if(!guest||id!==(packet?.[0]??null)){
    guest=true;stop();id=packet?.[0]??null
   }
   if(!id)return
   const changed=target?.[2]!==packet[2]
   target=packet;stamp=performance.now()-Math.max(0,now-host.seen+latency)
   if(!away&&(panel.open||visible)){start();follow(changed)}
  },
  leave(){guest=false;stop();$('tvLink').value=''},
  hide,
  project(q,w,h){
   if(panel.open)return
   if(!id||q.every(p=>p[0]<0)||q.every(p=>p[0]>w)||q.every(p=>p[1]<0)||q.every(p=>p[1]>h))return hide()
   const entering=!visible
   visible=true
   if(failed)return hide()
   panel.inert=true
   panel.style.setProperty('--projection',screenTransform(q,w/innerWidth,h/innerHeight))
   panel.classList.add('projected')
   if(!ready){start();return}
   if(entering){mix();resumeHost();follow(true)}
  }
 }
}
