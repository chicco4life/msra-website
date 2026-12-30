/* An animated vector plate. Geometry is illustrative, never a measure of study data. */
(() => {
  'use strict';
  let instance, paused=false;
  const repeat=(n,render)=>Array.from({length:n},(_,i)=>render(i)).join('');
  const rotate=(seconds,angle=0)=>`<animateTransform attributeName="transform" type="rotate" from="${angle}" to="${angle+Math.sign(seconds)*360}" dur="${Math.abs(seconds)}s" repeatCount="indefinite"/>`;
  const dot=(r,x,y,fill='#1456c5')=>`<circle r="${r}" cx="${x}" cy="${y}" fill="${fill}" stroke="white" stroke-width="2"/>`;
  const motion=(attr,vals,duration)=>`<animate attributeName="${attr}" values="${vals}" dur="${duration}s" repeatCount="indefinite"/>`;
  function dial(){
    const ticks=repeat(120,i=>`<path transform="rotate(${i*3})" d="M0 -219v${i%10===0?14:i%5===0?9:4}" stroke-width="${i%10===0?1.8:1}" opacity="${i%5===0?.85:.42}"/>`);
    const leader=repeat(4,i=>{
      const x=i%2?1:-1,y=i<2?-1:1;
      return `<g class="lab-leader" transform="scale(${x} ${y})">
        <path d="M125 125L188 188H305" stroke-width="1.2"/>
        <path d="M125 125L188 188H305" pathLength="100" stroke-width="3" stroke-dasharray="7 93" stroke-linecap="round">${motion('stroke-dashoffset','100;0',3.1+i*.39)}</path>
        ${dot(5,125,125)}
        <circle cx="125" cy="125" r="8">${motion('r','5;19',2.7+i*.21)}${motion('opacity','1;0',2.7+i*.21)}</circle></g>`;
    });
    const latitudes=repeat(9,i=>`<ellipse rx="${25+i*17}" ry="177" opacity=".1" transform="rotate(-28)"/>`);
    return `<svg viewBox="-340 -268 680 536" fill="none" stroke="#1456c5" aria-hidden="true">
      <g opacity=".24" stroke-dasharray="2 6"><path d="M-334 0H334M0 -260V260"/><circle r="255"/><circle r="230"/></g>
      <circle r="218" opacity=".32"/><circle r="177" fill="white" stroke-opacity=".55"/>
      ${latitudes}
      <g>${rotate(100)}${ticks}</g>
      <g>${rotate(-40,11)}<circle r="197" stroke="#84ccea" stroke-width="2" stroke-dasharray="210 41 25 62 87 105 32 41 137 498"/>
      ${dot(6,197,0)}${dot(5,-197,0)}${dot(4,0,-197)}</g>
      <g>${rotate(26,-72)}<circle r="230" stroke-dasharray="46 1399" stroke-width="2.4" transform="rotate(-11.5)"/>${dot(10,230,0,'#ffd161')}</g>
      <g transform="rotate(-19)"><ellipse rx="294" ry="91" opacity=".32"/>
        <circle r="5" fill="#1456c5" stroke="white" stroke-width="2"><animateMotion path="M294 0A294 91 0 1 1 -294 0A294 91 0 1 1 294 0" dur="16s" repeatCount="indefinite"/></circle>
      </g>
      ${leader}
      <g stroke-width="1.3" opacity=".72"><path d="M-265 0h14m-7 -7v14M251 0h14m-7 -7v14M0 -247v-14m-7 7h14M0 247v14m-7 -7h14"/></g>
    </svg>`;
  }
  function field(){
    // Each family of cubic Béziers shares endpoints. Offset handles give a travelling fold.
    const path=(i,p)=>{
      const k=i/18;
      return `M-60 ${424+k*174} C220 ${738-k*141+p*60} 486 ${392+k*265-p*54} 725 ${480+k*77} S1000 ${128+k*397+p*92} 1240 ${290+k*105} S1460 ${340-k*286-p*99} 1660 ${140+k*208}`;
    };
    return `<svg viewBox="0 0 1600 650" preserveAspectRatio="none" fill="none" stroke="#1456c5" aria-hidden="true">
      ${repeat(19,i=>{const values=[0,1,0,-1,0].map(p=>path(i,p)).join(';');
        return `<path d="${path(i,0)}" opacity="${.14+i*.008}" stroke-width=".9">${motion('d',values,14)}</path>`+
        (i%6?'':`<path d="${path(i,0)}" opacity=".72" pathLength="1000" stroke-linecap="round" stroke-width="3" stroke-dasharray="1 249">${motion('d',values,14)}${motion('stroke-dashoffset','250;0',7+i*.17)}</path>`);
      })}
    </svg>`;
  }
  function destroy(){instance?.destroy();instance=null}
  function mount(root=document){
    destroy();
    const host=root.querySelector('[data-lab-network]');
    if(!host)return;
    const hero=host.closest('.lab-plate'), button=hero.querySelector('[data-lab-motion]');
    const sky=hero.querySelector('.lab-currents'),inset=host.querySelector('.lab-orbits');
    sky.innerHTML=field();inset.innerHTML=dial();
    const diagrams=[sky.firstElementChild,inset.firstElementChild];
    const pref=matchMedia('(prefers-reduced-motion: reduce)');
    let visible=true;
    const sync=()=>{
      const state=pref.matches?'reduced':paused?'paused':document.hidden||!visible?'idle':'running';
      host.dataset.motionState=state;
      diagrams.forEach(svg=>state==='running'?svg.unpauseAnimations?.():svg.pauseAnimations?.());
      button.disabled=pref.matches;
      button.textContent=pref.matches?'Motion off':paused?button.dataset.resume:button.dataset.pause;
      button.dataset.paused=String(pref.matches||paused);
    };
    const toggle=()=>{paused=!paused;sync()};
    button.addEventListener('click',toggle);
    pref.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    observer.observe(hero);
    sync();
    instance={destroy(){
      observer.disconnect();document.removeEventListener('visibilitychange',sync);
      pref.removeEventListener('change',sync);button.removeEventListener('click',toggle);
      diagrams.forEach(svg=>svg.remove());
    }};
  }
  window.MSRALabNetwork=Object.freeze({mount,destroy});
})();

