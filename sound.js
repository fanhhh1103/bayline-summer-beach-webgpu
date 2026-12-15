import {asset} from './assets.js'

// Local Opus clips from the score and field recordings listed in audio/sources.json.
export async function soundscape(ctx){
 const clips={}
 await Promise.all(['sprint','shore','motor','wood','sand','wash','skid','hit','land'].map(async name=>{
   const r=await fetch(asset('audio/'+name+'.ogg'))
   if(!r.ok)throw Error('音频加载失败 '+name+' '+r.status)
   clips[name]=await ctx.decodeAudioData(await r.arrayBuffer())
 }))
 const master=ctx.createDynamicsCompressor()
 master.threshold.value=-8;master.knee.value=5;master.ratio.value=5
 master.attack.value=.003;master.release.value=.13
 master.connect(ctx.destination)
 function voice(name,loop=true,level=0,rate=1,pan=0,at=ctx.currentTime,offset=0){
   const src=ctx.createBufferSource(),gain=ctx.createGain()
   src.buffer=clips[name];src.loop=loop;src.playbackRate.value=rate
   gain.gain.value=level;src.connect(gain)
   if(pan){
     const stereo=ctx.createStereoPanner()
     stereo.pan.value=pan;gain.connect(stereo).connect(master)
   }else gain.connect(master)
   src.start(at,offset)
   return {src,level:gain.gain,rate:src.playbackRate}
 }
 const sea=voice('shore'),motor=voice('motor'),wood=voice('wood')
 const sand=voice('sand'),wash=voice('wash'),skid=voice('skid')
 let music,origin,lastWood
 function drive(p,at,t){
   const moving=Math.min(1,Math.abs(p.speed)*.65),rush=Math.min(1.24,Math.abs(p.speed)/16)
   const drift=Math.min(1,Math.abs(p.slip)*1.54+(p.brake?.32:0))*moving
   const boost=p.boost?moving:0,water=p.wet*moving
   const lift=1-Math.min(.84,Math.max(0,p.height-6)/97)
   const dry=moving*(1-p.wood)*(1-p.wet*.83)
   const glide=(param,to)=>param.setTargetAtTime(to,at,.029)
   // Rejoin the picture on unmute or replay. Free driving keeps the music running.
   if(!music||(!p.manual&&Math.abs((at-origin)%clips.sprint.duration-t)>.16)){
     if(music){glide(music.level,0);music.src.stop(at+.11)}
     const offset=p.manual?0:t
     music=voice('sprint',true,0,1,0,at,offset)
     origin=at-offset
   }
   glide(music.level,1.02-.12*water-.06*drift)
   glide(sea.level,1+.36*water+.71*(1-lift))
   glide(motor.rate,.632+.443*rush+.113*boost+.173*drift)
   glide(motor.level,(.31+.62*moving+.31*boost+.127*rush)*lift)
   glide(wood.rate,.687+.665*rush)
   glide(wood.level,moving*p.wood*lift)
   glide(sand.rate,.74+.461*rush)
   glide(sand.level,dry*(.72+.294*boost)*lift)
   glide(skid.rate,.91+.24*rush)
   glide(skid.level,drift*dry*lift)
   glide(wash.rate,.716+.498*rush)
   glide(wash.level,water*(.84+.32*boost)*lift)
   if(lastWood===1&&p.wood<1&&moving)voice('land',false,.97,.92+.126*rush,0,at)
   lastWood=p.wood
 }
 function impact(kind,at,pan){
   if(kind==='castle')voice('land',false,1,.77,pan*.35,at)
   else voice('hit',false,1,kind==='ball'?1+.095*pan:.714,pan*.35,at)
 }
 return {drive,impact}
}
