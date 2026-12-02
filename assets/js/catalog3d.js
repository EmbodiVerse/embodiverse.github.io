import * as THREE from 'three';
import {loadEmbodimentModel,loadStudioTexture} from './embodiment-assets.js';
import {previewCamera,previewViewport} from './catalog3d-layout.js';

export function create3DCatalog(host){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0x000000,0);renderer.autoClear=false;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.96;
  const canvas=renderer.domElement;canvas.className='catalog-canvas';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
  const camera=new THREE.PerspectiveCamera(35,1,.1,100),cache=new Map();camera.position.set(0,2,7);camera.lookAt(0,0,0);
  let entries=[],environment=null,width=0,height=0,pixelRatio=0,frameId=0,last=0,contextLost=false,paused=reduced.matches;
  const motion=document.createElement('button');motion.className='catalog-motion';
  function motionLabel(){motion.textContent=paused?'Resume 3D previews':'Pause 3D previews';motion.setAttribute('aria-pressed',String(paused));}
  motionLabel();motion.addEventListener('click',()=>{paused=!paused;motionLabel();invalidate();});
  host.parentElement.querySelector('.catalog-meta').append(motion);
  function invalidate(){if(!frameId)frameId=requestAnimationFrame(frame);}
  function label(entry,message){
    if(!entry.slot)return;
    entry.slot.classList.remove('is-ready');entry.slot.setAttribute('aria-busy','false');entry.slot.querySelector('.body-preview-status').textContent=message;
  }
  function makeScene(){
    const scene=new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xf1f3ff,0x687478,1));
    const key=new THREE.DirectionalLight(0xfff4e7,1.7);key.position.set(-5,7,8);scene.add(key);
    const rim=new THREE.DirectionalLight(0xb8d2ff,1.8);rim.position.set(5,2,-4);scene.add(rim);
    const fill=new THREE.DirectionalLight(0xffffff,.5);fill.position.set(5,0,6);scene.add(fill);
    scene.environmentIntensity=.45;return scene;
  }
  async function load(entry){
    if(entry.loading||entry.ready||entry.failed)return;entry.loading=true;
    try{
      const [gltf]=await Promise.all([loadEmbodimentModel(entry.body,'catalog'),environmentReady]);
      const object=gltf.scene.clone(true),pivot=new THREE.Group(),dimensions=entry.body.catalogDimensions||entry.body.sphereDimensions||entry.body.dimensions;
      object.position.y=-dimensions[1]/2;pivot.add(object);
      pivot.rotation.y=-THREE.MathUtils.degToRad(entry.body.cameraAzimuth||35);
      entry.scene=makeScene();entry.scene.environment=environment;entry.scene.add(pivot);entry.pivot=pivot;
      await renderer.compileAsync(entry.scene,camera);entry.ready=true;
    }catch(error){entry.failed=true;console.error(`Catalog 3D: ${entry.body.id}`,error);label(entry,'3D preview unavailable');}
    finally{entry.loading=false;invalidate();}
  }
  const observer=new IntersectionObserver(changes=>{
    for(const change of changes){
      const entry=cache.get(change.target.dataset.previewBody);
      if(!entry||entry.slot!==change.target)continue;
      entry.near=change.isIntersecting;if(entry.near)load(entry);
    }
    invalidate();
  },{rootMargin:'220px'});
  const pmrem=new THREE.PMREMGenerator(renderer);
  const environmentReady=loadStudioTexture().then(texture=>{
    environment=pmrem.fromEquirectangular(texture).texture;texture.dispose();pmrem.dispose();
    for(const entry of cache.values())if(entry.scene)entry.scene.environment=environment;
    invalidate();
  }).catch(error=>{pmrem.dispose();console.warn('Catalog studio lighting unavailable',error);});
  function frame(now){
    frameId=0;
    if(contextLost||document.hidden||document.querySelector('dialog[open]')){canvas.hidden=true;last=0;return;}
    const ratio=Math.min(devicePixelRatio,1.25);
    if(width!==innerWidth||height!==innerHeight||pixelRatio!==ratio){
      width=innerWidth;height=innerHeight;pixelRatio=ratio;renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);
      canvas.style.width=`${width}px`;canvas.style.height=`${height}px`;
    }
    const dt=last?Math.min(40,now-last):0;last=now;
    renderer.setScissorTest(false);renderer.clear(true,true,true);renderer.setScissorTest(true);
    let drawn=0;
    for(const entry of entries){
      if(!entry.near||!entry.ready||!entry.slot?.isConnected)continue;
      const viewport=previewViewport(entry.slot.getBoundingClientRect(),width,height);if(!viewport)continue;
      const {distance,elevation}=previewCamera(entry.body.catalogDimensions||entry.body.sphereDimensions||entry.body.dimensions,viewport.width/viewport.height);
      camera.aspect=viewport.width/viewport.height;camera.position.set(0,distance*Math.sin(elevation),distance*Math.cos(elevation));camera.lookAt(0,0,0);camera.updateProjectionMatrix();
      if(!paused)entry.pivot.rotation.y+=dt*.000105;
      renderer.setViewport(viewport.left,viewport.bottom,viewport.width,viewport.height);
      renderer.setScissor(viewport.x,viewport.y,viewport.clipWidth,viewport.clipHeight);
      renderer.render(entry.scene,camera);drawn++;
      entry.slot.classList.add('is-ready');entry.slot.setAttribute('aria-busy','false');
    }
    canvas.hidden=!drawn;
    if(drawn&&!paused)invalidate();else last=0;
  }
  window.addEventListener('scroll',invalidate,{passive:true,capture:true});window.addEventListener('resize',invalidate,{passive:true});
  document.addEventListener('visibilitychange',invalidate);reduced.addEventListener('change',event=>{paused=event.matches;motionLabel();invalidate();});
  new ResizeObserver(invalidate).observe(host);
  new MutationObserver(invalidate).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.fonts.ready.then(invalidate);
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();contextLost=true;canvas.hidden=true;for(const entry of entries)label(entry,'3D preview unavailable');});
  canvas.addEventListener('webglcontextrestored',()=>{contextLost=false;invalidate();});
  return {setBodies(bodies){
    observer.disconnect();for(const entry of entries){entry.near=false;entry.slot=null;}
    const slots=new Map([...host.querySelectorAll('.body-preview')].map(slot=>[slot.dataset.previewBody,slot]));
    entries=bodies.filter(body=>body.sphereModel).map(body=>{
      let entry=cache.get(body.id);if(!entry){entry={body,slot:null,near:false,ready:false,loading:false,failed:false};cache.set(body.id,entry);}
      entry.slot=slots.get(body.id);if(entry.slot){observer.observe(entry.slot);if(entry.failed)label(entry,'3D preview unavailable');}
      return entry;
    });
    invalidate();
  }};
}
