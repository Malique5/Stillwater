import assert from 'node:assert/strict'
import {setupOnline} from '../docs/online.js'
const listeners={},nodes={},store=new Map(),requests=[]
global.addEventListener=(event,fn)=>listeners[event]=fn
global.document={hidden:false,addEventListener,getElementById:id=>nodes[id]??={value:'',style:{},replaceChildren(){}}}
global.location={hash:''}
global.sessionStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}
const auth={seat:1,room:'ABCDEFGH',token:'test-session'}
let released
global.fetch=async(url,opts)=>{
 const body=JSON.parse(opts.body)
 requests.push({...body,keepalive:opts.keepalive})
 if(body.away)await new Promise(resolve=>released=resolve)
 return Response.json({...auth,now:Date.now(),players:[]})
}
const changes=[],accepted=[]
setupOnline({lakeAPI:'https://example.test/api/lake',tv:{packet:()=>['M7lc1UVf-VE',22,true],background:h=>changes.push(h),receive(){},leave(){}},
 snapshot:()=>Array(14).fill(0),pack:()=>0,beast:()=>null,session:s=>accepted.push(s)})
await nodes.enter.onsubmit({preventDefault(){}})
document.hidden=true
listeners.visibilitychange()
listeners.pagehide()
assert.equal(requests.at(-1).away,true)
assert.equal(requests.at(-1).keepalive,true)
assert.equal(requests.length,2)
document.hidden=false
listeners.pageshow()
listeners.visibilitychange()
await new Promise(r=>setImmediate(r))
assert.deepEqual(changes,[true,false])
assert.equal(requests.at(-1).away,false)
assert.ok(requests[2].seq>requests[1].seq)
released()
await new Promise(r=>setImmediate(r))
assert.deepEqual(accepted,[1,1])
assert.equal(store.size,1)
nodes.leave.onclick()
assert.deepEqual(requests.map(p=>p.action),['create','sync','sync','leave'])
assert.equal(store.size,0)
console.log('Page suspension, wake sync, stale reply protection and explicit leave passed')
