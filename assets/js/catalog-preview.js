export function createCatalogPreview(host){
  let impl,started=false,bodies=[],failure=null;
  function unavailable(error){
    failure=error;
    console.error('Catalog 3D previews unavailable',error);
    host.querySelectorAll('.body-preview').forEach(slot=>{
      slot.setAttribute('aria-busy','false');slot.querySelector('.body-preview-status').textContent='3D preview unavailable';
    });
  }
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting||started)return;started=true;
    import('./catalog3d.js').then(({create3DCatalog})=>{impl=create3DCatalog(host);impl.setBodies(bodies);}).catch(unavailable);
    observer.disconnect();
  },{rootMargin:'500px'});
  observer.observe(host);
  return {setBodies(next){bodies=next;if(failure){unavailable(failure);return;}if(impl){try{impl.setBodies(next);}catch(error){unavailable(error);}}}};
}
