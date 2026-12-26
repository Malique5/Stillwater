import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {handle} from '../app/api/lake/room.mjs'
const sqlite=new DatabaseSync(':memory:')
sqlite.exec(readFileSync('drizzle/0000_rooms.sql','utf8'))
const db={prepare(q){return {bind(...args){const stmt=sqlite.prepare(q);return {run(){return stmt.run(...args)},all(){return {results:stmt.all(...args),meta:sqlite.prepare('SELECT changes() as changes').get()}}}}}},batch(queries){sqlite.exec('BEGIN');const rows=queries.map(q=>q.all());sqlite.exec('COMMIT');return rows}}
const state=Array(14).fill(0)
async function call(action,room,token,status=200,trail=[],beast=null,pack=0,tv=null){
 const r=await handle(new Request('https://test/api/lake',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:crypto.randomUUID().slice(0,10),password:'fish',action,room,token,state,trail,beast,pack,tv})}),db)
 assert.equal(r.status,status)
 return r.json()
}
const a=await call('create'),b=await call('create'),r=a.room
const broadcast=['M7lc1UVf-VE',82.5,true]
const send=(key,tv,status=200)=>call('sync',r,key,status,[],null,0,tv)
await send(a.token,['invalid',0,true],400)
await send(a.token,broadcast)
const others=await Promise.all([1,2,3].map(()=>call('join',r)))
for(const join of others){
 assert.deepEqual(join.players[0].tv,broadcast)
 assert.ok(join.now>=join.players[0].seen)
}
assert.deepEqual((await send(others[0].token,['abcdefghijk',9,false])).players[0].tv,broadcast)
assert.equal((await call('join',b.room)).players[0].tv,null)
await send(a.token,[broadcast[0],200,false])
assert.deepEqual((await send(others[2].token,null)).players[0].tv,[broadcast[0],200,false])
await send(a.token,null)
assert.equal((await send(others[1].token,null)).players[0].tv,null)
assert.deepEqual(others.map(x=>x.seat).sort(),[2,3,4])
await call('join',r,null,409)
await call('sync',r,b.token,410)
state[0]=12
const history=[[100,...state.slice(0,11)],[150,...state.slice(0,11)]]
await call('sync',r,a.token,400,history.slice().reverse())
const beast=[124,-340,.9,-1.1,0,0,.8,1]
await call('sync',r,a.token,400,history,[1,2])
const players=(await call('sync',r,a.token,200,history,beast,2)).players
assert.equal(players[0].pack,2)
assert.deepEqual(players[0].beast,beast)
assert.deepEqual((await call('sync',r,others[0].token)).players[0].beast,beast)
assert.deepEqual(players[0].trail,history)
assert.equal(players[0].state.length,14)
assert.equal(players.length,4)
assert.equal(players[0].state[0],12)
assert.ok(!JSON.stringify(players).includes(a.token))
await call('leave',r,a.token)
assert.equal((await call('join',r)).seat,1)
sqlite.exec('UPDATE anglers SET seen=0;UPDATE lobbies SET lastLeave=0')
await call('sync',r,others[0].token,410)
await call('join',r,null,404)
console.log('Rooms, four-seat cap, isolation, state, leave, seat reuse and timeout passed.')
const saved=await call('create')
const now=Date.now
let elapsed=0
Date.now=()=>now()+elapsed
async function update(seq,away,tv){
 const r=await handle(new Request('https://test/api/lake',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'sync',room:saved.room,token:saved.token,state,seq,away,tv})}),db)
 assert.equal(r.status,200)
 return (await r.json()).players[0]
}
await update(2,true,broadcast)
assert.deepEqual((await update(1,false,null)).tv,broadcast)
elapsed=20*60*1000
const visitor=await call('join',saved.room)
assert.equal(visitor.seat,2)
assert.deepEqual(visitor.players[0].tv,broadcast)
assert.ok(visitor.now-visitor.players[0].seen>=elapsed)
await call('resume',saved.room,a.token,410)
assert.equal((await call('resume',saved.room,saved.token)).seat,1)
await update(3,false,broadcast)
await update(4,true,broadcast)
elapsed+=41*60*1000
await call('resume',saved.room,saved.token,410)
await call('join',saved.room,null,404)
Date.now=now
console.log('Away seat, delayed updates, authenticated re-entry, expiry passed')

let clock=Date.now()
Date.now=()=>clock
async function lobby(action,fields={},status=200){
 const res=await handle(new Request('https://test/api/lake',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,state,password:'pass123',...fields})}),db)
 assert.equal(res.status,status)
 return res.json()
}
const title='Lupar'
const owner=await lobby('create',{title})
const room=owner.room
const lookup=async()=>(await lobby('list')).rooms.find(item=>item.room===room)
assert.deepEqual(await lookup(),{room,title,count:1})
await lobby('create',{title:'lupar'},409)
await lobby('join',{room,password:'wrong'},403)
await lobby('join',{room,password:null},400)
const guest=await lobby('join',{room})
await lobby('leave',{room,token:owner.token})
for(let i=0;i<12;i++){
 clock+=60000
 const active=await lobby('sync',{room,token:guest.token,tv:broadcast})
 assert.equal(active.players[0].host,true)
}
const newcomer=await lobby('join',{room})
assert.equal(newcomer.seat,1)
assert.equal(newcomer.players.find(p=>p.host).seat,2)
await lobby('leave',{room,token:newcomer.token})
await lobby('leave',{room,token:guest.token})
assert.equal((await lookup()).remaining,600000)
clock+=599999
assert.equal((await lookup()).remaining,1)
const revived=await lobby('join',{room})
assert.equal(revived.players[0].host,true)
await lobby('leave',{room,token:revived.token})
clock+=599999
await lobby('join',{room,password:'wrong'},403)
clock+=1
assert.equal(await lookup(),undefined)
await lobby('join',{room},404)
await lobby('create',{title})
Date.now=now
console.log('Lobby credentials, handover, empty-room re-entry and 10-minute deadline passed')
