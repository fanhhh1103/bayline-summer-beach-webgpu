import {parkStart,rampStart,originalLength} from './bayline.js'
import {clamp} from './path.js'
import {soundscape} from './sound.js'
export function controls(actions){
 const el=id=>document.getElementById(id)
 const hud=el('hud'),steer=el('steer'),sound=el('sound'),cam=el('cam'),toast=el('toast')
 const area=document.querySelector('#brand strong'),badge=document.querySelector('#brand i')
 const keys=new Set(),touch=new Map()
 let wheel=0,resetToast,context,audio
 const arrows={KeyW:'go',ArrowUp:'go',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'brake',ShiftLeft:'boost',ShiftRight:'boost'}
 const has=name=>Array.from(keys).some(k=>arrows[k]===name)||Array.from(touch.values()).includes(name)
 const input={steer:0,throttle:0,brake:false,boost:false}
 function update(){
   input.boost=has('boost')
   input.throttle=Number(has('go')||Array.from(touch.values()).includes('boost'))-Number(has('back'))
   input.brake=has('brake')
   input.steer=wheel||Number(has('left'))-Number(has('right'))
   steer.firstElementChild.style.transform='rotate('+(-input.steer*93)+'deg)'
   for(const b of document.querySelectorAll('[data-drive]'))b.classList.toggle('held',has(b.dataset.drive))
 }
 function release(){keys.clear();touch.clear();wheel=0;update()}
 function say(text){
   toast.textContent=text;toast.classList.add('pop');clearTimeout(resetToast)
   resetToast=setTimeout(()=>toast.classList.remove('pop'),1230)
 }
 function announce(manual,mode){
   el('auto').setAttribute('aria-pressed',String(!manual))
   el('free').setAttribute('aria-pressed',String(manual))
   const label=['运镜','压沙','跟车','航拍'][mode+1]
   el('angle').textContent=label
   cam.setAttribute('aria-label','切换机位，当前'+label)
 }
 async function toggle(){
   sound.disabled=true
   try{
     if(!context){
       const ctx=new AudioContext({sampleRate:48000})
       try{
         await ctx.resume()
         audio=await soundscape(ctx)
         context=ctx
       }catch(e){await ctx.close();throw e}
     }else if(context.state==='running')await context.suspend()
     else await context.resume()
     const on=context.state==='running'
     sound.setAttribute('aria-pressed',String(on))
     sound.title=on?'关闭声音':'开启声音';sound.setAttribute('aria-label',sound.title)
     sound.querySelector('use').setAttribute('href',on?'#audio':'#muted')
   }catch(e){console.error(e);say('声音未能启动，'+e.message)}
   finally{sound.disabled=false}
 }
 addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return
   if(arrows[e.code]){
     e.preventDefault()
     if(e.repeat)return
     actions.takeover()
     keys.add(e.code);update()
   }else if(!e.repeat){
     if(e.code==='KeyR'){release();actions.clear();say('沙面已清空，回到栈道')}
     if(e.code==='KeyC')actions.camera()
     if(e.code==='KeyH')hud.hidden=!hud.hidden
     if(e.code==='KeyM'){release();actions.switchMode()}
   }
 })
 addEventListener('keyup',e=>{if(arrows[e.code]){keys.delete(e.code);update()}})
 addEventListener('blur',release)
 function pedal(e){
   e.preventDefault();actions.takeover()
   const b=e.currentTarget
   b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.drive);update()
 }
 for(const button of document.querySelectorAll('[data-drive]')){
   button.onpointerdown=pedal
   button.onlostpointercapture=e=>{touch.delete(e.pointerId);update()}
 }
 const turn=e=>{
   const b=steer.getBoundingClientRect()
   wheel=clamp((b.left+b.width/2-e.clientX)/(b.width*.382),-1,1)
   update()
 }
 steer.onpointerdown=e=>{
   e.preventDefault();actions.takeover()
   steer.setPointerCapture(e.pointerId)
   if(e.pointerType==='mouse')touch.set(e.pointerId,'go')
   turn(e)
 }
 steer.onpointermove=e=>{if(steer.hasPointerCapture(e.pointerId))turn(e)}
 steer.onlostpointercapture=e=>{wheel=0;touch.delete(e.pointerId);update()}
 el('free').onclick=()=>{release();actions.clear();say('直行下滩，倒车回到滑板公园')}
 el('auto').onclick=()=>{release();actions.auto()}
 el('clear').onclick=()=>{release();actions.clear();say('沙面已清空，回到栈道')}
 el('clean').onclick=()=>{release();hud.hidden=true}
 document.querySelector('canvas').onclick=()=>hud.hidden=false
 cam.onclick=()=>actions.camera()
 sound.onclick=toggle
 hud.hidden=false
 return {input,announce,reset(){el('hits').textContent='0'},
   hit(kind,n,pan){
     el('hits').textContent=n
     say(({ball:'沙滩球',castle:'小沙堡',cone:'路锥'})[kind]+'  +1')
     if(context?.state==='running')audio.impact(kind,context.currentTime+.01,pan)
   },
   frame(state,t){
     const label=state.s==null?'盛夏海湾':state.s>=rampStart?'下滩坡道':state.s>=parkStart-9?'滑板公园':'海湾栈道'
     const mark=state.s==null?Math.round(Math.abs(state.speed)*3.6)+' km/h':state.s<originalLength?Math.round(state.s)+' m':'B22'
     if(area.textContent!==label)area.textContent=label
     if(badge.textContent!==mark)badge.textContent=mark
     if(context?.state==='running')audio.drive(state,context.currentTime+.008,t)
   }
 }
}
