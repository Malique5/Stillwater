import {encounter} from './hunt.js'
import {sound} from './hunt-sound.js'
import {channel} from './channel.js'
const $=id=>document.getElementById(id)
const draw=channel($('lake')),audio=sound()
const {s,begin,act,step}=encounter(enter)
let paused=false,previous=performance.now(),lastPhase='',deadline=0
const end=['sunk','escaped','avoided']
function text(id,value){if($(id).textContent!==value)$(id).textContent=value}
function say(label,message){text('tag',label);text('message',message)}
function enter(phase,state){
 if(phase==='warning'){
  audio.growl()
  deadline=performance.now()+1000
 }
 if(phase==='chase')audio.splash(.7)
 if(phase==='attack')audio.growl()
 if(phase==='recover')state.hit?audio.hit():audio.splash()
 if(phase==='avoided')audio.splash(.55)
}
function update(){
 const p=s.phase,watch=s.auto,done=end.includes(p),menu=p==='ready'||done
 const steering=!watch&&['attack','recover'].includes(p),warning=p==='warning'&&!watch
 $('card').hidden=!menu;$('controls').hidden=menu;$('health').hidden=p==='ready'
 $('back').hidden=p==='ready';$('pause').hidden=menu
 $('left').hidden=$('right').hidden=!steering||paused||!s.hp
 $('left').disabled=s.destination<=-2.55;$('right').disabled=s.destination>=2.55
 $('prompt').hidden=warning&&!paused;$('stop').hidden=!warning||paused
 $('bar').style.width=s.hp+'%';$('bar').style.background=s.hp>50?'#f4d293':'#f17855';text('hp',s.hp+'/100')
 $('flash').style.opacity=p==='recover'&&s.hit?Math.exp(-s.time*5):0
 text('region',p==='ready'?'Far channel · Dusk':(watch?'Watching':'Far channel')+' · '+s.distance+' m from pier')
 text('pause',paused?'▷':'Ⅱ');$('pause').ariaLabel=paused?'Resume':'Pause'
 if(done){
  text('caption',watch?'Chase preview · Complete':'Encounter complete')
  text('title',p==='sunk'?'Boat lost':p==='avoided'?'Line released':'Out of reach')
  text('info',p==='avoided'?'You stopped fishing in time. The shadow slipped away.':p==='sunk'?'The hull gave way. Steer out of the red oval before each strike.':'You survived all five attacks with '+s.hp+' hull remaining.')
  text('watch','▷  Watch again');text('play','Play again')
 }else if(paused)say('Paused','Resume to continue')
 else if(p==='fishing')say('Line in the water',watch?'Watching the encounter':'Stop fishing when you hear the growl')
 else if(p==='warning'){
  if(watch)say('Underwater growl','The angler keeps fishing…')
  $('timer').style.width=100*(1-s.time)+'%'
 }else if(p==='chase')say('Bujang Senang',watch?'The chase begins':'A / D or tap to dodge the red oval')
 else if(p==='attack')say((s.long?'Long lunge':'Lunge')+'  ·  '+s.number+' / 5',watch?'Bujang Senang strikes':Math.abs(s.z-s.target)>=1.55?'Clear of the strike':'Steer out of the red oval')
 else if(p==='recover')say(s.hit?'Hull −'+s.damage:'Dodged',!s.hp?'The boat is sinking':s.number===5?'The shadow fades':s.hit?'Direct hit':'The jaws snap shut')
}
function start(watch){
 audio.unlock();paused=false;previous=performance.now();begin(watch);update()
}
function back(){
 paused=false;audio.pause(false);s.phase='ready';s.auto=false;s.hp=100;s.z=s.destination=s.time=0
 text('caption','Encounter preview  /  01');text('title','Bujang Senang');text('info','480 m from the pier. Listen for a growl and watch the water beneath your boat.')
 text('watch','▷  Watch chase');text('play','Play encounter');update()
}
function pause(){
 if(s.phase==='ready'||end.includes(s.phase))return
 paused=!paused;audio.pause(paused);previous=performance.now()
 if(!paused&&s.phase==='warning')deadline=previous+(1-s.time)*1000
 update()
}
function input(dir){
 if(paused||(!dir&&performance.now()>=deadline))return
 act(dir);update()
}
$('watch').onclick=()=>start(true);$('play').onclick=()=>start(false)
$('audio').onclick=()=>{
 let mute=audio.mute()
 $('volume').setAttribute('d',mute?'M16 9L22 15M22 9L16 15':'M15 8Q19 12 15 16M18 5Q25 12 18 19')
 $('audio').ariaLabel=mute?'Enable sound':'Mute sound'
}
$('pause').onclick=pause;$('back').onclick=back
for(const [id,side] of [['left',-1],['right',1],['stop',0]]){
 $(id).onpointerdown=e=>{e.preventDefault();input(side)}
 $(id).onclick=e=>{if(!e.detail)input(side)}
}
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat)pause()
 if(e.code==='KeyR'&&!e.repeat)back()
 if(s.phase==='ready'||end.includes(s.phase))return
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)input(0)}
 if(e.repeat)return
 if(['KeyA','ArrowLeft'].includes(e.code))input(-1)
 if(['KeyD','ArrowRight'].includes(e.code))input(1)
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause()})
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(.25,Math.max(0,(now-previous)/1000));previous=now
 if(paused)return
 // The reaction deadline follows wall time, independently of rendering speed.
 if(s.phase==='warning'){
  s.time=Math.max(0,1-(deadline-performance.now())/1000);step(0)
 }else{
  for(let left=dt;left>0;left-=1/120){
   const phase=s.phase;step(Math.min(left,1/120))
   if(phase!==s.phase&&s.phase==='warning')break
  }
 }
 if(lastPhase!==s.phase||s.phase==='warning'||s.phase==='recover'||s.phase==='attack'){update();lastPhase=s.phase}
 draw(s,dt)
}
update();requestAnimationFrame(frame)
