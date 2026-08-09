(()=>{
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const light=$('.mouse-light');
  window.addEventListener('pointermove',e=>{document.documentElement.style.setProperty('--mouse-x',e.clientX+'px');document.documentElement.style.setProperty('--mouse-y',e.clientY+'px')},{passive:true});
  $$('.spotlight-card').forEach(card=>card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();card.style.setProperty('--cx',(e.clientX-r.left)+'px');card.style.setProperty('--cy',(e.clientY-r.top)+'px')}));
  const motionOK=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(motionOK && window.matchMedia('(pointer:fine)').matches){
    $$('.player-tile,.team-tile,.event-card,.feature-story,.admin-promo').forEach(card=>{
      card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;card.classList.add('tilt-active');card.classList.remove('tilt-reset');card.style.transform=`perspective(900px) rotateX(${(-y*2.2).toFixed(2)}deg) rotateY(${(x*2.8).toFixed(2)}deg) translateY(-1px)`});
      card.addEventListener('pointerleave',()=>{card.classList.remove('tilt-active');card.classList.add('tilt-reset');card.style.transform='';setTimeout(()=>card.classList.remove('tilt-reset'),420)});
    });
  }
  if('IntersectionObserver' in window && motionOK){
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target)}}),{threshold:.08});
    $$('.premium-card,.match-row,.news-row').forEach((el,i)=>{if(i>1){el.classList.add('scroll-reveal');io.observe(el)}});
  }
  const mobile=$('#mobileNav');$('#menuButton')?.addEventListener('click',()=>mobile?.classList.toggle('open'));
  const search=$('#searchOverlay'),input=$('#globalSearch'),results=$('#searchResults');
  const openSearch=()=>{if(!search)return;search.hidden=false;setTimeout(()=>input?.focus(),20)}; const closeSearch=()=>{if(search)search.hidden=true};
  $('#openSearch')?.addEventListener('click',openSearch);$('#closeSearch')?.addEventListener('click',closeSearch);search?.addEventListener('mousedown',e=>{if(e.target===search)closeSearch()});
  let timer; input?.addEventListener('input',()=>{clearTimeout(timer);const q=input.value.trim();if(!q){results.innerHTML='<p>Начни вводить название.</p>';return}timer=setTimeout(async()=>{try{const r=await fetch('/api/search?q='+encodeURIComponent(q));const data=await r.json();results.innerHTML=data.length?data.map(x=>`<a class="search-result" href="${x.url}"><img src="${eh(x.image||'/assets/team-silhouette.svg')}"><div><em>${eh(x.type)}</em><b>${eh(x.title)}</b><small>${eh(x.subtitle||'')}</small></div><i>›</i></a>`).join(''):'<p>Ничего не найдено.</p>'}catch{results.innerHTML='<p>Поиск временно недоступен.</p>'}},100)});
  const auth=$('#authOverlay');const openAuth=()=>{if(auth)auth.hidden=false};const closeAuth=()=>{if(auth)auth.hidden=true};$('#openAuth')?.addEventListener('click',openAuth);$('#closeAuth')?.addEventListener('click',closeAuth);auth?.addEventListener('mousedown',e=>{if(e.target===auth)closeAuth()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeSearch();closeAuth()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}});
  $('#demoLogin')?.addEventListener('submit',e=>{e.preventDefault();toast('Аккаунт STTV','Email/password ещё не подключены к постоянной базе пользователей.')});
  $$('.provider').forEach(b=>b.addEventListener('click',()=>toast('Steam','Интерфейс подключения готов. Реальную авторизацию подключим после домена и backend-настроек.')));
  const feature=$('.feature-story'); if(feature){window.addEventListener('pointermove',e=>{const r=feature.getBoundingClientRect();if(e.clientY<r.top-50||e.clientY>r.bottom+50)return;const dx=(e.clientX-r.left-r.width/2)/r.width;const dy=(e.clientY-r.top-r.height/2)/r.height;feature.style.setProperty('--px',dx);feature.style.setProperty('--py',dy)}, {passive:true});}
  function toast(t,x){const s=$('#toastStack');if(!s)return;const n=document.createElement('div');n.className='toast';n.innerHTML=`<b>${eh(t)}</b><span>${eh(x)}</span>`;s.appendChild(n);setTimeout(()=>n.remove(),3200)}
  function eh(s=''){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]))}
})();


