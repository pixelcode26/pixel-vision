/* ================================================
   PIXEL VISION — MAIN JS
   ================================================ */

// ── NAV: glass blur on scroll ────────────────────
const nav = document.getElementById('nav');
function updateNav() {
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
}
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

// ── NAV: mobile hamburger ────────────────────────
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// ── Scroll reveal for all cards and sections ─────
(function initScrollReveal() {
  if (!('IntersectionObserver' in window)) return;
  const revealEls = document.querySelectorAll('.service-card, .niche-card, .step-card, .price-card, .faq-item, .contact-info-card');
  revealEls.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(32px)';
    el.style.transition = `opacity 0.65s ease ${(i % 4) * 90}ms, transform 0.65s ease ${(i % 4) * 90}ms`;
  });
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'none';
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));
})();

// ── AOS: IntersectionObserver scroll-reveal ──────
(function initAOS() {
  if (!('IntersectionObserver' in window)) {
    // Fallback: show everything immediately
    document.querySelectorAll('[data-aos], .animate-fade-up').forEach(el => {
      el.classList.add('aos-animate', 'visible');
    });
    return;
  }

  const aosObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el    = entry.target;
        const delay = parseInt(el.dataset.aosDelay || '0', 10);
        setTimeout(() => el.classList.add('aos-animate'), delay);
        aosObserver.unobserve(el);
      }
    });
  }, { threshold: 0.07, rootMargin: '0px 0px -40px 0px' });

  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.07 });

  document.querySelectorAll('[data-aos]').forEach(el => aosObserver.observe(el));
  document.querySelectorAll('.animate-fade-up').forEach(el => fadeObserver.observe(el));
}());

// ── ROTATING INDUSTRY WORD ───────────────────────
(function rotatingIndustry() {
  const el = document.getElementById('rotatingIndustry');
  if (!el) return;
  const words = ['Commercial Real Estate', 'Law Firms', 'Med Spas & Clinics', 'Dental Practices', 'CPA Firms', 'Real Estate Brokers', 'Limo Companies', 'Event Planners', 'Mobile Detailers', 'Private Chefs'];
  let idx = 0;

  function erase(cb) {
    const current = el.textContent;
    if (!current.length) { cb(); return; }
    el.textContent = current.slice(0, -1);
    setTimeout(() => erase(cb), 40);
  }
  function type(word, cb) {
    let i = 0;
    function tick() {
      el.textContent = word.slice(0, ++i);
      if (i < word.length) setTimeout(tick, 70);
      else cb();
    }
    tick();
  }
  function cycle() {
    const holdTime = idx === 0 ? 3600 : 3000; // extra stall on first word
    setTimeout(() => {
      erase(() => {
        idx = (idx + 1) % words.length;
        setTimeout(() => type(words[idx], cycle), 300);
      });
    }, holdTime);
  }
  setTimeout(() => type(words[0], cycle), 600); // initial stall before first type
})();

// ── SMOOTH SCROLL ────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});

