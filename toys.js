import * as T from 'three'
import {group,solid,bar,box,cylinder,batch,ring,tau,pi} from './forms.js'
import {clamp} from './path.js'
function beachBall(g,r,i){
 const colors=[0xfe4f54,0xffbe28,0x13b6cb,0x5264d2]
 for(let j=0;j<8;j++){
   const a=tau*j/8,arc=tau/8
   solid(g,j%2?0xfff3d8:colors[(j/2+i)%4],0,0,0,1,1,1,new T.SphereGeometry(r,7,20,a,arc+.0004))
 }
 for(const sign of [-1,1])solid(g,0xffe8b7,0,r*.991*sign,0,r*.161,r*.021,r*.161)
 batch(g)
}
function cone(g){
 box(g,0xe75232,0,-.238,0,.48,.087,.48)
 cylinder(g,0xff692d,0,-.137,0,.138,.19,.144)
 cylinder(g,0xfff5e1,0,.004,0,.094,.139,.138)
 cylinder(g,0xff692d,0,.176,0,.037,.094,.211)
}
function castle(g){
 const tan=0xe9a45f,sun=0xffcc81
 box(g,tan,0,-.17,0,.79,.414,.63)
 for(const x of [-.363,.363])for(const z of [-.28,.28]){
   cylinder(g,tan,x,-.073,z,.136,.182,.56,12)
   cylinder(g,sun,x,.206,z,.163,.153,.128,12)
   for(let k=0;k<6;k++)box(g,sun,x+Math.cos(k*pi/3)*.132,.289,z+Math.sin(k*pi/3)*.132,.062,.084,.061)
 }
 cylinder(g,tan,0,.083,0,.201,.222,.421,12)
 cylinder(g,0xef654c,0,.419,0,0,.258,.308,12)
 bar(g,[0,.5,0],[0,.909,0],.012,0x654343)
 box(g,0xff494e,.159,.815,0,.326,.161,.016)
 box(g,0x956037,0,-.225,.329,.176,.293,.036)
}
const places=[
 ['ball',49.6,-9.784,.434],['ball',107.8,-9.294,.409],['ball',136.28,15.33,.397],
 ['ball',-19.5,-4.2,.411],['ball',-4.5,10.8,.372],['ball',17.86,-6.4,.373],['ball',61.47,8.63,.396],['ball',91.17,-5.96,.424],
 ['cone',-18.8,1.25,.28],['cone',-18.48,2.94,.28],['cone',-18.11,4.67,.28],
 ['cone',85.89,6.49,.28],['cone',86.45,7.94,.28],['cone',155.76,10.35,.28],
 ['castle',-11.4,9.315,.37],['castle',30.72,-1.56,.37],['castle',5.92,9.64,.37],['castle',48.8,10.12,.37],['castle',140.41,10.77,.37]
]
export function toys(scene,onHit){
 const all=places.map(([kind,x,z,r],i)=>{
   const o=group(scene)
   if(kind==='ball')beachBall(o,r,i)
   else {if(kind==='castle')castle(o);else cone(o);batch(o)}
   return {kind,o,x,z,r}
 })
 function reset(free){
   all.forEach((a,i)=>{
     a.o.position.set(i===0&&free?-11.4:a.x,a.r,i===0&&free?-6.34:a.z)
     a.o.rotation.set(a.kind==='ball'?.76:0,1.3*i,a.kind==='ball'?.8:0)
     a.vx=a.vz=a.vy=a.cool=0
   })
 }
 function step(t,p,dt){
   const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
   for(const a of all){
     const pos=a.o.position,r=a.r,round=a.kind==='ball'
     const dx=pos.x-p.x,dz=pos.z-p.z,x=c*dx-s*dz,z=s*dx+c*dz
     const d1=Math.hypot(x+.465,z-clamp(z,-.76,.89))-.291
     const d2=Math.hypot(x-.38,z-clamp(z,-.654,.038))-.436
     a.cool-=dt
     if(a.cool<=0&&pos.y<1.15&&Math.min(d1,d2)<r&&Math.abs(p.speed)>.55){
       const kick=Math.min(7,3.3+Math.abs(p.speed)*.97),h=p.yaw-p.slip
       const deflect=clamp(x*.91,-.93,.93)
       a.vx=kick*(Math.sin(h)*Math.sign(p.speed)+deflect*c)
       a.vz=kick*(Math.cos(h)*Math.sign(p.speed)-deflect*s)
       a.vy=(round?5.12:3.81)+Math.min(1.4,.16*Math.abs(p.speed));a.cool=.88
       onHit(a.kind,t,clamp(x,-1,1))
     }
     if(!a.vx&&!a.vy&&!a.vz)continue
     a.vy-=9.81*dt;pos.y+=a.vy*dt;pos.x+=a.vx*dt;pos.z+=a.vz*dt
     if(pos.y<r){
       pos.y=r;a.vy=Math.abs(a.vy)>.881?-a.vy*(round?.573:.319):0
       const drag=Math.exp(-dt*(round?2.7:7.2))*(a.vy>0?.66:1)
       a.vx*=drag;a.vz*=drag
       if(!a.vy&&Math.hypot(a.vx,a.vz)<.046){a.vx=0;a.vz=0}
     }
     if(pos.x< -21.1||pos.x>163.25){pos.x=clamp(pos.x,-21.1,163.25);a.vx*=-.731}
     if(pos.z< -11.79||pos.z>26.5){pos.z=clamp(pos.z,-11.79,26.5);a.vz*=-.731}
     a.o.rotation.x+=dt*a.vz/r*.83;a.o.rotation.z-=dt*a.vx/r*.83
   }
 }
 return {reset,step}
}
