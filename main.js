import * as T from 'three'
import {makeTracks} from './tracks.js'
import {drive,duration} from './path.js'
import {freeStart,advance} from './driving.js'
import {beach} from './beach.js'
import {actors} from './actors.js'
import {shoot} from './camera.js'
import {bayLife} from './baylife.js'
import {skatePark} from './skate.js'
import {park} from './park.js'
import {toys} from './toys.js'
import {light} from './light.js'
import {loadArt} from './assets.js'
import {finalPass} from './finish.js'
import {controls} from './controls.js'

export async function start(fail){
 const capture=new URLSearchParams(location.search).has('capture')
 Trial.step(10,'正在连接 WebGPU 显卡…');await Trial.paint();
 const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})
 if(!adapter||adapter.info?.isFallbackAdapter)throw Error('未找到硬件 WebGPU。请先在新版 Chrome 启用硬件加速并重启浏览器。')
 const device=await adapter.requestDevice()
 const renderer=new T.WebGPURenderer({antialias:capture,alpha:false,device})
 await renderer.init()
 if(!renderer.backend.isWebGPUBackend)throw Error('当前浏览器未启用硬件 WebGPU，请切换到新版 Chrome。')
 let stopped=false
 device.addEventListener('uncapturederror',e=>{
   console.error(e.error.message);stopped=true;fail('图形渲染遇到错误，请刷新重试。')
 })
 device.lost.then(info=>{if(info.reason!=='destroyed'){stopped=true;fail('显卡连接中断，请刷新后重试。')}})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,16/9,.025,520)
 const size=()=>{
   renderer.setPixelRatio(Math.min(window.devicePixelRatio,Math.sqrt(2073600/(innerWidth*innerHeight)),2))
   renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 }
 size();addEventListener('resize',size)
 renderer.domElement.style.visibility="hidden"
 document.body.prepend(renderer.domElement)
 Trial.step(15,'正在准备海风和光照…');await Trial.paint();
 const key=light(renderer,scene)
 const tracks=makeTracks(renderer),fx=finalPass(renderer,scene,camera)
 const art=await loadArt()
 Trial.step(43,'正在加载码头和船只…')
 await Trial.paint()
 const visit=await park(scene,art)
 Trial.step(64,'正在搭建滑板公园…')
 await Trial.paint()
 const skate=skatePark(scene),live=bayLife(scene)
 scene.add(key.target)
 scene.traverse(o=>o.layers.enable(1))
 Trial.step(67,'正在加载大肥鱼和哈基米…');await Trial.paint();
 const environment=beach(scene,tracks.texture,key,art,fx.reflection),bike=await actors(scene)
 let hud,previous=0,p,manual=false,view=-1,count=0,hit=null
 const items=toys(scene,(kind,t,pan)=>{
   hit={kind,t,pan};count++
   hud?.hit(kind,count,pan)
 })
 function reset(free){
   manual=free;view=free?1:-1;count=0;hit=null;previous=0
   camera.userData={}
   p=manual?freeStart():drive(previous)
   tracks.reset();tracks.stamp(p)
   items.reset(manual)
   hud?.reset();hud?.announce(manual,view)
 }
 function draw(t){
   if(t<previous)reset(false)
   const dt=t-previous,steps=Math.ceil(dt*60-1e-6)
   for(let i=1;i<=steps;i++){
     const now=previous+i*dt/steps
     if(manual)advance(p,hud.input,dt/steps)
     else p=drive(now)
     tracks.stamp(p);items.step(now,p,dt/steps)
   }
   tracks.flush()
   render(t,dt)
   previous=t
   hud?.frame(p,t)
 }
 function render(t,dt){
   shoot(camera,t,p,view,dt)
   key.position.set(p.x-21,p.floor+38,p.z-16)
   key.target.position.set(p.x,p.floor,p.z)
   skate(t,p,camera);live(t,p)
   environment(t,p,camera);visit(t,p,camera);bike(t,p,camera,dt)
   p.height=camera.position.y
   fx.render()
 }
 reset(false)
 // Upload textures and build the bay's pipelines before the first live lap.
 for(const [index,at] of [3.08,6.21,15.18,23.81].entries()){
   Trial.step(84+index*3,'正在预热海滩光影…',(index+1)+' / 4')
   await Trial.paint()
   p=drive(at);render(at,0)
 }
 Trial.step(97,'正在绘制海湾第一帧…');await Trial.paint();
 p=drive(0);draw(0)
 await device.queue.onSubmittedWorkDone()
 if(stopped||Trial.ended)return
 renderer.domElement.style.visibility='visible'
 document.getElementById('loading').hidden=true
 window.stats=()=>({t:previous,...p,manual,view,count,hit,backend:renderer.backend.isWebGPUBackend?'WebGPU':'unknown'})
 if(capture){window.draw=draw;window.finishFrame=()=>device.queue.onSubmittedWorkDone();return}
 const clear=()=>reset(true)
 hud=controls({clear,auto:()=>reset(false),switchMode:()=>reset(!manual),
   takeover(){if(!manual)clear()},
   camera(){view=(view+1)%3;hud.announce(manual,view)}
 })
 let last=performance.now()
 function loop(now){
   if(stopped)return
   const dt=Math.max(0,Math.min(.075,(now-last)/1000))
   last=now
   if(!manual&&previous+dt>=duration)reset(false)
   draw(previous+dt);requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
}
