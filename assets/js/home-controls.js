if (location.protocol === 'file:') {
  const message = document.getElementById('universe-load-message');
  document.body.classList.add('universe-load-error');
  document.getElementById('intro-load-bar').style.display = 'none';
  message.hidden = false;
  message.style.fontSize = '14px';
  message.innerHTML = '<p>请通过本地网页服务预览此页面。</p><p>在 tools 文件夹中双击 <strong>preview.command</strong>，启动后会自动打开网页。</p>';
} else {
window.embodiLoadingError=()=>{document.body.classList.add('universe-load-error');const message=document.getElementById('universe-load-message');if(message)message.hidden=false;};
    (()=>{
      const root=document.documentElement,shielded=new Map();
      const restoration=history.scrollRestoration;
      const scrollKeys=new Set([' ','Spacebar','PageDown','PageUp','Home','End','ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Escape']);
      let locked=false,pendingHash='';
      function shield(){
        if(!locked)return;
        for(const node of document.querySelectorAll('.site-header,#mobile-nav,.skip-link,main>section:not(#universe),footer,#body-universe,#intro-replay,.universe-discover')){
          if(!shielded.has(node))shielded.set(node,node.inert);
          node.inert=true;
        }
      }
      function stayAtTop(){
        if(!locked)return;
        document.body.scrollTop=document.body.scrollLeft=0;
        root.scrollTop=root.scrollLeft=0;
        window.scrollTo({top:0,left:0,behavior:'instant'});
      }
      function lock(target=''){
        locked=true;pendingHash=target;
        history.scrollRestoration='manual';root.classList.add('intro-locked');
        stayAtTop();shield();
      }
      function complete(){
        if(!locked)return;
        locked=false;root.classList.remove('intro-locked');
        for(const [node,inert] of shielded)node.inert=inert;
        shielded.clear();history.scrollRestoration=restoration;
        const target=pendingHash;pendingHash='';
        if(target&&target!=='#universe')requestAnimationFrame(()=>{
          if(locked)return;
          let id;try{id=decodeURIComponent(target.slice(1));}catch{return;}
          document.getElementById(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
        });
      }
      const blockScroll=event=>{if(locked)event.preventDefault();};
      window.addEventListener('wheel',blockScroll,{passive:false,capture:true});
      window.addEventListener('touchmove',blockScroll,{passive:false,capture:true});
      window.addEventListener('keydown',event=>{
        if(locked&&scrollKeys.has(event.key)&&!(event.key===' '&&event.target?.closest('button')))event.preventDefault();
      },{capture:true});
      document.addEventListener('click',event=>{if(locked&&event.target.closest('a[href^="#"]'))event.preventDefault();},{capture:true});
      window.addEventListener('scroll',()=>{if(locked&&(window.scrollY||window.scrollX||document.body.scrollTop||document.body.scrollLeft||root.scrollTop||root.scrollLeft))stayAtTop();},{capture:true});
      window.addEventListener('pageshow',stayAtTop);
      document.addEventListener('DOMContentLoaded',shield);
      window.embodiIntro={lock,complete};
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.body.classList.replace('intro-playing','intro-complete');
      lock(location.hash);
    })();

(() => {
        const section = document.getElementById('contributors');
        for (const list of section.querySelectorAll('.contributors-list')) {
          const copy = list.cloneNode(true);
          copy.setAttribute('aria-hidden', 'true');
          list.after(copy);
        }
        section.classList.add('has-marquee');
        const loadLogos = () => {
          for (const image of section.querySelectorAll('[data-contributor-src]')) {
            image.src = image.dataset.contributorSrc;
            delete image.dataset.contributorSrc;
          }
        };
        const watchLogos = () => {
          if (!('IntersectionObserver' in window)) {
            loadLogos();
            return;
          }
          const observer = new IntersectionObserver(entries => {
            if (!entries.some(entry => entry.isIntersecting)) return;
            observer.disconnect();
            loadLogos();
          }, { rootMargin: '220px' });
          observer.observe(section);
        };
        if (document.body.classList.contains('intro-complete')) watchLogos();
        else document.addEventListener('embodi:intro-complete', watchLogos, { once: true });
      })();

(() => {
        const copy = document.getElementById('copy-citation');
        const citation = document.getElementById('citation-bibtex');
        const status = document.getElementById('citation-copy-status');
        copy.hidden = false;
        copy.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(citation.textContent);
            status.textContent = 'Copied';
          } catch {
            status.textContent = 'Select the BibTeX to copy it.';
          }
        });
      })();

}
