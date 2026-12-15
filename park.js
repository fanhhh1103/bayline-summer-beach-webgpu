import * as T from 'three'
import {resort} from './resort.js'
import {harbor} from './harbor.js'
import {pierX} from './bayline.js'
import {pier} from './pier.js'
import {V,group,solid,cylinder,box,ring,bar,batch,pi,tau} from './forms.js'
const white=0xffefd5,pink=0xf26b65,blue=0x249dcc,gold=0xffb842,mint=0x41c5b0,wood=0xa2583d,navy=0x344670
function tower(parent,x,z){
 const g=group(parent,x,0,z);g.rotation.y=-.87
 for(const s of [-1,1]){
   for(const t of [-1,1])bar(g,[s*1.186,0,t*.895],[s*.904,2.22,t*.682],.102,white)
   bar(g,[-1.117,.32,s*.8],[1.002,1.78,s*.8],.069,pink)
   bar(g,[s*.45,0,2.234],[s*.45,1.877,1.18],.074,white)
 }
 for(let i=0;i<7;i++)box(g,white,0,.228+i*.258,2.15-i*.159,.945,.107,.258)
 box(g,white,0,1.91,0,3.42,.232,2.65)
 box(g,pink,0,2.576,-.148,2.362,1.207,1.76)
 box(g,navy,0,3.485,-.148,2.31,.677,1.731)
 for(const s of [-1,1])for(const t of [-1,1])box(g,white,s*1.096,3.469,t*.777-.14,.125,.773,.124)
 box(g,white,0,3.85,-.147,2.881,.151,2.37)
 box(g,0xf47b64,0,3.976,-.147,3.03,.158,2.481)
 ring(g,white,.597,2.592,.827,.336,.101)
 ring(g,pink,.597,2.592,.822,.336,.105,14).scale.x=.894
 bar(g,[-.76,3.96,.08],[-.76,5.836,.08],.026,white)
 box(g,pink,-.291,5.46,.08,.908,.56,.036).rotation.y=.083
 box(g,white,-.291,5.46,.119,.469,.113,.04)
 box(g,white,-.291,5.46,.119,.129,.423,.04)
 batch(g)
}
function sails(parent,x,z,size,c){
 const g=group(parent,x,0,z)
 g.scale.setScalar(size)
 solid(g,white,0,.101,0,1.181,.191,.374)
 bar(g,[0,0,0],[0,2.985,0],.038,wood)
 for(const sign of [-1,1]){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute([.085*sign,.481,0,sign*1.071,.481,0,sign*.09,sign>0?2.916:2.284,0],3))
   geo.computeVertexNormals()
   solid(g,sign>0?c:white,0,0,0,1,1,1,geo)
 }
 const m=batch(g);m.material.side=T.DoubleSide;m.castShadow=false
 return g
}
export async function park(scene,art){
 const marina=group(scene,pierX)
 const boardwalk=pier(marina,art)
 const coast=group(scene)
 const town=await harbor(marina,art),flowers=resort(coast,art)
 tower(coast,102.55,28.73);tower(coast,-.21,29.13)
 const garland=group(coast)
 for(let k=0;k<22;k++){
   const x=-22+k*8.6
   bar(garland,[x,0,30.36],[x,4.34,30.36],.064,wood)
   
 }
 batch(garland)
 const boats=[[-13,-41,1.07,pink],[25,-36,1.29,mint],[21,-56,1.74,pink],[46,-72,1.42,blue],[40,-20.76,1.12,blue],[69,-54,1.32,pink],[121,-74,1.51,blue],[98,-34,1.45,pink],[119,-19,1.36,mint],[139,-37,1.21,pink],[162,-22,1.43,blue]].map(row=>sails(coast,...row))
 const fixtures=coast.children.filter(child=>child!==garland&&child.isGroup&&child.position.z> -11)
 return (t,p,camera)=>{
   if(p){
     // Keep the chase camera clear of huts and palm trunks on the boundary.
     const x=camera.position.x,z=camera.position.z,dx=p.x-x,dz=p.z-z
     for(const o of fixtures){
       const u=o.position.x-x,v=o.position.z-z
       const k=T.MathUtils.clamp((u*dx+v*dz)/(dx*dx+dz*dz+1e-6),0,1)
       o.visible=camera.position.y>7||Math.hypot(u-dx*k,v-dz*k)>2.21
     }
   }
   boardwalk(t)
   town(t,camera);flowers(t)
   boats.forEach((o,i)=>{o.rotation.z=.125*Math.cos(t*2.1+i);o.position.y=.076*Math.sin(t*1.58+i)})
 }
}
