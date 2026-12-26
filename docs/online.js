import {watchChat} from './watch-chat.js'
import {lakeAPI as defaultAPI} from './config.js'
import {recorder} from './motion.js?v=3'
export function setupOnline({lakeAPI=defaultAPI,cabin=()=>0,tv,pack,beast,snapshot,prepare,session,restoreSeat,describe,colours}){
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
 let selection=null,refreshTimer,revision=0
 const password=$('roomPassword'),title=$('roomTitle'),rooms=$('rooms')
 function stopList(){
  revision++;clearTimeout(refreshTimer)
 }
 async function refresh(){
  stopList()
  if(!dialog.open||auth||busy||!lakeAPI||$('browse').hidden)return
  const version=revision
  try{
   const data=await request({action:'list'})
   if(version!==revision)return
   const buttons=data.rooms.map(r=>{
    const row=document.createElement('button'),label=document.createElement('strong'),count=document.createElement('span')
    label.textContent=r.title
    const seconds=Math.ceil(r.remaining/1000)
    count.textContent=r.count+'/4'+(r.count===4?' · Full':r.count?'  ›':' · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'))
    row.disabled=r.count>=4
    row.append(label,count)
    row.onclick=()=>choose(r)
    return row
   })
   if(buttons.length)rooms.replaceChildren(...buttons)
   else rooms.textContent='No lobbies yet. Create the first one.'
  }catch{
   if(version===revision)rooms.textContent='Could not load lobbies. Retrying…'
  }
  if(version===revision)refreshTimer=setTimeout(refresh,5000)
 }
 function choose(room){
  if(busy)return
  stopList();selection=room;note('')
  $('browse').hidden=true;$('enter').hidden=false
  $('titleField').hidden=title.disabled=!!room
  $('lakeTitle').textContent=room?room.title:'Create lobby'
  $('connect').textContent=room?'Join lobby':'Create lobby'
  password.value=''
  ;(room?password:title).focus()
 }
 function browse(){
  selection=null;password.value='';note('')
  $('lakeTitle').textContent='Lake lobbies'
  $('browse').hidden=false;$('enter').hidden=true
  rooms.textContent='Finding lobbies…'
  refresh()
 }
 $('refreshRooms').onclick=refresh
 $('backRooms').onclick=browse
 dialog.onclose=()=>{stopList();password.value=''}
 function show(){
  prepare()
  dialog.showModal()
  if(!lakeAPI){
   $('entry').hidden=true
   $('lakeTitle').textContent='Multiplayer offline'
   note('Room hosting and joining are unavailable. You can still fish solo.')
  }
  if(auth)paint()
  else if(lakeAPI&&!busy)browse()
 }
 $('online').onclick=show
 $('lakeClose').onclick=$('resumeLake').onclick=()=>dialog.close()
 function paint(){
  $('entry').hidden=!!auth
  $('crew').hidden=!auth
  $('population').textContent=auth?roster.length+'/4':''
  if(!auth)return
  $('lakeTitle').textContent=auth.title||'On the lake'
  $('occupancy').textContent=roster.length+' / 4 anglers'
  $('roster').replaceChildren(...roster.map(p=>{
   const row=document.createElement('div'),name=document.createElement('strong'),info=document.createElement('span')
   name.textContent=p.name+(p.seat===auth.seat?' (you)':'')+(p.host?' · Host':'')
   name.style.color=colours[p.seat-1]
   info.textContent=describe(p.state)
   row.append(name,info)
   return row
  }))
 }
 async function request(body,keepalive=false){
  // The relay accepts 14 numeric fields. Use quarter steps in the integer
  // catch counter for the style, decoding before any gameplay consumes it.
  if(body.state&&cabin()){
   body.state=body.state.slice()
   body.state[13]+=cabin()/4
  }
  const start=performance.now()
  const res=await fetch(lakeAPI,{method:'POST',keepalive,headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,pack:pack()}),signal:AbortSignal.timeout(7000)})
  const data=await res.json()
  if(!res.ok)throw Object.assign(new Error(data.error),{status:res.status})
  for(const p of data.players||[]){
   const total=Math.floor(p.state[13])
   const style=(p.state[13]-total)*4
   p.cabin=style===1||style===2?style:0
   p.state[13]=total
  }
  data.latency=Math.min(1500,(performance.now()-start)/2)
  return data
 }
 function accept(data){
  const prior=roster.find(p=>p.host)
  roster=data.players
  const host=roster.find(p=>p.host)
  const nowHost=host?.seat===auth.seat
  if(nowHost&&auth.host===false){
   tv.leave();tv.restore(prior,data.now,data.latency)
  }
  auth.host=nowHost
  tv.receive(nowHost?1:2,host,data.now,data.latency)
  session(auth.seat,roster)
  chat?.receive(auth.seat,data)
  if(dialog.open)paint()
  else if($('population').textContent!==roster.length+'/4')$('population').textContent=roster.length+'/4'
 }
 function leave(){
  generation++;restoring=false;clearTimeout(timer)
  const leaving=auth&&fetch(lakeAPI,{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({...auth,action:'leave'})}).catch(()=>{})
  chat?.clear();tv.leave();history.clear();roster=[];auth=null;save();session(0,[]);note('');paint()
  browse()
  leaving?.then(()=>{if(!auth)refresh()})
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
    ...key,action:'sync',seq,away,after:chat?.after,tv:key.host?tv.packet():null,
    state:snapshot(),beast:beast(),trail:away?[]:history.read()
   },away)
   if(key!==auth||epoch!==generation)return
   const resumed=restoring
   if(resumed){
    key.seat=data.seat;restoring=false
    const self=data.players.find(p=>p.seat===key.seat)
    if(self?.host){key.host=true;tv.restore(self,data.now,data.latency)}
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
  busy=$('connect').disabled=$('backRooms').disabled=true;note('Connecting…')
  try{
   const data=await request({action,tv:action==='create'?tv.packet():null,room:selection?.room,title:title.value,password:password.value,name:$('alias').value,state:snapshot()})
   const {room,seat,token}=data
   auth={room,seat,token,title:data.title};password.value='';title.value=''
   accept(data);save();paint();note('')
   const key=auth
   timer=setTimeout(()=>sync(key),away?0:100)
   if(action==='join'&&dialog.open)dialog.close()
  }catch(err){note(err.status?err.message:'Could not connect. Try again.')}
  finally{busy=$('connect').disabled=$('backRooms').disabled=false}
 }
 $('host').onclick=()=>choose(null)
 $('enter').onsubmit=e=>{e.preventDefault();return enter(selection?'join':'create')}
 // Tab-scoped credentials survive a mobile browser discarding this page.
 try{
  const saved=JSON.parse(sessionStorage.getItem(storageKey))
  const navigation=performance.getEntriesByType('navigation')[0]?.type
  if(lakeAPI&&saved?.token?.length===36&&
     (document.wasDiscarded||navigation==='reload'||navigation==='back_forward')){
   auth=saved;restoring=true
   timer=setTimeout(()=>sync(saved),0)
  }
 }catch{}

 return ()=>{if(auth&&roster.length>1)history.sample()}
}