/* Accessible Library views. Reading content remains ordinary HTML. */
(() => {
  'use strict';
  let cleanups=[];
  function routeLocation() {
    return location.hash.startsWith('#/') ? new URL(location.hash.slice(1),'https://review.invalid') : new URL(location.href);
  }
  function viewFromLocation() {
    const url=routeLocation();
    const view=url.searchParams.get('view');
    if(view==='publications' || (!view && url.hash==='#sources')) return 'publications';
    return 'guides';
  }
  function routeHref(value) {
    return typeof localHref==='function' ? localHref(value) : value;
  }
  function persistView(view) {
    const url=routeLocation();
    if(view==='publications') url.searchParams.set('view','publications');
    else url.searchParams.delete('view');
    if(['#sources','#articles'].includes(url.hash)) url.hash='';
    const route=`${url.pathname}${url.search}${url.hash}`;
    history.replaceState(history.state,'',location.hash.startsWith('#/') ? '#'+route : route);
  }
  function destroy() {cleanups.forEach(cleanup=>cleanup());cleanups=[];}
  function mount(root=document) {
    destroy();
    const browsers=root.matches?.('[data-library-browser]') ? [root] : [...root.querySelectorAll('[data-library-browser]')];
    browsers.forEach(browser=>{
      const tabs=[...browser.querySelectorAll('[data-library-tabs] [data-library-view]')];
      if(!tabs.length) return;
      const panels=[...browser.querySelectorAll('[data-library-panel]')];
      const apply=(value,focus=false,persist=false)=>{
        const view=value==='publications' ? 'publications' : 'guides';
        const selected=tabs.find(tab=>tab.dataset.libraryView===view);
        browser.dataset.libraryActiveView=view;
        tabs.forEach(tab=>{
          const active=tab===selected;
          tab.setAttribute('aria-selected',String(active));
          tab.tabIndex=active?0:-1;
        });
        panels.forEach(panel=>{
          panel.hidden=panel.dataset.libraryPanel!=='shared' && panel.dataset.libraryPanel!==view;
          if(panel.dataset.libraryPanel==='shared') panel.setAttribute('aria-labelledby',selected.id);
        });
        browser.querySelectorAll('[data-library-show]').forEach(element=>{element.hidden=element.dataset.libraryShow!==view;});
        browser.querySelectorAll('[data-library-topic-link]').forEach(anchor=>{
          anchor.setAttribute('href',routeHref(view==='publications' ? anchor.dataset.publicationHref : anchor.dataset.guideHref));
          anchor.setAttribute('aria-label',view==='publications' ? anchor.dataset.publicationLabel : anchor.dataset.guideLabel);
        });
        browser.querySelectorAll('[data-library-return]').forEach(anchor=>{
          anchor.setAttribute('href',routeHref('/research/'+(view==='publications' ? '?view=publications' : '')+'#topics'));
        });
        if(persist) persistView(view);
        if(focus) selected.focus();
      };
      tabs.forEach(tab=>{
        const click=()=>apply(tab.dataset.libraryView,false,true);
        const keydown=event=>{
          let index=tabs.indexOf(tab);
          if(event.key==='ArrowRight' || event.key==='ArrowDown') index=(index+1)%tabs.length;
          else if(event.key==='ArrowLeft' || event.key==='ArrowUp') index=(index-1+tabs.length)%tabs.length;
          else if(event.key==='Home') index=0;
          else if(event.key==='End') index=tabs.length-1;
          else return;
          event.preventDefault();apply(tabs[index].dataset.libraryView,true,true);
        };
        tab.addEventListener('click',click);tab.addEventListener('keydown',keydown);
        cleanups.push(()=>{tab.removeEventListener('click',click);tab.removeEventListener('keydown',keydown);});
      });
      apply(viewFromLocation());
    });
  }
  window.MSRALibraryUI=Object.freeze({mount,destroy,viewFromLocation});
})();

