import * as T from 'three'
import {attribute,texture,normalWorld,cameraPosition,positionWorld,positionLocal,wgslFn} from 'three/tsl'
import {model,asset} from './assets.js'
import {noise} from './sky.js'

// B51 peach diffuse wrap, B57 sun-side rim and B59's hairDye strand arcs.
// Head and eye masks use this cast's rest coordinates, not the posed vertices.
const figurine=wgslFn(`fn bisque(base:vec3f,N:vec3f,V:vec3f,rest:vec3f,ao:f32)->vec3f{
 let L=normalize(vec3f(-21.,38.,-16.));
 let fill=.61+.27*N.y+.14*max(dot(N,normalize(vec3f(.6,.47,.75))),0.);
 let sun=smoothstep(-.215,.64,dot(N,L));
 let rim=pow(1.-clamp(dot(N,V),0.,1.),2.44);
 let edge=rim*(.19+.81*smoothstep(-.5,.45,dot(N,L)));
 let cover=smoothstep(.01,.91,ao);
 let skin=smoothstep(.276,.636,base.r)*smoothstep(.018,.21,base.r-base.b);
 let cool=smoothstep(.038,.17,base.b-base.r);
 let face=smoothstep(.275,.359,rest.y)*(1.-smoothstep(.493,.558,rest.y))*smoothstep(.109,.194,rest.z)*(1.-smoothstep(.145,.205,abs(rest.x)));
 let hair=cool*(1.-face)*smoothstep(.041,.234,base.b);
 let hue=mix(vec3f(.718,.854,1.063),vec3f(1.256,1.207,1.136),.58*sun+.59*fill);
 let rosy=base*vec3f(1.05,.96,.9)*.111;
 var c=(base*hue+rosy)*(1.-cover*.461);
 let flesh=base*vec3f(1.046,.973,.952)*(.916+.113*fill+.166*sun)*(1.-cover*.241)+vec3f(.035,.016,.009);
 c=mix(c,flesh,skin);
 c=mix(c,base*vec3f(1.032,1.021,1.098),face*(1.-skin)*.764);
 let along=.798-rest.y;
 let angle=atan2(rest.x+.002,rest.z+.054);
 let stripe=angle+.073*sin(11.*along+2.*angle)+.134*along*sin(4.*angle+along*7.);
 let tress=.53*sin(12.*stripe+.43)+.31*sin(21.*stripe+1.16)+.16*sin(37.*stripe+2.);
 let silk=clamp(.5+.69*tress,0.,1.);
 let fine=sin(107.*stripe+sin(33.*stripe+along*3.))*(1.-smoothstep(.017,.068,fwidth(stripe)));
 let arc=rest.y-.636+.017*cos(2.*angle)+.008*sin(4.*stripe)+.005*tress;
 let glaze=(1.-smoothstep(.003,.034,abs(arc)))*(.091+.91*silk);
 let second=(1.-smoothstep(.001,.008,abs(arc+.038)))*.34*silk;
 let flow=1.-smoothstep(.01,.16,abs(rest.y-.56));
 let side=.52+.48*clamp(dot(N,V),0.,1.);
 let sheen=(glaze+second)*side;
 c*=1.+hair*(fine*.038+tress*.137);
 c+=vec3f(.164,.176,.246)*hair*(sheen*.64+flow*.049+.018*silk)*(1.-cover);
 c+=vec3f(.798,.916,1.029)*edge*(.73-.36*cover);
 c+=vec3f(.129,.184,.29)*rim*hair;
 return c;
}`)
const polished=wgslFn(`fn chrome(n:vec3f,v:vec3f)->vec3f{
 let R=reflect(-v,n);
 let fw=max(.006,fwidth(R.y));
 let sky=mix(vec3f(.813,.989,1.12),vec3f(.094,.433,.969),smoothstep(.03,.772,R.y));
 let ground=mix(vec3f(.721,.533,.338),vec3f(.061,.088,.14),smoothstep(-.913,-.04,R.y));
 let horizon=1.-smoothstep(.038,.041+fw*1.63,abs(R.y-.097));
 let sun=max(dot(R,normalize(vec3f(-21.,38.,-16.))),0.);
 return mix(ground,sky,smoothstep(-fw,fw,R.y+.025))+vec3f(1.16,1.118,1.134)*horizon*clamp(.092/fw,0.,1.)+vec3f(2.,1.914,1.84)*pow(sun,84.);
}`)
const paint=wgslFn(`fn lacquer(tex:vec3f,n:vec3f,v:vec3f,p:vec3f,ao:f32)->vec3f{
 let tub=smoothstep(-.07,.016,p.x)*(1.-smoothstep(.696,.74,p.x));
 let lower=p.y-.486-.024*cos((p.z+.38)*3.23);
 let stripeX=abs(p.x-.339);
 let sash=1.-smoothstep(.056,.06,stripeX);
 let stripeMask=smoothstep(-.038,.042,p.z)*sash*smoothstep(.467,.511,p.y);
 let tank=smoothstep(.698,.766,p.y)*smoothstep(-.252,-.168,p.z)*(1.-smoothstep(.402,.44,p.z))*(1.-smoothstep(.202,.28,abs(p.x+.47)));
 let cap=p.y-.817-.064*sin(p.z*5.5);
 let band=1.-smoothstep(-.031,.019,cap);
 let shell=smoothstep(.121,.252,min(tex.r,tex.b)-tex.g);
 let saturated=mix(mix(shell,1.-band,tank),smoothstep(-.006,.006,lower)*(1.-stripeMask),tub);
 let ivory=max(tub,max(tank,smoothstep(.36,.577,tex.r)))*(1.-saturated);
 let seat=1.-smoothstep(.02,.107,max(max(tex.r,tex.g),tex.b));
 let light=smoothstep(-.257,.59,dot(n,normalize(vec3f(-21.,38.,-16.))));
 let view=clamp(dot(n,v),0.,1.);
 let fresnel=pow(1.-view,3.);
 let r=reflect(-v,n);
 let env=chrome(n,v);
 let s=pow(max(dot(r,normalize(vec3f(-21.,38.,-16.))),0.),63.);
 let skySoft=smoothstep(-.19,.68,r.y);
 let stripe=smoothstep(.072,.19,r.y)*(1.-smoothstep(.365,.69,r.y));
 let coat=mix(vec3f(.446,.013,.075),vec3f(.964,.067,.234),.37+.42*n.y+.27*light);
 let base=mix(vec3f(1.01,.937,.861),coat,saturated);
 let sheen=vec3f(1.317,1.26,1.196)*s+vec3f(.114,.062,.081)*stripe+vec3f(.035,.048,.116)*skySoft;
 let metal=env*mix(vec3f(.499,.518,.573),vec3f(.805,.771,.748),tex.g);
 let edge=max(.001,fwidth(lower));
 let line=1.-smoothstep(.003,.008+.5*edge,abs(lower-.018));
 let border=(1.-smoothstep(.0012,.0045,abs(stripeX-.071)))*smoothstep(.0,.116,p.z)*smoothstep(.486,.523,p.y);
 let pin=tub*max(line*(1.-stripeMask),border);
 let enamel=mix(base*(.682+.32*light+.176*n.y)+sheen+env*(.042+.186*fresnel),vec3f(1.12,.636,.212)+env*.428,pin);
 var color=mix(metal,enamel,max(ivory,saturated));
 let leather=vec3f(.115,.037,.021)*(.55+.52*n.y+.214*light+noise2(p.xz*286.)*.31);
 color=mix(color,leather,seat);
 let shadow=smoothstep(.076,.936,ao);
 return color*(1.-shadow*.442)+fresnel*vec3f(.13,.063,.038);
}`,[polished,noise])
const components=wgslFn(`fn hardware(c:vec3f,n:vec3f,v:vec3f,p:vec3f)->vec3f{
 let env=chrome(n,v);
 let rubber=1.-smoothstep(.043,.134,max(c.r,max(c.g,c.b)));
 let stipple=noise2(vec2f(p.x+p.y*.44,p.z+p.x*.63)*418.);
 let rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
 let key=smoothstep(-.22,.843,dot(n,normalize(vec3f(-21.,38.,-16.))));
 let shoe=(c*.78+vec3f(.014,.013,.016))*(.35+.73*key+.39*stipple+.219*n.y);
 let tire=shoe+env*(.016+.127*rim);
 return mix((env+.089)*(.412+c*.835),tire,rubber);
}`,[polished,noise])
const view=cameraPosition.sub(positionWorld).normalize()
export async function paintedModel(name){
 const [object,ao]=await Promise.all([model(name),fetch(asset('textures/'+name+'_ao.bin')).then(async r=>{
   if(!r.ok)throw Error(name+' 的遮蔽数据加载失败')
   return new Uint8Array(await r.arrayBuffer())
 })])
 object.traverse(m=>{
   if(!m.isMesh)return
   const g=m.geometry
   if(g.attributes.position.count!==ao.length)throw Error('遮蔽数据与模型不匹配 '+name)
   g.setAttribute('cavity',new T.BufferAttribute(Float32Array.from(ao,x=>x/255),1))
   const mat=new T.MeshBasicNodeMaterial()
   const paintSurface=name==='moto'?paint:figurine
   mat.colorNode=paintSurface(texture(m.material.map).rgb,normalWorld,view,attribute('position','vec3'),attribute('cavity','float'))
   m.material=mat;m.frustumCulled=false;m.castShadow=true
 })
 return object
}
export function hardware(mesh){
 const material=new T.MeshBasicNodeMaterial()
 material.colorNode=components(attribute('color','vec3'),normalWorld,view,positionLocal)
 mesh.material=material
}
