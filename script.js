const menuToggle=document.getElementById('menuToggle');const nav=document.getElementById('nav');menuToggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');}));
const progress=document.getElementById('scrollProgress');window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-window.innerHeight;progress.style.width=(max>0?(window.scrollY/max)*100:0)+'%';},{passive:true});
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const roles=['data & insights','SQL & Python','dashboards & reports','business questions'];let roleIndex=0;const roleText=document.getElementById('roleText');setInterval(()=>{roleIndex=(roleIndex+1)%roles.length;roleText.style.opacity=0;setTimeout(()=>{roleText.textContent=roles[roleIndex];roleText.style.opacity=1;},220);},2300);
document.getElementById('year').textContent=new Date().getFullYear();

// Portrait tilt is retained below; project cards use the enhanced 3D controller at the end of this file.
// Animated particle field: gentle motion with pointer interaction, no external libraries.
(() => {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, particles = [], pointer = {x: -1000, y: -1000};
  const mobile = window.matchMedia('(max-width: 700px)').matches;
  const count = mobile ? 24 : 54;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = width * dpr; canvas.height = height * dpr;
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = Array.from({length: count}, () => ({
      x: Math.random()*width, y: Math.random()*height,
      vx: (Math.random()-.5)*.28, vy: (Math.random()-.5)*.28,
      r: Math.random()*1.5+.5
    }));
  };
  window.addEventListener('resize', resize, {passive:true});
  window.addEventListener('pointermove', e => {pointer.x=e.clientX;pointer.y=e.clientY;},{passive:true});
  window.addEventListener('pointerleave', () => {pointer.x=-1000;pointer.y=-1000;});
  resize();
  const draw = () => {
    ctx.clearRect(0,0,width,height);
    for(let i=0;i<particles.length;i++){
      const p=particles[i]; p.x+=p.vx; p.y+=p.vy;
      if(p.x<0||p.x>width)p.vx*=-1;if(p.y<0||p.y>height)p.vy*=-1;
      const dx=pointer.x-p.x,dy=pointer.y-p.y,dist=Math.hypot(dx,dy);
      if(dist<125){p.x-=dx*.0018;p.y-=dy*.0018;}
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle='rgba(114,226,219,.48)';ctx.fill();
      for(let j=i+1;j<particles.length;j++){
        const q=particles[j],d=Math.hypot(p.x-q.x,p.y-q.y);
        if(d<105){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=`rgba(114,226,219,${(1-d/105)*.11})`;ctx.lineWidth=.7;ctx.stroke();}
      }
    }
    requestAnimationFrame(draw);
  };
  draw();
})();

// Project cards are controlled by the advanced 3D showcase controller below.

// Count-up animation for profile stats when they enter the viewport.
const countObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const node=entry.target, raw=node.textContent.trim(), match=raw.match(/^([0-9]+)(.*)$/);
    if(match){
      const target=Number(match[1]), suffix=match[2], start=performance.now(), duration=950;
      const tick=now=>{const p=Math.min((now-start)/duration,1), eased=1-Math.pow(1-p,3);node.textContent=Math.round(target*eased)+suffix;if(p<1)requestAnimationFrame(tick);};
      requestAnimationFrame(tick);
    }
    countObserver.unobserve(node);
  });
},{threshold:.7});
document.querySelectorAll('.stat strong').forEach(el=>countObserver.observe(el));


// Portfolio enhancement: project filters, detail dialogs, active nav and back-to-top.
(() => {
  const cards = [...document.querySelectorAll('.project-card')];
  const filters = [...document.querySelectorAll('.filter-btn')];
  filters.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filters.forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    cards.forEach((card, index) => {
      const visible = filter === 'all' || (card.dataset.category || '').split(' ').includes(filter);
      card.classList.toggle('is-filtered', !visible);
      if (visible && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        card.animate([{opacity:0, transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],
          {duration:360, delay:index*35, easing:'cubic-bezier(.2,.8,.2,1)'});
      }
    });
  }));

  const modal = document.getElementById('projectModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalDescription = document.getElementById('modalDescription');
  const modalTags = document.getElementById('modalTags');
  const modalActions = document.getElementById('modalActions');
  let lastFocus = null;

  function openProject(card, trigger) {
    lastFocus = trigger;
    modalTitle.textContent = card.querySelector('.project-info h3')?.textContent || 'Project';
    modalDescription.textContent = card.querySelector('.project-info p')?.textContent || '';
    modalTags.replaceChildren();
    card.querySelectorAll('.project-tags span').forEach(tag => {
      const pill = document.createElement('span');
      pill.textContent = tag.textContent;
      modalTags.appendChild(pill);
    });
    modalActions.replaceChildren();
    card.querySelectorAll('.project-info a').forEach(link => {
      const a = document.createElement('a');
      a.href = link.href; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.textContent = link.textContent.trim();
      modalActions.appendChild(a);
    });
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.modal-close').focus();
  }
  function closeProject() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
    lastFocus?.focus();
  }
  cards.forEach(card => {
    const info = card.querySelector('.project-info');
    if (!info) return;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'project-detail-btn';
    button.textContent = 'Explore project details ↗';
    button.addEventListener('click', () => openProject(card, button));
    info.appendChild(button);
  });
  modal?.querySelectorAll('[data-close-modal]').forEach(el => el.addEventListener('click', closeProject));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modal?.classList.contains('open')) closeProject();
  });

  const topButton = document.getElementById('backToTop');
  const updateTop = () => topButton?.classList.toggle('visible', window.scrollY > 500);
  window.addEventListener('scroll', updateTop, {passive:true});
  updateTop();
  topButton?.addEventListener('click', () => window.scrollTo({top:0,behavior:'smooth'}));

  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
  const navSections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id));
    }), {rootMargin:'-35% 0px -55% 0px'});
    navSections.forEach(section => navObserver.observe(section));
  }

  if (matchMedia('(hover:hover) and (pointer:fine)').matches &&
      !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.appendChild(glow);
    let frame = 0;
    window.addEventListener('pointermove', event => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        glow.style.left = event.clientX + 'px';
        glow.style.top = event.clientY + 'px';
      });
    }, {passive:true});
  }
})();


/* === ADVANCED PROJECT CARD INTERACTION === */
(() => {
  const cards = document.querySelectorAll('.projects-grid .project-card');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduced) return;
  cards.forEach((card, index) => {
    card.style.transform = 'perspective(1500px) rotateX(0deg) rotateY(0deg) translateZ(0)';
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      const rotateY = (px - .5) * 18;
      const rotateX = (.5 - py) * 14;
      card.style.setProperty('--shine-x', `${px * 100}%`);
      card.style.setProperty('--shine-y', `${py * 100}%`);
      card.style.transform = `perspective(1500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px) scale3d(1.018,1.018,1.018)`;
      card.classList.add('is-3d-active');
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      card.style.transform = 'perspective(1500px) rotateX(0deg) rotateY(0deg) translateY(0) scale3d(1,1,1)';
      card.classList.remove('is-3d-active');
    });
    card.addEventListener('pointerdown', () => card.classList.add('is-3d-active'));
    card.addEventListener('pointerup', () => card.classList.remove('is-3d-active'));
    card.style.setProperty('--card-order', index);
  });
})();
