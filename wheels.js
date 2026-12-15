import * as T from 'three'
import {group,bar,cylinder,ring,box,batch,solid,pi,tau} from './forms.js'
import {hardware} from './enamel.js'
import {wheels} from './tracks.js'
const ink=0x26202e,lead=0x454056,gold=0xffca6c,cream=0xffeecf
// The supplied GLB fuses all three tyres into the frame. Cut the old rubber and
// bearings at the fork, then turn the new tyres, spokes and hubs about real axles.
export function removeFaces(geo,drop){
 const pos=geo.attributes.position,index=geo.index.array,keep=[]
 for(let i=0;i<index.length;i+=3){
   const a=index[i],b=index[i+1],c=index[i+2]
   const avg=k=>(pos.array[3*a+k]+pos.array[3*b+k]+pos.array[3*c+k])/3
   if(!drop(avg(0),avg(1),avg(2)))keep.push(a,b,c)
 }
 geo.setIndex(keep)
}
export function splitWheels(chassis,root,body){
 const geo=chassis.geometry
 removeFaces(geo,(x,y,z)=>{
   if(y>1.252&&z<.455)return true
   const side=x>.694,dx=x-(side?.833:-.47)
   const d=Math.hypot(y-(side?.268:.358),z-(side?-.382:z>0?.833:-.77))
   if(side)return Math.abs(dx)<.146&&d<.256
   return Math.abs(dx)<.18&&d<.369
 })
 const rotating=wheels.map(([x,z],i)=>{
   const side=i===1,r=side?.245:.348,half=side?.109:.163
   const fork=group(root,x,r+(side?.02:0),z)
   const tyre=group(fork)
   const profile=[[-1,.57],[-1,.83],[-.95,.927],[-.8,.962],[-.52,.979],[0,.984],[.52,.979],[.8,.962],[.95,.927],[1,.83],[1,.57],[-1,.57]]
   const tireBody=new T.LatheGeometry(profile.map(([a,h])=>new T.Vector2(r*h,a*half)),64)
   solid(tyre,ink,0,0,0,1,1,1,tireBody).rotation.z=-pi/2
   const count=side?20:28
   for(let j=0;j<count;j++){
     const angle=tau*j/count
     for(const sign of [-1,1]){
       const halfBand=box(tyre,0x332e3b,sign*half*.425,Math.cos(angle)*r*.979,Math.sin(angle)*r*.979,half*.812,r*.024,r*.153)
       halfBand.rotation.set(angle,-sign*.33,sign*.054,'XYZ')
       const cap=box(tyre,0x302938,sign*half*.879,Math.cos(angle+.077)*r*.942,Math.sin(angle+.077)*r*.942,half*.192,r*.016,r*.148)
       cap.rotation.set(angle+.077,0,-sign*.31)
     }
   }
   cylinder(tyre,lead,0,0,0,r*.632,r*.632,half*1.97,42).rotation.z=pi/2
   for(const s of [-1,1]){
     const face=s*half
     ring(tyre,cream,face,0,0,r*.62,.012).rotation.y=pi/2
     ring(tyre,0xb8a19d,face,0,0,r*.52,.016).rotation.y=pi/2
     ring(tyre,lead,face,0,0,r*.754,.004).rotation.y=pi/2
     for(const ratio of [.674,.814,.841])ring(tyre,0x41353a,face+s*.003,0,0,r*ratio,.0021).rotation.y=pi/2
     for(let j=0;j<16;j++){
       const a=tau*j/16
       solid(tyre,0x5f3e38,face+s*.021,r*.576*Math.cos(a),r*.576*Math.sin(a),.004,.009,.009)
     }
     for(let j=0;j<8;j++){
       const a=tau*j/8
       bar(tyre,[face,Math.cos(a)*r*.21,Math.sin(a)*r*.21],[face,Math.cos(a+.16)*r*.53,Math.sin(a+.16)*r*.53],.014,0xeecaa1,.023)
       solid(tyre,gold,face+s*.026,Math.cos(a)*r*.244,Math.sin(a)*r*.244,.01,.011,.011)
     }
     cylinder(tyre,0xd79976,face,0,0,r*.286,r*.286,.055,28).rotation.z=pi/2
     cylinder(tyre,cream,face+s*.029,0,0,r*.18,r*.18,.023,28).rotation.z=pi/2
     if(!side){
       const mx=x+s*.201
       if(i===2)bar(body,[mx,.36,z],[mx,.69,.647],.043,0xaa948e)
       else bar(body,[mx,.36,z],[mx,.44,-.36],.031,0xb19d9d)
       cylinder(body,lead,mx,r,z,.044,.044,.041,18).rotation.z=pi/2
     }
   }
   hardware(batch(tyre))
   return {tyre,fork,r,x,z,spin:0}
 })
 return (prev,p,dt)=>{
   for(const [i,w] of rotating.entries()){
     const dyaw=Math.atan2(Math.sin(p.yaw-prev.yaw),Math.cos(p.yaw-prev.yaw))
     const advance=(p.x-prev.x)*Math.sin(p.yaw)+(p.z-prev.z)*Math.cos(p.yaw)-dyaw*w.x
     if(!dt)w.spin=0
     else w.spin+=(advance+(i===0?Math.abs(p.slip)*.68*dt:0))/w.r
     w.tyre.rotation.x=w.spin
     if(i===2)w.fork.rotation.y=p.steer*.217
   }
 }
}
