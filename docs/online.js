import {watchChat} from './watch-chat.js'
import {lakeAPI as defaultAPI} from './config.js'
import {recorder} from './motion.js?v=3'
export function setupOnline({lakeAPI=defaultAPI,tv,pack,beast,snapshot,prepare,session,restoreSeat,describe,colours}){
 const $=id=>document.getElementById(id),dialog=$('lobby')
 const history=recorder(snapshot)
 const chat=document.body?watchChat(text=>request({...auth,action:'chat',text})):null
 let auth=null,timer,roster=[],busy=false
 const storageKey='stillwater.lobby.v1'
 let generation=0,away=document.hidden,seq=0,restoring=false
 function save(){
  try{
   if(auth)sessionStorage.setItem(storageKey,JSON.stringify(auth))
   else sessionStorage.removeItem(storageKey)
  }catch{}
 }
 const note=text=>$('lakeNote').textContent=text
 const code=$('roomCode')
 function show(){
  prepare()
  dialog.showModal()
  if(!lakeAPI){
   $('entry').hidden=true
   $('lakeTitle').textContent='Multiplayer offline'
   note('Room hosting and joining are unavailable. You can still fish solo.')
  }
  if(auth)paint()
 }
 $('online').onclick=show
 $('lakeClose').onclick=$('resumeLake').onclick=()=>dialog.close()
 function paint(){
  $('entry').hidden=!!auth
  $('crew').hidden=!auth
  $('population').textContent=auth?roster.length+'/4':''
  if(!auth)return
  $('pin').textContent=auth.room
  $('lakeTitle').textContent='On the lake · '+roster.length+' / 4'
  $('roster').replaceChildren(...roster.map(p=>{
   const row=document.createElement('div'),name=document.createElement('strong'),info=document.createElement('span')
   name.textContent=p.name+(p.seat===auth.seat?' (you)':'')
   name.style.color=colours[p.seat-1]
   info.textContent=describe(p.state)
   row.append(name,info)
   return row
  }))
 }
 async function request(body,keepalive=false){
  const start=performance.now()
  const res=await fetch(lakeAPI,{method:'POST',keepalive,headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,pack:pack()}),signal:AbortSignal.timeout(7000)})
  const data=await res.json()
  if(!res.ok)throw Object.assign(new Error(data.error),{status:res.status})
  data.latency=Math.min(1500,(performance.now()-start)/2)
  return data
 }
 function accept(data){
  roster=data.players
  tv.receive(auth.seat,roster.find(p=>p.seat===1),data.now,data.latency)
  session(auth.seat,roster)
  chat?.receive(auth.seat,data)
  if(dialog.open)paint()
  else if($('population').textContent!==roster.length+'/4')$('population').textContent=roster.length+'/4'
 }
 function leave(){
  generation++;restoring=false;clearTimeout(timer)
  if(auth)fetch(lakeAPI,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({...auth,action:'leave'})}).catch(()=>{})
  chat?.clear();tv.leave();history.clear();auth=null;save();session(0,[]);note('');paint()
  $('lakeTitle').textContent='Fish together'
 }
 $('leave').onclick=leave
 function visibility(hidden){
  if(hidden===away)return
  away=hidden
  tv.background(hidden)
  if(!auth)return
  // Invalidate pending replies before sleeping or waking. Send a keepalive
  // immediately, even when the normal poll timer is about to be frozen.
  generation++;clearTimeout(timer);history.clear()
  sync(auth,generation)
 }
 document.addEventListener('visibilitychange',()=>visibility(document.hidden))
 addEventListener('pagehide',()=>visibility(true))
 addEventListener('pageshow',()=>visibility(document.hidden))
 async function sync(key,epoch=generation){
  if(key!==auth||epoch!==generation)return
  const started=performance.now()
  let delay=115
  try{
   seq=Math.max(seq+1,Date.now()*1000)
   const data=await request(restoring?{...key,action:'resume'}:{
    ...key,action:'sync',seq,away,after:chat?.after,tv:key.seat===1?tv.packet():null,
    state:snapshot(),beast:beast(),trail:away?[]:history.read()
   },away)
   if(key!==auth||epoch!==generation)return
   const resumed=restoring
   if(resumed){
    key.seat=data.seat;restoring=false
    const self=data.players.find(p=>p.seat===key.seat)
    if(key.seat===1)tv.restore(self,data.now,data.latency)
    if(self)restoreSeat(self.state[4])
    save()
   }
   accept(data)
   if(resumed)paint()
   if($('population').title){note('');$('population').title=''}
   if(resumed)delay=0
   else if(away)delay=20000
   else if(roster.length===1||dialog.open)delay=800
   else delay=Math.max(10,delay-(performance.now()-started))
  }catch(err){
   if(key!==auth||epoch!==generation)return
   if(err.status===410){leave();note(err.message);$('population').textContent='!';return}
   $('population').title='Reconnecting';$('population').textContent='…';note('Reconnecting…');delay=1400
  }
  timer=setTimeout(()=>sync(key,epoch),delay)
 }
 async function enter(action){
  if(!lakeAPI)return
  if(auth||busy)return
  busy=true;note('Connecting…')
  try{
   const data=await request({action,tv:action==='create'?tv.packet():null,room:code.value.trim(),name:$('alias').value,state:snapshot()})
   const {room,seat,token}=data
   auth={room,seat,token};save()
   code.value=room
   accept(data);paint();note('')
   const key=auth
   timer=setTimeout(()=>sync(key),away?0:100)
   if(action==='join')dialog.close()
  }catch(err){note(err.status?err.message:'Could not connect. Try again.')}
  finally{busy=false}
 }
 $('host').onclick=()=>enter('create')
 $('enter').onsubmit=e=>{e.preventDefault();enter('join')}
 $('copyRoom').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.origin+location.pathname+'#room='+auth.room);note('Invite link copied')}
  catch{note('Share this room code · '+auth.room)}
 }
 const invite=location.hash.match(/^#room=([A-Z2-9]{8})$/i)
 // Tab-scoped credentials survive a mobile browser discarding this page.
 try{
  const saved=JSON.parse(sessionStorage.getItem(storageKey))
  const navigation=performance.getEntriesByType('navigation')[0]?.type
  if(lakeAPI&&saved?.token?.length===36&&(!invite||invite[1].toUpperCase()===saved.room)&&
     (document.wasDiscarded||navigation==='reload'||navigation==='back_forward')){
   auth=saved;restoring=true;code.value=saved.room
   timer=setTimeout(()=>sync(saved),0)
  }
 }catch{}
 if(invite&&!auth){code.value=invite[1].toUpperCase();show()}
 return ()=>{if(auth&&roster.length>1)history.sample()}
}
