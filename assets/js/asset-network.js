// Start the large opening transfers before the 3D engine's dependency graph finishes loading.
const transfers=new Map(),listeners=new Set();
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const emit=()=>{for(const listener of listeners)listener();};
export const loadingManifest=(()=>{
  try{return JSON.parse(document.getElementById('embodi-loading-manifest')?.textContent||'{}');}
  catch{return {};}
})();
export function observeDownloads(listener){listeners.add(listener);return ()=>listeners.delete(listener);}
export function downloadState(url){return transfers.get(url);}
export function resetFailedDownload(url){if(transfers.get(url)?.failed)transfers.delete(url);}

function releaseRanges(state){
  for(const range of state.ranges){
    if(state.received<range.end)continue;
    state.ranges.delete(range);
    range.resolve(state.buffer.slice(range.start,range.end).buffer);
  }
}

// A complete GLB can decode while the rest of its immutable pack is in flight.
export function loadBinaryRange(url,expectedBytes,start,length){
  if(![expectedBytes,start,length].every(Number.isSafeInteger)||expectedBytes<=0||start<0||length<=0||start+length>expectedBytes){
    return Promise.reject(new RangeError(`Invalid asset range: ${url}`));
  }
  const complete=loadBinary(url,expectedBytes),state=transfers.get(url);
  return new Promise((resolve,reject)=>{
    const range={start,end:start+length,resolve,reject};
    state.ranges.add(range);
    releaseRanges(state);
    complete.then(()=>releaseRanges(state),error=>{
      if(state.ranges.delete(range))reject(error);
    });
  });
}

export function loadBinary(url,expectedBytes=0){
  let state=transfers.get(url);
  if(state?.promise)return state.promise;
  state={loaded:0,received:0,total:expectedBytes,done:false,failed:false,promise:null,buffer:null,ranges:new Set()};transfers.set(url,state);
  state.promise=(async()=>{
    for(let attempt=0;attempt<4;attempt++){
      const early=attempt===0?globalThis.embodiEarlyTransfers?.get(url):null;
      if(early)globalThis.embodiEarlyTransfers.delete(url);
      const controller=early?.controller||new AbortController();let idle,totalTimer;
      const activity=()=>{clearTimeout(idle);idle=setTimeout(()=>controller.abort(),20000);};
      try{
        activity();totalTimer=setTimeout(()=>controller.abort(),90000);
        const response=early?await early.promise:await fetch(url,{signal:controller.signal,credentials:'same-origin',cache:attempt?'reload':'default',priority:url.endsWith('.bin')?'low':'high'});
        if(!response.ok){const error=new Error(`Asset HTTP ${response.status}: ${url}`);error.status=response.status;throw error;}
        if(!state.total)state.total=Number(response.headers.get('Content-Length'))||0;
        const chunks=[];let received=0;
        state.received=0;
        state.buffer=expectedBytes?new Uint8Array(expectedBytes):null;
        const accept=value=>{
          if(expectedBytes&&received+value.byteLength>expectedBytes)throw new Error(`Oversized asset: ${url}`);
          if(state.buffer)state.buffer.set(value,received);else chunks.push(value);
          received+=value.byteLength;state.received=received;
          state.loaded=Math.max(state.loaded,received);
          releaseRanges(state);emit();
        };
        if(response.body?.getReader){
          const reader=response.body.getReader();
          while(true){
            const {done,value}=await reader.read();if(done)break;
            activity();accept(value);
          }
        }else{accept(new Uint8Array(await response.arrayBuffer()));}
        if(expectedBytes&&received!==expectedBytes)throw new Error(`Incomplete asset ${url}: ${received}/${expectedBytes}`);
        if(!state.buffer){
          state.buffer=new Uint8Array(received);let offset=0;
          for(const chunk of chunks){state.buffer.set(chunk,offset);offset+=chunk.byteLength;}
        }
        state.loaded=received;state.total=expectedBytes||received;state.done=true;releaseRanges(state);emit();return state.buffer.buffer;
      }catch(error){
        controller.abort();
        const transient=!error.status||[408,425,429].includes(error.status)||error.status>=500;
        if(!transient||attempt===3){state.failed=true;emit();throw error;}
      }finally{clearTimeout(idle);clearTimeout(totalTimer);}
      await pause(300*2**attempt);
    }
  })();
  return state.promise;
}

const opening=typeof location!=='undefined'&&(!location.hash||location.hash==='#universe'||document.documentElement?.classList.contains('intro-locked'));
if(opening){
  for(const pack of loadingManifest.packs||[])loadBinary(pack.url,pack.bytes).catch(()=>{});
  if(loadingManifest.wallPack)loadBinary(loadingManifest.wallPack.url,loadingManifest.wallPack.bytes).catch(()=>{});
}
