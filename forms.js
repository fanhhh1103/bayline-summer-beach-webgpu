import * as T from 'three'
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js'
export const V=T.Vector3,pi=Math.PI,tau=2*pi
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,14,10),small=new T.SphereGeometry(1,9,6)
const materials=new Map()
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
export function solid(parent,c,x,y,z,rx,ry,rz,geometry=ball){
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.84}))
 const o=new T.Mesh(geometry===ball&&Math.max(rx,ry,rz)<.046?small:geometry,materials.get(c))
 o.position.set(x,y,z);o.scale.set(rx,ry,rz);parent.add(o);return o
}
export const box=(g,c,x,y,z,w,h,d)=>solid(g,c,x,y,z,w,h,d,cube)
export const cylinder=(g,c,x,y,z,top,base,h,n=24)=>solid(g,c,x,y,z,1,1,1,new T.CylinderGeometry(top,base,h,n))
export function bar(g,a,b,r,c,r2=r,n=10){
 const from=new V(...a),to=new V(...b)
 const m=cylinder(g,c,...from.clone().lerp(to,.5).toArray(),r2,r,from.distanceTo(to),n)
 m.quaternion.setFromUnitVectors(new V(0,1,0),to.sub(from).normalize())
 return m
}
export function ring(g,c,x,y,z,r,t,n=48){
 return solid(g,c,x,y,z,1,1,1,new T.TorusGeometry(r,t,6,n))
}
// Batch only opaque, rigid meshes. Moving children stay in their local frames.
export function batch(parent,lit=false){
 const list=parent.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&!o.material.map&&!o.material.isNodeMaterial&&!o.material.vertexColors&&!o.material.transparent)
 if(!list.length)return
 const parts=list.map(o=>{
   o.updateMatrix()
   const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   geo.deleteAttribute('uv');geo.applyMatrix4(o.matrix)
   const cols=new Float32Array(geo.attributes.position.count*3)
   for(let i=0;i<cols.length;i+=3)o.material.color.toArray(cols,i)
   geo.setAttribute('color',new T.BufferAttribute(cols,3))
   return geo
 })
 parent.remove(...list)
 const mat=lit?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.84})
 const combined=new T.Mesh(mergeGeometries(parts),mat)
 combined.castShadow=!lit;parent.add(combined)
 return combined
}
