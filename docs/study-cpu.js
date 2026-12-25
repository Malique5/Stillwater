import * as T from './t.js'
// Small z-buffer for devices without WebGL. Use the same rig and camera.
export function software(canvas){
 const ctx=canvas.getContext('2d')
 let w,h,frame,depth,pixels
 const m=new T.Matrix4(),vp=new T.Matrix4(),p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3(),v=new T.Vector3()
 const key=new T.Vector3(-4,6,3).normalize(),rim=new T.Vector3(1,3,-5).normalize()
 const rgb=new T.Color()
 function project(pos,i,out){
  out.fromBufferAttribute(pos,i).applyMatrix4(m)
  p.copy(out).applyMatrix4(vp)
  out.u=(1+p.x)*w*.5;out.v=(1-p.y)*h*.5;out.d=p.z
 }
 function draw(obj){
  if(!obj.geometry)return
  m.copy(obj.matrixWorld)
  const {position:pos,color}=obj.geometry.attributes
  for(let i=0;i<pos.count;i+=3){
   project(pos,i,a);project(pos,i+1,b);project(pos,i+2,c)
   const x0=Math.max(0,Math.ceil(Math.min(a.u,b.u,c.u))),x1=Math.min(w-1,Math.floor(Math.max(a.u,b.u,c.u)))
   const y0=Math.max(0,Math.ceil(Math.min(a.v,b.v,c.v))),y1=Math.min(h-1,Math.floor(Math.max(a.v,b.v,c.v)))
   if(x0>x1||y0>y1)continue
   const bx=b.u-a.u,by=b.v-a.v,cx=c.u-a.u,cy=c.v-a.v,det=bx*cy-by*cx
   if(!det)continue
   n.subVectors(b,a).cross(v.subVectors(c,a)).normalize()
   if(det>0)n.negate()
   const k=Math.max(0,n.dot(key)),r=Math.max(0,n.dot(rim))
   rgb.fromBufferAttribute(color,i)
   rgb.r*=.46+.92*k+1.15*r;rgb.g*=.43+.8*k+.94*r;rgb.b*=.34+.66*k+.7*r
   const col=rgb.getHex(),value=0xff000000|(col&255)<<16|col&65280|col>>16
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const u=((x-a.u)*cy-(y-a.v)*cx)/det,f=((y-a.v)*bx-(x-a.u)*by)/det
    if(u<0||f<0||u+f>1)continue
    let d=a.d+(b.d-a.d)*u+(c.d-a.d)*f,j=y*w+x
    if(d<depth[j]){pixels[j]=value;depth[j]=d}
   }
  }
 }
 return {
  setPixelRatio(){},
  setSize(width,height){
   let s=Math.min(1.4,1450/width)
   canvas.style.width=width+'px';canvas.style.height=height+'px'
   w=canvas.width=Math.round(width*s);h=canvas.height=Math.round(height*s)
   frame=ctx.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h)
  },
  render(scene,camera,root,water,t,spray){
   scene.updateMatrixWorld();camera.updateMatrixWorld()
   vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   pixels.fill(0);depth.fill(1)
   root.traverse(draw)
   spray.traverseVisible(draw)
   ctx.putImageData(frame,0,0)
   if(!water.visible){
    if(camera.position.y>0){
     ctx.globalCompositeOperation='destination-over'
     ctx.beginPath()
     for(let i=0;i<48;i++){
      let angle=i*Math.PI/24
      p.set(root.position.x-.4+3.15*Math.cos(angle),0,.63*Math.sin(angle)).applyMatrix4(vp)
      ctx.lineTo(w*.5*(1+p.x),h*.5*(1-p.y))
     }
     ctx.fillStyle='#020b0980';ctx.filter='blur(14px)';ctx.fill();ctx.filter='none';ctx.globalCompositeOperation='source-over'
    }
    return
   }
   // Compare each pixel with the projected water plane before drawing wakes.
   const inv=m.copy(vp).invert().elements
   const A=inv[1]-.63*inv[3],B=inv[5]-.63*inv[7],C=inv[9]-.63*inv[11],D=inv[13]-.63*inv[15]
   // Share wave colour across a small patch while retaining per-pixel depth.
   const step=spray.visible?3:1
   for(let y=0;y<h;y+=step){
    const Y=1-2*y/h,z0=-(B*Y+D)/C
    for(let x=0;x<w;x+=step){
     const X=2*x/w-1,d=z0-X*A/C,j=y*w+x
     if(d>=1||d<=0)continue
     const iw=1/(inv[3]*X+inv[7]*Y+inv[11]*d+inv[15])
     const u=(inv[0]*X+inv[4]*Y+inv[8]*d+inv[12])*iw,z=(inv[2]*X+inv[6]*Y+inv[10]*d+inv[14])*iw
     let dist=u*u+z*z
     if(dist>80)continue
     let wave=Math.sin(24*z+2*Math.sin(5*u+t)+t)*.6+Math.sin(48*z-2*t+Math.sin(10*u+t))*.4
     let r=Math.sqrt((u+.6-root.position.x)**2*.18+z*z)+.02*wave
     let shade=Math.floor(11*wave+Math.max(0,Math.cos(19*r-t*3)-.83)*200/(1+5*(r-1)**2))
     let alpha=Math.min(255,(80-dist)*5)|0
     const rgba=alpha<<24|(77+shade)<<16|(82+shade)<<8|(42+shade)
     for(let dy=0;dy<step&&y+dy<h;dy++)for(let dx=0;dx<step&&x+dx<w;dx++){
      const index=j+dy*w+dx
      if(d+(2*dy*B/h-2*dx*A/w)/C<depth[index])pixels[index]=rgba
     }
    }
   }
   ctx.putImageData(frame,0,0)
  }
 }
}