document.querySelectorAll('.copy-match-link').forEach(btn=>btn.addEventListener('click',async()=>{
  const url=location.origin+btn.dataset.copy;
  try{await navigator.clipboard.writeText(url);btn.textContent='Ссылка скопирована';setTimeout(()=>btn.textContent='Скопировать ссылку',1500)}
  catch(e){prompt('Скопируй ссылку',url)}
}));

/* ===== STTV V17 motion system ===== */
(()=>{
  const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)];
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('v17-ready');
  requestAnimationFrame(()=>document.body.classList.add('page-entered'));

  // Header compression creates a more app-like feeling.
  const header=q('.topbar');
  let lastScroll=0;
  const syncHeader=()=>{
    const y=window.scrollY;
    header?.classList.toggle('is-scrolled',y>24);
    header?.classList.toggle('scrolling-down',y>lastScroll&&y>100);
    lastScroll=y;
  };
  window.addEventListener('scroll',syncHeader,{passive:true});syncHeader();

  if(!reduce && matchMedia('(pointer:fine)').matches){
    // Premium cursor glow: cards get local directional light and a subtle logo shift.
    qa('.v17-match-card,.v17-team-card,.v17-player-card,.v17-page-hero,.home-event-hero,.event-map-card').forEach(card=>{
      card.addEventListener('pointermove',e=>{
        const r=card.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
        card.style.setProperty('--mx',`${x}px`);card.style.setProperty('--my',`${y}px`);
        const nx=x/r.width-.5,ny=y/r.height-.5;
        card.style.setProperty('--rx',`${(-ny*1.25).toFixed(2)}deg`);
        card.style.setProperty('--ry',`${(nx*1.55).toFixed(2)}deg`);
        const imgs=card.querySelectorAll('.team-logo-stage img,.match-side img,.player-photo img,.hero-mark img');
        imgs.forEach((img,idx)=>{img.style.transform=`translate3d(${(nx*(idx%2?5:7)).toFixed(1)}px,${(ny*5).toFixed(1)}px,0) scale(1.01)`});
      });
      card.addEventListener('pointerleave',()=>{
        card.style.removeProperty('--rx');card.style.removeProperty('--ry');
        card.querySelectorAll('.team-logo-stage img,.match-side img,.player-photo img,.hero-mark img').forEach(img=>img.style.transform='');
      });
    });

    // Magnetic buttons / navigation controls.
    qa('.primary-button,.login-button,.admin-link,.icon-button,.event-actions a,.profile-tabs a').forEach(el=>{
      el.addEventListener('pointermove',e=>{
        const r=el.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
        el.style.setProperty('--mag-x',`${dx*.08}px`);el.style.setProperty('--mag-y',`${dy*.10}px`);
      });
      el.addEventListener('pointerleave',()=>{el.style.setProperty('--mag-x','0px');el.style.setProperty('--mag-y','0px')});
    });
  }

  // Animated numbers, only if future markup opts in with data-count.
  if('IntersectionObserver' in window&&!reduce){
    const countIO=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      const el=entry.target,target=Number(el.dataset.count||0),digits=Number(el.dataset.digits||0),start=performance.now(),dur=720;
      const step=now=>{const t=Math.min(1,(now-start)/dur),ease=1-Math.pow(1-t,3);el.textContent=(target*ease).toFixed(digits);if(t<1)requestAnimationFrame(step)};
      requestAnimationFrame(step);countIO.unobserve(el);
    }),{threshold:.45});
    qa('[data-count]').forEach(x=>countIO.observe(x));
  }

  // Click ripple for cards/buttons.
  document.addEventListener('pointerdown',e=>{
    const host=e.target.closest('.v17-match-card,.v17-team-card,.v17-player-card,.primary-button,.login-button,.admin-link');
    if(!host)return;
    const r=host.getBoundingClientRect(),dot=document.createElement('span');
    dot.className='v17-ripple';dot.style.left=(e.clientX-r.left)+'px';dot.style.top=(e.clientY-r.top)+'px';
    host.appendChild(dot);setTimeout(()=>dot.remove(),650);
  });

  // Smooth same-site page exit.
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank')return;
    const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname&&u.hash)return;
    if(reduce)return;
    e.preventDefault();document.body.classList.add('page-leaving');setTimeout(()=>location.href=u.href,155);
  });

  // Tiny random breathing motion on floating ambient elements.
  if(!reduce){
    const orbs=qa('.ambient-orb');
    let t=0;
    const tick=()=>{t+=.004;orbs.forEach((o,i)=>{o.style.transform=`translate3d(${Math.sin(t+i)*14}px,${Math.cos(t*.8+i)*10}px,0)`});requestAnimationFrame(tick)};
    requestAnimationFrame(tick);
  }
})();

