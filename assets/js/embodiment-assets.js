import {GLTFLoader} from '../vendor/three/GLTFLoader.js';
import {DRACOLoader} from '../vendor/three/DRACOLoader.js';
import {HDRLoader} from '../vendor/three/HDRLoader.js';
import * as THREE from 'three';
import {loadBinary,loadBinaryRange,downloadState,loadingManifest} from './asset-network.js';

// Opening models use a small LOD; catalog models retain their reviewed detail.
const models=new Map();
const openingPacks=new Set();
let loader;
const studioData=new Map();
const fullStudioEnvironment={url:'./media/environments/softboxes.hdr',bytes:2115634};
export const openingStudioEnvironment=loadingManifest.environment||fullStudioEnvironment;
export async function loadStudioTexture({url,bytes}=fullStudioEnvironment){
  if(!studioData.has(url)){
    const request=loadBinary(url,bytes).then(data=>new HDRLoader().parse(data)).catch(error=>{
      studioData.delete(url);
      throw error;
    });
    studioData.set(url,request);
  }
  const decoded=await studioData.get(url);
  const texture=new THREE.DataTexture(decoded.data,decoded.width,decoded.height,THREE.RGBAFormat,decoded.type);
  texture.colorSpace=THREE.LinearSRGBColorSpace;texture.minFilter=THREE.LinearFilter;texture.magFilter=THREE.LinearFilter;
  texture.generateMipmaps=false;texture.flipY=true;texture.needsUpdate=true;return texture;
}
export function prepareEmbodimentModels(bodies){
  const packs=new Map();
  for(const body of bodies)if(body.spherePack)packs.set(body.spherePack,body.spherePackBytes);
  for(const url of packs.keys())openingPacks.add(url);
  return Promise.all([...packs].map(([url,bytes])=>loadBinary(url,bytes)));
}
function usePack(body){return body.spherePack&&(openingPacks.has(body.spherePack)||downloadState(body.spherePack)?.promise)&&!downloadState(body.spherePack)?.failed;}
export function modelBytesPending(body){
  if(!usePack(body))return body.sphereBytes||0;
  return Math.max(0,body.spherePackOffset+body.spherePackLength-(downloadState(body.spherePack)?.received||0));
}
export function modelDownloadProgress(bodies){
  const resources=new Map();
  if(!bodies.length)for(const pack of loadingManifest.packs||[])resources.set(pack.url,pack.bytes);
  for(const body of bodies){
    const packed=usePack(body),url=packed?body.spherePack:body.sphereModel;
    if(url)resources.set(url,packed?body.spherePackBytes:body.sphereBytes||0);
  }
  let loaded=0,total=0;
  for(const [url,expected] of resources){const state=downloadState(url),bytes=expected||state?.total||0;total+=bytes;loaded+=Math.min(bytes,state?.loaded||0);}
  return {loaded,total};
}
export function loadEmbodimentModel(body,quality='sphere'){
  if(quality==='catalog'&&body.catalogModel)body={...body,sphereModel:body.catalogModel,sphereBytes:body.catalogBytes,spherePack:null};
  const url=body.sphereModel;
  if(!url)return Promise.reject(new Error(`No 3D model for ${body.id}`));
  if(!loader){
    const cores=typeof navigator==='undefined'?4:navigator.hardwareConcurrency||4;
    const workers=typeof navigator!=='undefined'&&navigator.deviceMemory&&navigator.deviceMemory<=4?2:Math.max(2,Math.min(4,cores-2));
    const manager=new THREE.LoadingManager(),embedded=document.getElementById('embodi-decoder');
    if(embedded){
      const sources=JSON.parse(embedded.textContent),urls=new Map();
      for(const [name,base64] of Object.entries(sources)){
        const bytes=Uint8Array.from(atob(base64),character=>character.charCodeAt(0));
        urls.set(name,URL.createObjectURL(new Blob([bytes])));
      }
      manager.setURLModifier(url=>urls.get(url.split('/').pop())||url);
    }
    const draco=new DRACOLoader(manager);draco.setDecoderPath(new URL('../vendor/draco/',import.meta.url).href);draco.setWorkerLimit(workers);
    loader=new GLTFLoader();loader.setDRACOLoader(draco);
  }
  if(!models.has(url)){
    const base=new URL('.',new URL(url,document.baseURI)).href;
    const request=(async()=>{
      if(usePack(body)){
        try{
          const bytes=await loadBinaryRange(body.spherePack,body.spherePackBytes,body.spherePackOffset,body.spherePackLength);
          if(new DataView(bytes).getUint32(0,true)!==0x46546c67)throw new Error(`Invalid packed model ${body.id}`);
          return await loader.parseAsync(bytes,base);
        }catch(error){console.warn(`Packed preview ${body.id} is falling back to its individual model`,error);}
      }
      return loader.parseAsync(await loadBinary(url,body.sphereBytes||0),base);
    })().catch(error=>{models.delete(url);throw error;});
    models.set(url,request);
  }
  return models.get(url);
}
