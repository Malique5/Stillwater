// Scope the soft keyboard to touch devices and player text fields only.
if(navigator.maxTouchPoints && matchMedia('(any-pointer:coarse)').matches) setupKeys()

function setupKeys(){
 const lobby=document.getElementById('lobby')
 const selector='#alias,#roomTitle,#roomPassword,#watchChat input'
 const pad=document.createElement('div')
 pad.id='lakeKeys'
 pad.setAttribute('role','group')
 pad.setAttribute('aria-label','Game keyboard')
 const styles=document.createElement('link')
 styles.rel='stylesheet'
 styles.href=new URL('./lake-keys.css?v=2',import.meta.url)
 document.head.append(styles)
 let field=null,symbols=false,shift=false,phone=null
 function prepare(input){
  if(input===phone)return
  input.inputMode='none'
  input.readOnly=true
 }
 document.querySelectorAll(selector).forEach(prepare)
 // The TV composer is created by the multiplayer module.
 const observer=new MutationObserver(()=>{
  const input=document.querySelector('#watchChat input')
  if(input){prepare(input);observer.disconnect()}
 })
 observer.observe(document.body,{childList:true})
 function close(){
  if(!field)return
  const previous=field
  field=null
  pad.remove()
  lobby.classList.remove('typing')
  previous.blur()
 }
 function open(input){
  if(input===phone||field===input)return
  prepare(input)
  field=input
  symbols=shift=false
  const inLobby=lobby.contains(input)
  lobby.classList.toggle('typing',inLobby)
  ;(inLobby?lobby:document.body).append(pad)
  input.focus({preventScroll:true})
  input.setSelectionRange(input.value.length,input.value.length)
  draw()
 }
 function draw(){
  const next=field.id==='roomTitle'||(field.id==='alias'&&!document.getElementById('enter').hidden)
  const action=field.id==='roomPassword'?'Go':!field.id?'Send':next?'Next':'Done'
  const rows=symbols?['1234567890','@#$_&-+()/',shift?'~`|•^{}[]=':'!?.,:;*%<>' ]
   :['qwertyuiop','asdfghjkl','zxcvbnm']
  const layout=rows.map(s=>Array.from(shift?s.toUpperCase():s))
  layout[2].unshift('⇧')
  layout[2].push('⌫')
  layout.push([symbols?'ABC':'123',symbols?(shift?'\\':'"'):"'",'Space',symbols?'=':'.','Phone',action,'⌄'])
  pad.replaceChildren(...layout.map(keys=>{
   const row=document.createElement('div')
   for(const k of keys){
    const b=document.createElement('button')
    b.type='button';b.textContent=k
    const label={'⇧':symbols?'More symbols':'Shift','⌫':'Backspace','⌄':'Hide keyboard',Phone:'Use phone keyboard'}[k]
    if(label){b.title=label;b.setAttribute('aria-label',label)}
    if(k==='⇧')b.setAttribute('aria-pressed',String(shift))
    if(k===action)b.className='primary'
    if(k==='Space')b.className='space'
    b.onclick=()=>key(k)
    row.append(b)
   }
   return row
  }))
 }
 function key(k){
  const input=field
  if(!input)return
  if(k==='⌄'||k==='Done')return close()
  if(k==='Phone'){
   close()
   phone=input
   input.readOnly=false
   input.removeAttribute('inputmode')
   input.focus()
   return
  }
  if(k==='Next'){
   open(document.getElementById(input.id==='alias'&&!document.getElementById('roomTitle').disabled?'roomTitle':'roomPassword'))
   return
  }
  if(k==='Go'||k==='Send'){
   const form=input.form
   close()
   form.requestSubmit()
   return
  }
  if(k==='123'||k==='ABC'){symbols=!symbols;shift=false;draw();return}
  if(k==='⇧'){shift=!shift;draw();return}
  let start=input.selectionStart,end=input.selectionEnd
  const text=k==='Space'?' ':k==='⌫'?'':k
  if(k==='⌫'&&start===end&&start)start-=Array.from(input.value.slice(0,start)).pop().length
  if(input.value.length-end+start+text.length>input.maxLength)return
  input.setRangeText(text,start,end,'end')
  if(input.selectionEnd===input.value.length)input.scrollLeft=input.scrollWidth
  input.dispatchEvent(new Event('input',{bubbles:true}))
  if(shift&&!symbols&&text){shift=false;draw()}
 }
 // Keep the form in place until a lobby button receives its click.
 lobby.addEventListener('mousedown',e=>{if(field&&e.target.closest('button'))e.preventDefault()})
 pad.onpointerdown=e=>{e.preventDefault();e.stopPropagation()}
 document.addEventListener('touchstart',e=>{
  if(!e.target.matches(selector)||e.target===phone||field===e.target)return
  e.preventDefault()
  open(e.target)
 },{capture:true,passive:false})
 document.addEventListener('focusin',e=>{
  if(e.target.matches(selector))open(e.target)
 },true)
 document.addEventListener('focusout',e=>{
  if(e.target===phone){phone=null;prepare(e.target)}
  if(field===e.target)queueMicrotask(()=>{if(field===e.target&&document.activeElement!==field)close()})
 },true)
 document.addEventListener('click',e=>{
  if(e.target.matches(selector))open(e.target)
  else if(field&&!e.composedPath().includes(pad)&&!e.target.closest('label'))close()
 },true)
 lobby.addEventListener('close',close)
 document.addEventListener('submit',e=>{if(field?.form===e.target)close()},true)
}
