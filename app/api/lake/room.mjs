const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error,status=400)=>reply({error},status)
function roomCode(){
 return Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('')
}
export async function handle(request,db){
 if(!request.headers.get('content-type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>2560)return fail('Invalid request')
 const body=await request.json().catch(()=>null)
 if(!body||typeof body!=='object')return fail('Invalid message')
 const {action,token,state}=body,create=action==='create',enter=create||action==='join'
 const room=create?roomCode():String(body.room||'').toUpperCase()
 if(!/^[A-Z2-9]{8}$/.test(room))return fail('Enter the eight-character code')
 if(!enter&&(typeof token!=='string'||token.length!==36))return fail('Invalid session')
 const sql=(q,...args)=>db.prepare(q).bind(...args)
 if(action==='leave'){
  await sql('DELETE FROM anglers WHERE room=? AND token=?',room,token).run()
  return reply({left:true})
 }
 // A suspended phone can stop all timers. Keep away seats longer than disconnected ones.
 const now=Date.now(),cut=now-120000,awayCut=now-1800000
 const alive="(seen>=? OR (seen>=? AND json_extract(state,'$[18]')=1))"
 // Keep only six recent messages on the sender's existing seat. An atomic
 // append prevents an in-flight movement packet from erasing a new message.
 if(action==='chat'){
  const text=typeof body.text==='string'?body.text.replace(/[\s\x00-\x1f]+/g,' ').trim():''
  if(!text||text.length>160)return fail('Use 1–160 characters')
  const id=crypto.randomUUID()
  const added=await sql(`UPDATE anglers SET state=json_set(state,'$[20]',
   json_insert(CASE WHEN json_array_length(state,'$[20]')>=6 THEN json_remove(json_extract(state,'$[20]'),'$[0]')
   ELSE COALESCE(json_extract(state,'$[20]'),'[]') END,'$[#]',json_array(?,?,?)))
   WHERE room=? AND token=? AND seen>=? AND json_extract(state,'$[4]') IN (7,8,9,10)
   AND COALESCE(json_extract(state,'$[20][#-1][1]'),0)<=? RETURNING seat,name`,id,now,text,room,token,cut,now-600).all()
  if(!added.results.length)return fail('Wait a moment and try again while seated',429)
  return reply({...added.results[0],id,at:now,text})
 }
 const list=sql('SELECT seat,name,state,seen FROM anglers WHERE room=? AND '+alive+' ORDER BY seat',room,cut,awayCut)
 const players=result=>result.results.map(p=>{
  const pose=JSON.parse(p.state)
  return {...p,state:pose.slice(0,14),trail:pose[14]||[],beast:pose[15]??null,pack:pose[16]??0,...(p.seat===1?{tv:pose[17]??null}:{})}
 })
 if(action==='resume'){
  const [own,roster]=await db.batch([sql('SELECT seat FROM anglers WHERE room=? AND token=? AND '+alive,room,token,cut,awayCut),list])
  if(!own.results.length)return fail('Session expired · Join again',410)
  return reply({seat:own.results[0].seat,now,players:players(roster)})
 }
 if(!enter&&action!=='sync')return fail('Invalid action')
 if(!Array.isArray(state)||state.length!==14||!state.every(x=>Number.isFinite(x)&&Math.abs(x)<10000)||
    !Number.isInteger(state[11])||state[11]<-1||state[11]>14)return fail('Invalid position')
 const monster=body.beast??null
 if(monster!==null&&(!Array.isArray(monster)||monster.length!==8||!monster.every((v,i)=>Number.isFinite(v)&&Math.abs(v)<(i<2?600:i===2?1000:5))))return fail('Invalid wildlife')
 const trail=body.trail??[]
 if(!Array.isArray(trail)||trail.length>10||!trail.every((frame,i)=>
  Array.isArray(frame)&&frame.length===12&&Number.isSafeInteger(frame[0])&&frame[0]>0&&
  (!i||frame[0]>trail[i-1][0])&&frame[0]-trail[0][0]<=700&&
  frame.slice(1).every(x=>Number.isFinite(x)&&Math.abs(x)<10000)))return fail('Invalid movement')
 // Only the authenticated seat 1 row can supply the room broadcast.
 const tv=body.tv??null
 if(tv!==null&&(!Array.isArray(tv)||tv.length!==3||typeof tv[0]!=='string'||!/^[a-zA-Z0-9_-]{11}$/.test(tv[0])||
    !Number.isFinite(tv[1])||tv[1]<0||tv[1]>604800||typeof tv[2]!=='boolean'))return fail('Invalid TV state')
 const seq=Number.isSafeInteger(body.seq)?body.seq:0
 const pose=JSON.stringify([...state,trail,monster,[1,2].includes(body.pack)?body.pack:0,tv,body.away===true,seq])
 if(enter){
  const name=String(body.name||'').replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,16)||'Angler'
  const key=crypto.randomUUID()
  // Allocate the lowest vacant seat inside the same transaction as expiry and roster.
  const [,added,roster]=await db.batch([
   sql("DELETE FROM anglers WHERE seen<? AND (seen<? OR COALESCE(json_extract(state,'$[18]'),0)=0)",cut,awayCut),
   sql(`INSERT INTO anglers(room,seat,token,name,state,seen)
    SELECT ?,n,?,?,?,? FROM (SELECT 1 n UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4)
    WHERE NOT EXISTS(SELECT 1 FROM anglers WHERE room=? AND seat=n)
    AND ${create?'NOT ':''}EXISTS(SELECT 1 FROM anglers WHERE room=?)
    ORDER BY n LIMIT 1 RETURNING seat`,room,key,name,pose,now,room,room),list])
  if(!added.results.length)return create?fail('Try creating again',409):roster.results.length?fail('Room full · 4 of 4 players',409):fail('Room missing or expired',404)
  return reply({room,token:key,seat:added.results[0].seat,now,players:players(roster)})
 }
 const watching=[7,8,9,10].includes(state[4])
 const keep=watching?"CASE WHEN json_array_length(state)>20 THEN json_insert(?,'$[20]',json_extract(state,'$[20]')) ELSE ? END":"?"
 const [updated,roster]=await db.batch([sql(`UPDATE anglers SET state=${keep},seen=? WHERE room=? AND token=? AND ${alive}
  AND COALESCE(json_extract(state,'$[19]'),0)<=?`,pose,...(watching?[pose]:[]),now,room,token,cut,awayCut,seq),list])
 if(!updated.meta.changes){
  // A previous in-flight request can finish after the visibility-change packet.
  const own=await sql('SELECT seat FROM anglers WHERE room=? AND token=? AND '+alive,room,token,cut,awayCut).all()
  if(!own.results.length)return fail('Session expired · Join again',410)
 }
 const chat=[]
 if(watching&&Number.isSafeInteger(body.after)){
  const after=Math.max(now-120000,body.after)
  for(const {seat,name,state:stored} of roster.results){
   for(const [id,at,text] of JSON.parse(stored)[20]||[]){
    if(at>=after)chat.push({id,at,text,seat,name})
   }
  }
  chat.sort((a,b)=>a.at-b.at)
 }
 return reply({now,players:players(roster),...(chat.length?{chat}:{})})
}
