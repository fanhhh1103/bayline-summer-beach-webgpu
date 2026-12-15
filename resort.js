import * as T from 'three'
import {positionLocal,uniform,wgslFn} from 'three/tsl'
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js'
import {group,solid,box,bar,cylinder,ring,batch,pi,tau} from './forms.js'
import {Block,random,canvasMap} from './blocks.js'
import {bloom,tree} from './gardens.js'
import {buildShop} from './port.js'
import {bunting} from './bunting.js'

const milk=0xfff1d4,red=0xe7573d,blue=0x218ba8,honey=0xd39954,brown=0x6d3f34
const leafWind=wgslFn(`fn blade(p:vec3f,t:f32)->vec3f{
 let wind=.53*sin(t*1.67+p.x*.74+p.z*.21)+.32*cos(t*2.8-p.z*.72)+.15*sin(t*4.1+p.x*2.48);
 return p+vec3f(.132,.112,.046)*wind;
}`)
function palms(scene,art){
 const rand=random(17793),crowns=new Block(),trunks=[],details=new Block()
 const points=[[-24.45,.89,5.41,.82],[-26.32,2.97,4.615,-.81],[-24.14,3.96,6.3,.67],[-23,13.24,4.96,.875],[-15.85,28.66,6.45,-.76],[74.09,-11.58,4.17,-.61],[79.46,-10.23,5.426,1.28],[166.4,-5.43,5.93,-1.14],[167.81,1.94,7.3,.68],[166.83,11.87,5.64,1.17],[165.57,23.67,5.12,-.81]]
 for(let k=0;k<22;k++)points.push([-13.06+k*8.17+rand()*2,27.37+rand()*3,4.7+rand()*2.55,(k%2?-1:1)*(.64+rand()*.81)])
 const greens=[0x4eac59,0x68ac3d,0x117754,0x419639,0x99c13c,0x218954]
 const xyz=[],colors=[]
 function tri(a,b,c,color,shade){
   for(const [k,p] of [a,b,c].entries()){
     xyz.push(...p.toArray())
     const v=shade*(k===2?1.19:1)
     colors.push(color.r*v,color.g*v,color.b*v)
   }
 }
 for(const [x,z,h,bend] of points){
   const start=new T.Vector3(x,-.12,z)
   const p=u=>start.clone().add(new T.Vector3(bend*u*u,u*h,Math.sin(u*3.84)*.259))
   const arc=new T.CatmullRomCurve3(Array.from({length:9},(_,j)=>p(j/8)))
   const trunk=new T.TubeGeometry(arc,26,.137,9)
   const pos=trunk.attributes.position,uv=trunk.attributes.uv
   for(let i=0;i<pos.count;i++){
     const u=uv.getX(i),n=uv.getY(i),center=arc.getPointAt(u)
     const v=new T.Vector3().fromBufferAttribute(pos,i).sub(center).multiplyScalar(1.346-u*.653+.087*Math.cos(u*33*pi)).add(center)
     pos.setXYZ(i,v.x,v.y,v.z);uv.setXY(i,n,u*4.55)
   }
   trunk.computeVertexNormals();trunks.push(trunk)
   const tip=p(1)
   for(let j=0;j<6;j++)details.ball(j%2?0x986027:0xcc8c3f,tip.x+.183*Math.cos(j),tip.y-.147-.12*rand(),tip.z+.186*Math.sin(j),.158,.206,.144)
   for(let j=0;j<15;j++){
     const a=j*2.39996+x,len=h*(.364+rand()*.173)
     const lift=.46+rand()*.32,drop=(j/14)**1.49*.88+.13
     const f=new T.Vector3(Math.sin(a),0,Math.cos(a)),right=new T.Vector3(Math.cos(a),0,-Math.sin(a))
     const center=u=>tip.clone().addScaledVector(f,len*u*(1-drop*.12)).addScaledVector(right,.12*u*u).add(new T.Vector3(0,len*(lift*u-drop*u*u),0))
     const pigment=new T.Color(greens[j%greens.length])
     for(let i=0;i<18;i++){
       const u=i/18,v=(i+1)/18
       const A=center(u),B=center(v)
       const w=.021*len*(1-u*.75)
       tri(A.clone().addScaledVector(right,w),B.clone().addScaledVector(right,w),A.clone().addScaledVector(right,-w),pigment,.82)
       tri(A.clone().addScaledVector(right,-w),B.clone().addScaledVector(right,w),B.clone().addScaledVector(right,-w),pigment,.96)
       for(const d of [-1,1]){
         const leafWidth=(.022+.134*Math.sin(u*pi)**.71)*len*(.78+rand()*.36)
         const edge=center(u+.11*(1-u)).addScaledVector(right,d*leafWidth)
         edge.y-=leafWidth*(.32+rand()*.45)
         const outer=edge.clone().addScaledVector(f,len*(.018+rand()*.027))
         const c=.716+rand()*.423
         tri(A,B,edge,pigment,c);tri(B,outer,edge,pigment,c*.833)
       }
     }
   }
 }
 const leaves=new T.BufferGeometry()
 leaves.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 leaves.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 leaves.computeVertexNormals()
 const time=uniform(0),material=new T.MeshLambertNodeMaterial({side:T.DoubleSide,vertexColors:true})
 material.positionNode=leafWind(positionLocal,time)
 const canopy=new T.Mesh(leaves,material);canopy.castShadow=true;scene.add(canopy)
 const bark=art.bark.clone(),n=art.barkN.clone()
 const stems=new T.Mesh(mergeGeometries(trunks),new T.MeshStandardMaterial({map:bark,normalMap:n,roughness:.94}))
 stems.castShadow=true;scene.add(stems);details.finish(scene)
 // B51 arched fronds, one instanced draw instead of a stack of flat tree cards.
 const fernGeo=new T.PlaneGeometry(.68,.96,4,7)
 const pts=fernGeo.attributes.position,uv=fernGeo.attributes.uv
 for(let i=0;i<pts.count;i++){
   const u=uv.getX(i)-.5,v=uv.getY(i)
   pts.setXYZ(i,u*.68,Math.sin(v*pi*.85)*.28-v*v*.08+Math.abs(u)*.03,v*.96)
 }
 fernGeo.computeVertexNormals()
 const ferns=new T.InstancedMesh(fernGeo,new T.MeshLambertMaterial({map:art.fern,alphaTest:.37,side:T.DoubleSide}),points.length*18)
 const temp=new T.Object3D()
 points.forEach(([x,z],i)=>{
   for(let j=0;j<18;j++){
     const a=j*2.4
     temp.position.set(x+.46*Math.sin(a),.017,z+.46*Math.cos(a))
     temp.rotation.set(-.52*rand(),a,.05*rand(),'YXZ')
     temp.scale.setScalar(.57+rand()*.92);temp.updateMatrix()
     ferns.setMatrixAt(i*18+j,temp.matrix)
   }
   if(z>-9){bloom(crowns,rand,x,.29,z,2.41,i%3,22);tree(crowns,rand,x+.9,.0,z,1.09+rand()*.49)}
 })
 for(let i=0;i<122;i++){
   const x=-26+i*1.75,z=36.7+rand()*6
   tree(crowns,rand,x,-.024,z,3.91+rand()*5.32,i%3===0,true)
   crowns.ball(i%3===0?0x82bc35:0x46aa54,x,.324,z-1.6,2.74,.81+rand(),2.19)
 }
 scene.add(ferns);crowns.finish(scene,false)
 return t=>{time.value=t}
}

