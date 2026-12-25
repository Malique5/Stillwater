import {fish,tiers} from './fish.js'
export const sizes=['Small','Medium','Big','Bigger']
export const tier=i=>i<5?0:i<9?1:i<13?2:3
export const rarity=i=>tiers[tier(i)]
// Game balance in kilograms. The three inner boundaries separate size classes.
export const weights=[
 [.04,.10,.18,.30,.5],[.02,.04,.07,.10,.16],[.15,.45,.9,1.8,3.5],
 [.12,.35,.75,1.5,2.8],[.25,.8,1.8,3,5],[.2,.6,1.5,3,6],
 [.7,2,4,8,15],[.4,1.5,3,5,8],[.25,.65,1.3,2.5,5],
 [.6,2,5,9,16],[.5,1.5,3,6,12],[.5,1.8,4,8,15],
 [.15,.4,.8,1.5,3],[.6,2,5,10,20],[1,5,12,25,55]
]
export function sizeFor(i,kg){
 const w=weights[i]
 return kg<w[1]?0:kg<w[2]?1:kg<w[3]?2:3
}
// Select rarity first, then favour species suited to the float's location.
const pools=[[0,1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14]]
const habitats=['bank','bank','bank','open','bank','bank','deep','bank','river','bank','river','deep','river','river','deep']
export function chooseFish(x,z,bankDistance,rng=Math.random){
 const roll=rng(),pool=pools[roll<.60?0:roll<.90?1:roll<.99?2:3]
 const zone=bankDistance<6?'bank':z< -80&&bankDistance<16?'river':bankDistance>16?'deep':'open'
 const odds=pool.map(i=>habitats[i]===zone?5:1)
 let n=rng()*odds.reduce((a,b)=>a+b)
 for(let k=0;k<pool.length;k++)if((n-=odds[k])<0)return pool[k]
 return pool.at(-1)
}
export function weigh(id,rng=Math.random){
 const roll=rng(),s=roll<.40?0:roll<.77?1:roll<.95?2:3,w=weights[id]
 return (Math.round(w[s]*100)+Math.floor(rng()*Math.round((w[s+1]-w[s])*100)))/100
}
const key='stillwater.collection.v1'
export const packs=[
 {name:'Beg Jeti',slots:3,cost:0},
 {name:'Beg Rotan',slots:6,cost:120},
 {name:'Beg Lupar',slots:24,cost:900}
]
export function price({id,kg}){
 return Math.round((3+kg*10)*[1,2,4,8][tier(id)])
}
export function collection(storage){
 const valid=c=>Number.isInteger(c?.id)&&fish[c.id]&&Number.isFinite(c.kg)&&c.kg>0
 let saved={}
 try{saved=JSON.parse(storage.getItem(key))||{}}catch{}
 const owned=[0,...[1,2].filter(i=>saved.owned?.includes?.(i))]
 const pack=owned.includes(saved.pack)?saved.pack:0
 const bag=Array.isArray(saved.bag)?saved.bag.filter(valid).slice(0,packs[pack].slots):[]
 const best=fish.map((_,i)=>Number.isFinite(saved.best?.[i])?Math.max(0,saved.best[i]):0)
 const data={bag,best,pack,owned,get capacity(){return packs[this.pack].slots},coins:Number.isSafeInteger(saved.coins)&&saved.coins>=0?saved.coins:0,pending:valid(saved.pending)?saved.pending:null,persistent:true}
 function save(){
  try{storage.setItem(key,JSON.stringify({bag,best,pack:data.pack,owned,coins:data.coins,pending:data.pending}));data.persistent=true}catch{data.persistent=false}
 }
 function catchFish(id,kg){
  if(data.pending||!valid({id,kg}))return false
  best[id]=Math.max(best[id],kg)
  if(bag.length<data.capacity)bag.push({id,kg})
  else data.pending={id,kg}
  save();return true
 }
 function release(slot){
  if(slot===-1&&data.pending)data.pending=null
  else if(!Number.isInteger(slot)||!bag[slot])return false
  else if(data.pending){bag[slot]=data.pending;data.pending=null}
  else bag.splice(slot,1)
  save();return true
 }
 function sell(slots){
  if(data.pending||!slots.length||new Set(slots).size!==slots.length||
    slots.some(i=>!Number.isInteger(i)||!bag[i]))return 0
  const earned=slots.reduce((sum,i)=>sum+price(bag[i]),0)
  if(!Number.isSafeInteger(data.coins+earned))return 0
  for(const i of [...slots].sort((a,b)=>b-a))bag.splice(i,1)
  data.coins+=earned
  save()
  return earned
 }
 function equip(id){
  if(![0,1,2].includes(id)||id===data.pack||data.pending||bag.length>packs[id].slots)return false
  if(!owned.includes(id)){
   if(data.coins<packs[id].cost)return false
   data.coins-=packs[id].cost
   owned.push(id)
  }
  data.pack=id;save();return true
 }
 return {data,catchFish,release,sell,equip}
}
