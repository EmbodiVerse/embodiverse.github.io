import * as THREE from 'three';
import {loadEmbodimentModel,prepareEmbodimentModels,modelDownloadProgress,modelBytesPending,loadStudioTexture,openingStudioEnvironment} from './embodiment-assets.js';
import {loadingManifest,observeDownloads,downloadState,loadBinary,loadBinaryRange} from './asset-network.js';
import {createFreeOrbit} from './universe-orbit.js';
import {prioritizeDetailModel} from './showroom-assets.js';

// Draw the same vector paths as the DOM title, at the exact same bounds.
function createTitleTexture(title, rect){
  const symbol=document.getElementById(title.querySelector('[data-logo-symbol]').dataset.logoSymbol);
  const view=symbol.viewBox.baseVal,resolution=2;
  const bitmap=document.createElement('canvas');
  bitmap.width=Math.ceil(rect.width*resolution);bitmap.height=Math.ceil(rect.height*resolution);
  const ctx=bitmap.getContext('2d');
  ctx.scale(bitmap.width/view.width,bitmap.height/view.height);
  for(const outline of symbol.querySelectorAll('path')){
    if(outline.dataset.brandPart==='accent'){
      const gradient=ctx.createLinearGradient(1006,0,1250,225);
      gradient.addColorStop(0,'#a43514');gradient.addColorStop(.34,'#e46b34');
      gradient.addColorStop(.68,'#bd451c');gradient.addColorStop(1,'#8e2b0d');
      ctx.fillStyle=gradient;
    }else ctx.fillStyle=getComputedStyle(title).color;
    ctx.fill(new Path2D(outline.getAttribute('d')),'evenodd');
  }
  const texture=new THREE.CanvasTexture(bitmap);texture.colorSpace=THREE.SRGBColorSpace;
  return {texture,width:rect.width,height:rect.height};
}

// Scatter settles before input unlocks, without an extra hold at the end.
const INTRO_TIMING={duration:1500,burst:1250,stagger:180,minHold:200,titleStart:550,titleDuration:650};

