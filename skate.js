import * as T from 'three'
import {texture,positionWorld,uniform,wgslFn} from 'three/tsl'
import {createStarCatMedallionTexture} from './baymark.js'
import {Block,random,canvasMap} from './blocks.js'
import {group,box,solid,bar,ring,cylinder,batch,pi,tau} from './forms.js'
import {bloom,tree} from './gardens.js'
import {getBoardwalkPlankTexture} from './boardwalk.js'
import {frame,point,samples,total,parkStart,rampStart} from './bayline.js'

const ivory=0xfff5d8,red=0xe94d43,sea=0x1f9cb3,brass=0xffb954,navy=0x3b2d49,wood=0x844036
const deckShade=wgslFn(`fn deckLight(p:vec3f,car:vec4f)->f32{
 let v=p.xz-car.xy;
 let q=vec2f(dot(v,vec2f(car.z,-car.w)),dot(v,car.wz));
 let body=dot(q*vec2f(1.15,.91),q*vec2f(1.15,.91));
 let shadePos=v-vec2f(1.355,1.857);
 let axis=vec2f(.589,.808);
 let shadow=vec2f(dot(shadePos,axis)*.41,dot(shadePos,vec2f(.808,-.589))*.97);
 let coverage=1.-smoothstep(.43,1.29,dot(shadow,shadow));
 let d=min(length(q-vec2f(.83,-.39)),min(length(q-vec2f(-.47,.84)),length(q-vec2f(-.47,-.77))));
 return 1.-min(.88,.421*coverage+.647*exp(-body*1.41)+.77*exp(-d*d*15.));
}`)
function pavement(parent,frames,material){
 const xyz=[],st=[],idx=[],N=frames.at(-1).s>parkStart?28:4
 for(const [j,f] of frames.entries())for(let k=0;k<=N;k++){
   const u=k/N
   xyz.push(...point(f,(2*u-1)*f.width).toArray())
   st.push(u,(total-f.s)/5.6)
   if(j&&k){
     const a=(N+1)*(j-1)+k-1,b=a+N+1
     idx.push(a,b,a+1,b,b+1,a+1)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(st,2));geo.computeVertexNormals()
 const floor=new T.Mesh(geo,material);floor.receiveShadow=true;parent.add(floor)
}
// B22's bevelled coral/cream shoulders. Sweep the cross-section through the
// same frames as the track instead of approximating a turn with straight boxes.
function shoulder(parent,frames,side){
 const xyz=[],rgb=[],idx=[]
 const profile=[[-.086,-.026],[-.086,.109],[-.042,.175],[.2,.175],[.267,.109],[.267,-.356],[.211,-.44],[-.04,-.44]]
 const N=profile.length
 for(let j=1;j<frames.length;j++){
   const prev=frames[j-1],v=frames[j]
   const c=new T.Color(Math.floor(v.s/1.5)%2===0?red:ivory)
   for(const f of [prev,v]){
     const h=T.MathUtils.smoothstep(total-f.s,0,2.18)
     const corner=point(f,side*f.width)
     for(let k=0;k<N;k++){
       const [width,dy]=profile[k],d=side*width
       xyz.push(corner.x+f.dz*d,corner.y+dy*h,corner.z-f.dx*d)
       const v=k<5?c:new T.Color(k===5?wood:navy)
       rgb.push(...v.toArray())
     }
   }
   for(let k=0;k<N-1;k++){
     const a=(j-1)*2*N+k,b=a+N
     if(side===1)idx.push(a,b,a+1,b,b+1,a+1);else idx.push(a,a+1,b,b,a+1,b+1)
   }
 }
 const geo=new T.BufferGeometry();geo.setIndex(idx)
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals()
 const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 m.castShadow=true;parent.add(m)
}
function piers(parent,start,end){
 const rig=new Block()
 for(let s=Math.ceil(start/6)*6;s<Math.min(total-4,end);s+=6){
   const f=frame(s)
   const feet=[]
   for(const side of [-1,1]){
     const p=point(f,(f.width-.34)*side)
     p.y=f.y+side*(f.width-.34)*f.bank-.32
     feet.push(p)
     rig.cyl(wood,p.x,(p.y-1.03)*.5,p.z,.218,p.y+.92)
     rig.cyl(0x334655,p.x,.237,p.z,.264,.804)
     rig.cyl(brass,p.x,.548,p.z,.282,.1)
     rig.cyl(0x513b44,p.x,p.y-.536,p.z,.247,.168)
     const next=frame(Math.min(s+6,total-.05))
     const q=point(next,(next.width-.34)*side)
     q.y=next.y+side*(next.width-.34)*next.bank-.32
     if(s<rampStart-2)rig.beam(0x90533d,p.clone().add(new T.Vector3(0,-.22,0)),q.clone().add(new T.Vector3(0,-.22,0)),.294)
     if(p.y>1.58){
       const a=p.clone(),b=q.clone()
       a.y=.37;b.y=.37
       rig.beam(0xb47250,a,q,.173);rig.beam(0xb47250,p,b,.173)
     }
   }
   rig.beam(0x884233,feet[0].add(new T.Vector3(0,-.263,0)),feet[1].add(new T.Vector3(0,-.263,0)),.319)
 }
 if(rig.i.length)rig.finish(parent,false)
}
function tube(parent,path,radius,color){
 const geometry=new T.TubeGeometry(new T.CatmullRomCurve3(path),Math.max(10,path.length*2),radius,8,false)
 return solid(parent,color,0,0,0,1,1,1,geometry)
}
function rails(parent,base,start,end,side){
 const path=[],below=[]
 for(let i=0;i<=48;i++){
   const u=i/48,f=frame(start+(end-start)*u)
   const pos=point(f,side*(f.width-.24),.345+Math.sin(pi*u)*.386)
   path.push(pos);below.push(pos.clone().add(new T.Vector3(0,-.134,0)))
   if(i%6===0){
     const floor=point(f,side*(f.width-.24))
     base.beam(navy,floor,pos,.054);base.cyl(brass,floor.x,floor.y+.028,floor.z,.127,.057)
     base.ball(0xffdc84,pos.x,pos.y,pos.z,.085)
   }
 }
 tube(parent,path,.071,side>0?0x3ffffa:0xff5b89)
 const spine=group(parent);tube(spine,below,.043,navy);batch(spine)
 return new T.CatmullRomCurve3(path)
}
function lantern(){
 const g=new T.Group()
 cylinder(g,ivory,0,1.52,0,.063,.095,3.29,8)
 for(const y of [.19,.396,2.455,2.713,3.17])cylinder(g,brass,0,y,0,.111,.111,.093,10)
 const a=[[0,2.68,0],[0,3.22,0],[.176,3.52,0],[.48,3.536,0],[.658,3.36,0],[.663,3.17,0]]
 tube(g,a.map(v=>new T.Vector3(...v)),.038,navy)
 ring(g,brass,.233,3.138,0,.194,.027,18)
 cylinder(g,navy,.663,3.126,0,.052,.239,.159,8)
 cylinder(g,0xffd884,.663,2.89,0,.169,.134,.329,8)
 cylinder(g,navy,.663,2.678,0,.193,.088,.114,8)
 for(const x of [-.126,.126])bar(g,[.663+x,2.73,.092],[.663+x,3.057,.112],.014,navy)
 solid(g,brass,.663,2.578,0,.063,.105,.063)
 ring(g,ivory,0,1.032,.13,.305,.083,22)
 for(let i=0;i<4;i++)solid(g,red,0,1.032,.13,1,1,1,new T.TorusGeometry(.305,.085,6,6,.61)).rotation.z=i*pi/2+.15
 return batch(g)
}
function arch(parent,distance,index){
 const f=frame(distance),h=f.s<780?6.82:4.88,w=f.width+.31
 const g=group(parent,f.x,f.y,f.z)
 g.rotation.y=Math.atan2(f.dx,f.dz)
 const trellis=new Block(),rng=random(2635+index)
 for(const d of [-1,1]){
   for(const z of [-.64,.64]){
     const x=d*w
     trellis.box(ivory,x,h*.5-.211,z,.24,h+.422,.24)
     for(const y of [.16,.78,h-.83,h-.19])trellis.box(y===.78?sea:red,x,y,z,.29,.149,.292)
     trellis.box(brass,x,.429,z,.304,.096,.302)
     trellis.beam(wood,new T.Vector3(x,h-1.72,z),new T.Vector3(d*(w-1.568),h,z),.209)
     trellis.box(0xc47e46,0,h,z,2*w+1.456,.304,.18)
   }
   for(let k=0;k<8;k++)bloom(trellis,rng,d*(w+.08*Math.sin(k)),h-k*.486,.642,.581,index%3,9)
 }
 for(let i=-7;i<=7;i++){
   const x=i*w/7
   trellis.box(0xffe8c7,x,h+.202,0,.164,.152,2.197)
   bloom(trellis,rng,x,h+.222,.61,.84,(index+2)%3,10)
   if(i%3===0&&Math.abs(x)>2.19)for(let k=0;k<5;k++){
     trellis.ball([0xd99cfb,0xff94b5,0xffb04a][index%3],x,h-.138-k*.109,.785,.143-.018*k,.152,.126)
   }
 }
 trellis.finish(g)
 const sign=canvasMap(1024,192,(c,width,height)=>{
   c.fillStyle='#163950';c.fillRect(0,0,width,height)
   c.lineWidth=6;c.strokeStyle='#ffc26b';c.strokeRect(12,12,width-24,height-24)
   c.fillStyle='#fff2d7';c.font='italic 1000 90px system-ui';c.textAlign='center';c.textBaseline='middle'
   c.fillText(index===6?'SUMMER BEACH':'STAR-CAT BAYLINE',512,99)
 })
 for(const d of [-1,1]){
   const board=new T.Mesh(new T.PlaneGeometry(4.41,.833),new T.MeshBasicMaterial({map:sign}))
   board.position.set(0,h-.146,d*.828);board.rotation.y=d>0?0:pi;g.add(board)
 }
 return g
}
function cafe(parent,distance,side){
 const f=frame(distance),p=point(f,side*(f.width+2.46))
 const g=group(parent,p.x,p.y-.087,p.z)
 g.rotation.y=Math.atan2(f.dx,f.dz)+(side>0?0:pi)
 const b=new Block()
 b.box(wood,0,-.251,0,4.891,.391,7.45)
 for(let k=-9;k<=9;k++)b.box(k%2?0xf7d49c:0xd99461,0,-.041,k*.386,4.81,.078,.378)
 for(const z of [-3.47,3.47]){
   b.cyl(wood,2.25,-p.y*.5,z,.141,p.y+.72)
   b.beam(wood,new T.Vector3(-2.24,-1.96,z),new T.Vector3(2.26,-.39,z),.168)
   b.box(ivory,0,.893,z,4.81,.09,.089)
   for(const x of [-2,0,2.26])b.cyl(brass,x,.476,z,.059,.935)
 }
 b.box(ivory,2.26,.891,0,.093,.085,7.02)
 for(let j=-1;j<=1;j++){
   const z=j*2.24,x=.19
   b.cyl(wood,x,.452,z,.054,.924);b.cyl(0xede5ca,x,.873,z,.61,.098)
   b.cyl(ivory,x,1.58,z,.028,3.13)
   const c=j===0?red:sea
   for(let i=0;i<12;i++)b.add(new T.CylinderGeometry(.062,1,.494,3,1,false,i*tau/12,tau/12),i%2?ivory:c,x,2.444,z)
   for(const sign of [-1,1]){
     b.box(c,sign*.88,.539,z,.49,.081,.472)
     b.box(c,sign*1.108,.784,z,.086,.494,.473)
     for(const sz of [-1,1])b.cyl(wood,sign*.863,.273,z+sz*.157,.038,.552)
   }
 }
 const rand=random(526)
 for(let i=-3;i<=3;i++)bloom(b,rand,2.18,.854,i*.971,.92,1,10)
 b.finish(g)
}
function blossomShower(scene,arches){
 const rng=random(5766),n=48
 const leaves=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshLambertMaterial({color:0xffbdc5}),n)
 const tmp=new T.Object3D(),data=Array.from({length:n},()=>[rng(),rng(),rng(),rng()])
 leaves.frustumCulled=false;scene.add(leaves)
 let born=-10,origin
 return (t,p)=>{
   if(t<born)born=-10
   if(p.wood&&p.s!=null){
     const site=arches.find(s=>Math.abs(p.s-s)<1.7)
     if(site!==undefined&&t-born>1.47){origin=frame(site);born=t}
   }
   const dt=t-born
   leaves.visible=dt>=0&&dt<1.92&&!!origin
   if(!leaves.visible)return
   for(let j=0;j<n;j++){
     const [a,b,c,d]=data[j],age=Math.max(0,dt-a*.45)
     const pos=point(origin,(b-.5)*6.5+.62*Math.cos(age*3.9+c*6),4.32-c*.881-age*(1.1+c)-.754*age*age)
     pos.x+=origin.dx*age*(1.2+d*2.8);pos.z+=origin.dz*age*(1.2+d*2.8)
     tmp.position.copy(pos);tmp.rotation.set(4*age+b,5.21*age+c,d+age*4)
     tmp.scale.set(.046,.011,.071).multiplyScalar(Math.min(1,Math.max(0,pos.y-origin.y)*2.61))
     tmp.updateMatrix();leaves.setMatrixAt(j,tmp.matrix)
   }
   leaves.instanceMatrix.needsUpdate=true
 }
}
export function skatePark(scene){
 const root=group(scene),car=uniform(new T.Vector4()),mat=new T.MeshStandardNodeMaterial({roughness:.85})
 mat.colorNode=texture(getBoardwalkPlankTexture()).rgb.mul(deckShade(positionWorld,car)).mul(.786)
 const sections=[],coasts=islands(root)
 for(let i=0;i<samples.length-1;){
   const j=Math.min(samples.length-1,i+112),frames=samples.slice(i,j+1),g=group(root)
   pavement(g,frames,mat)
   for(const dir of [-1,1])shoulder(g,frames,dir)
   piers(g,frames[0].s,frames.at(-1).s)
   sections.push({g,start:frames[0].s,end:frames.at(-1).s})
   i=j
 }
 const dates=[54,238,440,668,796,824.16,830.36,834.32]
 const pergolas=dates.map((s,i)=>arch(root,s,i)),petals=blossomShower(root,dates)
 for(const [s,d] of [[92,1],[338,-1],[510,1],[739,-1],[800,1],[816,-1],[838,-1]])cafe(root,s,d)
 const base=new Block(),lit=group(root),curves=[]
 const crestMat=new T.MeshStandardNodeMaterial({roughness:.73})
 crestMat.colorNode=texture(createStarCatMedallionTexture()).rgb.mul(deckShade(positionWorld,car)).mul(.769)
 const compass=new T.Mesh(new T.CircleGeometry(3.04,80),crestMat)
 compass.rotation.x=-pi/2;compass.position.copy(point(frame(841),0,.009))
 compass.receiveShadow=true;root.add(compass)
 for(const x of [844.76,845.59,846.42])for(const sign of [-1,1]){
   const f=frame(x),a=point(f,sign*.24,.017),b=point(frame(x-.57),sign*1.618,.017)
   base.box(x===845.59?sea:ivory,(a.x+b.x)/2,a.y,(a.z+b.z)/2,.213,.018,1.488,0,.389*sign)
 }
 for(const [s,e,d] of [[165,217,1],[311,347,-1],[503,541,1],[633,697,-1],[781,808,-1],[807,829,1],[831.95,849,1],[831.95,849,-1]]){
   curves.push(rails(lit,base,s,e,d))
 }
 base.finish(root,false)
 const tubes=batch(lit,true)
 tubes.material.color.setScalar(1.89)
 const beads=new T.InstancedMesh(new T.SphereGeometry(.095,8,6),new T.MeshBasicMaterial({color:new T.Color(2.4,2.32,1.74)}),curves.length*5)
 const obj=new T.Object3D()
 beads.frustumCulled=false;root.add(beads)
 const model=lantern(),sites=[]
 for(let s=8;s<total-2;s+=s<766?18:7.2){
   const f=frame(s)
   if(dates.some(d=>Math.abs(s-d)<2.21))continue
   for(const sign of [-1,1]){
     if(sign<0&&s>826)continue
     const pt=point(f,sign*(f.width+.215))
     obj.position.copy(pt);obj.rotation.set(0,Math.atan2(f.dx,f.dz)+(sign<0?pi:0),0)
     obj.updateMatrix();sites.push(obj.matrix.clone())
   }
 }
 const lamps=new T.InstancedMesh(model.geometry,model.material,sites.length)
 sites.forEach((m,i)=>lamps.setMatrixAt(i,m));root.add(lamps)
 const cliff=new Block(),rand=random(246)
 const first=frame(0)
 cliff.ball(0x82594b,first.x,first.y-12.57,first.z-9,20.1,12.45,20.56)
 cliff.ball(0x78a047,first.x,first.y-2.471,first.z-9,19.521,2.49,18.955)
 for(let k=0;k<16;k++)tree(cliff,rand,first.x+(rand()-.5)*23,first.y-1,first.z-8-rand()*9,4+rand()*3)
 for(let k=-10;k<=10;k++){
   cliff.cyl(ivory,first.x+k*1.057,first.y+.558,first.z,.058,1.131)
   cliff.ball(brass,first.x+k*1.057,first.y+1.17,first.z,.083)
 }
 for(const h of [.384,.948])cliff.box(wood,first.x,first.y+h,first.z,21.4,.089,.087)
 cliff.finish(root,false)
 return (t,p,camera)=>{
   car.value.set(p.x,p.z,Math.cos(p.yaw),Math.sin(p.yaw))
   const station=p.s??total
   coasts(station)
   for(const {g,start,end} of sections)g.visible=station+227>=start&&station-227<=end
   for(const [i,g] of pergolas.entries()){
     const dx=camera.position.x-g.position.x,dz=camera.position.z-g.position.z
     g.visible=Math.abs(station-dates[i])<164&&(camera.position.y>10||Math.hypot(dx,dz)>1.58||camera.position.y<g.position.y+3.62)
   }
   curves.forEach((curve,k)=>{
     for(let i=0;i<5;i++){
       const pos=curve.getPoint((i*.2+t*.265)%1)
       obj.position.copy(pos);obj.updateMatrix();beads.setMatrixAt(k*5+i,obj.matrix)
     }
   })
   beads.instanceMatrix.needsUpdate=true
   petals(t,p)
 }
}

