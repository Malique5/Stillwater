import {handle} from './app/api/lake/room.mjs'
export default {
 async fetch(request, env) {
  if(new URL(request.url).pathname !== '/api/lake') return new Response(null,{status:404})
  const origin=request.headers.get('Origin')
  if(!origin || origin !== env.PAGES_ORIGIN) return new Response(null,{status:403})
  const headers={
   'Access-Control-Allow-Origin':origin,
   'Access-Control-Allow-Methods':'POST, OPTIONS',
   'Access-Control-Allow-Headers':'Content-Type',
   'Access-Control-Max-Age':'86400',
   'Vary':'Origin'
  }
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers})
  if(request.method!=='POST')return new Response(null,{status:405,headers})
  const response=await handle(request,env.DB)
  for(const [key,value] of Object.entries(headers))response.headers.set(key,value)
  return response
 }
}
