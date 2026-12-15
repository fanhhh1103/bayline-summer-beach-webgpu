import * as T from 'three'
import {texture,uv,positionWorld,cameraPosition,wgslFn} from 'three/tsl'
import {random} from './blocks.js'
export const hash=wgslFn(`fn grain(p:vec2f)->f32 {
 let bits=bitcast<vec2u>(vec2i(p));
 var h=(bits.x*1597334677u)^(bits.y*3812015801u);
 h=(h^(h>>16u))*2246822519u;
 h=(h^(h>>13u))*3266489917u;
 return f32(h^(h>>16u))*(1./4294967296.);
}`)
export const noise=wgslFn(`fn noise2(p:vec2f)->f32{
 let i=floor(p);let f=fract(p);let u=f*f*(3.-2.*f);
 return mix(mix(grain(i),grain(i+vec2f(1.,0.)),u.x),mix(grain(i+vec2f(0.,1.)),grain(i+1.),u.x),u.y);
}`,[hash])
const fbm=wgslFn(`fn skyFbm(p:vec2f)->f32{
 return .54*noise2(p)+.27*noise2(p*2.07)+.13*noise2(p*4.21)+.06*noise2(p*8.37);
}`,[noise])
// High summer: cool Rayleigh gradient, fine cirrus and sunlit cloud banks.
const atmosphere=wgslFn(`fn summerSky(d:vec3f,t:f32)->vec3f{
 let sun=normalize(vec3f(-21.,38.,-16.));
 let cd=clamp(dot(d,sun),0.,1.);
 let h=max(d.y,0.);
 var col=mix(vec3f(.665,.94,1.22),vec3f(.037,.462,1.099),1.-exp(-h*8.8));
 col=mix(col,vec3f(.009,.126,.61),smoothstep(.085,.812,h));
 let q=d.xz/max(.031,d.y)*vec2f(.384,1.16)+vec2f(t*.007,0.);
 let curl=skyFbm(q*.87+vec2f(1.4,2.8));
 let wisp=skyFbm(q*1.22+vec2f(curl*.93,curl*.48));
 let cloud=smoothstep(.574,.796,wisp)*smoothstep(.064,.244,h);
 col=mix(col,vec3f(.86,1.12,1.34),cloud*.38);
 let disk=1.-smoothstep(.022,.0238,length(d-sun));
 return col+vec3f(1.05,1.02,.97)*(4.*disk+1.77*pow(cd,362.)+.36*pow(cd,24.));
}`,[fbm])
const clouds=wgslFn(`fn puff(texel:vec4f,d:vec3f,q:vec2f)->vec4f{
 let facing=clamp(dot(d,normalize(vec3f(-21.,38.,-16.))),0.,1.);
 let lum=clamp(dot(texel.rgb,vec3f(.42,.42,.16)),0.,1.);
 let v=smoothstep(.04,.91,q.y);
 let diffuse=.73*lum+.27*v;
 var c=mix(vec3f(.168,.396,.731),vec3f(.768,.938,1.21),smoothstep(.085,.741,diffuse));
 c=mix(c,vec3f(1.39,1.42,1.495),smoothstep(.568,.992,diffuse));
 c+=vec3f(.43,.461,.49)*(1.-texel.a)*v+vec3f(.61,.635,.675)*pow(facing,6.)*lum;
 let alpha=smoothstep(.036,.882,texel.a)*smoothstep(-.011,.037,d.y);
 return vec4f(c,alpha);
}`)
export function atmosphereSky(scene,art,time){
 const group=new T.Group();scene.add(group)
 const direction=positionWorld.sub(cameraPosition).normalize()
 const sky=new T.MeshBasicNodeMaterial({side:T.BackSide,depthWrite:false,fog:false})
 sky.colorNode=atmosphere(direction,time)
 const dome=new T.Mesh(new T.SphereGeometry(355,52,24),sky)
 group.add(dome);dome.renderOrder=20
 const rng=random(2580),billboards=[]
 // B59's four rendered cloud fields live at different elevations and radii.
 const maps=Array.from({length:4},(_,i)=>{
   const m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,fog:false})
   const c=clouds(texture(art['cloud'+(i+1)]),direction,uv())
   m.colorNode=c.rgb;m.opacityNode=c.a
   return m
 })
 for(let i=0;i<24;i++){
   const a=i*2.39996,depth=142+rng()*78,w=51+rng()*103,h=w*(.245+.188*rng())
   const full=i%4===0
   const puff=new T.Mesh(new T.PlaneGeometry(w,h),maps[i%4])
   const y=full?depth*(.16+.143*rng()):depth*(.058+.05*rng())
   puff.position.set(depth*Math.sin(a),y,depth*Math.cos(a))
   puff.lookAt(0,y,0);puff.renderOrder=4
   group.add(puff);billboards.push([puff,puff.position.x,a])
 }
 group.traverse(o=>o.layers.enable(1))
 return (t,camera)=>{
   group.position.copy(camera.position)
   for(const [o,x,a] of billboards)o.position.x=x+Math.sin(t*.021+a)*3.26
 }
}
