export function watchChat(send){
 const root=document.createElement('section')
 root.id='watchChat'
 root.setAttribute('aria-label','TV chat')
 root.hidden=true
 root.innerHTML=`<div role="log" aria-label="Messages" aria-live="polite"></div>
 <div class="chatRow"><button type="button" class="chatEye" aria-label="Hide chat" title="Hide chat">
 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12 Q12 -3 22 12 Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3L21 21"/></svg></button>
 <form><input type="text" aria-label="Message" placeholder="Message… " maxlength="160" autocomplete="off" enterkeyhint="send">
 <button aria-label="Send message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3L22 12 3 21 7 12Z M7 12H21"/></svg></button></form></div>
 <span role="status"></span>`
 const css=document.createElement('link')
 css.rel='stylesheet';css.href=new URL('./watch-chat.css',import.meta.url)
 document.head.append(css);document.body.append(root)
 const log=root.firstElementChild,form=root.querySelector('form'),input=form.querySelector('input'),eye=root.querySelector('.chatEye'),status=root.lastElementChild
 let seat=0,after=0,collapsed=false,version=0,sending=false
 const ids=new Set()
 try{collapsed=localStorage.getItem('stillwater.hideChat')==='1'}catch{}
 function toggle(){
  root.classList.toggle('collapsed',collapsed)
  eye.title=collapsed?'Show chat':'Hide chat'
  eye.setAttribute('aria-label',eye.title)
  eye.setAttribute('aria-expanded',String(!collapsed))
  if(!collapsed){eye.classList.remove('unread');log.scrollTop=log.scrollHeight}
 }
 toggle()
 eye.onclick=()=>{
  collapsed=!collapsed;toggle();eye.blur()
  try{localStorage.setItem('stillwater.hideChat',collapsed?'1':'0')}catch{}
 }
 function append(m){
  if(ids.has(m.id))return
  ids.add(m.id)
  const mine=m.seat===seat
  const bottom=log.scrollHeight-log.scrollTop-log.clientHeight<22
  const line=document.createElement('div'),name=document.createElement('b'),text=document.createElement('span')
  line.className=mine?'mine':'theirs';line.dataset.id=m.id
  name.textContent=mine?'You':m.name;text.textContent=m.text;text.dir='auto'
  line.append(name,text);log.append(line)
  if(log.children.length>40){ids.delete(log.firstChild.dataset.id);log.firstChild.remove()}
  if(collapsed&&!mine)eye.classList.add('unread')
  if(bottom||mine)log.scrollTop=log.scrollHeight
 }
 function clear(){
  seat=0;after=0;version++;sending=false;root.hidden=true
  input.blur();input.value='';status.textContent='';ids.clear();log.replaceChildren()
  eye.classList.remove('unread')
 }
 const watching=()=>document.body.classList.contains('watching')
 new MutationObserver(()=>{if(!watching()&&seat)clear()}).observe(document.body,{attributes:true,attributeFilter:['class']})
 root.onpointerdown=e=>e.stopPropagation()
 form.querySelector("button").onpointerdown=e=>e.preventDefault()
 root.onkeydown=e=>{
  e.stopPropagation()
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();e.target.blur()}
 }
 root.onkeyup=e=>e.stopPropagation()
 window.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.repeat&&!e.isComposing&&!root.hidden&&!collapsed&&!root.contains(e.target)&&!document.querySelector('dialog[open]')){
   e.preventDefault();e.stopImmediatePropagation();input.focus()
  }
 },true)
 form.onsubmit=async e=>{
  e.preventDefault()
  const value=input.value,text=value.trim(),current=version
  if(!text||sending||!seat||!watching())return
  sending=true;status.textContent='Sending…'
  try{
   const m=await send(text)
   if(current!==version)return
   append(m)
   if(input.value===value)input.value=''
   status.textContent=''
  }catch(err){
   if(current===version)status.textContent=err.status===429?'Wait a moment, then send again.':'Could not send. Try again.'
  }finally{if(current===version)sending=false}
 }
 // Keep the composer above the landscape phone keyboard.
 function resize(){
  const v=window.visualViewport
  if(!v)return
  root.classList.toggle('keyboard',innerHeight-v.height>90)
  root.style.setProperty('--kb',Math.max(0,innerHeight-v.height-v.offsetTop)+'px')
  root.style.setProperty('--vh',v.height+'px')
 }
 window.visualViewport?.addEventListener('resize',resize)
 window.visualViewport?.addEventListener('scroll',resize)
 resize()
 return {clear,get after(){return seat?after:undefined},receive(id,data){
  if(!watching())return
  const mode=data.players.find(p=>p.seat===id)?.state[4]
  if(!(mode>=7&&mode<=10))return
  if(!seat){seat=id;root.hidden=false;after=data.now-2000}
  for(const msg of data.chat||[])append(msg)
  if(data.chat)after=Math.max(after,data.chat.at(-1).at-400)
 }}
}