(() => {
  window.MSRALabNetwork.mount(document);
  window.MSRALibraryUI.mount(document);
  const header=document.querySelector('.lab-site-header');
  const toggle=header.querySelector('.mobile-menu');
  const menu=header.querySelector('.edition-menu');
  function change(open) {
    header.classList.toggle('menu-open',open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  }
  toggle.addEventListener('click',()=>change(!header.classList.contains('menu-open')));
  document.addEventListener('click',event=>{
    if(!toggle.contains(event.target)) change(false);
    if(menu && !menu.contains(event.target)) menu.open=false;
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    if(header.classList.contains('menu-open')) {change(false);toggle.focus()}
    if(menu?.open) {menu.open=false;menu.querySelector('summary').focus()}
  });
  function revealReference(){
    const target=document.getElementById(location.hash.slice(1));
    if(!target?.closest('#original-reports'))return;
    for(let el=target;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
    target.scrollIntoView({block:'start',behavior:'instant'});
  }
  window.addEventListener('hashchange',revealReference);
  revealReference();
  const search=document.querySelector('[data-topic-search]');
  search?.addEventListener('input',()=>{
    const terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const cards=Array.from(document.querySelectorAll('[data-topic-search-text]'));
    let n=0;
    for(const card of cards){
      card.hidden=!terms.every(t=>card.dataset.topicSearchText.toLowerCase().includes(t));
      if(!card.hidden)n++;
    }
    const status=document.querySelector('[data-topic-search-status]');
    const count=document.documentElement.lang==='en'?n+(n===1?' topic found':' topics found'):n+' / '+cards.length;
    status.textContent=!terms.length?'':n?count:status.dataset.empty;
  });
})();
