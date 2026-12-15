import * as T from 'three'
import {gate,lane,sandContact} from './bayline.js'
export const wheels=[[-.47,-.77,.177],[.83,-.39,.127],[-.47,.84,.165]]
// Two 96 × 44 m strips share half a metre, including both sides of the derivative stencil.
const sx=32,sz=1024/44
export const strip=95.5
export function makeTracks(renderer){
  const texture=new T.StorageTexture(3072,2048)
  texture.generateMipmaps=false;renderer.initTexture(texture)
  const device=renderer.backend.device
  const map=renderer.backend.get(texture).texture
  const state=device.createBuffer({size:3072*2048*4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST})
  const params=device.createBuffer({size:256*4096,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
  const layout=device.createBindGroupLayout({entries:[
    {binding:0,visibility:4,buffer:{type:'uniform',hasDynamicOffset:true}},
    {binding:1,visibility:4,buffer:{type:'storage'}},
    {binding:2,visibility:4,storageTexture:{format:'rgba8unorm'}}]})
  const group=device.createBindGroup({layout,entries:[
    {binding:0,resource:{buffer:params,size:48}},{binding:1,resource:{buffer:state}},{binding:2,resource:map.createView({mipLevelCount:1})}]})
  const pipeline=device.createComputePipeline({layout:device.createPipelineLayout({bindGroupLayouts:[layout]}),compute:{entryPoint:'press',module:device.createShaderModule({code:`
struct Patch {ab:vec4f, data:vec4f, origin:vec4f}
@group(0) @binding(0) var<uniform> foot:Patch;
@group(0) @binding(1) var<storage, read_write> field:array<u32>;
@group(0) @binding(2) var outputMap:texture_storage_2d<rgba8unorm,write>;
@compute @workgroup_size(8,8)
fn press(@builtin(global_invocation_id) id:vec3u){
 let xy=vec2i(id.xy)+vec2i(foot.origin.xy);
 if(any(xy<vec2i(0))||any(xy>=vec2i(3072,1024))){return;}
 let tile=foot.origin.z;
 let dst=xy+vec2i(0,i32(tile)*1024);
 let p=(vec2f(xy)+.5)*vec2f(.03125,.04296875)-vec2f(24.-tile*${strip},14.);
 if(p.x<${gate}&&abs(p.y-(${lane}))<3.55){return;}
 let a=foot.ab.xy; let d=foot.ab.zw-a;
 let t=clamp(dot(p-a,d)/max(dot(d,d),.00000001),0.,1.);
 let diff=p-a-t*d;
 let noise=fract(52.982*fract(dot(floor(p*50.),vec2f(.06711,.005837))));
 let r=length(diff)/foot.data.x+(noise-.5)*.026;
 if(r>2.45){return;}
 let distance=foot.data.y+length(d)*t;
 let chevron=abs(fract(distance*5.01-r*.361)-.5);
 let lug=smoothstep(.191,.309,chevron)*smoothstep(.041,.129,r)*(1.-smoothstep(.84,1.1,r));
 let groove=(1.-smoothstep(.48,1.48,r))*(.757+.243*lug)*foot.data.z;
 let ridge=exp(-pow(abs(r-1.57)*1.92,2.))*(.927+.073*noise);
 let i=u32(dst.y*3072+dst.x);
 let prev=unpack4x8unorm(field[i]);
 let cut=max(prev.x,groove);
 let rim=max(prev.y,ridge);
 let result=vec4f(cut,rim,select(prev.z,lug,groove>prev.x),max(prev.w,1.-smoothstep(1.,2.25,r)));
 field[i]=pack4x8unorm(result);
 // Attenuate a crossed ridge once per output sample, never once per frame.
 textureStore(outputMap,dst,vec4f(cut,rim*(1.-smoothstep(0.,.62,cut)),result.zw));
}`})}})
  const data=new Float32Array(4096*64)
  let pass,cmd,count=0,prev
  function reset(){
    const encoder=device.createCommandEncoder()
    encoder.clearBuffer(state)
    encoder.copyBufferToTexture({buffer:state,bytesPerRow:3072*4},{texture:map},[3072,2048])
    device.queue.submit([encoder.finish()])
    prev=null
  }
  function flush(){
    if(!count)return
    pass.end()
    device.queue.writeBuffer(params,0,data,0,count*64)
    device.queue.submit([cmd.finish()]);count=0
  }
  function stamp(p){
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    const now=wheels.map(([x,z])=>[p.x+c*x+s*z,p.z+c*z-s*x,0])
    if(prev)now.forEach(([x,z],i)=>{
      let [a,b,dist]=prev[i]
      const radius=wheels[i][2]*(1+Math.min(.26,Math.abs(p.slip)*.39)),was=sandContact(a,b),is=sandContact(x,z)
      if(!was&&!is)return
      if(was!==is){
        const v=x===a?z:b+(z-b)*Math.max(0,Math.min(1,(gate-a)/(x-a)))
        if(is){a=gate;b=v}else{x=gate;z=v}
      }
      const len=Math.hypot(x-a,z-b)
      now[i][2]=dist+len
      if(len<.0001)return
      const pad=radius*2.5
      for(let tile=0;tile<2;tile++){
        const start=tile*strip-24
        if(Math.min(x,a)>start+96+pad||Math.max(x,a)<start-pad)continue
        if(count===4096)flush()
        if(!count){cmd=device.createCommandEncoder();pass=cmd.beginComputePass();pass.setPipeline(pipeline)}
        data.set([a,b,x,z,radius,dist,i===2?.86:1,0,Math.floor((Math.min(x,a)-start-pad)*sx),Math.floor((Math.min(z,b)+14-pad)*sz),tile,0],count*64)
        pass.setBindGroup(0,group,[count++*256])
        pass.dispatchWorkgroups(Math.ceil((Math.abs(x-a)+2*pad)*sx/8)+1,Math.ceil((Math.abs(z-b)+2*pad)*sz/8)+1)
      }
    })
    prev=now
  }
  return {texture,stamp,flush,reset}
}
