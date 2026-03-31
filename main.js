/* ─── VITRUM GLASS — main.js ─── */

(function () {
  'use strict';

  /* ══════════════════════════════════
     PAGE LOADER
  ══════════════════════════════════ */
  const loader = document.getElementById('loader');

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      // Trigger hero reveal after load
      triggerHeroReveal();
    }, 1800);
  });

  /* ══════════════════════════════════
     CUSTOM CURSOR
  ══════════════════════════════════ */
  const dot  = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;

  if (window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX + 'px';
      dot.style.top  = mouseY + 'px';
    });

    (function animateRing() {
      ringX += (mouseX - ringX) * 0.12;
      ringY += (mouseY - ringY) * 0.12;
      ring.style.left = ringX + 'px';
      ring.style.top  = ringY + 'px';
      requestAnimationFrame(animateRing);
    })();

    document.querySelectorAll('a, button, .service-card, .portfolio-item, .filter-btn, .test-btn')
      .forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
      });
  } else {
    // Touch device — hide custom cursor
    dot.style.display  = 'none';
    ring.style.display = 'none';
    document.body.style.cursor = 'auto';
  }

  /* ══════════════════════════════════
     HERO CANVAS — glass shards
  ══════════════════════════════════ */
  const canvas = document.getElementById('heroCanvas');
  const ctx    = canvas.getContext('2d');

  let W, H, shards = [], mouse = { x: -999, y: -999 };

  function resizeCanvas() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });

  // Shard class
  class Shard {
    constructor() { this.reset(true); }

    reset(initial) {
      this.x = Math.random() * W;
      this.y = initial ? Math.random() * H : H + 20;
      this.size   = Math.random() * 80 + 30;
      this.alpha  = Math.random() * 0.06 + 0.015;
      this.speed  = Math.random() * 0.25 + 0.05;
      this.angle  = Math.random() * Math.PI * 2;
      this.dAngle = (Math.random() - 0.5) * 0.003;
      this.sides  = Math.floor(Math.random() * 3) + 3; // 3–5 sides
      this.hue    = Math.random() > 0.6 ? 42 : 200; // gold or steel-blue
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.beginPath();
      for (let i = 0; i < this.sides; i++) {
        const a = (i / this.sides) * Math.PI * 2;
        const r = this.size * (0.7 + 0.3 * Math.sin(i * 1.3));
        i === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
                : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.strokeStyle = `hsla(${this.hue}, 55%, 60%, ${this.alpha})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // subtle fill
      ctx.fillStyle = `hsla(${this.hue}, 50%, 50%, ${this.alpha * 0.3})`;
      ctx.fill();
      ctx.restore();
    }

    update() {
      this.y -= this.speed;
      this.angle += this.dAngle;

      // Mouse repel
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        this.x += dx / dist * 0.6;
        this.y += dy / dist * 0.6;
      }

      if (this.y < -this.size) this.reset(false);
    }
  }

  // Create shards
  for (let i = 0; i < 55; i++) shards.push(new Shard());

  // Lines (light rays)
  class Ray {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = H + 10;
      this.len = Math.random() * 200 + 60;
      this.alpha = Math.random() * 0.04 + 0.01;
      this.speed = Math.random() * 0.4 + 0.1;
      this.angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.6;
    }
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle + Math.PI / 2);
      const grad = ctx.createLinearGradient(0, 0, 0, -this.len);
      grad.addColorStop(0,   `rgba(201,169,110,0)`);
      grad.addColorStop(0.4, `rgba(201,169,110,${this.alpha})`);
      grad.addColorStop(1,   `rgba(201,169,110,0)`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -this.len);
      ctx.stroke();
      ctx.restore();
    }
    update() {
      this.y -= this.speed;
      if (this.y < -this.len) this.reset();
    }
  }

  const rays = [];
  for (let i = 0; i < 18; i++) rays.push(new Ray());

  function animateCanvas() {
    ctx.clearRect(0, 0, W, H);
    shards.forEach(s => { s.update(); s.draw(); });
    rays.forEach(r   => { r.update(); r.draw(); });
    requestAnimationFrame(animateCanvas);
  }
  animateCanvas();

  /* ══════════════════════════════════
     HERO REVEAL ANIMATIONS
  ══════════════════════════════════ */
  function triggerHeroReveal() {
    document.querySelectorAll('.hero .reveal-up, .hero .reveal-float').forEach(el => {
      el.classList.add('visible');
    });
  }

  /* ══════════════════════════════════
     SCROLL REVEAL (IntersectionObserver)
  ══════════════════════════════════ */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  // Add sr class to sections dynamically
  document.querySelectorAll(
    '.service-card, .portfolio-item, .process-step, .testimonial-card, .diff-item'
  ).forEach((el, i) => {
    el.classList.add('sr');
    el.style.transitionDelay = `${i * 0.07}s`;
    revealObs.observe(el);
  });

  document.querySelectorAll('.section-header, .diff-text, .diff-visual, .cta-inner').forEach(el => {
    el.classList.add('sr');
    revealObs.observe(el);
  });

  // diff items (left slide)
  document.querySelectorAll('.diff-item').forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.1}s`;
    revealObs.observe(el);
  });

  /* ══════════════════════════════════
     NAVBAR SCROLL
  ══════════════════════════════════ */
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  /* ══════════════════════════════════
     MOBILE MENU
  ══════════════════════════════════ */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  /* ══════════════════════════════════
     COUNTER ANIMATION
  ══════════════════════════════════ */
  const counters = document.querySelectorAll('.counter');
  let countersStarted = false;

  const counterObs = new IntersectionObserver((entries) => {
    if (entries.some(e => e.isIntersecting) && !countersStarted) {
      countersStarted = true;
      counters.forEach(el => animateCounter(el));
    }
  }, { threshold: 0.3 });

  counters.forEach(c => counterObs.observe(c));

  function animateCounter(el) {
    const target = +el.dataset.target;
    const duration = 2200;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutQuart
      const eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = Math.floor(eased * target).toLocaleString('pt-BR');
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ══════════════════════════════════
     PORTFOLIO FILTER
  ══════════════════════════════════ */
  const filterBtns   = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      portfolioItems.forEach(item => {
        const match = filter === 'all' || item.dataset.cat === filter;
        if (match) {
          item.classList.remove('hidden');
          item.style.animation = 'fadeInScale 0.4s ease forwards';
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  // add fade-in style
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    @keyframes fadeInScale {
      from { opacity:0; transform: scale(0.95) translateY(10px); }
      to   { opacity:1; transform: scale(1) translateY(0); }
    }
  `;
  document.head.appendChild(styleEl);

  /* ══════════════════════════════════
     TESTIMONIALS SLIDER
  ══════════════════════════════════ */
  const track     = document.getElementById('testimonialsTrack');
  const dotsWrap  = document.getElementById('testDots');
  const prevBtn   = document.getElementById('testPrev');
  const nextBtn   = document.getElementById('testNext');
  const cards     = track.querySelectorAll('.testimonial-card');
  let   current   = 0;
  let   perView   = window.innerWidth < 768 ? 1 : 2;
  let   autoSlide;

  function buildDots() {
    dotsWrap.innerHTML = '';
    const totalSlides = Math.ceil(cards.length / perView);
    for (let i = 0; i < totalSlides; i++) {
      const d = document.createElement('button');
      d.className = 'test-dot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', `Slide ${i + 1}`);
      d.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(d);
    }
  }

  function goTo(index) {
    const total = Math.ceil(cards.length / perView);
    current = (index + total) % total;
    const offset = current * 100;
    track.style.transform = `translateX(-${offset}%)`;
    dotsWrap.querySelectorAll('.test-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function startAuto() {
    stopAuto();
    autoSlide = setInterval(() => goTo(current + 1), 5000);
  }
  function stopAuto() { clearInterval(autoSlide); }

  prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });

  // Touch swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    const dx = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 50) { goTo(current + (dx > 0 ? 1 : -1)); startAuto(); }
  });

  buildDots();
  startAuto();

  window.addEventListener('resize', () => {
    const newPerView = window.innerWidth < 768 ? 1 : 2;
    if (newPerView !== perView) {
      perView = newPerView;
      current = 0;
      buildDots();
      goTo(0);
    }
  });

  /* ══════════════════════════════════
     CTA PARTICLES
  ══════════════════════════════════ */
  const ctaParticles = document.getElementById('ctaParticles');

  function createParticle() {
    const p = document.createElement('div');
    p.className = 'cta-particle';
    const x = Math.random() * 100;
    const size = Math.random() * 3 + 1;
    const dur  = Math.random() * 15 + 10;
    const delay = Math.random() * 10;

    p.style.cssText = `
      left: ${x}%;
      bottom: 0;
      width: ${size}px;
      height: ${size}px;
      animation-duration: ${dur}s;
      animation-delay: ${delay}s;
    `;
    ctaParticles.appendChild(p);
  }

  for (let i = 0; i < 40; i++) createParticle();

  /* ══════════════════════════════════
     FORM SUBMIT
  ══════════════════════════════════ */
  const form  = document.getElementById('ctaForm');
  const toast = document.getElementById('toast');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nome    = document.getElementById('nome').value.trim();
    const fone    = document.getElementById('fone').value.trim();
    const email   = document.getElementById('email').value.trim();
    const servico = document.getElementById('servico').value;
    const msg     = document.getElementById('mensagem').value.trim();

    if (!nome || !fone || !email) return;

    const btn = form.querySelector('.btn-submit');
    btn.disabled = true;
    btn.innerHTML = '<span>Enviando…</span><i class="fas fa-spinner fa-spin"></i>';

    // Save to API
    try {
      await fetch('tables/orcamentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, fone, email, servico, mensagem: msg })
      });
    } catch (_) { /* silent */ }

    await new Promise(r => setTimeout(r, 900));

    btn.disabled = false;
    btn.innerHTML = '<span>Enviar Solicitação</span><i class="fas fa-paper-plane"></i>';
    form.reset();
    showToast();
  });

  function showToast() {
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4500);
  }

  /* ══════════════════════════════════
     ACTIVE NAV LINK (scroll spy)
  ══════════════════════════════════ */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 140) current = sec.id;
    });
    navAnchors.forEach(a => {
      a.classList.toggle('active-link', a.getAttribute('href') === `#${current}`);
    });
  }, { passive: true });

  // active-link style injection
  const activeLinkStyle = document.createElement('style');
  activeLinkStyle.textContent = '.nav-link.active-link { color: var(--gold); }';
  document.head.appendChild(activeLinkStyle);

  /* ══════════════════════════════════
     PORTFOLIO ITEM HOVER 3D TILT
  ══════════════════════════════════ */
  document.querySelectorAll('.portfolio-item').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ══════════════════════════════════
     SERVICE CARD SPOTLIGHT EFFECT
  ══════════════════════════════════ */
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
    });
  });

  // spotlight CSS
  const spotStyle = document.createElement('style');
  spotStyle.textContent = `
    .service-card {
      --mx: 50%;
      --my: 50%;
    }
    .service-card::after {
      content: '';
      position: absolute; inset: 0;
      background: radial-gradient(180px at var(--mx) var(--my),
        rgba(201,169,110,0.07), transparent 80%);
      border-radius: inherit;
      opacity: 0;
      transition: opacity 0.4s;
      pointer-events: none;
    }
    .service-card:hover::after { opacity: 1; }
  `;
  document.head.appendChild(spotStyle);

  /* ══════════════════════════════════
     SMOOTH ANCHOR OFFSET (fixed nav)
  ══════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: offset, behavior: 'smooth' });
    });
  });

  /* ══════════════════════════════════
     PARALLAX — hero content subtle
  ══════════════════════════════════ */
  const heroContent = document.querySelector('.hero-content');
  window.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight) {
      heroContent.style.transform = `translateY(${window.scrollY * 0.22}px)`;
    }
  }, { passive: true });

  /* ══════════════════════════════════
     PROGRESS INDICATOR (top bar)
  ══════════════════════════════════ */
  const progressBar = document.createElement('div');
  progressBar.style.cssText = `
    position: fixed; top: 0; left: 0; right: 0;
    height: 2px; background: linear-gradient(90deg, #C9A96E, #e2c98a);
    transform-origin: left; transform: scaleX(0);
    z-index: 1000; transition: transform 0.15s linear;
  `;
  document.body.appendChild(progressBar);

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${scrolled / max})`;
  }, { passive: true });

})();
