import * as T from 'three'
import {random} from './blocks.js'
import {pierX} from './bayline.js'
import {pi,tau} from './forms.js'

// Broken arcs and raised radial ribs keep the shells legible just above the sand.
function shell(star){
 const xyz=[],idx=[],color=[]
 const rings=5,N=star?45:36
 for(let j=0;j<=rings;j++){
   const u=j/rings
   for(let i=0;i<=N;i++){
     const a=i/N*tau,t=star?a:(i/N-.5)*2.137
     const rib=star?(1+Math.cos(5*a))*.5:(1+Math.cos(12*a))*.5
     const r=star?(.372+.63*rib**2.18)*u:(.82+.173*Math.cos(t*1.98)+.048*rib)*u
     const h=star?.18*(1-u)+.133*rib*Math.sin(pi*u):.26*Math.sin(pi*u)+.05*u*rib
     xyz.push(r*Math.sin(t),h+.015,r*Math.cos(t)-(star?0:.51))
     const glow=.693+.207*rib+.142*u
     color.push(glow,glow*.95,glow*.844)
     const k=j*(N+1)+i
     if(i&&j)idx.push(k-N-2,k-1,k,k-N-2,k,k-N-1)
   }
 }
 const g=new T.BufferGeometry()
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.computeVertexNormals();return g
}
export function shore(scene){
 const rng=random(94983),pebbles=[]
 const nodes=[[],[]]
 const mask=document.createElement('canvas')
 mask.width=3072;mask.height=1024
 const ctx=mask.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,mask.width,mask.height)
 const occlude=(x,z,w,h,strength=.52)=>{
   ctx.save();ctx.translate((x+24)*16,(34-z)*16);ctx.scale(w*16,h*16)
   const g=ctx.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,'rgba(0,0,0,'+strength+')');g.addColorStop(1,'#0000')
   ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 const scatter=(x,z,s,k)=>{
   if(k===0)nodes[0].push([x,z,s])
   else if(k===1)nodes[1].push([x,z,s])
   else pebbles.push([x,z,s])
   occlude(x+.27*s,z+.29*s,s*1.18,s*1.14,.59)
 }
 for(let j=0;j<179;j++){
   const x=-22+185*rng(),z=-9.46+.464*Math.sin(.361*x)+(rng()-.5)*1.256
   scatter(x,z,.038+.11*rng(),j%7?0:1)
   for(let k=0;k<5;k++)scatter(x+rng()*.642,z+rng()*.329,.011+rng()*.037,2)
 }
 for(let j=0;j<68;j++){
   const x=(j%2?-1:1)*(17.49+rng()*4.67),z=-5.68+rng()*19.13
   scatter(x,z,.038+rng()*.124,j%5?0:1)
   for(let k=0;k<4;k++)scatter(x+rng()*.7,z+rng()*.33,.013+rng()*.032,2)
 }
 for(const p of [[8.82,-5.947,.066,0],[9.807,-5.998,.083,1],[10.861,-7.554,.121,1],[10.1,-7.42,.094,0],[11.601,-5.006,.093,0],[12.84,-4.663,.14,1],[13.01,-4.76,.073,0],[16.489,-1.86,.134,1],[14.703,6.903,.068,0],[16.68,5.941,.102,0],[-2.6,9.66,.188,1],[-18.81,-5.57,.147,1],[-15.31,-7.61,.099,0],[-9.71,-8.46,.093,0],[-8.64,-8.33,.126,1],[-3.96,-8.51,.086,0],[-1.39,-8.39,.111,1],[1.57,-8.56,.074,0]])scatter(...p)
 const shade=new T.MeshStandardMaterial({roughness:.87,side:T.DoubleSide,vertexColors:true})
 const build=(geo,mat,places,palette,rock=false)=>{
   const set=new T.InstancedMesh(geo,mat,places.length),marker=new T.Object3D()
   places.forEach(([x,z,k],j)=>{
     marker.position.set(x,rock?.003:.006,z)
     marker.rotation.set((rng()-.5)*.139,rng()*tau,(rng()-.5)*.166)
     marker.scale.set(k,k*(rock?.69:1.095),k*(.846+.34*rng()));marker.updateMatrix()
     set.setMatrixAt(j,marker.matrix);set.setColorAt(j,new T.Color(palette[j%palette.length]))
   })
   set.castShadow=true;scene.add(set)
 }
 build(shell(false),shade,nodes[0],[0xfff0d6,0xffb895,0xe9dfc5,0xc68263])
 build(shell(true),shade,nodes[1],[0xea693b,0xf88032,0xdf553e])
 build(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.87}),pebbles,[0x945849,0xd9b292,0xe3ab7b,0x9f7a5e],true)
 for(let j=0;j<15;j++)occlude(pierX+1.75+j*1.51,-13.45,.47,.51,.63)
 for(let j=0;j<8;j++)occlude(pierX+4+j*2.38,-15.13,3.24,3.04,.57)
 for(const p of [[pierX+21.81,-9.38,2.07,3.41],[165.81,-3.26,1.81,.717],[166,1.35,1.52,1.85],[-24.61,4.35,2.97,3.11],[-8.56,-3.78,.53,1.338],[-24.46,11.57,1.84,1.46],[pierX+38.41,-15.3,2.41,1.07],[pierX-4.4,-24.82,4.387,2.405]])occlude(...p)
 const tex=new T.CanvasTexture(mask)
 return tex
}
