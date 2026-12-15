import * as T from 'three'
import {frame,total,gate,lane,groundPose} from './bayline.js'

export const duration=24
export const ease=T.MathUtils.smootherstep
export const clamp=T.MathUtils.clamp
export function wrap(angle){return Math.atan2(Math.sin(angle),Math.cos(angle))}

// One open racing line. Arc length keeps speed independent of knot spacing.
const run=new T.CatmullRomCurve3([
 [gate,lane],[-15,lane],[-10,-6.44],[-5,-4.88],[6,1.7],[15,2.64],[25,-4.66],
 [34,-9.68],[42,-10.51],[50,-10.42],[55,-9.35],[60,-6.44],[63.3,-1.4],
 [64.4,6.6],[65.3,14.5],[69.66,20.15],[77,22.42],[85,19.18],[91,10.34],
 [96,0],[102,-7.7],[110,-10.2],[118,-9.15],[126,-3.6],[134,9.94],
 [142,18.99],[149,20.48],[156,18]
].map(([x,z])=>new T.Vector3(x,0,z)))
run.arcLengthDivisions=1536
const landing=4.16,seconds=duration-landing,length=run.getLength()
const launch=11.95,cruise=length/seconds,surge=launch-cruise
function heading(u){
 const a=run.getPointAt(Math.max(0,u-.009)),b=run.getPointAt(Math.min(1,u+.009))
 return Math.atan2(b.x-a.x,b.z-a.z)
}
export function drive(t){
 if(t<landing){
   const u=t/landing,base=6.82
   const f=frame(total-landing*(base*(1-u)+(launch-base)*(1-u**5)/5))
   return groundPose({x:f.x,z:f.z,yaw:Math.atan2(f.dx,f.dz),s:f.s,speed:base+(launch-base)*u**4,slip:0,steer:0,boost:u>.72})
 }
 const dt=t-landing,w=Math.PI*2/seconds,r=dt/seconds
 const u=clamp((cruise*dt+surge*Math.sin(w*dt)/w+3.5*dt*r*(r-1))/length,0,1)
 const {x,z}=run.getPointAt(u),yaw=heading(u),speed=cruise+surge*Math.cos(w*dt)+10.5*r*(r-2/3)
 const turn=wrap(heading(Math.min(1,u+.021))-heading(Math.max(0,u-.021)))
 const drift=ease(x,48,59)*(1-ease(x,64,69))
 const slip=clamp(turn*.49,-.4,.42)*ease(t,7.34,9.38)*(1-drift)-.649*drift
 return groundPose({x,z,yaw:yaw+slip,slip,steer:clamp(turn*.62,-.62,.62),speed,boost:t<10.7||t>16.3})
}
