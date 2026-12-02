// Detail models download only after hover/focus intent or an explicit open.
// Registering the catalog must not transfer every high-detail model on a cold visit.
const states=new Map(),active=new Set(),sources=new Map();
const cacheName='embodiverse-detail-models-v1';
let sequence=0,prepared=false,viewerReady,selected=null;
let openingReady=document.documentElement.dataset.openingReady==='true';
const stats={downloads:0,cacheHits:0,downloadBytes:0};
const connection=typeof navigator==='undefined'?null:navigator.connection;
const memoryLimit=typeof navigator!=='undefined'&&navigator.deviceMemory<=4?3:8;
const cacheReady=typeof caches==='undefined'?Promise.resolve(null):caches.open(cacheName).catch(()=>null);
const idle=fn=>typeof requestIdleCallback==='function'?requestIdleCallback(fn,{timeout:1800}):setTimeout(fn,160);

export function loadViewer(){
  if(!viewerReady)viewerReady=import('../vendor/model-viewer.min.js').then(({ModelViewerElement})=>{
    ModelViewerElement.dracoDecoderLocation=new URL('../vendor/draco/',import.meta.url).href;
    ModelViewerElement.modelCacheSize=3;
    return customElements.whenDefined('model-viewer');
  }).catch(error=>{viewerReady=null;throw error;});
  return viewerReady;
}
function modelURL(body){
  const url=new URL(body.model,document.baseURI);
  if(body.modelRevision)url.searchParams.set('v',body.modelRevision);
  return url.href;
}
function entryFor(body,priority=0){
  if(!body?.model)return null;
  const url=modelURL(body);let entry=states.get(url);
  if(!entry||entry.failed){
    let resolve,reject;
    const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});
    // Queued background failures must never become unhandled rejections.
    promise.catch(()=>{});
    entry={body,url,priority,order:sequence++,promise,resolve,reject,running:false,done:false,failed:false,attempts:0,controller:null};
    states.set(url,entry);
  }
  entry.priority=Math.max(entry.priority,priority);return entry;
}
async function validate(blob,body){
  if(body.modelBytes&&blob.size!==body.modelBytes)throw new Error(`Incomplete detail model ${body.id}`);
  const header=new DataView(await blob.slice(0,12).arrayBuffer());
  if(header.byteLength<12||header.getUint32(0,true)!==0x46546c67||header.getUint32(8,true)!==blob.size)throw new Error(`Invalid detail model ${body.id}`);
}
async function transfer(entry){
  const cache=await cacheReady;
  const cached=cache&&await cache.match(entry.url).catch(()=>null);
  if(cached&&(!entry.body.modelBytes||Number(cached.headers.get('Content-Length'))===entry.body.modelBytes)){
    stats.cacheHits++;return;
  }
  entry.controller=new AbortController();
  const timer=setTimeout(()=>entry.controller.abort('timeout'),45000);
  try{
    const response=await fetch(entry.url,{signal:entry.controller.signal,cache:entry.attempts?'reload':'force-cache',priority:entry.priority>=20?'high':'low',credentials:'same-origin'});
    if(!response.ok)throw new Error(`Detail model HTTP ${response.status}: ${entry.body.id}`);
    const blob=await response.blob();await validate(blob,entry.body);
    stats.downloads++;stats.downloadBytes+=blob.size;
    if(cache){
      await cache.put(entry.url,new Response(blob,{headers:{'Content-Type':'model/gltf-binary','Content-Length':String(blob.size)}})).catch(()=>{});
    }
  }finally{clearTimeout(timer);}
}
function pump(){
  const queue=[...states.values()].filter(entry=>!entry.done&&!entry.failed&&!entry.running);
  const urgent=queue.some(entry=>entry.priority>=100)||[...active].some(entry=>entry.priority>=100);
  if(urgent)for(const entry of active)if(entry.priority<100)entry.controller?.abort('preempted');
  const available=queue.filter(entry=>entry.priority>=100||(!document.hidden&&openingReady&&!urgent&&entry.priority>=20&&!connection?.saveData));
  available.sort((a,b)=>b.priority-a.priority||a.order-b.order);
  for(const entry of available){
    if(active.size>=2)break;
    active.add(entry);entry.running=true;
    transfer(entry).then(()=>{entry.done=true;entry.resolve();}).catch(error=>{
      const preempted=entry.controller?.signal.reason==='preempted';
      if(preempted)return;
      if(++entry.attempts<2){entry.order=sequence++;return;}
      entry.failed=true;entry.reject(error);
    }).finally(()=>{entry.running=false;entry.controller=null;active.delete(entry);pump();});
  }
}
export function prioritizeDetailModel(body){
  const entry=entryFor(body,20);if(!entry)return;
  pump();
  if(openingReady&&!document.body.classList.contains('intro-playing'))idle(()=>loadViewer().catch(()=>{}));
}
export function prioritizeDetailModels(bodies){
  for(const body of bodies)entryFor(body,5);
  pump();
}
export function prepareShowroomAssets(bodies){
  for(const body of bodies)entryFor(body);
  if(prepared){pump();return;}
  prepared=true;
  openingReady=openingReady||document.documentElement.dataset.openingReady==='true';
  const allowed=new Set([...states.keys()]);
  cacheReady.then(async cache=>{
    if(!cache)return;
    // Only retire this site's obsolete model revisions, never other application caches.
    for(const request of await cache.keys())if(!allowed.has(request.url))await cache.delete(request);
  }).catch(()=>{});
  if(openingReady)pump();
}
export async function detailModelSource(body){
  const entry=entryFor(body,100);if(!entry)return null;
  selected=entry.url;
  for(const item of states.values())if(item!==entry&&item.priority>=100)item.priority=20;
  pump();await entry.promise;
  if(sources.has(entry.url)){
    const source=sources.get(entry.url);sources.delete(entry.url);sources.set(entry.url,source);return source;
  }
  const cache=await cacheReady;
  const response=cache&&await cache.match(entry.url).catch(()=>null);
  if(!response||body.modelSelfContained===false)return entry.url;
  const blob=await response.blob();await validate(blob,body);
  const source=URL.createObjectURL(blob);sources.set(entry.url,source);
  for(const [url,old] of sources){
    if(sources.size<=memoryLimit)break;
    if(url===selected)continue;
    URL.revokeObjectURL(old);sources.delete(url);
  }
  return source;
}
document.addEventListener('embodi:opening-ready',()=>{openingReady=true;pump();});
document.addEventListener('visibilitychange',pump);
if(typeof window!=='undefined')window.embodiDetailCacheStats=()=>({...stats,total:states.size,ready:[...states.values()].filter(entry=>entry.done).length,active:active.size,inMemory:sources.size});
