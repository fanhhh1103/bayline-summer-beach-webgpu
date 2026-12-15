import {clamp} from './path.js'
import {constrain,groundPose,lane,parkStart} from './bayline.js'
export function freeStart(){
 return groundPose({x:-44.5,z:lane,s:parkStart+4.3,yaw:Math.PI/2,speed:0,slip:0,steer:0,manual:true,brake:false})
}
export function advance(p,input,dt){
 const {brake,throttle,steer}=input
 p.brake=brake
 p.boost=!!input.boost&&throttle>0
 const response=1-Math.exp(-dt*(brake?7.2:10.6))
 p.steer+=(steer-p.steer)*response
 const reverse=p.speed*throttle<0
 const torque=reverse?15.7:throttle>0?(p.boost?18.21:10.14)+p.wood*4.29:6.3+p.wood*2.4
 const friction=throttle===0?(brake?3.98:1.53):brake?1.26:1.03-p.wood*.18
 p.speed=clamp(p.speed+dt*(throttle*torque-friction*p.speed),-6.3,p.boost?23.2:Math.max(16.81,p.speed-11*dt))
 if(!throttle&&Math.abs(p.speed)<.031)p.speed=0
 const load=Math.tanh(p.speed*.64)
 p.yaw+=p.steer*load*(brake?2.72:1.79)*dt
 const slide=p.steer*load*(brake?.994:.175)
 p.slip+=(slide-p.slip)*(1-Math.exp(-dt*(brake?5.41:7.14)))
 const move=p.yaw-p.slip,x=p.x+Math.sin(move)*p.speed*dt,z=p.z+Math.cos(move)*p.speed*dt
 constrain(p,x,z)
 groundPose(p)
}