/* V20 dense portal overrides */
document.documentElement.classList.add('dense-portal');
document.querySelectorAll('.h20-feature,.h20-panel,.e20-section,.e20-side-panel,.e20-team').forEach(el=>{
  el.style.transform='none';
  el.addEventListener('pointermove',()=>{});
});

/* ===== STTV V21 cleanup ===== */
(()=>{
  // Anchor navigation with fixed-header offset.
  document.querySelectorAll('.e20-sections a[href^="#"]').forEach(a=>{
    a.addEventListener('click',e=>{
      const id=a.getAttribute('href');const target=document.querySelector(id);
      if(!target)return;
      e.preventDefault();
      const y=target.getBoundingClientRect().top+window.scrollY-56;
      window.scrollTo({top:y,behavior:'smooth'});
    });
  });

  // Highlight current tournament section while scrolling.
  if('IntersectionObserver' in window){
    const links=[...document.querySelectorAll('.e20-sections a[href^="#"]')];
    const sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const io=new IntersectionObserver(entries=>{
      const visible=entries.filter(x=>x.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
      if(!visible)return;
      links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+visible.target.id));
    },{rootMargin:'-70px 0px -60% 0px',threshold:[.1,.3,.6]});
    sections.forEach(s=>io.observe(s));
  }

  // Prevent previous tilt transforms from touching dense portal elements.
  document.querySelectorAll('.h20-panel,.e20-section,.e20-side-panel,.e20-team,.h20-feature').forEach(el=>{
    el.style.removeProperty('--rx');el.style.removeProperty('--ry');
  });
})();

/* ===== STTV V22 portal polish ===== */
(()=>{
  document.querySelectorAll('.v22-event-nav a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=document.querySelector(a.getAttribute('href'));if(!t)return;e.preventDefault();window.scrollTo({top:t.getBoundingClientRect().top+scrollY-66,behavior:'smooth'})}));
  if('IntersectionObserver' in window){const links=[...document.querySelectorAll('.v22-event-nav a[href^="#"]')];const obs=new IntersectionObserver(es=>{const x=es.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(!x)return;links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+x.target.id))},{rootMargin:'-75px 0px -65% 0px',threshold:[.1,.25,.5]});links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean).forEach(x=>obs.observe(x))}
})();

