import {fish,tiers} from './fish.js'
import {preview} from './preview.js'
import {tier,collection} from './collection.js'
const $=s=>document.querySelector(s),strip=$('#strip'),viewer=preview(document)
let book,storage
try{book=parent.document.getElementById('book')}catch{}
try{storage=localStorage}catch{}
const best=book?.fishBest??collection(storage).data.best
let index
function select(i){
 index=(i+15)%15
 const [name,alias,description,habitat]=fish[index],rarity=tier(index)
 const hidden=!best[index]
 viewer.show(index,hidden)
 $('article').classList.toggle('locked',hidden)
 $('#best').textContent=hidden?'':'Personal best · '+best[index].toFixed(2)+' kg'
 $('h1').textContent=hidden?'???':name;$('#alias').textContent=hidden?'':alias
 $('p').textContent=hidden?'???':description;$('#habitat').textContent=hidden?'':habitat
 $('#tier').textContent=hidden?'Undiscovered':tiers[rarity]
 $('#tier').style.setProperty('--accent',hidden?'#bfbdac':['#dbdbce','#94cf98','#93bcdf','#efbd63'][rarity])
 $('#count').innerHTML='<b>'+String(index+1).padStart(2,'0')+'</b> / 15'

 Array.from(strip.children).forEach((b,j)=>b.setAttribute('aria-current',String(index===j)))
 const current=strip.children[index]
 strip.scrollLeft=current.offsetLeft-(strip.clientWidth-current.offsetWidth)/2
 $('article').scrollTop=0
 viewer.reset()
}
fish.forEach(([name],i)=>{
 const b=document.createElement('button'),thumb=document.createElement('canvas')
 if(!best[i]){name='??? · '+String(i+1).padStart(2,'0');b.className='unknown'}
 b.title=name;b.setAttribute('aria-label',name);b.onclick=()=>select(i)
 thumb.width=210;thumb.height=178
 viewer.thumbnail(thumb,i,!best[i])
 b.append(thumb);strip.append(b)
})
function resize(){
 const bg=$('#dust');bg.width=innerWidth;bg.height=innerHeight
 const ctx=bg.getContext('2d')
 for(let i=0;i<bg.width*bg.height/2800;i++){
  ctx.fillStyle='rgba(235,217,168,'+(Math.random()*.32)+')'
  ctx.beginPath();ctx.arc(Math.random()*bg.width,Math.random()*bg.height,.18+Math.random()**3*1.1,0,7);ctx.fill()
 }

}
$('#prev').onclick=()=>select(index-1);$('#next').onclick=()=>select(index+1)
window.onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')select(index+(e.key==='ArrowLeft'?-1:1))
 else if(e.key==='+'||e.key==='=')viewer.scale(1.2)
 else if(e.key==='-')viewer.scale(1/1.2)
 else if(e.key==='0'||e.key==='r')viewer.reset()
 else return
 e.preventDefault()
}

$('#full').onclick=()=>{
 if(book?.returnSettings)book.returnSettings()
 else location.assign('./')
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();$('#full').click()}})
window.onresize=resize
select(Math.max(0,best.findIndex(Boolean)));resize()
