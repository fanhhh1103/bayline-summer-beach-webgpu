import * as T from 'three'
import {paintedModel,hardware} from './enamel.js'
import {canvasMap} from './blocks.js'
import {group,solid,box,bar,ring,cylinder,batch,pi,tau} from './forms.js'
import {removeFaces,splitWheels} from './wheels.js'
import {spray} from './spray.js'
import {clamp} from './path.js'
const cream=0xfff5ef,skin=0xffd7bb,navy=0x302355
function porcelain(parent){
 const bowl=group(parent,0,.151,.228)
 const profile=[[0,0],[.072,0],[.072,.015],[.105,.033],[.139,.074],[.157,.123],[.16,.137],[.153,.14],[.144,.132],[.133,.082],[.091,.046],[0,.043]]
 solid(bowl,0xfffaf2,0,0,0,1,1,1,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),64))
 const blue=0x17479b
 for(const [y,r,w] of [[.014,.074,.005],[.041,.114,.003],[.114,.154,.004],[.132,.159,.007]])ring(bowl,blue,0,y,0,r,w).rotation.x=pi/2
 for(let i=0;i<60;i++){
   const a=Math.floor(i/5)*pi/6,b=i%5*tau/5,y=.079+.017*Math.cos(b)
   const u=a+.13*Math.sin(b),r=.142+(y-.079)*.43
   solid(bowl,blue,r*Math.sin(u),y,r*Math.cos(u),.008,.015,.004).rotation.set(-.42,u,-b,'YXZ')
 }
 solid(bowl,0xfff6db,0,.132,0,.145,.049,.145)
 for(let i=0;i<34;i++){
   const a=i*2.399,r=Math.sqrt(i/34)*.136
   solid(bowl,cream,r*Math.cos(a),.13+.048*Math.sqrt(1-(r/.145)**2),r*Math.sin(a),.008,.005,.005).rotation.y=a
 }
 solid(bowl,0xee5139,0,.181,0,.031,.021,.031)
 for(const s of [-1,1]){
   solid(bowl,skin,s*.139,.055,-.014,.039,.038,.043)
   solid(bowl,skin,s*.132,.075,.015,.017,.019,.024)
 }
 batch(bowl)
 return bowl
}
// The source has a single welded dress, arm and hair surface. Rebuild the bent
// forearms between the shoulders and grips instead of pulling the sleeve UVs.
function pose(avatar,rider){
 const mesh=avatar.getObjectByProperty('isSkinnedMesh',true)
 const geo=mesh.geometry,points=geo.attributes.position
 removeFaces(geo,(x,y,z)=>{
   const a=Math.abs(x)
   if(rider)return (y<.107&&z>.037&&a<.079)||
     (y>.147&&y<.266&&a>.068+(y<.174?.025:0)&&a<.144&&z>.076&&z<.168)
   return y>.131&&y<.209&&a>.089&&a<.154&&z>-.003&&z<.098
 })
 for(let i=0;i<points.count;i++){
   const x=points.getX(i),y=points.getY(i),z=points.getZ(i)
   const hair=1-T.MathUtils.smoothstep(z,.045,.103)
   if(rider)points.setY(i,y+hair*(1-T.MathUtils.smoothstep(y,.09,.49))*.182)
   else points.setY(i,y+Math.max(0,.145-y)*.55)
 }
 geo.computeVertexNormals()
}
function riderDetails(body){
 for(const s of [-1,1]){
   const grip=[-.47+s*.243,1.245,-.041],elbow=[-.47+s*.181,1.137,-.217]
   bar(body,[-.47+s*.14,1.205,.41],[-.47+s*.19,1.245,.017],.024,0x825962)
   bar(body,[-.47+s*.19,1.245,.017],grip,.024,0x51404b)
   bar(body,[-.47+s*.322,1.245,-.041],[-.47+s*.194,1.245,-.041],.029,0x241e29)
   solid(body,0xffc872,-.47+s*.321,1.245,-.041,.013,.033,.033)
   const shoulder=[-.47+s*.102,1.2,-.318]
   bar(body,shoulder,elbow,.044,skin,.046)
   solid(body,navy,...shoulder,.053,.048,.063)
   solid(body,navy,...elbow,.066,.064,.065)
   bar(body,elbow,[-.47+s*.222,1.208,-.105],.066,0xfff8ff,.069,18)
   solid(body,cream,-.47+s*.2,1.173,-.161,.071,.064,.068)
   bar(body,[-.47+s*.222,1.208,-.105],[-.47+s*.23,1.222,-.079],.071,navy,.062)
   solid(body,skin,...grip,.055,.055,.054)
   solid(body,skin,-.47+s*.21,1.254,-.015,.023,.025,.029)
   const knee=[-.47+s*.24,.926,-.225]
   bar(body,[-.47+s*.116,.983,-.321],knee,.066,skin,.058)
   solid(body,skin,...knee,.058,.059,.057)
   bar(body,knee,[-.47+s*.265,.774,-.285],.057,cream,.05)
   ring(body,0x994f9a,-.47+s*.244,.892,-.239,.056,.008).rotation.x=1.9
   solid(body,navy,-.47+s*.266,.768,-.239,.068,.057,.098)
   solid(body,0xad86db,-.47+s*.266,.739,-.238,.067,.043,.096)
 }
}
export async function actors(scene){
 const [bike,cat,fish]=await Promise.all(['moto','hakimi','fish'].map(paintedModel))
 const root=group(scene),body=group(root)
 body.add(bike,cat,fish)
 const chassis=bike.getObjectByProperty('isMesh',true)
 const spin=splitWheels(chassis,root,body)
 pose(cat,true);pose(fish,false)
 cat.scale.setScalar(1.47);cat.position.set(-.47,.806,-.484)
 fish.scale.setScalar(1.16);fish.position.set(.37,.649,-.38)
 const bowl=porcelain(fish)
 for(const s of [-1,1]){
   const point=[s*.132,.18,.174],shoulder=[s*.093,.211,.04]
   bar(fish,shoulder,point,.029,skin)
   solid(fish,0x193d97,...shoulder,.045,.047,.048)
 }
 solid(body,0x483238,.34,.61,-.379,.241,.151,.211)
 riderDetails(body)
 // Brass and enamel trim, tail lamp and three practical headlights.
 const lamps=group(body)
 for(const [x,y,z,r] of [[-.47,1.095,.772,.149],[.34,.46,.412,.067],[.826,.456,-.059,.046]]){
   ring(body,0xf9c586,x,y,z,r,.016)
   solid(lamps,0xffeda2,x,y,z,r,r,.031)
   solid(lamps,0xfffbe8,x,y,z+.019,r*.77,r*.77,.024)
 }
 solid(body,0x513349,-.47,.695,-1.158,.11,.06,.047)
 solid(lamps,0xff5746,-.47,.695,-1.194,.077,.042,.023)
 const glass=batch(lamps,true);glass.material.color.setScalar(1.15)
 batch(body)
 trims(body)
 root.traverse(o=>o.layers.enable(1))
 const cast=spray(scene)
 const skeletons=[cat,fish].map(o=>o.getObjectByProperty('isSkinnedMesh',true).skeleton)
 const hero=cat.getObjectByName('Head'),passenger=fish.getObjectByName('Head')
 let prev=null,lean=0,bob=0,rate=0
 return (t,p,camera,dt)=>{
   const step=Math.min(dt,.05)
   if(!prev||prev.manual!==p.manual||dt>.15||dt===0){prev={...p};lean=-p.slip*.15;bob=lean;rate=0}
   spin(prev,p,dt)
   const target=clamp(-.17*p.slip-.044*p.steer,-.118,.118)
   lean+=(target-lean)*(1-Math.exp(-step*9))
   rate+=((-lean*1.84-bob)*68-rate*7.9)*step;bob+=rate*step
   const bump=(Math.sin(t*10)*.004+Math.sin(t*17)*.003)*Math.min(1,Math.abs(p.speed))
   root.position.set(p.x,p.floor,p.z);root.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
   body.rotation.z=lean;body.position.y=bump
   hero.rotation.z=-lean*.4+.043*Math.sin(t*2)
   hero.rotation.y=clamp(.14*p.steer,-.095,.095)
   passenger.rotation.z=-.062+bob*.68+.044*Math.cos(t*3.74)
   fish.rotation.z=bob*.42;fish.rotation.x=Math.sin(t*5.83)*.022
   bowl.rotation.z=bob*.82-lean*.33;bowl.rotation.x=.062*Math.cos(t*5.42)-.037
   bowl.position.y=.151+Math.sin(t*7.87)*.005+Math.abs(rate)*.009
   root.updateMatrixWorld(true)
   // Capturing multiple WebGPU frames in one display tick bypasses Three's RAF skin update.
   for(const skeleton of skeletons)skeleton.update()
   cast(t,p,camera,dt)
   prev={...p}
 }
}