// B22's sandstone coves and tiled seaside cottages mark the long bends.
function islands(parent){
 const rng=random(6293),rock=new T.IcosahedronGeometry(1,1)
 const cap=new T.CylinderGeometry(.82,1,1,10)
 const groups=[]
 for(const [i,[s,side,offset]] of [[45,-1,37],[99,1,39],[150,-1,29],[216,1,38],[260,-1,35],[322,1,24],[405,-1,42],[457,1,37],[527,-1,32],[591,1,27],[657,-1,39],[692,1,31],[737,-1,31],[751,1,39]].entries()){
   const f=frame(s),p=point(f,offset*side)
   const island=group(parent,p.x,0,p.z),b=new Block()
   island.rotation.y=Math.atan2(-f.dz*side,f.dx*side)
   if(i%4===1){
     if(s>730){
       island.rotation.y=-.31;island.scale.setScalar(.586)
       island.position.z+=6.6;island.position.x+=4
     }
     for(const d of [-1,1]){
       for(let k=0;k<3;k++)b.add(cap,[0x9f6452,0xc38657,0xedb873][k],d*6.35,1.57+3.4*k,0,3.88-k*.32,4.36,3.766-k*.31,0,rng(),.034*d)
       for(let j=0;j<5;j++)b.add(rock,0xd59d6d,d*6.35+3.72*Math.sin(j*1.33),.287,3.72*Math.cos(j*1.33),1.579,1.75,1.62,.373,j)
     }
     b.add(new T.TorusGeometry(6.35,2.79,9,24,pi),0xde9a63,0,9.2,0)
     b.ball(0x67a24a,0,17.1,0,5.83,1.658,2.385)
     for(let j=0;j<36;j++){
       const a=rng()*pi
       const x=Math.cos(a)*7.94,y=9.71+Math.sin(a)*7.55
       b.add(rock,j%3?0xbf865f:0x966352,x,y,-.423,.99,.987,1.814,0,a)
       if(j%2===0)b.ball(j%4?0x608948:0x788e42,x,y+.633,1.4,1.08,.827,.976)
     }
     for(let k=-1;k<=1;k++)tree(b,rng,k*2.296,18.18,0,2.57+rng()*1.7,true,true)
   }else{
     const r=9.2+3.5*rng()
     b.ball(0xffc984,0,-.976,0,r+4,2.197,r+3.5)
     b.add(cap,0xbd7756,0,1.17,0,r,5.728,r*.89)
     b.ball(0x83b84e,0,3.621,0,r*.904,1.721,r*.835)
     for(let j=0;j<13;j++){
       const a=tau*rng()
       b.add(rock,j%2?0xca8858:0x9a6556,(r+1.16)*Math.sin(a),.486,(r+.79)*Math.cos(a),1.36,1.36+rng()*1.71,1.46,.221,a)
     }
     for(const d of [-1,1]){
       const x=d*2.96,z=d*1.34,c=[0x238f9c,0xe75e3f,0x3a75ad,0xffae46][(i+d+1)%4]
       b.box(0xc88558,x,4.6,z,4.83,1.474,4.31)
       b.box(0xffeacc,x,6.739,z,4.45,3.092,3.9)
       for(const k of [-1,1]){
         b.box(c,x+k*1.243,8.68,z,2.892,.234,4.638,0,0,-k*.421)
         b.box(0x294967,x+k*1.342,6.93,z+1.998,.697,1.185,.145)
         b.box(0xffb977,x+k*1.342,6.263,z+2.111,.978,.176,.356)
       }
       b.box(c,x,8.373,z,4.45,.287,3.942)
       b.box(0xffedd1,x+.975,8.979,z-.86,.637,1.875,.684)
       b.box(wood,x,6.191,z+1.987,1.134,1.925,.269)
     }
     for(let j=0;j<10;j++)tree(b,rng,.657*r*Math.cos(j*.629),3.83,.65*r*Math.sin(j*.629),2.788+rng()*3.583,j%3===0,true)
   }
   b.finish(island,false);groups.push({island,s})
 }
 return station=>{for(const {island,s} of groups)island.visible=Math.abs(s-station)<219}
}
