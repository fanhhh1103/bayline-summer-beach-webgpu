import * as T from 'three'
import {model} from './assets.js'
import {group,pi,tau} from './forms.js'
import {random,Block} from './blocks.js'
import {beacon,tree} from './gardens.js'
import {buildShop} from './port.js'

function cliffs(scene,art){
 const rand=random(5191)
 const stone=new T.MeshStandardMaterial({map:art.stone,normalMap:art.stoneN,roughness:.92,color:0xeac38f})
 stone.normalScale.set(.68,.68)
 const stoneGeo=new T.IcosahedronGeometry(1,2)
 const pos=stoneGeo.attributes.position
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   const mult=1+.1*Math.sin(4*x+3*y)+.12*Math.sin(5*z+2*x)
   pos.setXYZ(i,x*mult,y*mult,z*mult)
 }
 stoneGeo.computeVertexNormals()
 const rocks=[]
 for(const [x,z,w,d,a,n] of [[-21,-30,9,4,1.5,28],[-25.91,-27.14,7.37,4.1,1.65,26],[36,-24,13,4.5,1.8,32],[30,-17,7,3,1.2,25],[-79.51,1.85,1.39,1.36,.31,13],[-76.7,6,1.3,3.2,.26,22],[13,31.27,3.37,.52,.22,14],[110.9,-6.4,1.1,2.5,.33,19],[112.13,4.2,1.84,4.2,.41,32],[111,18,1.2,5.2,.28,27],[89,-35,11,6,1.496,27]]){
   for(let j=0;j<n;j++){
     const theta=j*2.39996,r=Math.sqrt(j/n),size=(.63+.97*rand())*(1.46-.59*r)*a
     rocks.push([x+w*r*Math.sin(theta),.076-size*.19,z+d*r*Math.cos(theta),size,1+rand()*.28])
   }
 }
 const set=new T.InstancedMesh(stoneGeo,stone,rocks.length)
 const tmp=new T.Object3D()
 rocks.forEach(([x,y,z,s,k],i)=>{
   tmp.position.set(x,y,z);tmp.scale.set(s*k,s*.878,s*1.26)
   tmp.rotation.set(rand(),rand()*pi,rand())
   tmp.updateMatrix();set.setMatrixAt(i,tmp.matrix)
   set.setColorAt(i,new T.Color().setScalar(.63+rand()*.44))
 })
 scene.add(set)
 const bluff=new Block()
 for(const [x,y,z,w,h] of [[-20.9,.06,-30.7,7.2,3.6],[-25.85,.1,-27.96,7.8,3.84],[36,.17,-23.06,12.7,3.1],[89,.1,-35,10.7,3.69]]){
   bluff.ball(0x4a985d,x,y,z,w,h,w*.537)
   for(let i=0;i<19;i++){
     const q=i*2.39996
     tree(bluff,rand,x+Math.cos(q)*w*(.55+.31*rand()),y+h*.537,z+Math.sin(q)*w*.319,1.5+rand()*1.9,i%3===0,true)
   }
 }
 beacon(bluff,-23.21,3.17,-31.46,.723)
 bluff.finish(scene,false)
 // Layered coastal ranges, the nearer silhouette has cut bays and a forested ridge.
 for(let band=0;band<3;band++){
   const segments=460,r=249+band*31,xyz=[],color=[],indices=[]
   for(let j=0;j<=segments;j++){
     const a=j/segments*tau,x=Math.sin(a),z=Math.cos(a)
     const main=Math.max(0,Math.sin(4*a+.82*band+1.37)*.36+Math.cos(a*7+band)*.19+.434)
     const notch=1-.97*Math.exp(-((x+.59)**2+(z+.806)**2)*19)
     const h=r*(.009+notch*main*(.093+band*.047)+.017*(rand()-.5))
     for(const k of [0,1]){
       xyz.push(x*r,k?h:-.37,z*r)
       const c=new T.Color(k?[0x4989b3,0x70b8dd,0xa7d9f3][band]:0xd7f7ff)
       color.push(...c.toArray())
     }
     const i=j*2
     if(j)indices.push(i-2,i-1,i,i-1,i+1,i)
   }
   const geo=new T.BufferGeometry()
   geo.setIndex(indices);geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.computeVertexNormals()
   const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,transparent:true,opacity:.686-band*.086})
   const ridge=new T.Mesh(geo,m);ridge.name="distant";ridge.renderOrder=9-band;scene.add(ridge)
 }
}
function gulls(scene){
 const rng=random(973),count=13
 // B22's swept wing silhouette with articulated outer primaries.
 const wing=new T.Shape()
 wing.moveTo(0,-.22);wing.lineTo(.82,-.26);wing.lineTo(1.58,.14);wing.lineTo(.78,.18);wing.lineTo(0,.16);wing.closePath()
 const segment=new T.ShapeGeometry(wing).rotateX(-pi/2)
 const v=segment.attributes.position
 for(let i=0;i<v.count;i++)v.setY(i,Math.sin(v.getX(i)*1.99)*.224-v.getX(i)*.078)
 const mat=new T.MeshBasicMaterial({color:0x284966,side:T.DoubleSide})
 const left=segment.clone().scale(-1,1,1)
 const birds=[new T.InstancedMesh(left,mat,count),new T.InstancedMesh(segment,mat,count),new T.InstancedMesh(new T.SphereGeometry(1,8,5),mat,count)]
 const seeds=Array.from({length:count},()=>[rng(),rng(),rng()])
 for(const bird of birds){bird.frustumCulled=false;scene.add(bird)}
 const tmp=new T.Object3D(),flap=new T.Object3D(),matrix=new T.Matrix4()
 return t=>{
   seeds.forEach(([a,b,c],i)=>{
     const s=.176+.164*a,x=(i<6?-17+t*1.65:36-t*2.37)+b*8
     tmp.position.set(x,3.31+a*3.28+.5*Math.cos(.971*t+c*6),-21.5-c*10.28+5.4*Math.sin(t*.11+i))
     tmp.rotation.set(.069,Math.sin(t*.143+i)*.53+(i<6?.72:-.89),.21*Math.cos(c*5+t*.56))
     tmp.scale.setScalar(s);tmp.updateMatrix()
     const u=.17+.386*Math.sin(t*6.294+13.5*c)*Math.max(.07,Math.sin(i*.8+t*.976))
     for(let k=0;k<3;k++){
       if(k===2){flap.rotation.z=0;flap.scale.set(.123,.101,.534)}
       else {flap.rotation.z=(k===0?-u:u);flap.scale.setScalar(1)}
       flap.updateMatrix();birds[k].setMatrixAt(i,matrix.multiplyMatrices(tmp.matrix,flap.matrix))
     }
   })
   for(const bird of birds)bird.instanceMatrix.needsUpdate=true
 }
}
function addBoat(parent,source,x,y,z,scale,yaw){
 const boat=source.clone()
 boat.scale.setScalar(scale);boat.position.set(x,y,z);boat.rotation.y=yaw
 parent.add(boat);return boat
}
export async function harbor(scene,art){
 const [yacht,dock,dory,pine]=await Promise.all(['yacht','dock','wooden_boat','pine_rock'].map(model))
 for(const object of [yacht,dock,dory,pine])object.traverse(m=>{
   if(!m.isMesh)return
   m.material.roughnessMap=null;m.material.metalnessMap=null
   m.material.roughness=.81;m.material.metalness=.083
   if(m.material.normalMap)m.material.normalScale.set(.57,.57)
   if(object===dock)m.castShadow=true
 })
 cliffs(scene,art)
 const beaconLight=new T.Mesh(new T.CylinderGeometry(.738,.738,1.015,24),new T.MeshBasicMaterial({color:0xffc165}))
 beaconLight.position.set(-23.21,9.541,-31.46);scene.add(beaconLight)
 const fly=gulls(scene),ridges=scene.children.filter(o=>o.name==="distant")
 const cutter=addBoat(scene,yacht,-4.4,-.625,-24.82,7.21,.654)
 const skiff=addBoat(scene,dory,38.41,-.139,-15.369,3.68,1.197)
 addBoat(scene,pine,-15.92,-.366,-28.48,4.42,1.92)
 addBoat(scene,pine,27.22,-.532,-17.48,4.16,-.615)
 for(const [x,y,z,s,a] of [[109.339,0,-7.922,1.316,.268],[2.658,1.173,-14.115,1.311,.627],[-78,0,-1.44,1.15,-.825]]){
   addBoat(scene,dock,x,y,z,s,a)
 }
 const town=group(scene),plans=[
   [-29.53,2.37,-25.77,.57,2,.53],[-27.84,3.12,-28.16,.54,5,.45],[-25.1,1.57,-23.64,.52,3,.45],
   [30.57,1.44,-19.16,.64,2,-1.08],[34.65,1.62,-21.4,.702,1,-1.03],[38.93,2.15,-22.6,.77,0,-.71],
   [-81.51,.092,7.92,.659,1,1.52],
   [-63,.12,33,.76,2,pi],[-55,.12,33.82,.72,1,pi],[-35,.12,32.12,.82,3,pi],[-28,.12,32.81,.65,0,pi],
   [-13.08,.12,33.22,.717,1,pi],[-7.56,.12,32.68,.746,0,pi],[5.11,.12,33.69,.76,3,pi],[10.42,.12,33.11,.7,5,pi],
   [43.39,.12,33,.62,5,pi],[58.19,.12,34,.81,3,pi],[65.2,.12,33,.71,0,pi],[84.4,.12,34,.82,1,pi],
   [111.91,.12,3.23,.679,4,-1.568],[113.29,.12,7.81,.683,2,-1.69]
 ]
 for(const [x,y,z,s,id,angle] of plans){
   const villa=buildShop(id,false)
   villa.position.set(x,y,z);villa.rotation.y=angle;villa.scale.setScalar(s);town.add(villa)
 }
 return (t,camera)=>{
   const p=camera.position
   for(const [i,ridge] of ridges.entries()){
     ridge.position.z=p.z;ridge.position.x=p.x-scene.position.x
     ridge.material.opacity=(.686-i*.086)*(1-T.MathUtils.smoothstep(p.y,27,73))
     ridge.visible=ridge.material.opacity>0
   }
   fly(t);cutter.position.y=-.625+.06*Math.sin(t*1.29)
   cutter.rotation.z=.028*Math.cos(t*1.45);cutter.rotation.x=.047*Math.sin(t*.96)
   skiff.rotation.x=.049*Math.cos(t*1.48);skiff.rotation.z=.082*Math.sin(t*1.456)
   skiff.position.y=-.152+.042*Math.sin(t*1.42)
 }
}