// All embodiments share one transparent WebGL canvas. No image planes or backdrop.
export function create3DUniverse(openBody) {
  const $=selector=>document.querySelector(selector);
  const host=$('#body-sphere'), caption=$('#sphere-hover'), progress=$('#sphere-progress');
  const loadingBar=$('#intro-load-bar'),wallImageGroups=new Map();
  // Repeated lane copies share download bytes, but every poster must decode.
  for(const image of document.querySelectorAll('.task-wall img:not([data-wall-animation])')){
    const source=image.getAttribute('data-wall-src')||image.getAttribute('src');
    if(!wallImageGroups.has(source))wallImageGroups.set(source,[]);
    wallImageGroups.get(source).push(image);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const darkHero=document.documentElement.dataset.heroTheme==='dark';
  let introPlaying=document.body.classList.contains('intro-playing')&&!reduced.matches;
  let introRequested=performance.now(),introStart=null,introElapsed=0,warming=false;
  let sceneReady=false,loadFailed=false;
  let environmentReady=false,wallReady=false,titleReady=false;
  let wallLoaded=0,wallLoadedBytes=0,gpuReady=false,displayedProgress=0;
  const wallBytes=Object.values(loadingManifest.wall||{}).reduce((sum,n)=>sum+n,0)||766488;
  const environment=openingStudioEnvironment;
  const environmentBytes=environment.transferBytes||environment.bytes,fontBytes=loadingManifest.fontBytes||48432;
  host.setAttribute('aria-busy','true');
  function failLoading(error){
    loadFailed=true;
    console.error('Opening assets could not load',error);
    window.embodiLoadingError();
  }
  Promise.all([...wallImageGroups].map(async([source,images])=>{
    const bytes=loadingManifest.wall?.[source]||wallBytes/wallImageGroups.size;
    try{
      const pack=loadingManifest.wallPack,entry=pack?.entries[source];
      if(entry){
        const data=await loadBinaryRange(pack.url,pack.bytes,entry.offset,entry.length);
        const url=URL.createObjectURL(new Blob([data],{type:'image/webp'}));
        try{for(const image of images)image.src=url;await Promise.all(images.map(image=>image.decode()));}finally{URL.revokeObjectURL(url);}
      }else{
        for(const image of images)if(!image.getAttribute('src'))image.src=source;
        await Promise.all(images.map(image=>image.decode()));
      }
    }catch{
      const data=await loadBinary(source,loadingManifest.wall?.[source]||0),url=URL.createObjectURL(new Blob([data],{type:'image/webp'}));
      try{for(const image of images)image.src=url;await Promise.all(images.map(image=>image.decode()));}finally{URL.revokeObjectURL(url);}
    }
    wallLoaded++;wallLoadedBytes+=bytes;updateProgress();
  })).then(()=>{wallReady=true;}).catch(failLoading);
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setClearColor(0x000000,0);
  renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<620?1.25:1.4));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=darkHero?1.08:.88;
  const canvas=renderer.domElement;canvas.className='sphere-canvas';canvas.tabIndex=-1;
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','A sphere of real 3D robot embodiments. Drag or use arrow keys to rotate, press Enter to explore the body at the center. Use Index for the full accessible catalog.');
  host.append(canvas);
  const scene=new THREE.Scene(),root=new THREE.Group();scene.add(root);
  const camera=new THREE.PerspectiveCamera(35,1,.1,100);camera.position.set(0,0,13.3);
  const loadingTitle=$('#intro-title');
  let titleMesh=null,titleBitmap=null,titleWidth=0,titleHeight=0,initialTitleWidth=0,finalTitleWidth=0;
  function layoutTitle(){
    if(!titleMesh)return;
    const rect=loadingTitle.getBoundingClientRect(),viewport=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height||!viewport.height)return;
    if(rect.width!==titleWidth||rect.height!==titleHeight){
      titleBitmap?.texture.dispose();
      titleBitmap=createTitleTexture(loadingTitle,rect);
      titleMesh.material.map=titleBitmap.texture;
      titleMesh.material.needsUpdate=true;
      titleWidth=rect.width;titleHeight=rect.height;
    }
    const worldHeight=2*camera.position.z*Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
    const unitsPerPixel=worldHeight/viewport.height;
    initialTitleWidth=titleBitmap.width*unitsPerPixel;
    finalTitleWidth=Math.min(5.6,worldHeight*camera.aspect*.82,initialTitleWidth);
    titleMesh.position.set(
      (rect.left+rect.width/2-viewport.left-viewport.width/2)*unitsPerPixel,
      (viewport.top+viewport.height/2-rect.top-rect.height/2)*unitsPerPixel,
      0
    );
    titleReady=true;updateTitleScale();
  }
  function updateTitleScale(){
    if(!titleBitmap)return;
    const p=introPlaying?(introStart===null?0:THREE.MathUtils.clamp((introElapsed-INTRO_TIMING.titleStart)/INTRO_TIMING.titleDuration,0,1)):1;
    const eased=1-Math.pow(1-p,3),size=THREE.MathUtils.lerp(initialTitleWidth,finalTitleWidth,eased);
    titleMesh.scale.set(size,size*titleBitmap.height/titleBitmap.width,1);
  }
  document.fonts.ready.then(()=>{
    const material=new THREE.MeshBasicMaterial({transparent:true,alphaTest:.025,depthTest:true,depthWrite:true,toneMapped:false});
    titleMesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),material);
    titleMesh.name='Flat EmbodiVerse lettering at the center of the sphere';
    titleMesh.userData.isTitle=true;
    titleMesh.userData.titleStyle='flat';
    scene.add(titleMesh);layoutTitle();updateProgress();
  }).catch(failLoading);
  scene.add(new THREE.HemisphereLight(0xf1f3ff,0x687478,1.0));
  const key=new THREE.DirectionalLight(0xfff4e7,1.7);key.position.set(-5,7,8);scene.add(key);
  const rim=new THREE.DirectionalLight(0xb8d2ff,darkHero?3.1:1.8);rim.position.set(5,2,-4);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xffffff,.5);fill.position.set(5,0,6);scene.add(fill);
  const pmrem=new THREE.PMREMGenerator(renderer);
  loadStudioTexture(environment).then(texture=>{
    scene.environment=pmrem.fromEquirectangular(texture).texture;scene.environmentIntensity=darkHero?.60:.35;texture.dispose();pmrem.dispose();environmentReady=true;updateProgress();
  }).catch(error=>{pmrem.dispose();failLoading(error);});
  const cache=new Map(),pending=new Map();
  let earlyShaderWarm=null;
  let entries=[],bodies=[],queue=[],active=0,generation=0,signature='';
  const orbit=createFreeOrbit();
  let width=1,height=1,radius=3.45,vx=0,vy=0,paused=reduced.matches;
  let visible=false,last=0,drag=null,moved=false,pointer=null,hovered=null;
  observeDownloads(()=>{if(!sceneReady)updateProgress();});
  const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2();
  let lastPick=0;
  const perfEnabled=new URLSearchParams(location.search).has('perf');
  const perfSamples=[];let perfPhase='',perfFrames=0;
  const perf=perfEnabled?document.createElement('output'):null;
  if(perf){perf.className='render-perf';perf.setAttribute('aria-live','polite');document.body.append(perf);}
  const temp=new THREE.Vector3(),matrix=new THREE.Matrix4(),origin=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  reduced.addEventListener('change',event=>{paused=event.matches;if(event.matches)finishIntro();});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)pump();},{rootMargin:'150px'}).observe(host);
  new IntersectionObserver(([entry])=>document.body.classList.toggle('hero-in-view',entry.isIntersecting),{threshold:.15}).observe($('#universe'));
  function resize(){
    width=host.clientWidth;height=host.clientHeight;
    renderer.setSize(width,height,false);camera.aspect=width/Math.max(1,height);
    const aspect=camera.aspect;
    camera.position.z=entries.length===1?7.8:(radius/Math.sin(THREE.MathUtils.degToRad(17.5)))*Math.max(1,Math.sqrt(.94/aspect))*1.1;
    camera.updateProjectionMatrix();
    layoutTitle();
  }
  new ResizeObserver(resize).observe(host);
  function updateLabel(entry){
    if(hovered===entry)return;hovered=entry;
    caption.replaceChildren();const label=document.createElement('span'),name=document.createElement('strong');
    label.textContent=entry?`${entry.body.id} · ${entry.body.category}`:'REAL 3D EMBODIMENTS';
    name.textContent=entry?`${entry.body.name} ↗`:'Choose a body to step inside.';
    caption.append(label,name);caption.classList.toggle('is-active',!!entry);canvas.style.cursor=entry?'pointer':'grab';
    if(entry&&sceneReady)prioritizeDetailModel(entry.body);
  }
  function updateProgress(){
    const done=entries.filter(entry=>entry.object).length;
    progress.hidden=done===entries.length||entries.length===0;
    progress.textContent=`Preparing the 3D collection · ${done} / ${entries.length}`;
    const downloaded=modelDownloadProgress(entries.map(entry=>entry.body));
    const environmentLoaded=environmentReady?1:Math.min(1,(downloadState(environment.url)?.loaded||0)/environment.bytes);
    const total=downloaded.total+wallBytes+environmentBytes+fontBytes;
    const loaded=downloaded.loaded+wallLoadedBytes+environmentLoaded*environmentBytes+Number(titleReady)*fontBytes;
    const network=total?Math.min(1,loaded/total):0,decoded=entries.length?done/entries.length:0;
    // Download bytes dominate the bar; decoding and GPU readiness remain explicit gates.
    const ratio=gpuReady?1:Math.max(displayedProgress,Math.min(.99,.86*network+.12*decoded+.01*Number(titleReady)));
    displayedProgress=ratio;
    loadingBar.style.setProperty('--load-progress',String(ratio));
    loadingBar.setAttribute('aria-valuenow',String(Math.floor(ratio*100)));
  }
  async function hideLoadingBar(){
    if(!reduced.matches){
      // The real readiness gates have passed. Finish the last percent and fade
      // together so decorative transitions do not add a second loading pause.
      const fill=loadingBar.querySelector('.intro-load-fill');
      for(const animation of fill.getAnimations())animation.finish();
      await loadingBar.animate([{opacity:1},{opacity:0}],{duration:180,easing:'ease-out'}).finished;
    }
    loadingBar.hidden=true;
  }
  function attach(entry,gltf){
    if(!entries.includes(entry))return;
    const object=gltf.scene.clone(true),d=entry.body.sphereDimensions||entry.body.dimensions;
    object.position.y=-d[1]/2;
    object.rotation.y=-THREE.MathUtils.degToRad(entry.body.cameraAzimuth||35);
    entry.anchor.add(object);entry.object=object;entry.baseRotation=object.rotation.y;updateProgress();
  }
  function pump(){
    if(!visible)return;
    prepareEmbodimentModels(entries.map(entry=>entry.body)).catch(()=>{});
    while(active<4 && queue.length){
      queue.sort((a,b)=>modelBytesPending(a.body)-modelBytesPending(b.body));
      const entry=queue.shift();if(!entries.includes(entry))continue;
      if(cache.has(entry.body.id)){attach(entry,cache.get(entry.body.id));continue;}
      active++;
      let request=pending.get(entry.body.id);
      if(!request){request=loadEmbodimentModel(entry.body);pending.set(entry.body.id,request);}
      request.then(gltf=>{cache.set(entry.body.id,gltf);attach(entry,gltf);}).catch(error=>{
        entry.failed=true;console.error(`3D sphere: ${entry.body.id}`,error);
        failLoading(error);
        progress.textContent='Some 3D previews could not load. Use Index to open their details.';
      }).finally(()=>{active--;pending.delete(entry.body.id);pump();});
    }
  }
  function selectAt(clientX,clientY,nearest=false){
    const rect=canvas.getBoundingClientRect(),x=clientX-rect.left,y=clientY-rect.top;
    if(!nearest){
      mouse.set(x/width*2-1,-y/height*2+1);raycaster.setFromCamera(mouse,camera);
      const hits=raycaster.intersectObjects(entries.filter(entry=>entry.object&&entry.anchor.visible).map(entry=>entry.anchor),true);
      if(!hits.length)return null;
      let node=hits[0].object;while(node&&!node.userData.bodyId)node=node.parent;
      return node?entries.find(entry=>entry.body.id===node.userData.bodyId)||null:null;
    }
    let best=null,distance=Infinity;
    for(const entry of entries){
      if(!entry.object||!entry.anchor.visible)continue;
      entry.anchor.getWorldPosition(temp);temp.project(camera);
      const px=(temp.x+1)*width/2,py=(-temp.y+1)*height/2;
      const delta=Math.hypot(x-px,y-py);
      const threshold=width<620?23:29;
      if(delta<distance && (nearest||delta<threshold)){distance=delta;best=entry;}
    }
    return best;
  }
  function open(entry,x,y){
    if(!sceneReady||introPlaying||!entry)return;
    const rect=canvas.getBoundingClientRect();
    openBody(entry.body.id,{getBoundingClientRect:()=>({left:x??rect.left+rect.width/2,top:y??rect.top+rect.height/2,width:1,height:1}),focus:()=>canvas.focus({preventScroll:true})});
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    if(!sceneReady||introPlaying)return;
    drag={x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,time:event.timeStamp};moved=false;vx=vy=0;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    pointer={x:event.clientX,y:event.clientY,type:event.pointerType};
    if(!drag)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>5)moved=true;
    if(moved){
      orbit.rotate(dx*.005,dy*.004);
      const elapsed=Math.max(8,Math.min(40,event.timeStamp-drag.time||16));
      vy=dx*.005*16/elapsed*.72;vx=dy*.004*16/elapsed*.72;
      host.classList.add('is-dragging');updateLabel(null);
    }
    drag.x=event.clientX;drag.y=event.clientY;drag.time=event.timeStamp;
  });
  canvas.addEventListener('pointerup',event=>{
    if(drag&&!moved)open(selectAt(event.clientX,event.clientY),event.clientX,event.clientY);
    if(moved)canvas.blur();drag=null;host.classList.remove('is-dragging');
  });
  canvas.addEventListener('pointercancel',()=>{drag=null;host.classList.remove('is-dragging');});
  canvas.addEventListener('pointerleave',()=>{pointer=null;if(!drag)updateLabel(null);});
  canvas.addEventListener('keydown',event=>{
    if(!sceneReady||introPlaying)return;
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){
      event.preventDefault();orbit.rotate(event.key==='ArrowRight'?.2:event.key==='ArrowLeft'?-.2:0,event.key==='ArrowDown'?.15:event.key==='ArrowUp'?-.15:0);
    }else if(event.key==='Enter'||event.key===' '){event.preventDefault();const r=canvas.getBoundingClientRect();open(selectAt(r.left+r.width/2,r.top+r.height/2,true));}
  });
  function finishIntro(){
    if(!sceneReady||(introPlaying&&!reduced.matches&&introElapsed<INTRO_TIMING.duration))return false;
    introPlaying=false;introStart=null;orbit.sync(root.quaternion);
    document.body.classList.remove('intro-playing','intro-burst','universe-loading','universe-load-error');document.body.classList.add('intro-complete');
    $('#universe-load-message').hidden=true;
    for(const entry of entries){entry.anchor.position.copy(entry.target);entry.anchor.scale.setScalar(entry.baseScale);if(entry.object)entry.object.rotation.y=entry.baseRotation;}
    updateTitleScale();
    window.embodiIntro?.complete();
    document.dispatchEvent?.(new Event('embodi:intro-complete'));
  }
  function replayIntro(){
    if(reduced.matches){finishIntro();return;}
    introPlaying=true;introRequested=performance.now();introStart=null;introElapsed=0;pointer=null;updateLabel(null);vx=vy=0;orbit.reset(-.1,.2);
    document.body.classList.remove('intro-complete','intro-burst');document.body.classList.add('intro-playing');
    window.embodiIntro?.lock();
    window.scrollTo({top:0,behavior:'instant'});
    layoutTitle();
  }
  $('#intro-replay')?.addEventListener('click',replayIntro);
  if(!introPlaying)finishIntro();
  async function warmScene(){
    const warmGeneration=generation;
    try{
      // Reuse shader compilation started while model bytes were arriving.
      if(earlyShaderWarm)await earlyShaderWarm.catch(()=>{});
      // Finish shader compilation, then render all geometry/textures before revealing.
      await renderer.compileAsync(scene,camera);
      renderer.render(scene,camera);
      const gl=renderer.getContext();
      if(gl.isContextLost())throw new Error('WebGL context was lost during preload');
      if(gl.fenceSync){
        const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
        if(!fence)throw new Error('Unable to synchronize the opening render');
        gl.flush();
        try{
          await new Promise((resolve,reject)=>{
            function check(){
              if(gl.isContextLost()){reject(new Error('WebGL context was lost during preload'));return;}
              const status=gl.clientWaitSync(fence,0,0);
              if(status===gl.ALREADY_SIGNALED||status===gl.CONDITION_SATISFIED)resolve();
              else if(status===gl.WAIT_FAILED)reject(new Error('Opening GPU preload failed'));
              else requestAnimationFrame(check);
            }
            check();
          });
        }finally{gl.deleteSync(fence);}
      }else{gl.finish();}
      if(warmGeneration!==generation||loadFailed)return;
      gpuReady=true;updateProgress();
      await hideLoadingBar();
      if(warmGeneration!==generation||loadFailed)return;
      sceneReady=true;host.setAttribute('aria-busy','false');canvas.tabIndex=0;
      document.documentElement.dataset.openingReady='true';
      document.dispatchEvent?.(new Event('embodi:opening-ready'));
      if(!introPlaying||reduced.matches)finishIntro();
    }catch(error){if(warmGeneration===generation)failLoading(error);}
  }
  function frame(now){
    const rawDt=now-last||16,dt=Math.min(40,rawDt);last=now;
    if(visible && !document.hidden && !$('#showroom').open && !$('#body-universe').hidden){
      const loaded=entries.filter(entry=>entry.object).length;
      if(!sceneReady){
        // Compile shared shaders during downloading; render the complete scene before reveal.
        root.rotation.set(-.1,-.25,0);
        for(const entry of entries){
          entry.anchor.position.copy(entry.target);entry.anchor.scale.setScalar(entry.baseScale);entry.anchor.visible=true;
          if(entry.object)entry.object.rotation.y=entry.baseRotation;
        }
        if(!earlyShaderWarm&&!loadFailed&&loaded>0&&environmentReady&&titleReady){
          earlyShaderWarm=renderer.compileAsync(scene,camera);
          // The final full-scene compilation below remains the error/readiness gate.
          earlyShaderWarm.catch(()=>{});
        }
        if(!warming&&!loadFailed&&loaded===entries.length&&loaded>0&&active===0&&queue.length===0&&environmentReady&&wallReady&&titleReady){
          warming=true;
          warmScene();
        }
      }else if(introPlaying){
        if(introStart===null && now-introRequested>INTRO_TIMING.minHold){
          introStart=now;introElapsed=0;
          document.body.classList.remove('universe-loading');document.body.classList.add('intro-burst');
        }
        if(introStart!==null)introElapsed+=Math.min(rawDt,100);
        const elapsed=introElapsed;
        const phase=THREE.MathUtils.clamp(elapsed/INTRO_TIMING.duration,0,1),eased=1-Math.pow(1-phase,3);
        root.rotation.set(-.1,-.25+.45*eased+elapsed*.000037,0);
        for(const entry of entries){
          if(introStart===null){
            // Render and upload every mesh behind the opaque title cover.
            entry.anchor.position.copy(entry.target);entry.anchor.scale.setScalar(entry.baseScale);entry.anchor.visible=true;
            if(entry.object)entry.object.rotation.y=entry.baseRotation;
            continue;
          }
          const p=THREE.MathUtils.clamp((elapsed-entry.burstDelay)/INTRO_TIMING.burst,0,1);
          const q=p-1,f=1+2.70158*q*q*q+1.70158*q*q;
          entry.anchor.position.copy(entry.target).multiplyScalar(f);
          entry.anchor.scale.setScalar(entry.baseScale*(1-Math.pow(1-p,3)));
          entry.anchor.visible=true;
          if(entry.object)entry.object.rotation.y=entry.baseRotation+Math.pow(1-p,3)*entry.burstSpin;
        }
        if(elapsed>=INTRO_TIMING.duration)finishIntro();
      }else{
        if(!drag){orbit.rotate(vy*dt/16,vx*dt/16);const damping=Math.pow(.94,dt/16);vy*=damping;vx*=damping;
          if(entries.length>8&&!paused&&Math.abs(vy)<.0001&&!canvas.matches(':focus-visible'))orbit.rotate(dt*.000037,0);
        }
        root.quaternion.copy(orbit.quaternion);
      }
      // Both hemispheres remain visible through the full opening and idle orbit.
      updateTitleScale();
      if(sceneReady)renderer.render(scene,camera);
      if(perf){
        const phase=!sceneReady?(loadFailed?'load-error':'loading'):introPlaying?(introStart===null?'warmup':'burst'):'orbit';
        if(phase!==perfPhase){perfSamples.length=0;perfPhase=phase;}
        perfSamples.push(rawDt);if(perfSamples.length>180)perfSamples.shift();
        if(++perfFrames%20===0){const sorted=[...perfSamples].sort((a,b)=>a-b),median=sorted[Math.floor(sorted.length*.5)],p95=sorted[Math.floor(sorted.length*.95)];perf.textContent=`${phase} | models ${loaded}/${entries.length} | ${Math.round(1000/median)} fps | median ${median.toFixed(1)} ms | p95 ${p95.toFixed(1)} ms | ${renderer.info.render.calls} draws`; }
      }
      if(sceneReady&&!introPlaying&&pointer&&!drag&&now-lastPick>100){
        const picked=selectAt(pointer.x,pointer.y);updateLabel(picked);lastPick=now;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return {setBodies(next){
    bodies=next;const modeled=next.filter(body=>body.sphereModel&&!body.sphereHidden),sig=modeled.map(body=>body.id).join('|');
    $('#sphere-empty').hidden=modeled.length!==0;
    $('#sphere-empty p').textContent=next.length?'A 3D model is not available for this selection.':'No embodiments found.';
    $('#sphere-reset').textContent=next.length?'Open embodiment details ↗':'Clear search and filters ↗';
    $('#sphere-reset').dataset.openBody=next.length?next[0].id:'';
    $('.universe-caption>.mono-label').textContent=`${modeled.length} ${modeled.length===1?'BODY':'BODIES'}. ALL IN 3D.`;
    if(signature===sig)return;signature=sig;generation++;
    sceneReady=false;warming=false;gpuReady=false;displayedProgress=0;loadingBar.hidden=false;document.body.classList.add('universe-loading');host.setAttribute('aria-busy','true');
    root.clear();entries=[];queue=[];updateLabel(null);
    const compact=modeled.length<=8;$('#body-universe').classList.toggle('is-compact',compact);
    if(compact){orbit.reset();vx=vy=0;}
    const groups=[...new Set(modeled.map(body=>body.category))].map(category=>modeled.filter(body=>body.category===category));
    const arranged=[];while(groups.some(group=>group.length))groups.forEach(group=>{if(group.length)arranged.push(group.shift());});
    const scale=compact?.62:modeled.length<30?.40:.29;
    entries=arranged.map((body,i)=>{
      const phi=compact?0:Math.asin(1-2*(i+.5)/arranged.length);
      const theta=compact?(arranged.length===1?0:(i/(arranged.length-1)-.5)*2.2):i*Math.PI*(3-Math.sqrt(5));
      const normal=new THREE.Vector3(Math.cos(phi)*Math.sin(theta),Math.sin(phi),Math.cos(phi)*Math.cos(theta));
      const anchor=new THREE.Group();anchor.position.copy(normal).multiplyScalar(radius);
      anchor.userData.bodyId=body.id;anchor.quaternion.setFromRotationMatrix(matrix.lookAt(normal,origin,up));anchor.scale.setScalar(scale);root.add(anchor);
      return {body,anchor,object:null,target:anchor.position.clone(),baseScale:scale,baseRotation:0,burstDelay:(i*73%INTRO_TIMING.stagger),burstSpin:((i*13%17)/17-.5)*Math.PI*5};
    });
    queue=[...entries].sort((a,b)=>b.anchor.position.z-a.anchor.position.z);
    resize();updateProgress();pump();
  }};
}
