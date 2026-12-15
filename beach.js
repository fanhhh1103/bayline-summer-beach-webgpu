import * as T from 'three'
import {uniform,mix,vec2,vec3,shadow,cameraPosition,positionLocal,positionWorld,texture,wgslFn,screenUV} from 'three/tsl'
import {strip} from './tracks.js'
import {shore} from './tideline.js'
import {atmosphereSky,noise} from './sky.js'

// B51's four capillary directions, with longer swell and short wind chop.
const ripples=wgslFn(`fn breezeNormal(q:vec2f,t:f32)->vec2f{
 let a=cos(vec4f(q.x*1.75+q.y*1.15-t*.42,-1.45*q.x+2.05*q.y-t*.50,2.65*q.x-1.90*q.y+t*.58,-2.25*q.x-2.55*q.y-t*.38));
 let wind=vec2f(dot(a,vec4f(.012,-.01,.007,-.006)),dot(a,vec4f(.009,.013,-.006,-.007)));
 let chop=vec2f(noise2(q*vec2f(2.9,12.64)-vec2f(.19,t)*1.71),noise2(q*vec2f(1.37,7.3)+vec2f(.08,t)*1.58))-.5;
 return wind+chop*vec2f(.092,.169);
}`,[noise])
const warp=wgslFn(`fn dune(q:vec2f)->vec2f{
 let x=noise2(q*.639);let y=noise2(q*.93+14.9);
 return q+vec2f(x,y)*.347+vec2f(y,x)*.093;
}`,[noise])
const waterline=wgslFn(`fn waterline(q:vec2f,t:f32)->vec2f{
 let swell=sin(q.x*.41+.19*t)*.43+sin(q.x*.209+1.24)*.48;
 let wind=noise2(q*.66+vec2f(-t*.076,t*.029));
 let breaking=noise2(q*vec2f(3.84,1.3)-t*.082);
 let edge=q.y+10.81+swell+.46*(wind-.5)+.187*(breaking-.5);
 let shore=min(edge,q.x+26.28+8.*smoothstep(-6.,6.,q.y)+wind);
 let ebb=shore+sin(t*1.18+q.x*.187+wind*.64)*.722+.094*sin(t*1.83+q.x*1.1);
 return vec2f(shore,ebb);
}`,[noise])
const shoreHeight=wgslFn(`fn relief(q:vec2f,t:f32,elevation:f32,damp:f32,water:vec2f)->f32{
 let w=sin(q.x*5.11+q.y*18.9+noise2(q*1.67)*3.11);
 let ripple=(w*.0013+elevation*.009+.008*noise2(q*2.1)-.009)*(1.-damp);
 let roll=sin(water.y*2.95-t*.71+noise2(q*1.28))*.02+sin(q.x*.64+q.y*2.38-t*.91)*.028;
 return mix(roll,ripple,smoothstep(-1.95,.87,water.y));
}`,[noise])
const beachLight=wgslFn(`fn summer(p:vec3f,eye:vec3f,t:f32,car:vec4f,cut:vec4f,slope:vec2f,light:f32,beach:vec2f,albedo:vec3f,bedNormal:vec3f,dunes:vec3f,fine:vec3f,surface:vec3f,mirror:vec3f)->vec3f{
 let q=p.xz;
 let eyeRay=normalize(eye-p);
 let dist=distance(eye,p);
 let sun=normalize(vec3f(-21.,38.,-16.));
 let v=q-car.xy;
 let local=vec2f(dot(v,vec2f(car.z,-car.w)),dot(v,car.wz));
 let dry=beach.x;
 let water=beach.y;
 let wave=1.-smoothstep(-1.06,.18,water);
 let wet=1.-smoothstep(.51,4.83,dry+.49*(albedo.x-.52)+.21*(dunes.b-.5));
 let nearView=1.-smoothstep(2.4,17.,dist);
 let depth=max(0.,-water);
 let glancing=pow(1.-clamp(eyeRay.y,0.,1.),2.);
 let grainA=grain(floor(q*605.42));let grainB=grain(floor(q*1272.4));
 let quartz=grain(floor(q*259.3));
 let howFine=mix(.18,1.,nearView)*(1.-.66*wet);
 let ripple=(dunes.rg-.5)*vec2f(.59,.87)+(fine.rg-.5)*.243+(bedNormal.rg-.5)*.4;
 let normal=normalize(vec3f(-slope.x,1.,-slope.y)+vec3f(ripple.x,0.,ripple.y)*howFine*(1.-cut.r*.57));
 let key=dot(normal,sun);
 let soft=smoothstep(-.26,.95,key);
 let base=mix(vec3f(1.015,.785,.46),albedo*vec3f(1.28,1.28,1.326),.41);
 let variation=.945+(dunes.b-.54)*.231+(fine.b-.54)*.192+(grainA+grainB-1.)*.138*nearView+.093*noise2(q*.483);
 var col=mix(vec3f(.242,.194,.161),base*1.095,soft)*variation;
 col+=cut.g*vec3f(.204,.161,.07)*soft;
 col*=mix(vec3f(1.),vec3f(.382,.311,.22),cut.x)*max(.366,1.-cut.z*cut.x*.668);
 let halfRay=normalize(sun+eyeRay);
 let reflection=pow(max(dot(normalize(normal+vec3f(grainA-.5,0.,quartz-.5)*.93),halfRay),.0),33.);
 let mica=smoothstep(.977,.998,quartz)*(.625+.375*sin(quartz*424.+dot(eyeRay.xz,vec2f(41.,-54.))));
 col+=vec3f(2.82,2.38,1.61)*mica*(.134+reflection*2.1)*(.061+nearView)*(1.-cut.x)*(1.-wet*.67);
 if(wet>.0001){
   let polished=mix(col*vec3f(.623,.575,.544),mirror,(.316+.487*glancing)*(1.-cut.x*.69));
   let flash=pow(max(dot(normal,halfRay),0.),96.)*(.21+.41*grainA+.38*dunes.b);
   col=mix(col,polished+vec3f(1.,.961,.929)*flash,wet);
 }
 if(water<.74){
   let caust=noise2(q*2.91+surface.xz*1.827);
   let filaments=pow(1.-abs(caust-.5),17.);
   let through=exp(-min(6.,depth*.454)*vec3f(2.82,.54,.22));
   let seabed=base*through*(.87+filaments*.67);
   let shoal=vec3f(.008,.809,.815)+vec3f(.084,.197,.133)*noise2(.4*q+surface.xz);
   let deep=mix(vec3f(.004,.425,.806),vec3f(.011,.128,.53),smoothstep(9.,48.,depth));
   let body=mix(shoal,deep,smoothstep(1.34,14.,depth+noise2(.72*q)*1.55));
   let refracted=mix(seabed,body,.38+.61*(1.-exp(-depth*.476)));
   let ndv=max(0.,dot(surface,eyeRay));
   let fresnel=clamp(.061+.432*pow(1.-min(1.,ndv),3.4)+.137*length(surface.xz),.0,.57);
   var ocean=mix(refracted,mirror,fresnel);
   let glint=max(dot(reflect(-eyeRay,surface),sun),0.);
   let flecks=smoothstep(.781,.969,noise2(q*vec2f(1.91,11.3)+surface.xz*.93+t*.825));
   let fire=pow(glint,782.)*5.62+pow(glint,104.)*.85;
   ocean+=vec3f(.937,1.,1.08)*(fire+flecks*flecks*(.57+glancing*.89)*(1.-.72*smoothstep(44.,156.,dist)));
   let fold=noise2(q*vec2f(2.57,3.37)+surface.xz*4.66-t*.49);
   let lace=noise2(q*13.78+surface.xz*4.16+t*.421);
   let foam=1.-smoothstep(.021,.89,abs(water+.12)+fold*.61+lace*.31-.37);
   let froth=smoothstep(.184,.712,fold*.62+lace*.38);
   let crest=pow(.5+.5*cos(water*2.82-t*.62+1.27*fold),7.)*(1.-smoothstep(.55,8.,depth));
   let surf=clamp(foam*(.41+.79*froth)+.91*crest*froth,0.,1.);
   col=mix(col,ocean,wave*(1.-cut.x*.22));
   col=mix(col,vec3f(.99,1.178,1.289)+.209*lace,surf*(1.-smoothstep(.086,.71,water)));
 }
 let farCut=smoothstep(17.,70.,dist)*cut.a;
 col*=1.-(.347+.184*wet)*farCut;
 let body=dot(local*vec2f(1.31,1.06),local*vec2f(1.31,1.06));
 let rear=local-vec2f(-.47,-.77);let front=local-vec2f(-.47,.84);let third=local-vec2f(.83,-.39);
 let tire=min(min(dot(rear,rear),dot(front,front)),dot(third,third));
 let AO=min(.87,.59*exp(-body*1.81)+.76*exp(-tire*13.));
 col*=mix(vec3f(.457,.492,.705),vec3f(1.),light)*(1.-AO);
 let grass=smoothstep(32.,38.2,q.y+noise2(q*.32)*2.67+sin(q.x*.189)*1.43)*smoothstep(-32.,-26.,q.x);
 col=mix(col,mix(vec3f(.126,.422,.077),vec3f(.469,.714,.156),noise2(q*.31)),grass);
 let haze=smoothstep(156.,369.,dist);
 return mix(col,vec3f(.571,.828,1.12),haze*.88);
}`,[noise])
const coords=wgslFn(`fn tracksUV(q:vec3f)->vec2f{
 let tile=step(71.75,q.x);
 let local=clamp((q.xz+vec2f(24.-tile*${strip},14.))/vec2f(96.,44.),vec2f(.0006),vec2f(.9994));
 return vec2f(local.x,(local.y+tile)*.5);
}`)
const height=f=>f.g.mul(.068).sub(f.r.mul(.128))
export function beach(scene,map,sun,art,mirror){
 const time=uniform(0),car=uniform(new T.Vector4())
 const sky=atmosphereSky(scene,art,time)
 const contacts=shore(scene)
 const mat=new T.MeshBasicNodeMaterial({fog:false})
 const sample=st=>texture(map,st.clamp(.00024,.99976)).level(0)
 const uv=coords(positionWorld),point=positionWorld.xz
 const diff=s=>height(sample(uv.add(s))).sub(height(sample(uv.sub(s))))
 const world=positionLocal.add(vec3(car.x,0,car.y))
 const relief=world.distance(cameraPosition).smoothstep(5,17).oneMinus()
 const raw=sample(coords(world))
 const surf=shoreHeight(world.xz,time,texture(art.tidal,world.xz.mul(.403)).level(3).b,raw.a,waterline(world.xz,time))
 mat.positionNode=positionLocal.add(vec3(0,height(raw).mul(relief).add(surf),0))
 const warped=warp(point)
 const u=warped.mul(.815),w=vec2(warped.x.mul(.287).sub(warped.y.mul(.164)),warped.y.mul(.287).add(warped.x.mul(.164))).add(.42)
 const base=texture(art.base,u).rgb.mix(texture(art.base,w).rgb,.29)
 const tides=waterline(point,time),bend=ripples(point,time).mul(tides.y.smoothstep(-.68,.85).oneMinus().mul(1.83).add(.24))
 const ref=vec2(screenUV.x,screenUV.y.oneMinus()).add(bend.mul(vec2(.121,.269))).clamp(.002,.998)
 const surface=vec3(bend.x,1,bend.y).normalize()
 const gradient=vec2(diff(vec2(.036/96,0)),diff(vec2(0,.036/88))).div(.072)
 const ambient=mix(texture(contacts,point.add(vec2(24,30)).div(vec2(192,64))).r,1,point.x.sub(72).abs().div(96).max(point.y.sub(2).abs().div(32)).smoothstep(.91,.999))
 mat.colorNode=beachLight(positionWorld,cameraPosition,time,car,sample(uv),gradient,shadow(sun).r,tides,base,
   texture(art.bedN,u).rgb,texture(art.tidal,warped.mul(.403)).rgb,texture(art.tidal,warped.mul(1.396).yx).rgb,surface,texture(mirror,ref).level(0).rgb).mul(ambient)
 const geom=new T.PlaneGeometry(2,2,312,266).rotateX(-Math.PI/2)
 const pos=geom.attributes.position
 const spread=x=>x*3.9+Math.pow(x,5)*22+Math.pow(x,23)*362
 for(let i=0;i<pos.count;i++)pos.setXYZ(i,spread(pos.getX(i)),0,spread(pos.getZ(i)))
 const ground=new T.Mesh(geom,mat);ground.frustumCulled=false;ground.receiveShadow=true
 scene.add(ground)
 return (t,p,camera)=>{
   time.value=t;car.value.set(p.x,p.z,Math.cos(p.yaw),Math.sin(p.yaw));sky(t,camera)
   ground.position.set(p.x,0,p.z)
 }
}
