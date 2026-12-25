// Safari can treat simultaneous movement and look touches as a page pinch.
// The game handles these surfaces with Pointer Events. Cancel only native
// gestures, without stopping pointer delivery or synthesizing extra clicks.
const pointerControls='#stick,#walk,#action,#biteCue,#strike,#race'
const nativeControls='dialog,nav,button,a,input,select,textarea,[contenteditable]'
function gameSurface(target){
 return !!target.closest?.(pointerControls)||!target.closest?.(nativeControls)
}
export function protectGameTouches(doc,nav){
 const ios=/iPhone|iPad|iPod/.test(nav.userAgent)||
  (nav.platform==='MacIntel'&&nav.maxTouchPoints>1)
 if(!ios)return
 const capture={passive:false,capture:true}
 function pinch(e){
  if(!e.cancelable||e.touches.length<2)return
  for(const touch of e.touches){
   if(gameSurface(touch.target)){e.preventDefault();return}
  }
 }
 doc.addEventListener('touchstart',pinch,capture)
 doc.addEventListener('touchmove',pinch,capture)
 function guard(e){
  if(e.cancelable&&gameSurface(e.target))e.preventDefault()
 }
 // Suppress double-tap zoom and delayed compatibility clicks on pointer-only
 // controls. Ordinary buttons still need Safari's native click after a tap.
 doc.addEventListener('touchend',guard,capture)
 doc.addEventListener('gesturestart',guard,capture)
 doc.addEventListener('gesturechange',guard,capture)
}
