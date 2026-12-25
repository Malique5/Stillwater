import worker from '../worker.mjs'
import assert from 'node:assert/strict'
const origin='https://example.github.io'
const send=(method,from=origin)=>worker.fetch(new Request('https://lake.example/api/lake',{method,headers:{Origin:from,'Content-Type':'application/json'},body:method==='POST'?'{}':undefined}),{PAGES_ORIGIN:origin})
assert.equal((await send('OPTIONS')).status,204)
assert.equal((await send('POST','https://other.example')).status,403)
const bad=await send('POST')
assert.equal(bad.status,400)
assert.equal(bad.headers.get('Access-Control-Allow-Origin'),origin)
