// A small transparent layer follows the landed model on either rendering path.
const levels=[
 [12,'#ecf5ee',1.14],
 [24,'#6df4a2',1.34],
 [42,'#62bbff',1.56],
 [72,'#ffbc39',1.85]
]
export function catchSparks(){
 let canvas,ctx,particles,rank,started
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function start(level,now){
  started=now+.36
  rank=level
  if(!canvas){
   canvas=document.createElement('canvas')
   canvas.width=canvas.height=400
   canvas.setAttribute('aria-hidden','true')
   canvas.style.cssText='width:clamp(180px,44vmin,440px);height:clamp(180px,44vmin,440px);z-index:1;pointer-events:none'
   document.body.append(canvas)
   ctx=canvas.getContext('2d')
  }
  const [count,,duration]=levels[level]
  const n=reduced.matches?Math.ceil(count/3):count
  particles=Array.from({length:n},(_,i)=>{
   const a=i*2.39996+Math.random()*.32
   const delay=level===3&&i%3===0?.34:level>=2&&i%2?.16:0
   return {dx:Math.cos(a),dy:Math.sin(a),delay:delay+Math.random()*.08,
    life:duration*(.66+Math.random()*.34),radius:48+level*8+Math.random()*64,
    size:2+Math.random()*2.4,star:i%4===0}
  })
 }
 function frame(now,center,scale=1,hidden=false){
  if(!particles)return
  const [,color,duration]=levels[rank]
  const age=now-started
  if(age>=duration+.43){
   canvas.hidden=true;particles=null
   return
  }
  // Finish the fade at the last screen position after the catch pose ends.
  if(center){
   canvas.hidden=hidden||center.z>1||center.z< -1
   canvas.style.transform='translate(-50%,-50%) translate('+((center.x+1)*innerWidth/2)+'px,'+((1-center.y)*innerHeight/2)+'px) scale('+scale+')'
  }
  ctx.clearRect(0,0,400,400)
  ctx.globalCompositeOperation='lighter'
  for(const p of particles){
   const t=(age-p.delay)/p.life
   if(t<0||t>1)continue
   const r=reduced.matches?p.radius*.72:23+p.radius*t*(2-t)
   const x=200+p.dx*r,y=200+p.dy*r+(reduced.matches?0:55*t*t-39*t)
   const fade=Math.min(1,t*12)*(1-t*t)
   const s=p.size*(1-.45*t)
   ctx.globalAlpha=fade
   ctx.strokeStyle=color;ctx.lineWidth=2
   if(!reduced.matches){
    const trail=(6+rank*4)*(1-t)
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-p.dx*trail,y-p.dy*trail);ctx.stroke()
   }
   ctx.fillStyle=color;ctx.globalAlpha=fade*.24
   ctx.beginPath();ctx.arc(x,y,s*2,0,Math.PI*2);ctx.fill()
   ctx.globalAlpha=fade;ctx.fillStyle=p.star?'#fffae0':color
   ctx.beginPath()
   if(p.star){
    for(let k=0;k<8;k++){
     const a=k*Math.PI/4,l=k%2?s*.62:s*2.6
     ctx.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l)
    }
   }else ctx.arc(x,y,s*.94,0,Math.PI*2)
   ctx.fill()
  }
 }
 return {start,frame,dispose(){canvas?.remove();canvas=ctx=particles=null}}
}
