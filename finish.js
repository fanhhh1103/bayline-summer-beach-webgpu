import * as T from 'three'
import {uniform,uv,vec2,texture,wgslFn,output,positionView,mrt} from 'three/tsl'

// B57's thresholded bloom and highlight roll-off, in linear HDR. The first
// horizontal pass downsamples by two. The vertical pass keeps that resolution.
const threshold=wgslFn(`fn bright(c:vec3f)->vec3f{
 let y=dot(c,vec3f(.24,.66,.1));
 return min(c,vec3f(5.))*smoothstep(.886,1.87,y);
}`)
const finish=wgslFn(`fn grade(a:vec3f,b:vec3f,st:vec2f)->vec3f{
 let fringe=dot(st-.5,st-.5);
 let scene=a+.109*b;
 let y=dot(scene,vec3f(.232,.69,.078));
 var c=mix(vec3f(y),scene,1.056);
 c=max(vec3f(.002),c*1.027-.009+vec3f(.003,.003,.009)*(1.-smoothstep(.011,.31,y)));
 let knee=.652;
 c=min(c,vec3f(knee))+(1.-knee)*(1.-exp(-max(c-knee,vec3f(0.))/(1.-knee)));
 return c*(1.-.18*fringe*fringe-.036*fringe);
}`)
function quad(colorNode){
 const m=new T.MeshBasicNodeMaterial({depthTest:false,depthWrite:false,fog:false})
 m.colorNode=colorNode
 return new T.QuadMesh(m)
}
export function finalPass(renderer,scene,camera){
 const buffer=(depthBuffer,samples=0)=>new T.RenderTarget(1,1,{type:T.HalfFloatType,depthBuffer,samples})
 const color=new T.RenderTarget(1,1,{type:T.HalfFloatType,count:2,samples:renderer.samples}),reflection=buffer(true)
 color.texture.name='output'
 const coc=color.textures[1]
 coc.name='coc';coc.type=T.UnsignedByteType
 const layers=mrt({output,coc:positionView.z.negate().smoothstep(4.44,12.4)})
 const aperture=uniform(0)
 const ping=buffer(false),pong=buffer(false),pixel=uniform(new T.Vector2())
 const st=uv()
 const blur=(src,step,high)=>{
   function tap(offset){
     const col=texture(src.texture,st.add(step.mul(offset))).rgb
     return high?threshold(col):col
   }
   return tap(0).mul(.227027).add(tap(-1.384615).add(tap(1.384615)).mul(.316216)).add(tap(-3.23077).add(tap(3.23077)).mul(.07027))
 }
 const down=quad(blur(color,vec2(pixel.x,0),true)),up=quad(blur(ping,vec2(0,pixel.y),false))
 // In live mode use the same disc taps to soften subpixel edges of spokes and rigging.
 const base=texture(color.texture,st).rgb
 const edge=wgslFn(`fn antialias(c:vec3f)->f32 {
   let width=fwidth(dot(c,vec3f(.244,.667,.089)));
   return .177*smoothstep(.064,.351,width);
 }`)
 const blurRadius=texture(coc,st).r.mul(aperture)
 const radius=(renderer.samples===0?blurRadius.max(edge(base)):blurRadius).mul(pixel)
 let sharp=base.mul(.208)
 for(let i=0;i<6;i++){
   const theta=(i+.5)*Math.PI/3
   sharp=sharp.add(texture(color.texture,st.add(radius.mul(vec2(Math.cos(theta),Math.sin(theta))))).rgb.mul(.132))
 }
 const compose=quad(finish(sharp,texture(pong.texture,st).rgb,st))
 function size(){
   const {width:w,height:h}=renderer.domElement
   color.setSize(w,h)
   ping.setSize(Math.ceil(w*.5),Math.ceil(h*.5));pong.setSize(ping.width,ping.height)
   reflection.setSize(Math.ceil(w*.333),Math.ceil(h*.333))
   pixel.value.set(3.2/w,3.2/h)
 }
 size();addEventListener('resize',size)
 const mirror=new T.PerspectiveCamera(),target=new T.Vector3()
 mirror.layers.set(1)
 function render(){
   // Reflect the landscape and riders, excluding terrain and airborne grains.
   camera.getWorldDirection(target);target.y*=-1
   mirror.position.copy(camera.position);mirror.position.y*=-1
   mirror.lookAt(target.add(mirror.position))
   mirror.projectionMatrix.copy(camera.projectionMatrix)
   mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
   mirror.fov=camera.fov;mirror.aspect=camera.aspect;mirror.near=camera.near;mirror.far=camera.far
   renderer.setRenderTarget(reflection);renderer.render(scene,mirror)
   const focus=camera.position.distanceTo(camera.userData.aim)
   aperture.value=(1-T.MathUtils.smoothstep(focus,2.78,5.7))*.659
   renderer.setRenderTarget(color);renderer.setMRT(layers)
   renderer.render(scene,camera);renderer.setMRT(null)
   renderer.setRenderTarget(ping);down.render(renderer)
   renderer.setRenderTarget(pong);up.render(renderer)
   renderer.setRenderTarget(null);compose.render(renderer)
 }
 return {render,reflection:reflection.texture}
}