function trims(body){
 const metal=group(body),painted=group(body)
 const gold=0xf9c27c,silver=0xc4bdc3,black=0x2f2333
 const pipe=(points,r,c)=>{
   const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
   return solid(metal,c,0,0,0,1,1,1,new T.TubeGeometry(path,28,r,7,false))
 }
 // Chrome fender rails, indicators and rear light lenses.
 for(const s of [-1,1]){
   const x=-.47+s*.213
   pipe([[x,.617,-1.13],[x,.748,-.997],[x,.828,-.688],[x,.824,-.302],[x,.879,-.187]],.013,silver)
   const xi=-.47+s*.151
   bar(metal,[xi,.698,-1.04],[xi+s*.048,.692,-1.124],.021,silver)
   solid(metal,gold,xi+s*.05,.697,-1.13,.049,.048,.033)
   solid(painted,0xff8a24,xi+s*.05,.697,-1.154,.042,.041,.026)
   ring(metal,0xd3b489,xi+s*.05,.697,-1.157,.042,.006)
   for(let k=0;k<5;k++)box(metal,silver,x,.432+k*.046,.018,.067,.017,.231)
   for(let k=0;k<8;k++){
     const spring=ring(metal,k%2?0xb99665:0xe6d6c3,x,.416+k*.028,-.652+k*.013,.039,.007,12)
     spring.rotation.x=1.896
   }
   bar(metal,[x,.379,-.681],[x,.708,-.516],.02,silver)
   cylinder(metal,gold,xi,.783,-1.074,.021,.021,.038,10)
   const handle=[-.47+s*.29,1.245,-.041]
   bar(metal,[-.47+s*.14,1.222,.372],[-.47+s*.19,1.245,.017],.029,silver)
   bar(metal,[-.47+s*.19,1.245,.017],handle,.023,silver)
   bar(metal,[-.47+s*.187,1.241,.032],[-.47+s*.32,1.231,.027],.01,silver)
   for(let k=0;k<4;k++)cylinder(metal,black,-.47+s*(.292+k*.008),1.245,-.041,.033,.034,.005,18).rotation.z=pi/2
   for(let k=0;k<3;k++)bar(metal,[.34+s*.129,.595-.021*k,-1.085],[.34+s*(.258-.033*k),.626-.024*k,-.996],.0078,gold)
 }
 for(const [x,y,z,r] of [[-.47,1.095,.772,.149],[.34,.46,.412,.067],[.826,.456,-.059,.046]]){
   ring(metal,silver,x,y,z+.006,r*1.066,r*.091)
   ring(metal,gold,x,y,z+.025,r*.941,.006)
   for(let k=-4;k<5;k++){
     const h=Math.sqrt(1-(k/5)**2)*r*.861
     bar(painted, [x+k*r*.173,y-h,z+.042], [x+k*r*.173,y+h,z+.042],r*.009,0xffdf93)
   }
 }
 for(let k=0;k<3;k++){
   const trim=ring(metal,k===0?silver:gold,-.47,.697,-1.207-.002*k,.041+.004*k,.0032)
   trim.scale.x=1.795
 }
 for(let k=-4;k<=4;k++)box(painted,0xff953c,-.47+k*.014,.697,-1.219,.003,.056,.002)
 // Whale & star enamel badge.
 const map=canvasMap(512,512,(g,w,h)=>{
   g.translate(w/2,h/2)
   const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
   disc(0,0,256,'#ffd46a');disc(0,0,239,'#0c5a9e');disc(0,0,223,'#fff8d9')
   g.fillStyle='#138dd5'
   g.fill(new Path2D('M-171,21 C-172,-76 -58,-120 16,-57 Q78,-6 111,-25 Q72,-41 67,-93 Q119,-99 139,-54 Q154,-102 195,-101 Q202,-33 158,-9 C155,121 -127,196 -171,21'))
   g.fillStyle='#bcfafb';g.fill(new Path2D('M-156,48 Q-79,90 35,51 Q-70,170 -156,48'))
   disc(-102,1,16,'#08305b');disc(-108,-5,6,'#fff');disc(-130,23,11,'#ffac8b')
   g.lineCap='round';g.strokeStyle='#3ac5e4';g.lineWidth=16
   g.stroke(new Path2D('M-64,-108 Q-64,-157 -98,-150 M-64,-108 Q-52,-176 -14,-154 M-134,140 Q-92,160 -40,141 T51,141 T131,138'))
   g.fillStyle='#ffb123';g.fill(new Path2D('M73,-180 L86,-148 L121,-144 L95,-121 L102,-87 L73,-104 L42,-87 L51,-122 L25,-144 L59,-148 Z'))
 })
 const emblem=new T.Mesh(new T.CircleGeometry(.124,64),new T.MeshBasicMaterial({map}))
 emblem.position.set(.34,.609,-1.109);emblem.rotation.y=pi;body.add(emblem)
 ring(metal,gold,.34,.609,-1.106,.126,.011)
 solid(metal,silver,.34,.609,-1.074,.141,.141,.032)
 // Braided downpipe and a recessed exhaust.
 for(const s of [-1,1]){
   const x=-.47+s*.224
   cylinder(metal,silver,x,.214,-.48,.056,.067,.67,18).rotation.x=pi/2
   ring(metal,gold,x,.214,-.824,.057,.009).scale.y=.926
   solid(painted,0x211828,x,.214,-.823,.053,.048,.009)
   pipe([[x,.248,-.19],[x,.202,.057],[x,.238,.178],[x,.393,.246]],.043,0xb6a1a0)
 }
 const tank=ring(metal,gold,-.47,1.157,.142,.079,.011)
 tank.rotation.x=pi/2
 cylinder(metal,silver,-.47,1.157,.142,.072,.074,.031,24)
 hardware(batch(metal));batch(painted)
}
