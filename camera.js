import * as T from 'three'
import {ease,wrap,duration} from './path.js'
import {gate,lane,rampY,project,deckY} from './bayline.js'
// Orbit, radius, camera and target heights above the road, vertical FOV, target X/Z.
const keys=[
 [0,.944,5.29,1.596,1.198,48,0,0],
 [.85,.623,6.78,2.541,1.609,49,0,0],
 [1.93,.173,9.7,4.42,1.978,51,0,0],
 [2.73,.131,11.225,5.446,1.141,52,0,0],
 [3.06,.035,11.35,6.087,1.154,51,0,0],
 [3.55,-.97,7.01,3.05,.694,50,0,0],
 [4.02,-1.212,3.58,.97,.27,48,0,0],
 [4.56,-1.368,3.05,.544,-.061,48,0,0],
 [5.91,-1.38,2.84,.494,-.112,48,0,0],
 [7.2,-1.38,3.197,.644,.005,48,0,0],
 [8.22,-.88,3.608,.86,.391,48,0,0],
 [9.08,-.501,4.63,1.38,.842,47,0,0],
 [9.92,.291,5.262,1.36,1.286,46,0,0],
 [10.72,.613,5.933,1.377,1.498,47,0,0],
 [11.48,.399,5.88,1.784,1.452,49,0,0],
 [12.32,.164,4.746,1.433,1.21,42,0,0],
 [12.99,.029,3.756,1.419,1.268,38.7,0,0],
 [13.64,.099,5.73,1.463,1.29,45,0,0],
 [14.44,.039,6.924,5.402,1.143,49,0,0],
 [15.32,-.541,3.394,7.941,.21,52,0,0],
 [16.38,-.498,5.27,3.273,1.19,48,0,0],
 [17.21,-.57,5.99,2.93,1.01,48,92,12],
 [18.55,-.516,10.61,7.33,.93,51,98,-1.98],
 [19.57,-.34,19.672,16.25,.58,53,106.65,-7.26],
 [20.69,-.279,31.54,30.31,.2,54,100.55,-3.86],
 [21.92,-.158,46.43,62.07,.22,54.6,76.28,-6.71],
 [23.45,.008,73.155,102.28,.16,57.84,53.02,-18.91],
 [24,.014,76.55,108.62,.12,58.4,54.94,-20.57]
]
function shot(t){
 let i=0
 while(i<keys.length-2&&keys[i+1][0]<t)i++
 const a=keys[Math.max(i-1,0)],b=keys[i],c=keys[i+1],d=keys[Math.min(i+2,keys.length-1)]
 const len=c[0]-b[0],s=(t-b[0])/len
 return b.map((v,k)=>{
   const m=(c[k]-a[k])*len/(c[0]-a[0]),n=(d[k]-b[k])*len/(d[0]-b[0])
   return v+(c[k]-v)*s*s*(3-2*s)+s*(s-1)*((s-1)*m+s*n)
 })
}
const aim=new T.Vector3(),view=new T.Vector3()
export function shoot(cam,t,p,mode=-1,dt=0){
 let [,angle,r,h,y,fov,tx,tz]=shot(Math.min(t,duration))
 let x=p.x,z=p.z
 const local=p.floor+.096*(1-p.wood)
 const air=mode===2?1:mode<0?ease(t,17.24,19.53):0
 if(mode<0){
   const follow=ease(t,4.14,4.85)*(1-ease(t,7.74,9.2))
   const rear=p.yaw-Math.PI-.046+.097*Math.sin((t-4.36)*1.423)
   angle+=wrap(rear-angle)*follow
   x+=(tx-x)*air;z+=(tz-z)*air
 }
 if(mode===0){angle=p.yaw+3.33;r=3.12;h=.54;y=.13;fov=48}
 if(mode===1){angle=p.yaw+Math.PI-p.slip*.47;r=5.65;h=2.89;y=.87;fov=50}
 if(mode===2){
   angle=.06;r=11;h=34;y=0;fov=53
 }
 y+=local;h+=local
 aim.set(x,y,z)
 const eye=view.set(aim.x+Math.sin(angle)*r,h,aim.z+Math.cos(angle)*r)
 if(mode>=0&&dt>0&&cam.userData.orbit!==undefined){
   const k=1-Math.exp(-dt*8.5)
   const orbit=cam.userData.orbit+wrap(angle-cam.userData.orbit)*k
   const radius=T.MathUtils.lerp(cam.userData.radius,r,k)
   cam.userData.aim.lerp(aim,k)
   eye.set(cam.userData.aim.x+Math.sin(orbit)*radius,T.MathUtils.lerp(cam.position.y,h,k),cam.userData.aim.z+Math.cos(orbit)*radius)
   aim.copy(cam.userData.aim);angle=orbit;r=radius
 }
 if(eye.x<gate&&Math.abs(eye.z-lane)<5.1&&eye.x>-48)eye.y=Math.max(eye.y,rampY(eye.x)+.427)
 if(p.wood&&mode!==2){
   const f=project(eye.x,eye.z,p.s)
   if(Math.abs(f.lateral)<f.width)eye.y=Math.max(eye.y,deckY(f,f.lateral)+.47)
 }
 cam.userData.orbit=angle;cam.userData.radius=r
 if(!cam.userData.aim)cam.userData.aim=new T.Vector3()
 cam.userData.aim.copy(aim)
 cam.position.copy(eye);cam.lookAt(aim)
 cam.fov=360/Math.PI*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,(1.3+.42*air)/cam.aspect))
 cam.updateProjectionMatrix()
}
