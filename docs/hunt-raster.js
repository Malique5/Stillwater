import * as T from './t.js'
// Small z-buffer for devices without WebGL. Use the same rig and camera.
export function raster(canvas){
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
    if(d<depth[j]){const height=a.y+(b.y-a.y)*u+(c.y-a.y)*f
     if(height>=0){pixels[j]=value;depth[j]=d}
     else if(height> -2.9){pixels[j]=((Math.max(0,153+height*49)|0)<<24)|0x201707;depth[j]=d}}
   }
  }
 }
 return {
  setPixelRatio(){},
  setSize(width,height){
   let s=Math.min(1.25,1050/width,632/height)
   canvas.style.width=width+'px';canvas.style.height=height+'px'
   w=canvas.width=Math.round(width*s);h=canvas.height=Math.round(height*s)
   frame=ctx.createImageData(w,h);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(w*h)
  },

  render(scene,camera){
   scene.updateMatrixWorld();camera.updateMatrixWorld()
   vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   pixels.fill(0);depth.fill(1)
   scene.traverseVisible(draw)
   ctx.putImageData(frame,0,0)
  }
 }
}
