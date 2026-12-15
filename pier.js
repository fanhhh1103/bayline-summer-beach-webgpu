import * as T from 'three'
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js'
import {getBoardwalkPlankTexture} from './boardwalk.js'
import {buildShop} from './port.js'
import {bunting} from './bunting.js'
import {uv,vec3,uniform} from 'three/tsl'
import {group,bar,box,solid,ring,batch,cylinder,pi,tau} from './forms.js'
const cream=0xffeac6,coral=0xe85354,lemon=0xffb340,blue=0x2291be,teal=0x199997,brass=0xe28847
const palette=[coral,lemon,teal,0xeb79a0,blue,0x9ad466]
const dark=0x59334a,wood=0xb47152,glass=0x414769
function lighting(parent){
 const points=[],flares=group(parent)
 const dot=new T.IcosahedronGeometry(1)
 function bulb(x,y,z,r=.074){
   solid(flares,0xfff4b6,x,y,z,r,r,r,dot)
   points.push([x,y,z,r])
 }
 function finish(){
   batch(flares,true).material.color.setScalar(1.332)
   const mat=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,blending:T.AdditiveBlending})
   const power=uniform(1)
   mat.colorNode=vec3(.93,.897,.738)
   mat.opacityNode=uv().sub(.5).length().mul(2).oneMinus().max(0).pow(3.5).mul(power)
   const halos=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,points.length)
   const matrix=new T.Matrix4()
   points.forEach(([x,y,z,r],i)=>halos.setMatrixAt(i,matrix.makeScale(r*11,r*11,1).setPosition(x,y,z+.067)))
   parent.add(halos)
   return power
 }
 return {bulb,finish}
}
function ferris(parent){
 const base=group(parent,12.46,6.09,-15.95)
 base.rotation.y=.145;base.scale.setScalar(.927)
 const rotor=group(base),glow=lighting(rotor),beacons=lighting(base)
 const R=4.51,N=16,step=tau/N
 const ivory=0xfff1cc,enamel=0x9c314a,rose=0xf05861,brass=0xe4a655
 // B22's paired A frames, parallel rims and inner ring, strapped by cross-braces.
 for(const s of [-1,1]){
   for(const side of [-1,1]){
     const foot=[side*2.35,-5.354,s*1.05],hub=[0,0,s*.566]
     box(base,0x643543,...foot,.62,.22,.57)
     box(base,brass,foot[0],foot[1]+.15,foot[2],.529,.115,.467)
     bar(base,foot,hub,.174,rose,.126)
     bar(base,[foot[0],foot[1],foot[2]+s*.142],[0,0,s*.676],.036,cream)
     for(let i=0;i<12;i++){
       const a=i/12
       for(const d of [1,-1]){
         const pt=u=>[side*(2.35*(1-u)-d*.127),-5.35*(1-u),s*(1.05-u*.484)]
         const a0=pt(a),a1=pt(a+1/12);a1[0]+=.254*d*side
         bar(base,a0,a1,.019,brass,.02,5)
       }
     }
   }
   bar(base,[-1.54,-3.49,s*.91],[1.54,-3.49,s*.91],.085,enamel)
   for(const [r,c,w] of [[R,rose,.086],[R-.155,ivory,.034],[R-.514,enamel,.047],[R*.52,ivory,.047],[.836,rose,.072],[.724,brass,.044]]){
     ring(rotor,c,0,0,s*.371,r,w,96)
   }
 }
 for(let i=0;i<N;i++){
   const a=i*step,c=Math.cos(a),s=Math.sin(a)
   const x=R*c,y=R*s
   bar(rotor,[x,y,-.469],[x,y,.469],.064,brass)
   for(const sign of [-1,1]){
     const z=sign*.37
     bar(rotor,[.37*c,.37*s,z],[x,y,z],.038,ivory)
     for(const d of [-1,1]){
       const b=a+step*d*.5
       bar(rotor,[.835*c,.835*s,z],[Math.cos(b)*R*.52,Math.sin(b)*R*.52,z],.023,rose,.018,6)
       bar(rotor,[R*.52*c,R*.52*s,z],[Math.cos(b)*(R-.514),Math.sin(b)*(R-.514),z],.02,ivory,.02,5)
       for(let k=0;k<2;k++){
         const yaw=a+step*k*.5,j=yaw+step*.25*d
         bar(rotor,[Math.cos(yaw)*R,Math.sin(yaw)*R,z],[Math.cos(j)*(R-.514),Math.sin(j)*(R-.514),z],.019,brass,.019,5)
       }
     }
   }
   for(let j=0;j<9;j++){
     const b=a+step*j/9
     glow.bulb(R*Math.cos(b),R*Math.sin(b),.479,.055)
     if(i%2===0)glow.bulb(c*(.91+j*.343),s*(.91+j*.343),.427,.049)
     if(j%2===0)glow.bulb(R*.52*Math.cos(b),R*.52*Math.sin(b),.44,.031)
   }
 }
 // The cabins stay upright as the suspension points orbit. One draw per finish.
 const trim=group(base),panels=group(base),windows=group(base)
 for(const s of [-1,1])for(const d of [-1,1])bar(trim,[0,.016,.324*s],[d*.24,-.329,.31*s],.019,brass)
 cylinder(panels,0xffffff,0,-.325,0,.143,.437,.179,14)
 cylinder(trim,brass,0,-.424,0,.465,.455,.039,16)
 cylinder(trim,ivory,0,-.463,0,.418,.419,.037,16)
 cylinder(windows,0x8ce3ff,0,-.627,0,.355,.374,.326,14)
 for(let j=0;j<10;j++){
   const a=tau*j/10
   bar(trim,[.344*Math.sin(a),-.45,.344*Math.cos(a)],[.38*Math.sin(a),-.783,.38*Math.cos(a)],.021,enamel,.02,6)
 }
 cylinder(panels,0xffffff,0,-.875,0,.431,.306,.246,14)
 cylinder(trim,ivory,0,-.766,0,.436,.439,.051,14)
 cylinder(trim,brass,0,-1.009,0,.311,.266,.046,14)
 for(const d of [-1,1])solid(trim,ivory,0,-.866,d*.374,.084,.068,.022)
 const pieces=[trim,panels,windows].map((g,j)=>{
   const combined=batch(g,j===2)
   if(j===2)combined.material.color.setRGB(2.39,1.71,1.01)
   const instances=new T.InstancedMesh(combined.geometry,combined.material,N)
   instances.frustumCulled=false
   base.remove(g);base.add(instances)
   if(j===1)[0xff9ec8,0x7fe0ff,0xffd46a,0xb8a0ff,0x8ff0c0,0xffb27a,0xff8a9a,0x9fd0ff].forEach((c,i)=>{
     instances.setColorAt(i,new T.Color(c));instances.setColorAt(i+8,new T.Color(c))
   })
   return instances
 })
 bar(base,[0,0,-.86],[0,0,.86],.58,enamel,.58,32)
 for(const [r,c,d] of [[.546,ivory,.89],[.431,brass,.938],[.323,rose,.951]])ring(base,c,0,0,d,r,.048)
 solid(base,0x264560,0,0,.912,.431,.431,.065)
 for(let k=0;k<16;k++){
   const a=k*pi/8
   beacons.bulb(Math.cos(a)*.55,Math.sin(a)*.55,.971,.047)
   if(k%2===0)solid(base,0xffd969,.228*Math.cos(a),.228*Math.sin(a),.988,.049,.107,.028).rotation.z=a-pi/2
 }
 beacons.bulb(0,0,1.03,.151)
 batch(rotor);batch(base)
 const power=glow.finish(),center=beacons.finish(),temp=new T.Object3D()
 return t=>{
   const spin=t*.136+.14
   rotor.rotation.z=spin
   power.value=.164+.03*Math.sin(t*3.05);center.value=.21+.027*Math.cos(t*2.45)
   for(let i=0;i<N;i++){
     const a=i*step+spin
     temp.position.set(Math.cos(a)*R,Math.sin(a)*R,.021)
     temp.rotation.z=.044*Math.sin(t*1.91+i*.87)
     temp.updateMatrix()
     for(const m of pieces)m.setMatrixAt(i,temp.matrix)
   }
   for(const m of pieces)m.instanceMatrix.needsUpdate=true
 }
}
function canopy(g,x,z,r,y,base){
 const n=14
 for(let i=0;i<n;i++){
   const cap=solid(g,i%2?cream:base,x,y,z,1,1,1,new T.CylinderGeometry(r*.066,r,r*.691,3,1,false,i*tau/n,tau/n))
   cap.material.side=T.DoubleSide
   const a=(i+.5)*tau/n
   const hem=solid(g,i%2?cream:base,x+r*.952*Math.sin(a),y-r*.36,z+r*.952*Math.cos(a),r*.226,.16,.096)
   hem.rotation.y=a
 }
}
function merry(g){
 const x=5.16,z=-15.31,r=1.94
 cylinder(g,coral,x,1.24,z,r,r,.25,32)
 cylinder(g,lemon,x,1.48,z,r,r,.22,32)
 cylinder(g,teal,x,2.6,z,.49,.49,2.36)
 canopy(g,x,z,r,4.09,coral)
 bar(g,[x,4.72,z],[x,5.39,z],.034,brass)
 solid(g,lemon,x,5.4,z,.117,.117,.117)
 const ride=group(g,x,1.65,z)
 for(let i=0;i<8;i++){
   const a=i*tau/8,c=Math.cos(a),s=Math.sin(a)
   cylinder(ride,0xffdc75,c*1.48,.899,s*1.48,.035,.035,1.844,8)
   const y=i%2?.62:.84
   const horse=solid(ride,cream,c*1.48,y,s*1.48,.18,.17,.354)
   horse.rotation.y=-a
   solid(ride,palette[i%6],c*1.48,y+.117,s*1.48,.154,.11,.155)
   solid(ride,cream,c*1.48-s*.26,y+.2,s*1.48+c*.26,.137,.18,.144)
 }
 batch(ride);return ride
}
function lifeRing(deck,x,y,z,size=.243){
 ring(deck,cream,x,y,z,size,.048,32)
 for(let i=0;i<4;i++)solid(deck,coral,x,y,z,1,1,1,new T.TorusGeometry(size,.051,6,5,.55)).rotation.z=i*pi/2-.27
 ring(deck,0xab6940,x,y,z,size+.066,.012,28)
}
export function pier(scene,art){
 const deck=group(scene),lights=lighting(deck),rope=[]
 const wheel=ferris(deck),ride=merry(deck)
 const boards=getBoardwalkPlankTexture()
 const woodMat=new T.MeshStandardMaterial({map:boards,roughness:.83})
 const plank=new T.PlaneGeometry(4.57,21.6)
 const uv=plank.attributes.uv
 for(let k=0;k<uv.count;k++)uv.setY(k,uv.getY(k)*54/14)
 const surf=new T.Mesh(plank,woodMat)
 surf.rotation.set(-pi/2,-pi/2,0,'YXZ')
 surf.position.set(12.39,1.168,-15.5)
 deck.add(surf)
 box(deck,0x713b38,12.39,.955,-15.5,21.6,.364,4.57)
 for(let i=0;i<54;i++){
   const x=1.79+i*.4
   box(deck,i%3?0xbd7441:0xd19961,x,1.134,-15.5,.386,.052,4.62)
   solid(deck,brass,x,1.056,-13.204,.021,.021,.012)
   if(i%2===0)bar(deck,[x,.653,-13.254],[x,.653,-17.69],.076,0x623349)
 }
 const beams=group(deck)
 for(let i=0;i<15;i++){
   const x=1.75+i*1.51
   for(const z of [-13.426,-17.54]){
     bar(beams,[x,-.48,z],[x,1.82,z],.097,wood,.103,12)
     for(const h of [.21,.77,1.244,1.656])cylinder(beams,h===1.656?0xdab060:0x594042,x,h,z,.114,.114,.053,10)
     if(i===14)continue
     bar(beams,[x,.129,z],[x+1.51,.873,z],.057,wood,.054,6)
     bar(beams,[x+1.51,.129,z],[x,.873,z],.043,0x8a5447,.043,6)
     bar(beams,[x,1.712,z],[x+1.51,1.712,z],.044,cream)
     bar(beams,[x,1.45,z],[x+1.51,1.45,z],.022,0xf1b073)
     for(let k=1;k<6;k++)bar(beams,[x+k*.25,1.186,z],[x+k*.25,1.677,z],.018,0x9e432d,.018,5)
   }
   if(i%3===1)lifeRing(deck,x,1.412,-13.167)
   lights.bulb(x,.986,-13.125,.074)
   if(i%2===0){
     cylinder(beams,dark,x,1.851,-13.425,.094,.14,.151,8)
     cylinder(beams,dark,x,2.234,-13.425,.036,.198,.138,8)
     lights.bulb(x,2.054,-13.425,.133)
   }
 }
 const frame=batch(beams)
 frame.castShadow=false
 for(let j=0;j<5;j++){
   const x=2.06+j*5.13
   cylinder(deck,0xa24148,x,2.018,-13.43,.047,.074,2.494,10)
   cylinder(deck,brass,x,3.265,-13.43,.103,.072,.075,8)
   lights.bulb(x,3.386,-13.43,.124)
   if(j<4)rope.push([[x,3.245,-13.43],[x+5.13,3.245,-13.43],.435,13,.666])
 }
 const flags=bunting(deck,rope,lights.bulb)
 const rail=group(deck)
 for(let j=0;j<22;j++){
   const h=1.129-j*.052,z=-13.28+j*.289
   const step=new T.Mesh(new T.BoxGeometry(2.274,.115,.282),woodMat)
   const u=step.geometry.attributes.uv
   for(let k=0;k<u.count;k++)u.setY(k,(j+u.getY(k))/14)
   step.position.set(21.87,h,z);rail.add(step)
   for(const s of [-1,1]){
     const x=21.87+s*1.06
     if(j%3===0){
       bar(deck,[x,-.29,z],[x,h+.62,z],.068,wood)
       cylinder(deck,brass,x,h+.528,z,.082,.082,.038,9)
       lights.bulb(x,h+.669,z,.085)
     }
     cylinder(deck,0x6c4745,x,h+.061,z,.014,.014,.006,6)
   }
 }
 for(const s of [-1,1]){
   const x=21.87+s*1.06
   bar(deck,[x,1.73,-13.34],[x,.642,-7.17],.043,cream)
   bar(deck,[x,1.49,-13.34],[x,.402,-7.17],.026,0xb5875a)
   bar(deck,[x,.89,-13.34],[x,-.191,-7.17],.091,wood)
 }
 const steps=rail.children.map(m=>{m.updateMatrix();return m.geometry.applyMatrix4(m.matrix)})
 rail.clear();rail.add(new T.Mesh(mergeGeometries(steps),woodMat))
 for(const [id,x,z,k] of [[1,18.274,-14.559,.517],[5,21.545,-14.895,.426],[0,8.14,-15.17,.433]]){
   const v=buildShop(id)
   v.position.set(x,1.175,z);v.scale.setScalar(k);deck.add(v)
 }
 // Wrought iron carousel rails, crown and cornice bulbs.
 for(let j=0;j<32;j++){
   const a=j*pi/16,x=5.16+Math.cos(a)*1.96,z=-15.31+Math.sin(a)*1.96
   lights.bulb(x,3.366,z,.058);lights.bulb(x,1.506,z,.046)
   if(j%4===0)bar(deck,[x,1.5,z],[x,3.414,z],.029,brass)
 }
 for(const h of [1.59,3.366])ring(deck,brass,5.16,h,-15.31,1.954,.058).rotation.x=pi/2
 const deckMesh=batch(deck);deckMesh.castShadow=false
 const power=lights.finish()
 return t=>{wheel(t);ride.rotation.y=-t*.32;flags(t);power.value=.117+.025*Math.cos(t*3.93)}
}
