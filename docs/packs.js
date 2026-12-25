import * as T from './t.js'
export function wear(groups,index){
 if(groups.equipped===index)return
 groups.equipped=index
 groups.forEach((g,i)=>g.visible=i===index)
}
export function makePacks({man,obj,box,cyl,beam}){
 const groups=[0,1,2].map(()=>new T.Group())
 man.add(...groups)
 let g=groups[0]
 function block(color,x,y,z,w,h,d){return obj(box,color,x,y,z,w,h,d,g)}
 const brown=0x493022,gold=0xe0a644
 block(0x80502e,0,1.06,.295,.45,.46,.23)
 block(0x99623d,0,1.22,.326,.49,.18,.245)
 for(const x of [-.15,.15]){
  block(brown,x,1.06,.46,.046,.41,.03)
  block(gold,x,1.1,.48,.058,.058,.018)
 }
 g=groups[1]
 obj(new T.CylinderGeometry(.237,.284,.44,10),0xbd7832,0,1.05,.325,1,1,.63,g)
 // Woven bands follow the tapered creel, batched by colour.
 for(const sign of [-1,1]){
  const pts=[]
  for(let i=0;i<14;i++)for(let j=0;j<5;j++){
   function corner(k,a){
    const f=k/5,r=.29-.047*f,theta=(i+a+sign*2*f)*Math.PI/7
    return [Math.sin(theta)*r,.835+.42*f,.325+Math.cos(theta)*r*.63]
   }
   const a=corner(j,0),b=corner(j,.38),c=corner(j+1,.38),d=corner(j+1,0)
   pts.push(...a,...b,...c,...a,...c,...d)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  obj(geom,sign===1?0xe4a84e:0xf4c56e,0,0,0,1,1,1,g)
 }
 obj(new T.CylinderGeometry(.222,.29,.132,10),0x52613b,0,1.252,.33,1,1,.69,g)
 block(brown,0,1.225,.523,.058,.204,.025)
 block(gold,0,1.146,.54,.075,.048,.021)
 obj(cyl,brown,.217,1.145,.469,.009,.19,.009,g)
 for(const [y,col] of [[1.095,0xed5028],[1.045,0xfff1cf]])obj(cyl,col,.217,y,.469,.045,.05,.045,g)
 g=groups[2]
 block(0x194557,0,1.06,.324,.50,.563,.283)
 block(0x285669,0,1.305,.346,.56,.129,.315)
 for(const s of [-1,1]){
  block(0x255064,s*.285,.957,.335,.118,.235,.2)
  block(0x376478,s*.285,1.049,.341,.129,.076,.222)
  block(gold,s*.177,1.067,.492,.042,.562,.028)
  block(0x382b20,s*.177,1.204,.514,.063,.068,.027)
  block(gold,s*.177,1.204,.529,.042,.028,.007)
 }
 obj(new T.TorusGeometry(.071,.014,4,10),0xebcd90,.163,.975,.54,.7,1.44,1,g)
 const ivory=0xf6ddac
 block(ivory,0,1.121,.47,.132,.038,.01)
 block(ivory,.086,1.116,.47,.068,.02,.01)
 block(ivory,.052,1.148,.47,.02,.02,.01)
 for(const s of [-1,1])block(ivory,s*.047,1.095,.47,.018,.035,.01).rotation.z=s*.62
 block(ivory,-.085,1.111,.47,.07,.018,.01).rotation.z=.36
 return groups
}
