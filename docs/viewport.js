// Changing either canvas dimension clears its contents. Only commit a
// requested size in the same animation frame that paints the replacement.
export function viewport({mobile,compact,cam,renderer,screen,now}){
 let budget=240000,slowFrames=0,pending=true,after=0,started=false
 function request(){
  after=started&&mobile.matches?now()+120:0
  pending=true
 }
 function track(ms){
  if(!mobile.matches||budget===135000)return
  slowFrames=ms>33?slowFrames+1:Math.max(0,slowFrames-1)
  if(slowFrames>=18){
   budget=budget===240000?180000:135000
   slowFrames=0
   pending=true
  }
 }
 function begin(){
  if(!pending)return true
  const {innerWidth:w,innerHeight:h,devicePixelRatio:dpr}=screen
  if(w<2||h<2)return false
  // Keep presenting the last stable dimensions during address-bar animations.
  if(started&&now()<after&&(cam.aspect<1)===(w<h))return true
  const limit=mobile.matches?budget:compact.matches?960000:2073600
  const scale=Math.min(dpr||1,Math.sqrt(limit/(w*h)))
  const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale))
  cam.aspect=w/h
  cam.fov=cam.aspect<1?61:43
  cam.updateProjectionMatrix()
  const canvas=renderer.domElement
  if(!started||canvas.width!==width||canvas.height!==height)renderer.setSize(width,height)
  started=true;pending=false
  return true
 }
 return {request,begin,track}
}