function parasols(parent,art){
 const b=new Block(),cloth=[],colors=[]
 const combos=[[-24.46,11.57,red,1.06],[-23.92,9.32,red,1.15],[166.71,18.79,blue,1.1],[166.45,14.73,red,1.05]]
 for(let i=0;i<19;i++)combos.push([-19.8+9.78*i,27.64+.496*Math.cos(i),[blue,red,0xffc12a][i%3],1.02+.16*Math.sin(i*3.47)])
 for(const [x,z,c,s] of combos){
   const place=group(parent,x,0,z)
   place.rotation.y=Math.sin(x-z)*.8
   place.scale.setScalar(s)
   const n=12
   for(let i=0;i<n;i++){
     const j=i*tau/n,col=i%2?milk:c
     const g=new T.PlaneGeometry(1,1,6,5)
     const uv=g.attributes.uv,pos=g.attributes.position
     for(let k=0;k<pos.count;k++){
       const u=uv.getX(k),v=uv.getY(k),a=j+u*tau/n
       const r=.026+1.426*v,scallop=Math.sin(pi*u)
       const h=2.612-.476*v**1.34+.043*scallop*v-(v===1?.035:0)
       pos.setXYZ(k,x+r*s*Math.sin(a),s*h,z+r*s*Math.cos(a));uv.setXY(k,u,v*2.2)
     }
     g.computeVertexNormals()
     cloth.push(g);colors.push(col)
     const edge=new T.PlaneGeometry(1,1,7,1),v=edge.attributes.position,euv=edge.attributes.uv
     for(let k=0;k<v.count;k++){
       const u=euv.getX(k),a=j+u*tau/n,r=1.452*s
       v.setXYZ(k,x+r*Math.sin(a),s*(2.139-(1-euv.getY(k))*(.079+.148*Math.sin(pi*u))+.043*Math.sin(pi*u)),z+r*Math.cos(a))
     }
     edge.computeVertexNormals();cloth.push(edge);colors.push(col)
     b.beam(0xe6cc91,new T.Vector3(x,s*2.51,z),new T.Vector3(x+1.43*s*Math.sin(j),s*2.075,z+1.43*s*Math.cos(j)),.021*s)
   }
   b.cyl(milk,x,1.282*s,z,.047*s,2.564*s);b.ball(honey,x,s*2.655,z,.084*s,.124*s,.084*s)
   for(const sign of [-1,1]){
     const cx=sign*.531
     for(const side of [-1,1]){
       const ex=cx+side*.366
       bar(place,[ex,.348,.166],[ex,1.12,.678],.032,brown)
       bar(place,[ex,.077,.267],[ex,.393,-.912],.032,honey)
       bar(place,[ex,.063,-.968],[ex,.364,.201],.03,honey)
       solid(place,0xf5c576,ex,.227,-.346,.041,.041,.041)
     }
     for(let j=0;j<7;j++){
       const clr=j%2===0?milk:c
       box(place,clr,cx+(j-3)*.1,.368,-.42,.101,.024,1.181)
       box(place,clr,cx+(j-3)*.1,.729,.427,.101,.029,.919).rotation.x=-.981
     }
     solid(place,milk,cx,.939,.541,.267,.069,.108).rotation.x=-.81
   }
   batch(place)
 }
 cloth.forEach((g,i)=>{
   const ca=new Float32Array(g.attributes.position.count*3),rgb=new T.Color(colors[i])
   for(let k=0;k<ca.length;k+=3)rgb.toArray(ca,k)
   g.setAttribute('color',new T.BufferAttribute(ca,3))
 })
 const m=new T.Mesh(mergeGeometries(cloth),new T.MeshStandardMaterial({map:art.linen,vertexColors:true,side:T.DoubleSide,roughness:.868}))
 m.castShadow=true;parent.add(m)
 b.finish(parent)
}
function boardRack(world,x,z,yaw){
 const g=group(world,x,0,z)
 g.rotation.y=yaw
 for(const s of [-1,1]){
   bar(g,[s*1.2,.03,0],[s*1.2,1.42,0],.056,brown)
   bar(g,[s*1.2,.03,.43],[s*1.2,.03,-.43],.059,brown)
 }
 for(const y of [.19,1.18])bar(g,[-1.2,y,0],[1.2,y,0],.058,honey)
 for(let j=0;j<3;j++){
   const o=group(g,(j-1)*.667,1.16,.18)
   o.rotation.z=(1-j)*.134;o.rotation.x=-.173
   solid(o,[red,blue,0xffc353][j],0,0,0,.301,1.176,.091)
   solid(o,milk,0,0,.054,.158,1.043,.053)
   solid(o,0xff814c,0,.228,.1,.086,.086,.011)
   for(const s of [-1,1])solid(o,0x168e90,0,.467+s*.021,.097,.114,.018,.012).rotation.z=.42
   batch(o)
 }
 batch(g)
}
function drinkCart(world,x,z,yaw){
 const g=group(world,x,0,z);g.rotation.y=yaw
 for(const sign of [-1,1]){
   const a=sign*.689
   ring(g,brown,a,.294,.477,.263,.051)
   ring(g,honey,a,.294,.487,.186,.022)
   for(let j=0;j<6;j++)bar(g,[a,.294,.477],[a+.219*Math.sin(j*pi/3),.294+.219*Math.cos(j*pi/3),.482],.014,milk)
   bar(g,[a,.791,-.258],[a,1.946,-.253],.034,honey)
 }
 box(g,0x297c83,0,.681,0,1.59,.755,.791)
 for(let k=0;k<13;k++){
   const x=.137*(k-6),c=k%2?milk:0xf1943d
   box(g,c,x,1.905,.028,.139,.081,1.242).rotation.x=.133
   solid(g,c,x,1.812,.632,.074,.127,.039)
   box(g,k%2?0x268f82:0x2ea899,x*.866,.696,.41,.115,.604,.038)
 }
 box(g,milk,0,1.065,0,1.749,.11,.876)
 for(let j=0;j<7;j++){
   const a=(j-3)*.207
   cylinder(g,[0xf87543,0xe79c26,0xd24752][j%3],a,1.234,.183,.089,.056,.244,14)
   cylinder(g,milk,a,1.36,.183,.095,.095,.024,14)
   bar(g,[a,1.36,.183],[a+.059,1.52,.183],.009,red)
   solid(g,0xffdb64,a-.065,1.376,.165,.067,.067,.014)
 }
 const tex=canvasMap(512,172,(c,w,h)=>{
   c.fillStyle='#fff3ce';c.fillRect(0,0,w,h);c.fillStyle='#c44539';c.textAlign='center';c.font='900 109px system-ui';c.fillText('冰汽水',256,127)
 })
 const tag=new T.Mesh(new T.PlaneGeometry(1.031,.346),new T.MeshBasicMaterial({map:tex}))
 tag.position.set(0,.749,.438);g.add(tag);batch(g)
}
export function resort(parent,art){
 const wind=palms(parent,art)
 parasols(parent,art)
 const roads=[]
 for(const [x,z,rot,id] of [[167.386,-1.624,-1.029,0],[-24.61,4.35,1.46,5]]){
   const shop=buildShop(id)
   shop.position.set(x,.095,z);shop.scale.setScalar(x<0?.639:.727);shop.rotation.y=rot;parent.add(shop)
 }
 for(let i=0;i<21;i++)roads.push([[-22+8.6*i,4.18,30.38],[-13.4+8.6*i,4.18,30.38],.825,18])
 const animateFlags=bunting(parent,roads)
 boardRack(parent,165.846,1.312,-1.453)
 boardRack(parent,-22.786,7.135,1.747)
 const beachBoards=group(parent,-8.56,0,-3.78)
 beachBoards.scale.setScalar(.775)
 boardRack(beachBoards,0,0,-1.425)
 drinkCart(parent,165.75,-3.216,-1.156)
 drinkCart(parent,-18.81,27.16,pi)
 return t=>{wind(t);animateFlags(t)}
}
