import * as T from 'three'
import {uv,vec3,uniform,mix} from 'three/tsl'
import {sandContact} from './bayline.js'
import {drive,ease} from './path.js'

export function spray(scene){
 const n=8700
 const grains=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),n)
 const mistMat=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide})
 const surf=uniform(0),density=uniform(.1)
 mistMat.colorNode=mix(vec3(.953,.527,.162),vec3(.753,1.14,1.29),surf)
 mistMat.opacityNode=uv().sub(.5).length().mul(2).oneMinus().max(0).pow(2.25).mul(density)
 const dust=new T.InstancedMesh(new T.PlaneGeometry(),mistMat,144)
 grains.frustumCulled=dust.frustumCulled=false
 grains.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(grains,dust)
 const node=new T.Object3D(),history=[]
 let seed=378
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const dark=new T.Color(0xc08437),gold=new T.Color(0xffe5a3)
 const all=Array.from({length:n},(_,i)=>{
   const sand=rand()>.85?new T.Color(1.85,1.54,.941):dark.clone().lerp(gold,rand()**.7)
   grains.setColorAt(i,sand)
   return [rand(),rand()**1.35,rand()-.5,rand(),rand()**3,sand]
 })
 const water=new T.Color(.949,1.39,1.63),grain=new T.Color()
 grains.instanceColor.setUsage(T.DynamicDrawUsage)
 return (t,p,camera,dt)=>{
   if(!dt||dt>.16||history[0]?.manual!==p.manual||history.length===0){
     history.length=0
     for(let i=0;i<54;i++)history.push(p.manual?{...p}:drive(Math.max(0,t-i/60)))
   }else{
     history.unshift({...p});history.pop()
   }
   const motion=Math.min(1,Math.abs(p.speed)*.76)*(1-p.wood)
   grains.visible=dust.visible=motion>.05
   if(!grains.visible)return
   surf.value=p.wet
   const power=Math.min(1.78,Math.abs(p.slip)*1.79+(p.brake?.46:0)+(p.boost?.51:0)+Math.abs(p.speed)*.025)
   density.value=.117+.163*Math.abs(p.slip)
   const past=age=>history[Math.min(53,Math.floor(age/Math.max(.008,Math.min(.034,dt>.16?1/60:dt||1/60))))]
   const m=grains.instanceMatrix.array,wide=ease(camera.position.y-p.floor,.59,1.45)
   for(let i=0;i<n;i++){
     const [offset,a,b,c,d,sand]=all[i]
     const age=((t*1.34+offset)%1)*.746,loc=past(age)
     const h=(.87+a*(2.61+power*1.294+loc.wet*1.14))*age-5.55*age*age-.047
     const j=i*16
     if(h<-.03){m[j]=m[j+5]=m[j+10]=0;continue}
     const si=Math.sin(loc.yaw),co=Math.cos(loc.yaw)
     const side=i%3===0,tx=side?.83:-.47,tz=side?-.39:i%4===1&&loc.wet>.1?.84:-.77
     if(loc.wood&&!sandContact(loc.x+co*tx+si*tz,loc.z-si*tx+co*tz)){m[j]=m[j+5]=m[j+10]=0;continue}
     const x=tx+b*.24+age*(b*(2.52+power*3.06+loc.wet*3.31)-loc.slip*6.11+(side?1:-1)*loc.wet*1.67)
     const z=tz-age*(.79+c*(2.41+power*1.46))*Math.sign(loc.speed)
     const px=loc.x+x*co+z*si,pz=loc.z-x*si+z*co
     const distance2=(px-camera.position.x)**2+(h-camera.position.y)**2+(pz-camera.position.z)**2
     const size=(.0014+.00361*d)*motion*Math.min(1,(h+.03)*13)*(1+power*.29+wide*(.704+power*.667)+loc.wet*2.78)*ease(distance2,.122,.58)
     m[j]=size;m[j+5]=size*(1+.674*a);m[j+10]=size*1.39
     m[j+12]=px;m[j+13]=h;m[j+14]=pz
     grains.setColorAt(i,grain.copy(sand).lerp(water,loc.wet).multiplyScalar(.72+.66*c))
   }
   grains.instanceMatrix.needsUpdate=grains.instanceColor.needsUpdate=true
   node.quaternion.copy(camera.quaternion)
   for(let i=0;i<dust.count;i++){
     const u=(i*.618+t*1.55)%1,loc=past(u*.58)
     const co=Math.cos(loc.yaw),si=Math.sin(loc.yaw)
     const x=(i%3===0?.835:-.47)+u*((.45+power*.601+loc.wet)*Math.sin(77*i)-loc.slip*2.13)
     const z=(i%3===0?-.42:-.78)-u*1.31*Math.sign(loc.speed)
     node.position.set(loc.x+x*co+z*si,.046+u*(.26+.368*Math.cos(i*92)+power*.389+loc.wet*.476),loc.z-x*si+z*co)
     node.scale.setScalar((1-loc.wood)*(.181+u*(.934+power*.768+loc.wet*.718))*(1-ease(u,.59,1))*motion)
     node.updateMatrix();dust.setMatrixAt(i,node.matrix)
   }
   dust.instanceMatrix.needsUpdate=true
 }
}
