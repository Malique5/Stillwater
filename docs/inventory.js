import {fish} from './fish.js'
import {collection,price,packs,sizeFor,sizes,rarity} from './collection.js?v=packs'
import {preview} from './preview.js'
const $=id=>document.getElementById(id)
let storage
try{storage=localStorage}catch{}
const inventory=collection(storage)
export const {data}=inventory
const {bag,best}=data
const name=c=>fish[c.id][0],kg=c=>c.kg.toFixed(2)+' kg'
function count(){
 const capacity=data.capacity
 $('num').textContent=bag.length+'/'+capacity
 $('log').title='Fish Bag (B) · '+$('num').textContent
 $('log').setAttribute('aria-label','Fish Bag, '+bag.length+' of '+capacity+' stored')
}
export function storeCatch(id,weight){
 inventory.catchFish(id,weight);count()
}
const icon='<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M9 9C9-1 23-1 23 9M6 10Q16 7 26 10L30 23Q16 30 2 23ZM6 14Q16 17 26 14M4 19Q16 23 28 19M10 15L9 24M16 16V26M22 15L23 24"/></svg>'
export function setupInventory(pause,openAdmin){
 const book=$('book')
 let viewer,selected=0,confirming=null
 book.fishBest=best
 function clear(){
  viewer?.destroy();viewer=null;confirming=null
  book.replaceChildren()
 }
 function open(type,title){
  clear();book.className=type
  book.setAttribute('aria-label',title)
  if(!book.open){pause();book.showModal()}
 }
 function close(){book.close();clear()}
 function settings(){
  open('prefs','Settings')
  book.innerHTML='<div class="bagHead"><h2>Settings</h2><button id="dismiss" aria-label="Close settings">✕</button></div><button id="ency">Fish Encyclopedia <span>'+best.filter(Boolean).length+' / 15  ›</span></button><button id="seeBag">Fish Bag <span>'+bag.length+' / '+data.capacity+'  ›</span></button><button id="admin">Admin controls <span>F2  ›</span></button><details><summary>How to play</summary><p>'+ $('instructions').innerHTML+'</p></details>'
  $('dismiss').onclick=close;$('ency').onclick=guide;$('seeBag').onclick=showBag
  $('admin').onclick=()=>{close();openAdmin()}
  let old
  try{old=JSON.parse(storage.stillFish)}catch{}
  const entries=['Reed carp','Dusky perch','Silver trout','Mirror pike','Blue bream','Ghost eel'].flatMap((n,i)=>Number.isFinite(old?.[i])?[n+' · '+old[i]+' kg']:[])
  if(entries.length)book.insertAdjacentHTML('beforeend','<details><summary>Previous catch records</summary><p>'+entries.join('<br>')+'</p></details>')
  $('ency').focus()
 }
 function guide(){
  open('guide','Fish Encyclopedia')
  const frame=document.createElement('iframe')
  frame.title='Fish Encyclopedia';frame.src='./guide.html'
  book.append(frame);frame.focus()
 }
 function market(){
  if(data.pending)return showBag()
  open('market','Fish peddler')
  const chosen=new Set()
  function paint(receipt=''){
   book.innerHTML='<div class="bagHead"><h2>Fish peddler</h2><small>◆ '+data.coins+' coins</small><button id="dismiss" aria-label="Close stall">✕</button></div>'+
    '<p id="offer" role="status"></p><div id="prices"></div><div id="tradeFoot"><button id="allFish">Select all</button><button id="trade">Sell selected</button></div>'
   $('dismiss').onclick=close
   $('offer').textContent=(receipt||(bag.length?'Select the fish you want to sell.':'Your bag is empty. Bring me a catch from the lake.'))+(!data.persistent?' · Saving unavailable':'')
   const all=$('allFish'),trade=$('trade'),rows=$('prices')
   if(!bag.length){
    all.hidden=true;trade.textContent='Back to lake';trade.onclick=close
    return
   }
   function quote(){
    let amount=0
    bag.forEach((c,i)=>{
     rows.children[i].setAttribute('aria-pressed',String(chosen.has(i)))
     if(chosen.has(i))amount+=price(c)
    })
    all.textContent=chosen.size===bag.length?'Clear selection':'Select all'
    trade.disabled=!chosen.size
    trade.textContent=chosen.size?'Sell '+chosen.size+' for '+amount+' coins':'Sell selected'
   }
   bag.forEach((c,i)=>{
    const row=document.createElement('button')
    row.innerHTML='<strong>'+name(c)+'</strong><span>'+rarity(c.id)+'</span><span>'+kg(c)+'</span><b>◆ '+price(c)+'</b>'
    row.onclick=()=>{if(chosen.has(i))chosen.delete(i);else chosen.add(i);quote()}
    rows.append(row)
   })
   all.onclick=()=>{if(chosen.size===bag.length)chosen.clear();else bag.forEach((_,i)=>chosen.add(i));quote()}
   trade.onclick=()=>{
    const sold=chosen.size,earned=inventory.sell([...chosen])
    chosen.clear();count()
    paint(earned?'Sold '+sold+' fish · +'+earned+' coins':'Sale cancelled')
    $('dismiss').focus()
   }
   quote()
  }
  paint()
 }
 function gear(message='Choose a bag. Your catch moves with you.'){
  if(data.pending)return showBag()
  open('market gear','Kedai Pancing Pak Din')
  book.innerHTML='<div class="bagHead"><h2>Pak Din · Bags</h2><small>◆ '+data.coins+' coins</small><button id="dismiss" aria-label="Close shop">✕</button></div><p id="offer" role="status"></p><div id="packs"></div>'
  $('dismiss').onclick=close
  $('offer').textContent=message+(!data.persistent?' · Saving unavailable':'')
  packs.forEach(({name,slots,cost},id)=>{
   const btn=document.createElement('button'),owned=data.owned.includes(id),current=data.pack===id
   const full=bag.length>slots,short=!owned&&data.coins<cost
   const art=[
    '<rect x="9" y="12" width="38" height="35" rx="5" fill="#875630"/><path fill="#ad784a" d="M8 12h40v13H8z"/><path stroke="#40291d" stroke-width="5" d="M17 13v30m22-30v30"/><path stroke="#f8c46f" stroke-width="6" d="M17 25v5m22-5v5"/>',
    '<path fill="#d59a43" d="M10 13h36l5 27-8 7H13l-8-7z"/><path stroke="#955323" stroke-width="3" d="M10 26l20 20m-8-24 22 22m-7-21 12 12M46 26 26 46m9-24L12 44m8-22L7 35"/><path fill="#61754e" d="M6 23l6-14h32l6 14z"/><circle cx="46" cy="32" r="5" fill="#e36137"/>',
    '<rect x="2" y="28" width="52" height="17" rx="3" fill="#447882"/><rect x="9" y="9" width="38" height="42" rx="4" fill="#235566"/><rect x="5" y="5" width="46" height="11" rx="4" fill="#40707b"/><path stroke="#e1a74b" stroke-width="4" d="M15 9v39M41 9v39"/><path fill="#ffe9c4" d="M18 29l10-5 10 3-9 3-5-2z"/>'
   ]
   btn.innerHTML='<svg viewBox="0 0 56 56" aria-hidden="true">'+art[id]+'</svg><span>'+name+'<small>'+slots+' fish</small></span><b></b>'
   const label=btn.querySelector('b')
   label.textContent=current?'Equipped':full?'Too full':owned?'Equip':'◆ '+cost
   btn.disabled=current||full||short
   btn.onclick=()=>{
    if(!owned&&btn.dataset.confirm!=='yes'){
     for(const other of $('packs').children)if(other.dataset.confirm){other.lastChild.textContent=other.dataset.price;delete other.dataset.confirm}
     btn.dataset.price=label.textContent;btn.dataset.confirm='yes'
     label.textContent='Confirm'
     $('offer').textContent='Buy and equip '+name+' for '+cost+' coins?'
     return
    }
    if(inventory.equip(id)){count();gear(name+' equipped · '+slots+' fish')}
   }
   $('packs').append(btn)
  })
 }
 function showBag(){
  const capacity=data.capacity
  open('bag','Fish Bag')
  selected=Math.min(selected,Math.max(0,bag.length-1))
  book.innerHTML='<div class="bagHead">'+icon+'<h2>'+packs[data.pack].name+'</h2><small>◆ '+data.coins+' coins</small><small>'+bag.length+' / '+capacity+' STORED</small><span class="dots" '+(capacity>6?'hidden':'')+'>'+'● '.repeat(bag.length)+'○ '.repeat(capacity-bag.length)+'</span><button id="dismiss" aria-label="Close bag">✕</button></div>'+
  '<div class="bagMain"><div id="slots"></div><div id="detail"><div id="aquarium"><canvas id="view"></canvas><button id="motion"><svg viewBox="0 0 24 24"><path id="symbol" d="M9 5v14M15 5v14" stroke-width="3"/></svg></button><button hidden id="reset"></button><button hidden id="minus"></button><button hidden id="plus"></button></div><div id="stats"></div></div></div>'+
  '<div class="bagFoot"><span id="status" aria-live="polite"></span><button id="release"></button><button id="done">Close</button></div>'
  $('dismiss').onclick=close
  if(bag.length)viewer=preview(book)
  else $('detail').innerHTML='<div class="emptyBag">'+icon+'<h2>Your bag is empty</h2>Land a fish to store it here.</div>'
  for(let j=0;j<capacity;j++){
   const b=document.createElement('button'),c=bag[j]
   b.innerHTML='<span>'+String(j+1).padStart(2,'0')+'</span>'+(c?'<strong>'+name(c)+'</strong><span>'+kg(c)+'</span>':'<em>Empty slot</em>')
   b.disabled=!c;b.onclick=()=>{selected=j;confirming=null;refresh()}
   $('slots').append(b)
  }
  refresh()
  if(bag.length)$('slots').children[selected].focus()
  else $('done').focus()
 }
 function refresh(){
  const capacity=data.capacity
  const c=bag[selected],incoming=data.pending
  Array.from($('slots').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(!!c&&selected===i)))
  if(c){
   viewer.show(c.id)
   $('stats').innerHTML='<div><strong>'+name(c)+'</strong><small>◆ '+rarity(c.id)+'</small></div><div>Size<span>'+sizes[sizeFor(c.id,c.kg)]+'</span></div><div>Weight<span>'+kg(c)+'</span></div>'
  }
  const a=$('release'),b=$('done'),status=$('status')
  a.hidden=!c;$('dismiss').hidden=!!incoming
  if(confirming!==null){
   const target=confirming===-1?incoming:c
   status.textContent='Release '+name(target)+' ('+kg(target)+')'+(incoming&&confirming!==-1?' for '+name(incoming)+'?':'?')
   a.textContent='Confirm release';b.textContent='Cancel'
   a.onclick=()=>{inventory.release(confirming);count();showBag()}
   b.onclick=()=>{confirming=null;refresh()}
   return
  }
  if(incoming){
   status.textContent='Bag full · New catch: '+name(incoming)+' · '+kg(incoming)
   a.textContent='Replace selected';b.textContent='Release new'
   b.onclick=()=>{confirming=-1;refresh()}
  }else{
   status.textContent=!data.persistent?'Saving unavailable on this device':bag.length===capacity?'Bag full':(capacity-bag.length)+' slot'+(capacity-bag.length===1?'':'s')+' available'
   a.textContent='Release';b.textContent='Close';b.onclick=close
  }
  a.onclick=()=>{confirming=selected;refresh()}
 }
 book.returnSettings=settings
 book.oncancel=e=>{
  if(confirming!==null){e.preventDefault();confirming=null;refresh()}
  else if(book.className==='guide'){e.preventDefault();settings()}
  else if(data.pending&&book.className==='bag')e.preventDefault()
 }
 book.onclose=()=>{if(!book.open)clear()}
 $('log').innerHTML=icon+'<b id="num"></b>'
 $('log').onclick=showBag
 $('options').onclick=()=>data.pending?showBag():settings()
 count()
 if(data.pending)showBag()
 return {market,gear}
}
