import * as T from 'three'

// Original B22 centripetal control points in metres. Rotate the bay 180° so
// its last pier faces the beach. The two skater jump gaps now have decking.
const original=[
  [0,21.5,6],
  [0,21.5,-16],
  [6,15.6,-42],
  [34,11.2,-74],
  [46,9.5,-112],
  [12,8.7,-148],
  [-16,8.3,-182],
  [-30,8.1,-218],
  [-54,7.6,-264],
  [-28,7.5,-306],
  [16,9.3,-338],
  [54,8.1,-374],
  [36,7.4,-418],
  [-14,7.7,-448],
  [-24,9.9,-488],
  [4,8.6,-528],
  [12,8.4,-578],
  [14,8.4,-616]
]
export const pierX=55
export const gate=-21.35, lane=-6.63, crest=-35.8, platform=-48.8, elevation=3.42
const {clamp,smoothstep}=T.MathUtils
const route=new T.CatmullRomCurve3(original.map(([x,y,z])=>new T.Vector3(-36-x,y,-668-z)))
export const originalLength=Math.ceil(route.getLength()*2)/2
const spur=new T.CatmullRomCurve3([
 [-50,8.4,-52],[-50.02,7.78,-46.48],[-45.27,6.87,-40.98],[-42.6,6.02,-34.57],
 [-46.85,5.65,-28.66],[-57.67,5.24,-24.77],[-63.18,4.77,-18.46],
 [-61.3,4.04,-11.66],[-55.8,3.47,-7.55],[-51.67,elevation,lane],[platform,elevation,lane]
].map(a=>new T.Vector3(...a)))
export const parkStart=originalLength+Math.ceil(spur.getLength()*2)/2
export const total=parkStart+gate-platform
export const rampStart=total-(gate-crest)
export function rampY(x){
 return elevation*(1-smoothstep(x,crest,gate))+.014
}
const parkWidth=x=>3.55+4.65*smoothstep(x,platform-1.7,platform+3.5)*(1-smoothstep(x,crest-3.78,crest+.48))
const pos=s=>{
 if(s<originalLength)return route.getPointAt(s/originalLength)
 if(s<parkStart)return spur.getPointAt((s-originalLength)/(parkStart-originalLength))
 const x=platform+s-parkStart
 return new T.Vector3(x,rampY(x)-.014,lane)
}
// Rendering, steering and wheel contact share the same arc-length lookup table.
const steps=Math.ceil(total*2)
export const samples=Array.from({length:steps+1},(_,i)=>{
 const s=Math.min(total,i*.5),v=pos(s),a=pos(Math.max(0,s-.24)),b=pos(Math.min(total,s+.24))
 const length=Math.hypot(b.x-a.x,b.z-a.z)
 const wide=1-smoothstep(s,originalLength-48,originalLength+14)
 const width=s>parkStart-2?parkWidth(v.x):3.55+2.3*wide+4.72*(1-smoothstep(s,14,32))
 return {s,x:v.x,z:v.z,y:v.y+.014,dx:(b.x-a.x)/length,dz:(b.z-a.z)/length,width,bank:0}
})
for(let i=0;i<=steps;i++){
 const a=samples[Math.max(i-7,0)],b=samples[Math.min(i+7,steps)],p=samples[i]
 const turn=(b.dx-a.dx)*p.dz-(b.dz-a.dz)*p.dx
 p.bank=clamp(-turn*.38,-.082,.082)*smoothstep(p.s,16,36)*(1-smoothstep(p.s,parkStart-12,parkStart-4))
}
export function frame(s){
 const distance=clamp(s,0,total),i=Math.min(steps-1,Math.floor(distance*2))
 const a=samples[i],b=samples[i+1],u=(distance-a.s)/(b.s-a.s)
 const dx=a.dx+(b.dx-a.dx)*u,dz=a.dz+(b.dz-a.dz)*u,n=Math.hypot(dx,dz)
 return {s:distance,x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,dx:dx/n,dz:dz/n,
   y:a.y+u*(b.y-a.y),bank:a.bank+u*(b.bank-a.bank),width:a.width+u*(b.width-a.width)}
}
export function deckY(f,lateral=0){
 // Quarter-pipe sidewalls are curved out of the same cross section as the road.
 const edge=Math.max(0,Math.abs(lateral)-5.16)
 const pipe=smoothstep(f.s,parkStart+2.8,parkStart+4.7)*(1-smoothstep(f.s,rampStart-5.4,rampStart-3.5))
 return f.y+f.bank*lateral+pipe*2.45*(1-Math.sqrt(Math.max(0,1-(edge/3.07)**2)))
}
export function point(f,lateral=0,lift=0){
 return new T.Vector3(f.x+lateral*f.dz,deckY(f,lateral)+lift,f.z-lateral*f.dx)
}
// B22 local projection. The global scan is needed only when a camera cut or
// initial spawn has no nearby sample hint.
export function project(x,z,hint){
 let best=-1,d2=Infinity
 function search(lo,hi,stride){
   for(let i=Math.max(0,lo);i<=Math.min(hi,steps);i+=stride){
     const v=samples[i],d=(x-v.x)**2+(z-v.z)**2
     if(d<d2){best=i;d2=d}
   }
 }
 if(Number.isFinite(hint)){const i=Math.round(hint*2);search(i-13,i+13,1)}
 if(d2>225){search(0,steps,5);search(best-6,best+6,1)}
 const v=samples[best],s=v.s+(x-v.x)*v.dx+(z-v.z)*v.dz
 const f=frame(s)
 f.lateral=(x-f.x)*f.dz-(z-f.z)*f.dx
 return f
}
export const onSand=(x,z)=>x>=gate&&x<167&&z>=-13.5&&z<29
export const sandContact=(x,z)=>onSand(x,z)||(x<gate&&x>gate-2.4&&Math.abs(z-lane)>3.55&&z>=-13.5&&z<29)
export function constrain(p,x,z){
 if(onSand(p.x,p.z)&&!(x<gate&&Math.abs(z-lane)<2.42)){
   p.x=clamp(x,gate,163.25)
   p.z=clamp(z,-11.7,25.51)
   // The pier stairs end on the beach just beyond the market.
   const stairs=pierX+21.87
   if(p.z< -6.14&&Math.abs(p.x-stairs)<2.08){
     if(Math.abs(x-stairs)>1.67)p.x=stairs+Math.sign(x-stairs)*2.08
     else p.z=-6.14
   }
   if(p.x!==x||p.z!==z)p.speed*=.937
   p.s=null
   return
 }
 if(x>=gate&&z> -11&&z<0){
   p.x=x;p.z=z;p.s=null;return
 }
 const f=project(x,z,p.s??total)
 const offset=clamp(f.lateral,1.075-f.width,f.width-1.075)
 if(offset!==f.lateral||f.s<1.3){
   const edge=point(f.s<1.3?frame(1.3):f,offset)
   p.x=edge.x;p.z=edge.z;p.speed*=.958
 }else{p.x=x;p.z=z}
 p.s=f.s
}
export function groundPose(p){
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
 let wood=0
 const contact=(x,z)=>{
   const u=p.x+x*c+z*s,v=p.z-x*s+z*c
   if(sandContact(u,v))return -.096+.11*(1-smoothstep(u,gate,gate+.39))*Number(Math.abs(v-lane)<3.6)
   if(u>gate&&v> -13.5)return -.096
   wood++
   const f=project(u,v,p.s??total)
   return deckY(f,f.lateral)
 }
 const rear=contact(-.47,-.77),front=contact(-.47,.84),side=contact(.83,-.39)
 const forward=(front-rear)/1.61,across=(side-rear-.38*forward)/1.3
 p.floor=rear+.77*forward+.47*across
 p.pitch=-Math.atan(forward);p.roll=Math.atan(across)
 p.wood=wood/3
 p.wet=(1-p.wood)*(1-smoothstep(p.z+.43*Math.sin(p.x*.41)+.48*Math.sin(p.x*.209+1.24),-10.95,-8.97))
 return p
}
