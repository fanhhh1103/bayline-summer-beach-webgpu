import * as T from 'three'
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js'
const gltf=new GLTFLoader(),images=new T.TextureLoader()
export const asset=path=>'./'+path
export async function model(name){return (await gltf.loadAsync(asset('models/'+name+'.glb'))).scene}
export async function loadArt(){
 const art={}
 const files={
   base:'riverbed_sand_albedo.jpg',bedN:'riverbed_sand_normal.png',tidal:'tide_2k.jpg',
   stone:'moss_stone_albedo.jpg',stoneN:'moss_stone_normal.png',
   bark:'cherry_bark_albedo.jpg',barkN:'cherry_bark_normal.png',linen:'washi_paper_albedo.jpg',
   fern:'fern_frond.png',cloud1:'cloud1.webp',cloud2:'cloud2.webp',cloud3:'cloud3.webp',cloud4:'cloud4.webp'
 }
 await Promise.all(Object.entries(files).map(async ([name,path])=>{
   const tex=await images.loadAsync(asset('textures/'+path))
   if(!name.endsWith('N')&&name!=='tidal')tex.colorSpace=T.SRGBColorSpace
   if(!name.startsWith('cloud')&&name!=='fern')tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.anisotropy=name==='tidal'||name==='base'?4:2
   art[name]=tex
 }))
 return art
}
