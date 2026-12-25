import {Vector3 as V} from './t.js'
// Name, common English name, field note, proposed game habitat, body depth, palette, tail.
export const fish=[
['Puyu','Climbing perch','A dark spot marks the base of the tail. Look along the back for a row of stiff spines that gives this little fish its jagged outline.','Shallow, weedy margins',.35,'454523 a58b3e e1cb86 977534','round'],
['Sepat Ronggeng','Three spot gourami','Two black spots line up with the eye to give this gourami its English name. A pair of threadlike fins trails beneath the belly.','Quiet pools with floating plants',.39,'354459 819db7 d9d8c5 78899c','fan'],
['Keli','Walking catfish','Long whiskers spread from a broad, flattened head. The low fin running along its back almost reaches the rounded tail.','Muddy banks and shallow pools',.16,'251e20 654938 b09a74 543e35','round'],
['Lampam Sungai','Tinfoil barb','The deep silver body flashes like foil as it turns. A black stripe follows each red fork of the tail.','Open water near the river mouth',.36,'575947 bdbca6 f4e3bd d34023','fork'],
['Haruan','Striped snakehead','Dark, slanting bars break up the pale belly. The olive back blends into the shadow of reeds along the bank.','Reed beds and sheltered shallows',.19,'312e1d 806737 e3c78c 69502e','round'],
['Baung','River catfish','Long barbels sweep back past the gill covers. A tall triangular dorsal fin and a deeply forked tail set it apart from the Keli.','Deep runs beside the bank',.20,'443522 996d38 e1c295 967044','fork'],
['Patin Buah','Longsnout pangasius','A rounded snout projects over the mouth. The smooth silver flanks darken to slate along the back, with a small second fin near the tail.','Deep river channels',.235,'343746 9698a2 e6daca 686876','fork'],
['Kalui','Giant gourami','A steep forehead rises above thick lips. Broad scales and long trailing feelers give this fish a distinctive profile even among the weeds.','Still water beside dense vegetation',.45,'39352e 8c775c c9b493 75573c','fan'],
['Sebarau','Hampala barb','A single dark saddle cuts across the bronze flank. The black edges of its orange tail are easiest to see when the fish turns.','Current seams at river mouths',.245,'504328 b59e69 efe0ba e76228','fork'],
['Toman','Giant snakehead','A broad jaw and a long, powerful body give the Toman its unmistakable outline. Dark patches break through a band of blue-green scales.','Submerged trees and open bays',.195,'16272c 44706d d6c9a8 364646','round'],
['Jelawat','Mad barb','Neat rows of gold-edged scales run the length of a streamlined body. The warm red tail stands out against the pale belly.','Broad, flowing river channels',.24,'514c31 b49b5d e2d5af c36236','fork'],
['Belida','Giant featherback','A steep arch behind the head tapers into a narrow blade. One long ribbon of fin traces the underside all the way to the tip.','Shaded coves and submerged cover',.26,'555864 b1adb0 e5dcd4 938987','knife'],
['Tengas','Copper mahseer','Look for the fine dark stripe along the side and the amber fins. This slender fish belongs among the stones of the upper streams.','Rocky streams above the lake',.205,'414938 998b61 d8c99f bf8938','fork'],
['Kelah','Red mahseer','Large copper scales catch the last light of dusk. Thick lips and short barbels frame the mouth of this prized upstream fish.','Clear, fast-flowing headwaters',.26,'532e26 c6552d f2c484 b93824','fork'],
['Tapah','Giant river catfish','The head is almost flat, with an enormous mouth and long whiskers. A tiny fin on the back contrasts with the long fin underneath.','The deepest bends of the lake',.165,'282c30 686565 c8baa0 605b59','fork']
]
export const tiers=['Common','Uncommon','Rare','Legendary']
export function lipHeight(i){return (i===6?.011:-.012)-.006}
export function model(i){
 const [,,,,depth,palette,tail]=fish[i], [back,side,belly,fin]=palette.split(' ').map(s=>parseInt(s,16))
 const faces=[],cat=[2,5,6,14].includes(i),snake=[4,9].includes(i),knife=i===11,gour=i===1||i===7
 const {sin,cos,PI}=Math
 let seed=321+i
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const mix=(a,b,t)=>[16,8,0].reduce((c,k)=>c|(Math.round(((a>>k)&255)*(1-t)+((b>>k)&255)*t)<<k),0)
 const shade=(a,t)=>mix(a,t<0?0:0xffedba,Math.abs(t))
 const tri=(a,b,c,col)=>faces.push([a,b,c,col])
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,shade(col,.035))}
 function point(x,y,z=0){return new V(x-.5,y,z)}
 const L=knife?1:tail==='fork'?.792:.823
 const profile=knife?[.2,.45,.8,1,.89,.6,.32,.12,.018]:snake||cat?[.37,.86,1,.96,.9,.76,.55,.36,.29]:[.18,.62,.89,1,.94,.74,.46,.27,.224]
 if(i===7)profile[1]=.78
 if(i===14)profile[0]=.61
 const interpolate=(a,u)=>{let k=Math.min(7,Math.floor(Math.max(0,u)*8));return a[k]+(a[k+1]-a[k])*(u*8-k)}
 const mid=x=>knife?.066*sin(x*PI*1.8)-.027:((i===6?.011:-.012)*Math.exp(-x*14)+.012*sin(x*PI*1.5))
 const H=x=>interpolate(profile,x/L)*depth*.5
 const W=x=>H(x)*(cat?1.07:snake?.84:gour?.39:knife?.31:.59)*(cat||snake?1.24-.75*x:1)
 const ring=(x,a)=>point(x,mid(x)+H(x)*cos(a),W(x)*sin(a))
 const rows=cat?19:snake?29:23,N=16
 // Close the snout along a curved jaw seam shared by the upper and lower faces.
 const jaw=t=>point(-.018*(1-t*t),lipHeight(i)+.004*t*t,W(0)*t)
 function vertex(k,j){
  if(k===0)return jaw(sin(j*2*PI/N))
  const x=L*(k+(k>1&&k<rows&&j%2?.43:0))/rows
  return ring(x,j*2*PI/N)
 }
 for(let k=0;k<rows;k++)for(let j=0;j<N;j++){
  const x=(k+.5)*L/rows,y=cos((j+.5)*2*PI/N),a=vertex(k,j),b=vertex(k+1,j),c=vertex(k+1,j+1),d=vertex(k,j+1)
  let col=y>0?mix(side,back,y**1.7):mix(side,belly,(-y)**1.6)
  if(i===8&&Math.abs(x-.397+.02*y)<.033&&y>-.46)col=0x27231e
  if(i===12&&Math.abs(y)<.22&&x>.2)col=shade(col,-.27)
  if(snake&&x>.18&&sin(55*x-2.9*y+sin(x*14))>y*.7-.08&&y<.55&&y>-.73)col=i===9?0x243138:0x433823
  if(i===9&&Math.abs(y-.55)<.2)col=mix(col,0x58aaaa,.48)
  if(i===1&&sin(70*x-3*y)>.26)col=shade(col,-.18)
  if(i===13&&y>.15)col=mix(col,0x822d19,.18)
  col=shade(col,(rand()-.55)*(cat||knife?.12:.25))
  if(k>=5&&!cat&&!snake&&!knife){
   const m=a.clone().lerp(c,.49);m.z*=1.035
   tri(a,b,m,shade(col,-.15));tri(b,c,m,shade(col,-.075))
   tri(c,d,m,shade(col,.18));tri(d,a,m,col)
  }else quad(a,b,c,d,col)

  if(k===rows-1)tri(b,c,point(L,mid(L)),fin)
 }
 function oval(x,y,z,w,h,d,color,n=10){
  function p(j,k){const a=j*2*PI/n,b=k*PI/4;return point(x+w*cos(a)*sin(b),y+h*sin(a)*sin(b),z+d*cos(b))}
  for(let j=0;j<n;j++)for(let k=0;k<4;k++)quad(p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1),color)
 }
 function tube(list,r,color,reference=new V(0,0,1)){
  let prev
  for(let k=0;k<list.length;k++){
   const p=list[k],axis=list[Math.min(k+1,list.length-1)].clone().sub(list[Math.max(0,k-1)]).normalize()
   const u=reference.clone().cross(axis).normalize(),v=axis.clone().cross(u)
   const rr=r*(1-.62*k/list.length)
   const next=[0,1,2,3,4].map(j=>p.clone().addScaledVector(u,rr*cos(j*2*PI/5)).addScaledVector(v,rr*sin(j*2*PI/5)))
   if(prev)for(let j=0;j<5;j++)quad(prev[j],prev[(j+1)%5],next[(j+1)%5],next[j],color)
   prev=next
  }
 }
 // Fins are pleated around their rays. Both sides have real depth.
 function fan(root,edge,n,color){
  let prev
  for(let k=0;k<=n;k++){
   const q=k/n,a=root(q),b=edge(q)
   b.z+=k%2?.002:-.002
   const m=a.clone().lerp(b,.78)
   if(prev){
    const c=shade(color,k%2?.14:-.055)
    quad(prev[0],a,m,prev[1],c);quad(prev[1],m,b,prev[2],(i===3||i===8)&&color===fin&&b.x>.35?0x342721:shade(c,.16))
   }
   prev=[a,m,b]
  }
 }
 if(!knife){
  const fork=tail==='fork',spread=fork?.137:gour?.126:.094
  fan(t=>point(L-.014,mid(L)+(t-.5)*H(L)*1.8),t=>point(fork?1-.116*(1-Math.abs(t*2-1)):.934+.066*sin(PI*t),mid(L)+spread*(t*2-1)),20,fin)
 }
 function ridge(from,to,s,height,shape,n=18){
  const base=t=>{let x=from+(to-from)*t;return point(x,mid(x)+s*H(x)*.91)}
  fan(base,t=>{const p=base(t);p.y+=s*height*(shape==='sail'?1-t:shape==='spines'?(.69+.31*(Math.round(t*n)%2)):sin(PI*(.04+.92*t))**.57);p.x+=(shape==='sail'?.068:.026)*(1-t);return p},n,fin)
 }
 if(knife){ridge(.39,.48,1,.044,'sail');ridge(.19,.99,-1,.055,'soft',40)}
 else{
  if(snake||i===2||i===0||gour)ridge(i===1?.43:i===7?.34:.196,.8,1,i===0?.08:gour?.072:.05,i===0?'spines':'soft',28)
  else ridge(i===14?.35:.337,i===14?.41:.516,1,i===14?.04:cat?.094:.11,'sail')
  if(cat&&i!==2&&i!==14)ridge(.59,.71,1,.028,'soft')
  ridge(i===14?.273:gour?.236:snake||i===2?.433:.565,.763,-1,gour?.082:cat?.035:.054,'soft',18)
 }
 for(const s of [-1,1]){
  const eyeX=i===14?.131:.108,eyeY=.28*H(eyeX)+mid(eyeX),eyeZ=s*W(eyeX)*.976,r=cat?.014:.021
  oval(eyeX,eyeY,eyeZ,r*1.28,r*1.28,.008,0x30251c)
  oval(eyeX,eyeY,eyeZ+s*.005,r*1.09,r*1.09,.008,0xf8c361)
  oval(eyeX-.002,eyeY,eyeZ+s*.012,r*.78,r*.78,.006,0x0b1317)
  oval(eyeX-.006,eyeY+r*.33,eyeZ+s*.018,.004,.004,.002,0xfffbee,6)
  if(i===0||i===1)for(const x of i===1?[.43,.75]:[.75])oval(x,mid(x),s*W(x),.023,.033,.006,0x1d2020)
  tube([-.7,-.45,-.2,0,.3,.62].map(y=>{const x=.216-.045*y*y;return point(x,mid(x)+H(x)*y,s*W(x)*Math.sqrt(1-y*y)*1.014)}),.003,shade(back,-.24))
  const shoulder=faces.length
  fan(t=>point(.21,.008-.026*t,s*W(.21)),t=>point(.31+.067*sin(t*PI),-.012-depth*.31*t,s*(W(.21)+.046+.018*sin(PI*t))),10,shade(fin,.09))
  for(let k=shoulder;k<faces.length;k++)for(let j=0;j<3;j++){
   const p=faces[k][j];p.fin=s*Math.max(0,p.x+.29)
  }
  if(!gour&&!knife&&!cat)fan(t=>point(.37+.038*t,-H(.37)*.88,s*.017),t=>point(.413+.087*t,-H(.37)-.043+.042*t,s*.045),7,fin)
  if(gour)tube([point(.206,-H(.206)*.72,s*.03),point(.178,-.23,s*.047),point(.095,-.285,s*.066),point(.035,-.29,s*.074)],.003,0xd9aa6e)
  const lip=i===14?.107:snake?.106:.055
  const lipLine=[jaw(s)]
  for(let k=1;k*L/rows<lip+.015;k++)lipLine.push(vertex(k,s>0?4:12))
  tube(lipLine,.0028,0x291e18)
  if(cat||i===13){
   const len=i===13?.024:i===6?.085:.18
   tube([point(.03,-.008,s*W(.03)),point(.038+len*.17,-.036,s*.095),point(.048+len*.66,-.064,s*.117),point(.04+len*1.55,i===13?-.071:-.094,s*(i===13?.12:.14))],.004,0xc59c6a)
   tube([point(.013,-.016,s*.024),point(.007,-.054,s*.034),point(.017,-.045-len*.57,s*.056)],.0035,0xc69e77)
   if(i===2||i===5)tube([point(.026,0,s*.023),point(.018,.035,s*.072),point(.058,.065,s*.138),point(.169,.088,s*.192)],.0036,0xc89761)
  }
 }
 tube(Array.from({length:9},(_,k)=>jaw(sin((k-4)*PI/8))),.0028,0x291e18,new V(0,1,0))
 return faces
}
