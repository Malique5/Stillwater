import {wind} from './water.js'
// Positions in world space for scenery, screen space for animated triangles.
// Both paths use the same reciprocal depth so the line, boat and shore intersect.
const header='#version 300 es\nprecision highp float;\nprecision highp int;\n'
const camera=`
uniform vec2 size;
uniform float focal,limit;
uniform vec3 eye;
uniform mat3 basis;
uniform vec3 player;
uniform float grassRange;
uniform float fogStart;
float fog(float z){return smoothstep(fogStart,limit,z);}
`
const skyVS=`
void main(){
 vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 gl_Position=vec4(p,0.,1.);
}`
const skyFS=camera+`
uniform float clock;
uniform sampler2D sunlight;
uniform sampler2D shore;
uniform sampler2D wind;
uniform vec2 mapStart,mapSize;
uniform float stepSize;
uniform bool flying;
out vec4 frag;
void main(){
 vec2 xy=(gl_FragCoord.xy-size*.5)/focal;
 vec3 ray=basis*vec3(xy,-1.);
 vec3 sun=vec3(-.26,.09,-1.);
 float d=-eye.y/ray.y;
 gl_FragDepth=1.;
 if(ray.y>=0.||d>limit+5.||d<=.05){
  float sky=clamp((xy.y-basis[2].y/basis[1].y)/.32,0.,1.);
  vec3 s=transpose(basis)*sun;
  float g=s.z<0.?length(xy+s.xy/s.z):1.;
  float light=max(0.,1.-g*3.5);
  vec3 color=vec3(211,181,165)-vec3(106,69,35)*sky+vec3(100,49,0)*light*sky;
  frag=vec4((g<.045?vec3(255,238,173):color)/255.,1.);
  return;
 }
 vec2 p=eye.xz+ray.xz*d;
 // Displace the water intersection, fading to a flat horizon beyond the near field.
 vec2 phase=vec2(dot(p,vec2(.52,1.22)),dot(p,vec2(1.64,-.74)))-clock*vec2(1.62,1.94);
 float height=dot(sin(phase),vec2(.041,.021))*(1.-smoothstep(18.,40.,d));
 d+=height/ray.y;
 gl_FragDepth=1.-.05/d;
 p=eye.xz+ray.xz*d;
 float x=p.x,z=p.y;
 float bank=(texture(shore,((p-mapStart)/stepSize+.5)/mapSize).r*255.-128.)/6.;
 vec2 uv=vec2(x*.065+z*.019,z*.195-x*.041);
 float chop=texture(wind,uv+vec2(-.027,-.096)*clock).r-.5;
 float ripple=texture(wind,vec2(x*.133-z*.047,z*.40+x*.18)+vec2(.039,-.153)*clock).r-.5;
 float slope=dot(cos(phase),vec2(.43,-.21))+chop*1.65+ripple*.85;
 float g=flying?clamp(.72+bank*.03,.24,.7):clamp((d-5.)/25.,0.,1.);
 vec3 water=vec3(23,58,68)+vec3(94,80,79)*g;
 // Broken sky reflections and a softer, green-tinted margin in the shallows.
 float shallow=smoothstep(-4.,0.,bank);
 water+=shallow*vec3(13,12,2);
 float reflectedBank=texture(shore,((p+ray.xz*(4.+d*.24+slope*2.)-mapStart)/stepSize+.5)/mapSize).r;
 float shade=smoothstep(.448,.514,reflectedBank)*(.16+.28*g);
 water=mix(water,vec3(14,41,42),shade);
 float face=smoothstep(.36,.94,slope);
 water+=vec3(18.,21.,22.)*slope+vec3(26.,29.,27.)*face*face;
 float wash=1.-smoothstep(.015,.105,abs(bank+.21+height*2.8+.08*chop));
 water+=vec3(53.,60.,51.)*wash*(.45+chop);
 vec3 color=mix(water,vec3(211,181,165),fog(d));
 float along=-ray.z+sun.x*ray.x;
 if(d>3.&&d<limit&&bank<0.&&along>0.){
  float az=(ray.x+sun.x*ray.z)/along,el=-ray.y*1.0676/along-sun.y;
  float lobe=1.-az*az*48.-el*el*15.;
  if(lobe>0.){
   float lit=texture(sunlight,(p+vec2(136.5,472.5))/vec2(416,536)).r*(1.-fog(d))*lobe*lobe;
   float crest=slope*1.68+ripple*1.3;
   color=mix(color,vec3(255,217,153),lit*(.12+.88*smoothstep(.35,.35+1./1.32,crest)));
  }
 }
 frag=vec4(color/255.,1.);
}`
const meshVS=camera+`
uniform mat4 torsoPose,headPose,eyePose,dinHead,dinHand,dinFree;
layout(location=0)in vec3 position;
layout(location=1)in vec4 tint;
uniform bool projected;
out vec2 worldOffset;flat out vec4 color;
void main(){
 vec3 pos=position;
 if(!projected&&tint.a>1.5){
  mat4 pose=tint.a<2.5?torsoPose:(tint.a<3.5?headPose:(tint.a<4.5?eyePose:(tint.a<5.5?dinHead:(tint.a<6.5?dinHand:dinFree))));
  pos=(pose*vec4(position,1.)).xyz;
 }
 vec3 p=transpose(basis)*(pos-eye);
 float d=projected?position.z:-p.z;
 vec2 xy=projected?(position.xy/size*2.-1.)*vec2(1,-1)*d:p.xy*2.*focal/size;
 gl_Position=vec4(xy,d-.1,d);
 color=tint;
 if(!projected){
  bool grass=tint.a<.25;
  worldOffset=position.xz-eye.xz;
  color=vec4(grass?tint.rgb:mix(tint.rgb,vec3(211,181,165)/255.,fog(d)),grass?0.:1.);
 }
}`
const meshFS=camera+`
in vec2 worldOffset;flat in vec4 color;uniform bool projected;
uniform bool foliage;
out vec4 frag;
void main(){
 if(!projected&&color.a==0.&&max(abs(worldOffset.x),abs(worldOffset.y))>grassRange)discard;
 frag=vec4(color.rgb,projected?color.a:1.);
 if(foliage){
  float z=.05/(1.-gl_FragCoord.z);
  float spread=1.+.36*(1.-smoothstep(0.,6.,z));
  vec2 offset=(gl_FragCoord.xy-player.xy)*player.z/(focal*vec2(2.5,2.85)*spread);
  float cover=1.-smoothstep(.28,1.,length(offset));
  float front=smoothstep(0.,1.3,player.z+.2-z);
  frag.a=(1.-.94*cover*front)*(.14+.86*smoothstep(.05,4.55,z));
 }
}`
const glowVS=camera+`
uniform vec3 lamp;
out vec2 local;
void main(){
 local=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
 vec2 xy=(lamp.xy+local*focal*.87/lamp.z)/size*2.-1.;
 gl_Position=vec4(xy*vec2(1,-1),1.-.1/(lamp.z-.4),1.);
}`
const glowFS=`
in vec2 local;
out vec4 frag;
void main(){float r=length(local);frag=vec4(1.,mix(.68,.57,r),.26,.73*max(0.,1.-r));}
`
export function createGPU(canvas){
 // Keep a complete image when mobile browsers composite a paused game.
 const retain=matchMedia('(pointer:coarse)').matches
 const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:retain,alpha:false,antialias:false,stencil:false,failIfMajorPerformanceCaveat:true})
 if(!gl)return null
 function program(vs,fs){
  const p=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,header+src);gl.compileShader(shader)
   gl.attachShader(p,shader);gl.deleteShader(shader)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  const loc={}
  for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
   const name=gl.getActiveUniform(p,i).name
   loc[name]=gl.getUniformLocation(p,name)
  }
  return {p,loc}
 }
 const sky=program(skyVS,skyFS),mesh=program(meshVS,meshFS),halo=program(glowVS,glowFS)
 const dynamic=gl.createBuffer()
 let data=new Float32Array(65536),count=0,ready=false
 function texture(unit,w,h,data){
  gl.activeTexture(gl.TEXTURE0+unit)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,w,h,0,gl.RED,gl.UNSIGNED_BYTE,data)
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 }
 function bind(buffer){
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0)
  gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12)
 }
 function add(p,color,alpha=1){
  if(count+7>data.length){const old=data;data=new Float32Array(old.length*2);data.set(old)}
  data[count++]=p[0];data[count++]=p[1];data[count++]=p[2]
  data[count++]=(color&255)/255;data[count++]=((color>>>8)&255)/255;data[count++]=((color>>>16)&255)/255;data[count++]=alpha
 }
 function flush(lines=false){
  if(!count)return
  bind(dynamic)
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW,0,count)
  gl.drawArrays(lines?gl.LINES:gl.TRIANGLES,0,count/7)
  count=0
 }
 const chunks=new Map()
 function upload(items){
  // Compute the true bounds once, including branches and sloping ground.
  let loX=Infinity,loY=Infinity,loZ=Infinity,hiX=-Infinity,hiY=-Infinity,hiZ=-Infinity
  for(let i=0;i<items.length;i+=7){
   loX=Math.min(loX,items[i]);loY=Math.min(loY,items[i+1]);loZ=Math.min(loZ,items[i+2])
   hiX=Math.max(hiX,items[i]);hiY=Math.max(hiY,items[i+1]);hiZ=Math.max(hiZ,items[i+2])
  }
  if(!items.length)return null
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(items),gl.STATIC_DRAW)
  return {buffer,n:items.length/7,loX,loY,loZ,hiX,hiY,hiZ}
 }
 const basis=new Float32Array(9)
 let drawTrees,viewLimit
 function begin(cam,f,limit,clock,player,flying,grassRange,terrain,field,visibility,active,build,planes,poses){
  viewLimit=limit
  if(!ready){
   texture(0,416,536,Uint8Array.from(visibility,n=>Math.round(n*255)))
   texture(1,terrain.w,terrain.h,Uint8Array.from(field,n=>n+128))
   texture(2,128,128,wind)
   for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,axis,gl.REPEAT)
   gl.generateMipmap(gl.TEXTURE_2D)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   gl.useProgram(sky.p)
   gl.uniform1i(sky.loc.wind,2)
   gl.uniform1i(sky.loc.sunlight,0);gl.uniform1i(sky.loc.shore,1)
   gl.uniform2f(sky.loc.mapStart,terrain.x,terrain.z);gl.uniform2f(sky.loc.mapSize,terrain.w,terrain.h)
   gl.uniform1f(sky.loc.stepSize,terrain.step);ready=true
  }
  const w=canvas.width,h=canvas.height,m=cam.matrixWorld.elements
  for(let i=0;i<9;i++)basis[i]=m[i+Math.floor(i/3)]
  function use({p,loc}){
   gl.useProgram(p)
   gl.uniform2f(loc.size,w,h);gl.uniform1f(loc.focal,f)
   if(loc.basis){
    gl.uniformMatrix3fv(loc.basis,false,basis)
    gl.uniform3f(loc.eye,m[12],m[13],m[14]);gl.uniform1f(loc.limit,limit)
    gl.uniform1f(loc.fogStart,flying?limit*.53:9)
   }
  }
  gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.ALWAYS)
  gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND)
  if(retain)gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  use(sky);gl.uniform1f(sky.loc.clock,clock);gl.uniform1i(sky.loc.flying,+flying)
  gl.drawArrays(gl.TRIANGLES,0,3)
  gl.depthFunc(gl.LESS)
  use(mesh)
  const u=mesh.loc
  gl.uniformMatrix4fv(u.torsoPose,false,poses[2].elements)
  gl.uniformMatrix4fv(u.headPose,false,poses[3].elements)
  gl.uniformMatrix4fv(u.eyePose,false,poses[4].elements)
  gl.uniformMatrix4fv(u.dinHead,false,poses[5].elements)
  gl.uniformMatrix4fv(u.dinHand,false,poses[6].elements)
  gl.uniformMatrix4fv(u.dinFree,false,poses[7].elements)
  gl.uniform1i(u.projected,0);gl.uniform1i(u.foliage,0)
  gl.uniform3f(u.player,player[0],h-player[1],player[2])
  gl.uniform1f(u.grassRange,grassRange)
  for(const [key,part] of chunks)if(!active.has(key)){
   for(const b of part)if(b)gl.deleteBuffer(b.buffer)
   chunks.delete(key)
  }
  for(const key of active)if(!chunks.has(key))chunks.set(key,build(key).map(upload))
  function pass(index){
   batches:for(const part of chunks.values()){
    const b=part[index];if(!b)continue
    if(index===1&&(b.loX>m[12]+grassRange||b.hiX<m[12]-grassRange||b.loZ>m[14]+grassRange||b.hiZ<m[14]-grassRange))continue
    for(const plane of planes){
     const {x,y,z}=plane.normal
     if(x*(x>0?b.hiX:b.loX)+y*(y>0?b.hiY:b.loY)+z*(z>0?b.hiZ:b.loZ)+plane.constant<0)continue batches
    }
    bind(b.buffer);gl.drawArrays(gl.TRIANGLES,0,b.n)
   }
  }
  gl.enable(gl.CULL_FACE);pass(0)
  gl.disable(gl.CULL_FACE);pass(1)
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  gl.uniform1i(u.projected,1)
  gl.depthMask(false)
  drawTrees=()=>{
  gl.uniform1i(u.projected,0);gl.depthMask(true)
  // Only blend the nearest foreground surface, even through overlapping trees.
  gl.enable(gl.CULL_FACE);gl.colorMask(false,false,false,false);pass(2)
  gl.colorMask(true,true,true,true);gl.depthFunc(gl.EQUAL)
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  gl.uniform1i(u.foliage,1);pass(2);gl.uniform1i(u.foliage,0)
  gl.disable(gl.CULL_FACE);gl.depthFunc(gl.LESS);gl.depthMask(false)
  }
 }
 function lights(points,f){
  drawTrees()
  gl.useProgram(halo.p)
  gl.uniform2f(halo.loc.size,canvas.width,canvas.height);gl.uniform1f(halo.loc.focal,f)
  for(const [x,y,z] of points)if(z>1&&z<45){
   gl.uniform3f(halo.loc.lamp,x,y,z);gl.drawArrays(gl.TRIANGLES,0,3)
  }
 }
 let cloth
 const prints=new WeakMap()
 function flag(image,points,cols,rows){
  if(!cloth){
   cloth=program(camera+`
    layout(location=0)in vec3 position;
    layout(location=1)in vec4 tex;
    out vec3 uvLight;
    void main(){
     float d=position.z;
     gl_Position=vec4((position.xy/size*2.-1.)*vec2(1.,-1.)*d,d-.1,d);
     uvLight=tex.xyz;
    }`,camera+`
    uniform sampler2D imageMap;
    in vec3 uvLight;
    out vec4 frag;
    void main(){
     vec4 pixel=texture(imageMap,uvLight.xy);
     if(pixel.a<.5)discard;
     vec3 dye=pixel.rgb*uvLight.z;
     frag=vec4(mix(dye,vec3(211,181,165)/255.,fog(1./gl_FragCoord.w)),1.);
    }`)
  }
  gl.activeTexture(gl.TEXTURE3)
  if(!prints.has(image)){
   const print=gl.createTexture()
   prints.set(image,print)
   gl.bindTexture(gl.TEXTURE_2D,print)
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
   gl.generateMipmap(gl.TEXTURE_2D)
  }
  gl.bindTexture(gl.TEXTURE_2D,prints.get(image))
  gl.useProgram(cloth.p)
  gl.uniform1i(cloth.loc.imageMap,3)
  gl.uniform2f(cloth.loc.size,canvas.width,canvas.height)
  gl.uniform1f(cloth.loc.fogStart,9)
  gl.uniform1f(cloth.loc.limit,viewLimit)
  gl.disable(gl.CULL_FACE)
  function vertex(i){
   data.set(points[i],count);count+=7
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const a=j*(cols+1)+i,b=a+cols+1
   vertex(a);vertex(a+1);vertex(b)
   vertex(b);vertex(a+1);vertex(b+1)
  }
  flush()
  gl.enable(gl.CULL_FACE)
  gl.useProgram(mesh.p)
 }
 return {begin,add,lights,flag,flush,solid(){flush(true);gl.depthMask(true);gl.enable(gl.CULL_FACE)},
  overlay(){flush();gl.disable(gl.CULL_FACE);gl.depthMask(false)}}
}
