import {loadViewer,prepareShowroomAssets,prioritizeDetailModel,prioritizeDetailModels,detailModelSource} from './showroom-assets.js';
const $ = selector => document.querySelector(selector);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function createUniverse(openBody) {
  let impl, bodies=[], started=false;
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting||started)return;started=true;
    import('./universe3d.js').then(({create3DUniverse})=>{impl=create3DUniverse(openBody);impl.setBodies(bodies);}).catch(error=>{
      console.error('3D collection unavailable',error);
      window.embodiLoadingError();
    });observer.disconnect();
  },{rootMargin:'300px'});
  observer.observe($('#body-sphere'));
  return {setBodies(next){bodies=next;if(impl)impl.setBodies(next);}};
}

export function createShowroom({categoryLabel}) {
  const dialog=$('#showroom'), media=$('#showroom-media'), stage=$('#showroom-stage');
  let collection=[], current=null, trigger=null, token=0, paused=reducedMotion.matches, activeViewer=null, loading=false;
  let cleanupLoad=()=>{};
  const animate=(element,frames,options={})=> !reducedMotion.matches ? element.animate(frames,{duration:650,easing:'cubic-bezier(.22,.68,.13,1)',...options}) : null;
  function setBusy(value) { loading=value; $('#showroom-loading').hidden=!value; media.setAttribute('aria-busy',String(value)); }
  function rotationLabel() {
    $('#model-motion').textContent=paused?'▶ Resume rotation':'Ⅱ Pause rotation';
    $('#model-motion').setAttribute('aria-pressed',String(paused));
    if(activeViewer) activeViewer.autoRotate=!paused;
  }
  $('#model-motion').addEventListener('click',()=>{ paused=!paused; rotationLabel(); });
  reducedMotion.addEventListener('change',event=>{ paused=event.matches; rotationLabel(); });
  function fitCamera(viewer,body) {
    const dimensions=body.dimensions||[2.3,2.3,2.3], height=dimensions[1]+.2, radius=body.plinthRadius||1.3;
    const aspect=Math.max(.7,stage.clientWidth/stage.clientHeight), fov=35;
    const elevation=18*Math.PI/180;
    const halfHeight=height/2;
    const depth=halfHeight*Math.sin(elevation)+radius*Math.cos(elevation);
    const vertical=halfHeight*Math.cos(elevation)+radius*Math.sin(elevation);
    const distance=(depth+Math.max(vertical,radius/aspect)/Math.tan(fov*Math.PI/360))*1.08;
    viewer.setAttribute('camera-target',`0m ${(dimensions[1]-.2)/2}m 0m`);
    viewer.setAttribute('camera-orbit',`${body.cameraAzimuth||35}deg 72deg ${distance}m`);
    viewer.setAttribute('min-camera-orbit',`auto 20deg ${distance*.55}m`);
    viewer.setAttribute('max-camera-orbit',`auto 88deg ${distance*1.8}m`);
  }
  function details(body) {
    $('#showroom-id').textContent=`${body.id} / EMBODIMENT`;
    $('#showroom-title').textContent=body.name;
    $('#showroom-category').innerHTML=categoryLabel(body.category, body.subcategory);
    $('#showroom-description').textContent=body.description;
    const index=collection.findIndex(item=>item.id===body.id), total=collection.length;
    $('#showroom-position').textContent=`${String(index+1).padStart(3,'0')} / ${String(total).padStart(3,'0')}`;
    $('#showroom-progress').style.width=`${(index+1)/total*100}%`;
    $('#showroom-prev-name').textContent=collection[(index-1+total)%total].name;
    $('#showroom-next-name').textContent=collection[(index+1)%total].name;
    $('#showroom-prev').disabled=$('#showroom-next').disabled=total<2;
    $('#showroom-copy').scrollTop=0;
  }
  async function show(body,direction=1) {
    const request=++token; cleanupLoad(); current=body; activeViewer=null; setBusy(true);
    const old=Array.from(media.children);
    for(const node of old) {
      node.classList.add('outgoing');
      const a=animate(node,[{opacity:1,transform:'translateX(0) rotateY(0)'},{opacity:0,transform:`translateX(${-direction*70}px) rotateY(${-direction*8}deg)`}],{duration:420});
      if(a) a.finished.catch(()=>{}).then(()=>node.remove()); else node.remove();
    }
    details(body); animate($('#showroom-copy'),[{opacity:0,transform:`translateX(${direction*25}px)`},{opacity:1,transform:'translateX(0)'}]);
    function ready(element,isModel) {
      if(request!==token || !dialog.open) { element.remove(); return; }
      setBusy(false); element.style.opacity='1';
      $('#showroom-mode').textContent=isModel?'LIVE 3D · STUDIO VIEW':'IMAGE PREVIEW';
      $('#model-motion').hidden=!isModel;
      $('#showroom-interact').textContent=isModel?'DRAG TO LOOK AROUND · SCROLL TO ZOOM':'3D VIEW NOT AVAILABLE FOR THIS EMBODIMENT';
      animate(element,[{opacity:0,transform:`translateX(${direction*85}px) rotateY(${direction*7}deg)`},{opacity:1,transform:'translateX(0) rotateY(0)'}]);
    }
    let fallbackShown=false;
    function imageFallback() {
      if(request!==token || !dialog.open) return;
      fallbackShown=true;
      cleanupLoad(); activeViewer=null;
      media.querySelectorAll('model-viewer:not(.outgoing)').forEach(node=>node.remove());
      const element=document.createElement('div'); element.className='showroom-image';
      if(body.poster||body.image) {
        const image=new Image(); image.alt=`${body.name} project rendering`; image.src=body.poster||body.image; element.append(image);
      } else { element.textContent='Preview coming soon'; }
      media.append(element); ready(element,false);
    }
    $('#showroom-mode').textContent=body.model?'LOADING 3D':'IMAGE PREVIEW';
    $('#model-motion').hidden=true;
    if(!body.model) { imageFallback(); return; }
    try {
      const timer=setTimeout(imageFallback,45000);
      cleanupLoad=()=>clearTimeout(timer);
      const [,source]=await Promise.all([loadViewer(),detailModelSource(body)]);
      if(request!==token || !dialog.open || fallbackShown) return;
      const viewer=document.createElement('model-viewer'); activeViewer=viewer;
      viewer.setAttribute('alt',`${body.name}, a real 3D embodiment on a circular metal display platform`);
      viewer.setAttribute('environment-image','./media/environments/softboxes.hdr');
      viewer.setAttribute('exposure','0.92'); viewer.setAttribute('tone-mapping','aces');
      viewer.setAttribute('camera-controls',''); viewer.setAttribute('disable-pan',''); viewer.setAttribute('interaction-prompt','none');
      viewer.setAttribute('auto-rotate-delay','0'); viewer.setAttribute('rotation-per-second','9deg');
      viewer.setAttribute('field-of-view','35deg'); viewer.setAttribute('shadow-intensity','0');
      viewer.setAttribute('touch-action','pan-y'); viewer.setAttribute('loading','eager'); viewer.style.opacity='0';
      fitCamera(viewer,body); rotationLabel();
      viewer.addEventListener('load',async()=>{ clearTimeout(timer); if(request!==token || !viewer.isConnected) return; fitCamera(viewer,body); await viewer.updateComplete; viewer.jumpCameraToGoal(); ready(viewer,true); },{once:true});
      viewer.addEventListener('error',imageFallback,{once:true});
      media.append(viewer); viewer.src=source;
    } catch(error) { console.error('3D preview unavailable',error); imageFallback(); }
  }
  new ResizeObserver(()=>{ if(activeViewer && current && !loading) fitCamera(activeViewer,current); }).observe(stage);
  function navigate(direction) {
    if(!current || !dialog.open || $('#detail-dialog')?.open || collection.length<2) return;
    const index=collection.findIndex(body=>body.id===current.id);
    show(collection[(index+direction+collection.length)%collection.length],direction);
  }
  $('#showroom-prev').addEventListener('click',()=>navigate(-1));
  $('#showroom-next').addEventListener('click',()=>navigate(1));
  function close() {
    if(!dialog.open) return;
    const a=animate(dialog,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.97)'}],{duration:280});
    if(a) a.finished.catch(()=>{}).then(()=>dialog.close()); else dialog.close();
  }
  $('#showroom-close').addEventListener('click',close);
  $('.showroom-brand').addEventListener('click',event=>{event.preventDefault();close();});
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  dialog.addEventListener('close',()=>{++token; cleanupLoad(); media.replaceChildren(); activeViewer=null; if(!$('#detail-dialog')?.open) document.body.classList.remove('dialog-open'); trigger?.focus({preventScroll:true});});
  dialog.addEventListener('keydown',event=>{
    if($('#detail-dialog')?.open || ['BUTTON','INPUT'].includes(event.target.tagName) && event.key===' ') return;
    if(event.key==='ArrowLeft'||event.key==='ArrowRight') {event.preventDefault();navigate(event.key==='ArrowLeft'?-1:1);}
  });
  let swipe=null;
  // The bottom rail is a swipe surface; dragging the model itself rotates its camera.
  $('.showroom-bottom').addEventListener('pointerdown',event=>{swipe={x:event.clientX,y:event.clientY};});
  $('.showroom-bottom').addEventListener('pointerup',event=>{if(swipe && Math.abs(event.clientX-swipe.x)>45 && Math.abs(event.clientY-swipe.y)<40) navigate(event.clientX>swipe.x?-1:1);swipe=null;});
  return {
    prepare:prepareShowroomAssets,
    prioritize:prioritizeDetailModels,
    preload:prioritizeDetailModel,
    open(body,bodies,source) {
      collection=bodies.length?bodies:[body]; trigger=source||document.activeElement;
      if(!dialog.open) {
        dialog.showModal(); document.body.classList.add('dialog-open');
        const rect=source?.getBoundingClientRect(), x=rect?rect.left+rect.width/2:innerWidth/2, y=rect?rect.top+rect.height/2:innerHeight/2;
        animate(dialog,[{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${Math.hypot(innerWidth,innerHeight)}px at ${x}px ${y}px)`}],{duration:800});
      }
      show(body); $('#showroom-close').focus({preventScroll:true});
    }
  };
}