/* ===== V23 floating STTV layer ===== */
(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce)return;
  const orb1=document.querySelector('.orb-one'),orb2=document.querySelector('.orb-two'),light=document.querySelector('.mouse-light');
  let tx=.5,ty=.3,cx=.5,cy=.3;
  window.addEventListener('pointermove',e=>{tx=e.clientX/innerWidth;ty=e.clientY/innerHeight;if(light){light.style.left=e.clientX+'px';light.style.top=e.clientY+'px'}},{passive:true});
  let t=0;
  const loop=()=>{t+=.008;cx+=(tx-cx)*.035;cy+=(ty-cy)*.035;
    if(orb1)orb1.style.transform=`translate3d(${(cx-.5)*42+Math.sin(t)*12}px,${(cy-.5)*30+Math.cos(t*.8)*10}px,0)`;
    if(orb2)orb2.style.transform=`translate3d(${-(cx-.5)*38+Math.cos(t*.7)*14}px,${-(cy-.5)*28+Math.sin(t*.9)*11}px,0)`;
    requestAnimationFrame(loop)};requestAnimationFrame(loop);
  document.querySelectorAll('.v23-feature').forEach(card=>card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;const bg=card.querySelector('.v23-feature-bg'),logo=card.querySelector('.v23-feature-copy>img');if(bg)bg.style.transform=`scale(1.025) translate3d(${x*-7}px,${y*-5}px,0)`;if(logo)logo.style.transform=`translate3d(${x*6}px,${y*5-3}px,0)`}));
  document.querySelectorAll('.v23-feature').forEach(card=>card.addEventListener('pointerleave',()=>{const bg=card.querySelector('.v23-feature-bg'),logo=card.querySelector('.v23-feature-copy>img');if(bg)bg.style.transform='';if(logo)logo.style.transform=''}));
})();


/* ===== V24 stage motion ===== */
(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce)return;
  const hero=document.querySelector('.v24-hero');
  if(hero){
    const bg=hero.querySelector('.v24-hero-bg'), logo=hero.querySelector('.v24-hero-logo'), rings=hero.querySelector('.v24-hero-rings');
    hero.addEventListener('pointermove',e=>{
      const r=hero.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5;
      const y=(e.clientY-r.top)/r.height-.5;
      hero.style.setProperty('--cx',(e.clientX-r.left)+'px');
      hero.style.setProperty('--cy',(e.clientY-r.top)+'px');
      if(bg)bg.style.transform=`scale(1.06) translate3d(${(x*-12).toFixed(2)}px,${(y*-10).toFixed(2)}px,0)`;
      if(logo)logo.style.transform=`translate3d(${(x*12).toFixed(2)}px,${(y*10).toFixed(2)}px,0)`;
      if(rings)rings.style.transform=`translate3d(${(x*20).toFixed(2)}px,${(y*14).toFixed(2)}px,0)`;
    });
    hero.addEventListener('pointerleave',()=>{
      if(bg)bg.style.transform='';
      if(logo)logo.style.transform='';
      if(rings)rings.style.transform='';
    });
  }
  document.querySelectorAll('.v24-team-chip,.v24-rank-row').forEach((el,i)=>{
    el.style.animation=`reveal .45s cubic-bezier(.2,.75,.2,1) both ${i*18}ms`;
  });
})();

