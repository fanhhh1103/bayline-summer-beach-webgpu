import * as T from 'three'
import {texture,vec2} from 'three/tsl'
export function light(renderer,scene){
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const sun=new T.DirectionalLight(0xfff3dc,2.73)
 sun.position.set(-21,38,-16)
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,1536)
 if(renderer.samples===0){
   // Four hardware-filtered depth taps leave room for the page compositor.
   sun.shadow.filterNode=({depthTexture,shadowCoord})=>{
     const test=(x,y)=>texture(depthTexture,shadowCoord.xy.add(vec2(x/2048,y/1536))).compare(shadowCoord.z)
     return test(-.83,-.38).add(test(.38,-.83)).add(test(.83,.38)).add(test(-.38,.83)).mul(.25)
   }
 }
 Object.assign(sun.shadow.camera,{near:2,far:106,left:-32,right:32,top:24,bottom:-21})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.018
 sun.shadow.bias=-.0002
 sun.shadow.radius=2;sun.shadow.intensity=.82
 const bounce=new T.HemisphereLight(0xd7f2ff,0xffe3bf,1.79)
 const fill=new T.DirectionalLight(0xc4ddff,1.35)
 fill.position.set(4,6.6,5)
 scene.add(sun,fill,bounce)
 scene.fog=new T.FogExp2(0xbce8ff,.00341)
 return sun
}
