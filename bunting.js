import * as T from 'three'
import {uv,positionLocal,uniform,wgslFn,attribute} from 'three/tsl'
import {V,Block,random} from './blocks.js'

// B59 sewn bunting. Only the free edge is lifted by the wind.
const wave=wgslFn(`fn liftFlag(p:vec3f,q:vec2f,t:f32)->vec3f{
 let a=t*3.4+p.x*1.26+p.z*.52-q.y*3.88;
 return p+vec3f(.041*sin(a*.78),.043+.051*cos(a+.87),.17+.092*sin(a))*q.y;
}`)
const cloth=wgslFn(`fn clothLight(p:vec3f,c:vec3f,q:vec2f,t:f32)->vec3f{
 let a=t*3.4+p.x*1.26+p.z*.52-q.y*3.88;
 let mid=abs(q.x)*(1.-q.y)+1.21*abs(q.y-.31);
 let edge=1.-smoothstep(.019,.038,abs(mid-.16));
 return mix(c*(.84+.2*cos(a+1.)+.12*q.x),vec3f(1.4,.89,.35),.91*edge);
}`)
export function bunting(scene,lines,bulb){
 const xyz=[],coords=[],rgb=[],indices=[],r=random(8534),wire=new Block()
 const colors=[0xe84830,0xffc441,0xfff1ca,0x119b9e,0xf27443,0xfff5d8,0x2587af]
 for(const [k,[a,b,sag,count,scale=1]] of lines.entries()){
   const point=u=>V(...a).lerp(V(...b),u).add(V(0,-4*u*(1-u)*sag,0))
   for(let i=0;i<count;i++){
     const p=point(i/count),end=point((i+1)/count)
     wire.beam(0x704432,p,end,.017)
     if(bulb&&i%2===1)bulb(p.x,p.y-.072,p.z,.053)
     const hue=new T.Color(colors[(i+2*k)%colors.length]),len=(.46+r()*.23)*scale,offset=xyz.length/3
     for(let j=0;j<=5;j++){
       const v=j/5
       for(const sign of [-1,1]){
         const o=point((i+.5+sign*.372*(1-.989*v))/count)
         xyz.push(o.x,o.y-v*len,o.z);coords.push(sign,v);rgb.push(hue.r,hue.g,hue.b)
       }
       if(j){const n=offset+j*2;indices.push(n-2,n,n-1,n-1,n,n+1)}
     }
   }
 }
 wire.finish(scene,false)
 const g=new T.BufferGeometry();g.setIndex(indices)
 for(const [name,array,sz] of [['position',xyz,3],['uv',coords,2],['dye',rgb,3]])g.setAttribute(name,new T.Float32BufferAttribute(array,sz))
 g.computeVertexNormals()
 const time=uniform(0),mat=new T.MeshBasicNodeMaterial({side:T.DoubleSide})
 mat.positionNode=wave(positionLocal,uv(),time)
 mat.colorNode=cloth(positionLocal,attribute('dye','vec3'),uv(),time)
 scene.add(new T.Mesh(g,mat))
 return t=>{time.value=t}
}