/* ===== STTV V26 Liquid HUD + animated crosshair ===== */
(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=matchMedia('(pointer:fine)').matches;

  // Ambient particles — visual-only, pointer-safe.
  if(!reduce){
    const ambient=document.createElement('div');
    ambient.className='v26-ambient';
    for(let i=0;i<18;i++){
      const p=document.createElement('i');
      p.className='v26-particle';
      p.style.left=(4+Math.random()*92)+'%';
      p.style.top=(18+Math.random()*78)+'%';
      p.style.setProperty('--dx',((-50+Math.random()*100).toFixed(0))+'px');
      p.style.animationDuration=(7+Math.random()*10).toFixed(1)+'s';
      p.style.animationDelay=(-Math.random()*12).toFixed(1)+'s';
      ambient.appendChild(p);
    }
    document.body.appendChild(ambient);
  }

  // Local light follows the pointer inside liquid cards.
  if(fine&&!reduce){
    const liquidCards=[...document.querySelectorAll('.v24-panel,.v24-newsboard,.v24-teams-spotlight,.v24-hero,.v24-ad')];
    liquidCards.forEach(card=>{
      card.addEventListener('pointermove',e=>{
        const r=card.getBoundingClientRect();
        card.style.setProperty('--v26x',`${e.clientX-r.left}px`);
        card.style.setProperty('--v26y',`${e.clientY-r.top}px`);
      });
      card.addEventListener('pointerleave',()=>{
        card.style.setProperty('--v26x','50%');
        card.style.setProperty('--v26y','50%');
      });
    });
  }

  // Custom crosshair on desktop only.
  if(!fine||reduce)return;
  document.documentElement.classList.add('sttv-crosshair-mode');
  const cross=document.createElement('div');
  cross.className='v26-crosshair';
  cross.innerHTML='<span class="v26-crosshair-ring"></span><span class="v26-crosshair-dot"></span><i class="v26-crosshair-tick t"></i><i class="v26-crosshair-tick r"></i><i class="v26-crosshair-tick b"></i><i class="v26-crosshair-tick l"></i>';
  const trail=document.createElement('div');trail.className='v26-crosshair-trail';
  document.body.append(cross,trail);

  let tx=innerWidth/2,ty=innerHeight/2,cx=tx,cy=ty,trx=tx,tryy=ty,raf=0;
  const interactive='a,button,[role="button"],input[type="button"],input[type="submit"],select,.v24-team-chip,.v24-rank-row,.v25-quick-match';
  const render=()=>{
    cx+=(tx-cx)*.48;cy+=(ty-cy)*.48;
    trx+=(tx-trx)*.16;tryy+=(ty-tryy)*.16;
    cross.style.left=cx+'px';cross.style.top=cy+'px';
    trail.style.left=trx+'px';trail.style.top=tryy+'px';
    raf=requestAnimationFrame(render);
  };
  raf=requestAnimationFrame(render);
  window.addEventListener('pointermove',e=>{
    tx=e.clientX;ty=e.clientY;cross.classList.add('visible');
    cross.classList.toggle('is-action',!!e.target.closest(interactive));
  },{passive:true});
  document.documentElement.addEventListener('mouseleave',()=>cross.classList.remove('visible'));
  document.documentElement.addEventListener('mouseenter',()=>cross.classList.add('visible'));
  window.addEventListener('pointerdown',()=>{cross.classList.remove('is-click');void cross.offsetWidth;cross.classList.add('is-click');setTimeout(()=>cross.classList.remove('is-click'),340)});
  window.addEventListener('blur',()=>cross.classList.remove('visible'));
})();

/* ===== STTV V27 liquid motion, without liquid-glass panels ===== */
(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=matchMedia('(pointer:fine)').matches;
  if(fine&&!reduce){
    document.querySelectorAll('.v27-feature,.v27-block,.v27-ad').forEach(card=>{
      card.addEventListener('pointermove',e=>{
        const r=card.getBoundingClientRect();
        const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
        card.style.setProperty('--v27x',`${e.clientX-r.left}px`);
        card.style.setProperty('--v27y',`${e.clientY-r.top}px`);
        const fluid=card.querySelector('.v27-feature-fluid');
        if(fluid)fluid.style.transform=`translate3d(${(x*18).toFixed(1)}px,${(y*12).toFixed(1)}px,0) rotate(${(x*7).toFixed(1)}deg)`;
      });
      card.addEventListener('pointerleave',()=>{const fluid=card.querySelector('.v27-feature-fluid');if(fluid)fluid.style.transform=''});
    });
  }
  // Extend V26 crosshair action state to V27 portal rows.
  document.querySelectorAll('.v27-rank-row,.v27-event-row,.v27-news-row,.v27-result-row,.v27-feature,.v27-transfer-row').forEach(el=>el.classList.add('v27-crosshair-action'));
})();