// ── ANIMATED STAT COUNTERS ───────────────────────
(function animateStats() {
  const statItems = document.querySelectorAll('.stat-item');
  if (!statItems.length) return;

  function parseStatNumber(el) {
    const raw = el.textContent.trim();
    const match = raw.match(/^([^\d]*)(\d[\d,.]*)(.*)$/);
    if (!match) return null;
    const num = parseFloat(match[2].replace(/,/g, ''));
    if (isNaN(num)) return null;
    return { prefix: match[1], num, suffix: match[3] };
  }

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function animateNumber(el, from, to, suffix, prefix, duration) {
    const start = performance.now();
    const isInt = Number.isInteger(to);
    function tick(now) {
      const t   = Math.min((now - start) / duration, 1);
      const val = from + (to - from) * easeOut(t);
      el.textContent = prefix + (isInt ? Math.round(val) : val.toFixed(1)) + suffix;
      if (t < 1) requestAnimationFrame(tick);
      else el.classList.add('counted');
    }
    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const numberEl = entry.target.querySelector('.stat-number');
      if (!numberEl) return;
      const parsed = parseStatNumber(numberEl);
      if (parsed) animateNumber(numberEl, 0, parsed.num, parsed.suffix, parsed.prefix, 1600);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  statItems.forEach(item => observer.observe(item));
})();

// ── SERVICE CARD TILT (subtle 3-D lift) ─────────
(function cardTilt() {
  if (window.matchMedia('(hover: none)').matches) return;
  document.querySelectorAll('.service-card, .price-card, .niche-card').forEach(card => {
    card.style.transformStyle = 'preserve-3d';
    card.style.willChange = 'transform';
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const x  = e.clientX - r.left;
      const y  = e.clientY - r.top;
      const cx = r.width  / 2;
      const cy = r.height / 2;
      const rx = ((y - cy) / cy) * -3;
      const ry = ((x - cx) / cx) *  3;
      card.style.transform = `translateY(-5px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      card.style.transition = 'transform 0.08s linear';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.22,1,0.36,1)';
    });
  });
})();

// ── 1. SCROLL PROGRESS BAR ───────────────────────
(function scrollProgress() {
  const bar = document.createElement('div');
  bar.id = 'pv-scroll-progress';
  document.body.prepend(bar);
  function update() {
    const scrolled = window.scrollY;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = total > 0 ? (scrolled / total * 100) + '%' : '0%';
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

// ── 2. HERO 3D PARALLAX ──────────────────────────
(function heroParallax() {
  const heroSection = document.querySelector('.hero');
  if (!heroSection) return;
  if (window.matchMedia('(hover: none)').matches) return;

  const parallaxLayers = [
    { el: document.querySelector('.hero-headline'), depth: 0.012 },
    { el: document.querySelector('.hero-sub'),      depth: 0.008 },
    { el: document.querySelector('.hero-actions'),  depth: 0.006 },
    { el: document.querySelector('.hero-diagram'),  depth: 0.018 },
  ].filter(l => l.el);

  let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
  let rafId = null;
  function lerp(a, b, t) { return a + (b - a) * t; }

  function updateParallax() {
    currentX = lerp(currentX, targetX, 0.06);
    currentY = lerp(currentY, targetY, 0.06);
    parallaxLayers.forEach(({ el, depth }) => {
      const moveX = currentX * depth * 100;
      const moveY = currentY * depth * 100;
      el.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
    });
    rafId = requestAnimationFrame(updateParallax);
  }

  document.addEventListener('mousemove', (e) => {
    if (window.innerWidth < 768) return;
    targetX = (e.clientX / window.innerWidth  - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!rafId) rafId = requestAnimationFrame(updateParallax);
  });

  document.addEventListener('mouseleave', () => {
    targetX = 0; targetY = 0;
  });
})();

// ── 3. FLOW CHIP SEQUENTIAL LOOP ─────────────────
(function flowChipLoop() {
  const container = document.querySelector('.acquisition-flow');
  if (!container) return;
  const chips = Array.from(container.querySelectorAll('.flow-chip'));
  if (!chips.length) return;
  let idx = 0;
  let timer = null;

  function activate() {
    chips.forEach(c => c.classList.remove('active'));
    chips[idx].classList.add('active');
    idx = (idx + 1) % chips.length;
    timer = setTimeout(activate, 700);
  }

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      if (!timer) activate();
      obs.disconnect();
    }
  }, { threshold: 0.3 });
  obs.observe(container);
})();

// ── 5. MAGNETIC CTA BUTTONS ──────────────────────
(function magneticButtons() {
  document.querySelectorAll('.btn-emerald').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r  = btn.getBoundingClientRect();
      const cx = r.left + r.width  / 2;
      const cy = r.top  + r.height / 2;
      const dx = (e.clientX - cx) / (r.width  / 2);
      const dy = (e.clientY - cy) / (r.height / 2);
      btn.style.transform = `translate(${dx * 8}px, ${dy * 5}px)`;
      btn.style.transition = 'transform 0.15s ease';
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
      btn.style.transition = 'transform 0.4s cubic-bezier(0.22,1,0.36,1)';
    });
  });
})();

// ── 10. CURSOR GLOW TRAIL ────────────────────────
(function cursorTrail() {
  if (window.matchMedia('(hover: none)').matches) return;
  const dot = document.createElement('div');
  dot.id = 'pv-cursor';
  document.body.appendChild(dot);
  let mx = -100, my = -100, cx = -100, cy = -100;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  const hoverTargets = 'a, button, .service-card, .niche-card, .price-card, .step-card, .btn';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverTargets)) dot.classList.add('hovered');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverTargets)) dot.classList.remove('hovered');
  });
  function lerp(a, b, t) { return a + (b - a) * t; }
  (function loop() {
    cx = lerp(cx, mx, 0.14);
    cy = lerp(cy, my, 0.14);
    dot.style.left = cx + 'px';
    dot.style.top  = cy + 'px';
    requestAnimationFrame(loop);
  })();
})();

// ── SECTION COUNTER: animate numbers up on scroll ──
(function statCounterRetrigger() {
  // Re-run stat counters in case they fired before fonts loaded
  const bar = document.querySelector('.stats-bar');
  if (!bar) return;
  bar.querySelectorAll('.stat-number').forEach(el => {
    el.dataset.originalText = el.dataset.originalText || el.textContent;
  });
})();

// ── STAGGERED GRID ENTRANCES ─────────────────────
(function staggerGrids() {
  const staggerTargets = document.querySelectorAll('.services-grid, .niche-grid, .pricing-grid, .steps-grid, .process-grid');
  if (!staggerTargets.length) return;

  const staggerObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || entry.target.dataset.staggered) return;
      entry.target.dataset.staggered = 'true';
      const children = Array.from(entry.target.children);
      children.forEach((child, i) => {
        child.style.opacity = '0';
        child.style.transform = 'translateY(32px)';
        child.style.transition = `opacity 0.6s ease ${i * 90}ms, transform 0.6s ease ${i * 90}ms`;
        setTimeout(() => {
          child.style.opacity = '';
          child.style.transform = '';
        }, 50 + i * 90);
      });
    });
  }, { threshold: 0.1 });

  staggerTargets.forEach(el => staggerObserver.observe(el));
})();
