import * as T from 'three'
import {Block,random,V,TAU} from './blocks.js'
import {group,solid,cylinder,bar,box,batch,pi} from './forms.js'
import {frame} from './bayline.js'

const cream=0xfff2d8,iron=0x463b5b,gold=0xfab85b
// B22's articulated four-car, straddle-beam train. Each bogie samples its
// own point and tangent, so the bellows can bend around the inlet.
function monorail(scene){
 const viaduct=group(scene),track=new Block(),lit=new Block()
 const path=new T.CatmullRomCurve3([
   [-122,12.5,-43],[-89,10.22,-30],[-69,9.19,-21.8],[-60,9.06,-18.68],
   [-51,7.47,-17.93],[-43,7.21,-18.1],[-32,7.39,-19.14],[-21,7.53,-18.88],
   [-10,7.67,-19.48],[-1,7.76,-20.21],[11,8.02,-24.016],[22,8.38,-33.96],[40,9.23,-34.22],[54,8.96,-27.71],[68,8.6,-22.89],[82,8.97,-31.17],[109,10.04,-38.56],[137,8.41,-24.98],[157,9.77,-24.51],[187,9.53,-49],[211,10.4,-93],[264,11.5,-128],[341,12.68,-146]
 ].map(p=>V(...p)))
 path.arcLengthDivisions=1000
 const length=path.getLength()
 const rail=s=>path.getPointAt(Math.max(0,Math.min(1,s/length)))
 const side=new T.Vector3(),up=V(0,1,0)
 let last=null,previousPier=null
 const n=Math.ceil(length/1.37)
 for(let i=0;i<=n;i++){
   const p=rail(i*length/n),d=path.getTangentAt(i/n)
   side.crossVectors(up,d).normalize()
   if(last){
     for(const [y,w,h,c] of [[-.269,.84,.468,cream],[-.063,.89,.106,0x33979c],[-.473,.919,.095,0xc35562]]){
       const m=last.clone().lerp(p,.5)
       track.box(c,m.x,m.y+y,m.z,w,h,p.distanceTo(last)+.066,-Math.asin(d.y),Math.atan2(d.x,d.z))
     }
     if(i%2===0){
       for(const sign of [-1,1]){
         const l=p.clone().addScaledVector(side,.474*sign)
         lit.ball(0xffcf75,l.x,l.y-.28,l.z,.05,.05,.098)
       }
     }
   }
   if(i%7===0&&!(p.x>-69&&p.x< -54)&&!(p.x>-10&&p.x< -2)){
     const y=p.y-.54
     track.cyl(0x6e6974,p.x,.718,p.z,.619,1.667)
     track.cyl(0xe86a59,p.x,1.364,p.z,.668,.258)
     track.cyl(cream,p.x,y*.5,p.z,.379,y)
     track.cyl(0xd3a77c,p.x,y-.524,p.z,.458,.282)
     track.box(0xac8486,p.x,y-.12,p.z,1.384,.252,1.665,0,Math.atan2(d.x,d.z))
     if(previousPier){
       const top=p.clone().add(V(0,-.69,0)),bottom=previousPier.clone().add(V(0,-.69,0))
       let v=bottom.clone().add(V(0,-1.986,0))
       for(let j=1;j<=15;j++){
         const w=bottom.clone().lerp(top,j/15)
         w.y-=1.986*(1-Math.sin(j*pi/15)**.55)
         track.beam(0xf1c69c,v,w,.212,.305)
         v=w
       }
     }
     previousPier=p
   }
   last=p
 }
 track.finish(viaduct,false)
 lit.finish(viaduct,false,new T.MeshBasicMaterial({color:new T.Color(1.82,1.44,.92),vertexColors:true}))
 const cars=[],lengthCar=4.22,pitch=4.62
 const liveries=[[0x83ebcf,0x7b68de],[0xfff3dc,0xff7054],[0xff8b79,0xffefbf],[0x7edfff,0x7553cf]]
 for(const [j,[body,stripe]] of liveries.entries()){
   const car=group(viaduct),glass=group(car)
   const end=j===0?1:j===3?-1:0
   const shell=new T.CapsuleGeometry(.647,lengthCar-1.294,5,16).rotateX(pi/2)
   solid(car,body,0,.83,0,1,1.128,1,shell)
   box(car,body,0,.73,0,1.235,.883,3.44)
   box(car,0x353754,0,.216,0,1.014,.264,3.731)
   box(car,cream,0,1.451,0,.856,.131,3.548)
   for(const sign of [-1,1]){
     box(car,stripe,sign*.648,.543,0,.051,.174,3.72)
     box(car,iron,sign*.647,1.023,0,.034,.525,3.38)
     for(let k=0;k<6;k++){
       const z=(k-2.5)*.538
       box(glass,k%3===1?0x4e96c1:0x36769d,sign*.672,1.042,z,.023,.343,.448)
       box(car,0x325273,sign*.688,1.073,z,.009,.052,.446)
       box(car,0x344264,sign*.688,.932,z,.012,.058,.456)
       box(car,0xb16f49,sign*.677,1.238,z,.031,.044,.457)
       box(car,cream,sign*.656,.711,z,.019,.032,.53)
       box(car,0xffe3a2,sign*.663,.35,z,.019,.041,.209)
       if(k===2)box(car,cream,sign*.674,.942,z-.239,.018,1.04,.025)
     }
     box(car,iron,sign*.429,.09,0,.135,.433,3.809)
     box(car,0x64526a,sign*.55,.227,0,.074,.081,3.558)
     for(let k=0;k<9;k++)box(car,iron,sign*.591,.222,(k-4)*.372,.032,.084,.205)
   }
   if(end){
     solid(car,body,0,.791,end*1.718,.645,.714,.995)
     solid(car,0x273656,0,1.016,end*1.831,.614,.438,.921)
     solid(glass,0x4287b5,0,1.055,end*1.856,.601,.277,.936)
     for(const sign of [-1,1])solid(glass,0xfff0bb,sign*.284,.632,end*2.61,.112,.074,.068)
   }else{
     box(car,iron,0,1.562,0,.691,.085,1.359)
     for(const k of [-1,1])bar(car,[0,1.59,k*.329],[0,1.996,0],.028,iron)
     box(car,iron,0,1.996,0,.721,.054,.068)
   }
   if(j<3)for(let k=-2;k<=2;k++)box(car,k%2?iron:0x74647a,0,.736,-pitch*.5+k*.103,.822,.811,.098)
   batch(car).castShadow=false;batch(glass,true).material.color.setScalar(1.21)
   cars.push(car)
 }
 const anchor=Array.from({length:Math.round(length*5)},(_,i)=>i/5).find(s=>rail(s).x>=-56.8)
 return t=>{
   const s=anchor+-12.8+10.54*(t%49<24.5?t%49:49-t%49)
   for(let i=0;i<4;i++){
     const u=s+(1.5-i)*pitch,o=cars[i]
     o.position.copy(rail(u));o.lookAt(rail(u+.22))
   }
 }
}
function spindle(profile){
 const geo=new T.LatheGeometry(profile.map(([r,a])=>new T.Vector2(Math.max(.0001,r),a)),20)
 geo.rotateX(pi/2);geo.computeVertexNormals();return geo
}
function fin(points,d){
 const geo=new T.ExtrudeGeometry(new T.Shape(points.map(a=>new T.Vector2(...a))),{depth:d,bevelEnabled:false})
 geo.translate(0,0,-d/2);geo.rotateY(-pi/2);return geo
}
// Breast, dorsal fin and flukes follow B22's dolphin profile. The tangent to
// each ballistic leap determines pitch through breach, apex and re-entry.
function dolphins(scene){
 const g=new T.Group(),aqua=0x248ed3
 const hull=spindle([[0,-1.7],[.1,-1.6],[.24,-1.2],[.43,-.6],[.52,0],[.47,.55],[.33,1],[.17,1.25],[.12,1.5],[.06,1.66],[0,1.7]])
 solid(g,aqua,0,0,0,1,.92,1,hull)
 solid(g,0xfff3e0,0,-.117,.05,.899,.781,.938,hull)
 solid(g,0x1877bb,0,.386,-.045,1,1,1,fin([[-.386,0],[.28,0],[-.494,.612],[-.233,.292]],.074))
 for(const s of [-1,1]){
   solid(g,0x2274b5,s*.328,-.024,-1.619,.391,.051,.167).rotation.y=s*.371
   solid(g,0x1676bc,s*.491,-.227,.438,.383,.055,.156).rotation.set(.23,.66*s,-.418*s)
   solid(g,0x0c263f,s*.263,.078,1,.063,.063,.064)
   solid(g,cream,s*.31,.098,1.024,.019,.019,.024)
 }
 const model=batch(g)
 // x/z at the apex, first apex time, separation, height, period, heading, scale.
 const pods=[[-46.09,-16.38,1.55,.241,5.83,7.55,1.41,1.06],[-33.11,-13.81,2.503,.23,4.391,7.4,1.74,.971],
 [43.48,-16.38,10.54,.236,3.37,6.241,1.506,.947],[52.83,-15.04,12.088,.192,3.57,6.381,1.682,.997],[101.08,-15.29,18.876,.19,3.38,6.24,1.41,1.061],[-36.93,-14.42,22.262,.227,3.333,7.75,1.245,.878]]
 for(const s of [68,204,378,556,713]){
   const p=frame(s)
   pods.push([p.x+17,p.z,0,.249,3.76,3.95,1.724,1.095])
 }
 const count=pods.length*3,animals=new T.InstancedMesh(model.geometry,model.material,count)
 const splash=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xeeffff}),count*18)
 const rings=new T.InstancedMesh(new T.TorusGeometry(1,.044,5,32),new T.MeshBasicMaterial({color:0xf3ffff,transparent:true,opacity:.75}),count*2)
 for(const m of [animals,splash,rings]){m.frustumCulled=false;scene.add(m)}
 const obj=new T.Object3D(),rng=random(434),drops=Array.from({length:18},()=>[rng()*TAU,rng(),rng()])
 return (t,p)=>{
   let n=0,d=0,r=0
   for(const [x,z,start,lag,height,period,yaw,scale] of pods){
     if(Math.hypot(x-p.x,z-p.z)>127)continue
     for(let j=0;j<3;j++){
       const tick=t-start-lag*j
       const age=tick-period*Math.round(tick/period)
       const top=height*(1-j*.069),v=5.43-j*.26,half=Math.sqrt(2*top/9.81)
       const dx=Math.sin(yaw),dz=Math.cos(yaw)
       const xx=x+dx*(age*v-j*1.46)+dz*j*.756,zz=z+dz*(age*v-j*1.46)-dx*j*.756
       if(Math.abs(age)<half+.27){
         obj.position.set(xx,top-4.905*age*age,zz)
         obj.scale.setScalar(scale*(1-.131*j))
         obj.rotation.set(Math.atan2(age*9.81,v),yaw,.143*Math.sin(2*t+j),'YXZ')
         obj.updateMatrix();animals.setMatrixAt(n++,obj.matrix)
       }
       for(const sign of [-1,1]){
         const dt=age-sign*half+.085
         if(dt<0||dt>1.371)continue
         const cx=xx-dx*(age-sign*half)*v,cz=zz-dz*(age-sign*half)*v
         obj.position.set(cx,.082,cz);obj.rotation.set(pi/2,0,0)
         obj.scale.set(1.873*dt+.37,1.302*dt+.38,1);obj.updateMatrix();rings.setMatrixAt(r++,obj.matrix)
         drops.forEach(([a,b,c])=>{
           const y=(3.31+2.76*b)*dt-5.53*dt*dt
           if(y<0)return
           obj.position.set(cx+Math.cos(a)*dt*(1.7+c),y,cz+Math.sin(a)*dt*(1.69+c))
           obj.scale.set(.042+c*.066,.077+b*.138,.046+b*.041)
           obj.rotation.set(c,0,a);obj.updateMatrix();splash.setMatrixAt(d++,obj.matrix)
         })
       }
     }
   }
   animals.count=n;splash.count=d;rings.count=r
   for(const m of [animals,splash,rings])m.instanceMatrix.needsUpdate=true
 }
}
function airship(scene,rose){
 const ship=group(scene),pink=rose?0xff9cc8:0x80e1d2,finColor=rose?0xe6597c:0x457ecc
 for(let i=0;i<12;i++){
   const gore=new T.SphereGeometry(1,4,20,i*TAU/12,TAU/12).rotateX(pi/2)
   solid(ship,i%2?pink:cream,0,0,0,1.86,1.86,4.78,gore)
 }
 solid(ship,finColor,0,0,4.73,.286,.286,.217)
 const blade=fin([[.17,0],[-1.684,0],[-1.816,1.23],[-.372,1.27]],.118)
 for(let j=0;j<4;j++){
   const a=j*pi/2
   solid(ship,finColor,Math.sin(a)*.846,Math.cos(a)*.846,-3.16,1,1,1,blade).rotation.z=-a
 }
 box(ship,0x8c563a,0,-2.49,.28,.847,.642,2.277)
 box(ship,0xffcc61,0,-2.423,.28,.88,.254,2.083)
 box(ship,finColor,0,-2.123,.28,1.067,.074,2.586)
 for(const x of [-.338,.338])for(const z of [-.698,1.32])bar(ship,[x,-2.148,z],[x,-1.484,z],.039,iron)
 batch(ship).castShadow=false
 const prop=group(ship,0,0,-4.979)
 solid(prop,iron,0,0,0,.187,.187,.21)
 for(let k=0;k<3;k++)box(prop,0x8a4842,Math.sin(k*TAU/3)*.516,Math.cos(k*TAU/3)*.516,0,.127,1.093,.043).rotation.z=-k*TAU/3
 batch(prop).castShadow=false
 return t=>{
   const u=t*(rose?.074:-.12)
   ship.position.set((rose?-42:109)+16.4*Math.sin(u), (rose?16.59:15.44)+.736*Math.cos(t*.526), (rose?-38:-33)+6.5*Math.sin(u+.8))
   ship.rotation.set(.061*Math.cos(t*.391),(rose?1.667:-1.552)+.376*Math.sin(u),.033*Math.cos(t*.67))
   prop.rotation.z=t*15
 }
}
function glider(scene,index){
 const g=group(scene),R=2.46
 for(let i=0;i<9;i++){
   const geo=new T.CylinderGeometry(R,R,1.317,4,1,true,pi-1.18+i*2.36/9,2.36/9).rotateX(pi/2)
   solid(g,[0xf35365,cream,0xffc854,cream,0x18c8c2][i%5],0,0,0,1,1,1,geo)
 }
 for(const s of [-1,1]){
   for(const x of [.83,1.852,2.263])bar(g,[s*.123,-1.623,0],[x*s,Math.sqrt(R*R-x*x),0],.013,iron)
 }
 solid(g,navyBlue,0,-1.79,0,.245,.328,.274);solid(g,0xffad42,0,-1.408,0,.198,.186,.206)
 const m=batch(g);m.material.side=T.DoubleSide;m.castShadow=false
 return t=>{
   const a=t*.154+index*1.94
   g.position.set([-58,16,104][index]+Math.sin(a)*9,10.21+index*1.17+Math.cos(t*.37)*1.2,-34.7+Math.cos(a)*8.7)
   g.rotation.set(.074,.29*Math.sin(a),.31*Math.cos(a))
 }
}
const navyBlue=0x28426b
export function bayLife(scene){
 const train=monorail(scene),pods=dolphins(scene)
 const air=[airship(scene,true),airship(scene,false),...[0,1,2].map(i=>glider(scene,i))]
 return (t,p)=>{train(t);pods(t,p);for(const move of air)move(t)}
}