/* ===== STTV V28 pointer-fluid layer ===== */
(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduce)return;
  const hero=document.querySelector('.v28-feature');
  if(hero&&matchMedia('(pointer:fine)').matches){const bg=hero.querySelector('.v28-feature-bg'),fluid=hero.querySelector('.v28-fluid-mark'),logo=hero.querySelector('.v28-feature-logo');hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;if(bg)bg.style.transform=`scale(1.045) translate3d(${x*-7}px,${y*-5}px,0)`;if(fluid)fluid.style.translate=`${x*14}px ${y*10}px`;if(logo)logo.style.translate=`${x*5}px ${y*4}px`});hero.addEventListener('pointerleave',()=>{if(bg)bg.style.transform='';if(fluid)fluid.style.translate='';if(logo)logo.style.translate=''})}
  document.querySelectorAll('.v28-rank-row,.v28-event-row,.v28-news-row,.v28-player-mini,.v28-transfer-row,.v28-upcoming-row,.v28-player-row,.v28-map-card').forEach(el=>el.classList.add('v27-crosshair-action'));
})();


/* ===== V31 LOW-LATENCY LIVE MATCH CENTER ===== */
(()=>{
  const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
  function esc(s=''){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]))}
  function streamEmbed(host){
    const raw=host.dataset.sttvStream||'';if(!raw)return;let src='',u;try{u=new URL(raw)}catch{return}
    if(/youtu\.be$/i.test(u.hostname)){const vid=u.pathname.replace(/^\//,'');src=`https://www.youtube.com/embed/${encodeURIComponent(vid)}?playsinline=1`}
    else if(/youtube\.com$/i.test(u.hostname)||/www\.youtube\.com$/i.test(u.hostname)){let vid=u.searchParams.get('v');if(!vid&&u.pathname.startsWith('/embed/'))vid=u.pathname.split('/')[2];if(vid)src=`https://www.youtube.com/embed/${encodeURIComponent(vid)}?playsinline=1`}
    else if(/twitch\.tv$/i.test(u.hostname)||/www\.twitch\.tv$/i.test(u.hostname)){const ch=u.pathname.split('/').filter(Boolean)[0];if(ch)src=`https://player.twitch.tv/?channel=${encodeURIComponent(ch)}&parent=${encodeURIComponent(location.hostname)}&autoplay=false`}
    if(src)host.innerHTML=`<iframe src="${src}" title="${host.dataset.title||'STTV stream'}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;else host.innerHTML=`<div class="v29-stream-empty"><b>Этот URL нельзя встроить автоматически</b><a href="${raw}" target="_blank">Открыть трансляцию ↗</a></div>`;
  }
  qa('[data-sttv-stream]').forEach(streamEmbed);
  const root=q('[data-live-match]');if(!root)return;const id=root.dataset.liveMatch;
  function setText(sel,val){const el=q(sel);if(el)el.textContent=val}
  function playerRow(p,team){
    const utility=[p.helmet?'H':'',p.kit?'KIT':''].filter(Boolean).join(' · ');
    return `<div class="v29-score-row ${!p.alive?'dead':''}" data-steamid="${esc(p.steamid||'')}"><span class="nick"><i class="team-${team}"></i><b>${esc(p.nick||p.playerSlug||'player')}</b><small>${esc(utility)}</small></span><span class="weapon">${esc(p.weapon||'—')}</span><span class="hp"><i style="--hp:${Math.max(0,Math.min(100,Number(p.hp||0)))}%"></i><b>${Number(p.hp||0)}</b></span><span>$${Number(p.money||0)}</span><span>${Number(p.kills||0)}</span><span>${Number(p.assists||0)}</span><span>${Number(p.deaths||0)}</span><span>${p.adr!=null?Number(p.adr).toFixed(1):'—'}</span></div>`;
  }
  const canvas=q('#liveRadarCanvas'),wrap=q('.v31-radar-wrap');let ctx=canvas?.getContext('2d'),radarImg=new Image(),radarReady=false,radarUrl='',lastData=null,scoreSig='',logSig='',targets=new Map(),bombTarget=null,bombCurrent=null,lastFrame=performance.now();
  function setRadarImage(url){if(!url||url===radarUrl)return;radarUrl=url;radarReady=false;radarImg=new Image();radarImg.onload=()=>{radarReady=true};radarImg.src=url}
  function syncCanvas(){if(!canvas||!wrap)return;const r=wrap.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;canvas.style.width=r.width+'px';canvas.style.height=r.height+'px';ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0)}}
  function updateTargets(st){
    const seen=new Set();for(const p of Array.isArray(st.players)?st.players:[]){const key=p.steamid||p.nick;seen.add(key);let t=targets.get(key);if(!t){t={x:Number(p.x??.5),y:Number(p.y??.5),tx:Number(p.x??.5),ty:Number(p.y??.5),team:p.team,nick:p.nick||'?',alive:p.alive!==false,hp:Number(p.hp||0)};targets.set(key,t)}t.tx=Number(p.x??.5);t.ty=Number(p.y??.5);t.team=p.team;t.nick=p.nick||'?';t.alive=p.alive!==false;t.hp=Number(p.hp||0)}for(const key of [...targets.keys()])if(!seen.has(key))targets.delete(key);
    if(st.bomb){if(!bombCurrent)bombCurrent={x:Number(st.bomb.x??.5),y:Number(st.bomb.y??.5)};bombTarget={x:Number(st.bomb.x??.5),y:Number(st.bomb.y??.5),state:st.bomb.state||''}}else bombTarget=null;
  }
  function drawRadar(now){
    if(!canvas||!wrap||!ctx){requestAnimationFrame(drawRadar);return}syncCanvas();const r=wrap.getBoundingClientRect(),w=r.width,h=r.height,dt=Math.min(40,Math.max(1,now-lastFrame));lastFrame=now;ctx.clearRect(0,0,w,h);
    if(radarReady){const scale=Math.min(w/radarImg.width,h/radarImg.height),dw=radarImg.width*scale,dh=radarImg.height*scale,dx=(w-dw)/2,dy=(h-dh)/2;ctx.globalAlpha=.78;ctx.drawImage(radarImg,dx,dy,dw,dh);ctx.globalAlpha=1}else{ctx.fillStyle='#111821';ctx.fillRect(0,0,w,h);ctx.strokeStyle='rgba(255,255,255,.05)';for(let x=0;x<w;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let y=0;y<h;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}}
    const alpha=1-Math.exp(-dt/42);for(const t of targets.values()){t.x+=(t.tx-t.x)*alpha;t.y+=(t.ty-t.y)*alpha;const x=t.x*w,y=t.y*h,rad=t.alive?8:5;ctx.save();ctx.globalAlpha=t.alive?1:.3;ctx.beginPath();ctx.arc(x,y,rad+2,0,Math.PI*2);ctx.fillStyle='rgba(3,8,13,.8)';ctx.fill();ctx.beginPath();ctx.arc(x,y,rad,0,Math.PI*2);ctx.fillStyle=t.team==='A'?'#22a8ee':'#f0b52d';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,255,255,.92)';ctx.stroke();ctx.fillStyle='#fff';ctx.font='700 7px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText((t.nick||'?').slice(0,1).toUpperCase(),x,y);ctx.restore()}
    if(bombTarget){if(!bombCurrent)bombCurrent={x:bombTarget.x,y:bombTarget.y};bombCurrent.x+=(bombTarget.x-bombCurrent.x)*alpha;bombCurrent.y+=(bombTarget.y-bombCurrent.y)*alpha;const x=bombCurrent.x*w,y=bombCurrent.y*h;ctx.fillStyle='#ee4946';ctx.fillRect(x-7,y-7,14,14);ctx.fillStyle='#fff';ctx.font='800 8px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('B',x,y)}
    requestAnimationFrame(drawRadar)
  }requestAnimationFrame(drawRadar);window.addEventListener('resize',syncCanvas,{passive:true});
  function renderScore(st){const ps=Array.isArray(st.players)?st.players:[],sig=JSON.stringify(ps.map(p=>[p.steamid,p.nick,p.team,p.hp,p.money,p.kills,p.assists,p.deaths,p.adr,p.weapon,p.alive,p.armor,p.helmet,p.kit]));if(sig===scoreSig)return;scoreSig=sig;const A=ps.filter(p=>p.team==='A'),B=ps.filter(p=>p.team==='B'),board=q('#liveScoreboard');if(!board)return;board.innerHTML=`<div class="v29-score-team a"><header><b>${esc(st.teamAName||'TEAM A')}</b><span><i>$</i><i>K</i><i>A</i><i>D</i><i>ADR</i></span></header>${A.map(p=>playerRow(p,'a')).join('')}</div><div class="v29-score-team b"><header><b>${esc(st.teamBName||'TEAM B')}</b><span><i>$</i><i>K</i><i>A</i><i>D</i><i>ADR</i></span></header>${B.map(p=>playerRow(p,'b')).join('')}</div>`}
  function renderLog(st){const log=Array.isArray(st.gameLog)&&st.gameLog.length?st.gameLog:(st.killfeed||[]).map(k=>({type:'kill',...k}));const sig=JSON.stringify(log.map(x=>[x.type,x.ts,x.killer,x.victim,x.text,x.weapon,x.headshot]));if(sig===logSig)return;logSig=sig;const host=q('#liveGameLog');if(!host)return;host.innerHTML=log.slice(-18).reverse().map(x=>{if(x.type==='kill')return `<div class="v31-log-row kill team-${x.team==='A'?'a':'b'}"><b>${esc(x.killer)}</b><span>${esc(x.weapon||'weapon')}${x.headshot?' ✦':''}</span><strong>${esc(x.victim)}</strong></div>`;if(x.type==='suicide')return `<div class="v31-log-row suicide"><b>${esc(x.victim||x.killer)}</b><span>committed suicide</span></div>`;return `<div class="v31-log-row system"><span>${esc(x.text||x.type||'event')}</span></div>`}).join('')||'<div class="v29-side-empty">Жду игровые события…</div>'}
  function render(data){lastData=data;const st=data.state||{};setRadarImage(data.mapImage);updateTargets(st);setText('#liveScoreA',st.scoreA??'–');setText('#liveScoreB',st.scoreB??'–');setText('#liveRound',st.round??'—');setText('#liveClock',st.clock||'—');setText('#liveRadarClock',st.clock||'—');setText('#livePhase',st.phase||data.mode||'LIVE');setText('#gsiStatus',data.connected?'CONNECTED':'WAITING');setText('#gsiLastSeen',data.lastSeen?new Date(data.lastSeen).toLocaleTimeString():'ещё не получен');setText('#radarStatus',st.radarCalibrated?'CALIBRATED':'AUTO');setText('#v31RadarSource',data.radarSource||'FALLBACK');setText('#v31GsiRadar',data.radarSource==='LOCAL CS2'?'CS2 LOCAL OVERVIEW':'FALLBACK');setText('#v31PacketHz',Number(st.packetHz||0).toFixed(1));if(st.map){setText('#liveMapName',st.map);setText('#v31RadarMap',st.map)}renderScore(st);renderLog(st)}
  let fallbackTimer=null;async function pollOnce(){try{const r=await fetch('/api/live/'+encodeURIComponent(id),{cache:'no-store'});if(r.ok)render(await r.json())}catch{}}
  if('EventSource' in window){const es=new EventSource('/api/live-stream/'+encodeURIComponent(id));es.addEventListener('state',e=>{try{render(JSON.parse(e.data))}catch{}});es.onopen=()=>{if(fallbackTimer){clearInterval(fallbackTimer);fallbackTimer=null}};es.onerror=()=>{if(!fallbackTimer){pollOnce();fallbackTimer=setInterval(pollOnce,1000)}}}else{pollOnce();fallbackTimer=setInterval(pollOnce,1000)}
  q('#streamRequestForm')?.addEventListener('submit',async e=>{e.preventDefault();const btn=q('button',e.currentTarget),fd=new FormData(e.currentTarget);btn.disabled=true;const r=await fetch(`/api/matches/${encodeURIComponent(id)}/stream-request`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(fd.entries()))});btn.disabled=false;if(r.ok){e.currentTarget.reset();btn.textContent='Заявка отправлена ✓';setTimeout(()=>btn.textContent='Отправить заявку',2500)}else btn.textContent='Ошибка'});
})();
