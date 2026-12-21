/* NCAHP website refresh draft — shared behavior for every page */
{
  const root = document.documentElement;
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const isReduced = () => root.classList.contains('reduced');
  const header = document.querySelector('.site-header');
  const headerH = () => (header ? header.offsetHeight : 0);

  /* ---------- Smooth scrolling (Lenis), off with Reduce Motion ---------- */
  let lenis = null;
  if (window.Lenis && !isReduced()) {
    lenis = new window.Lenis({ duration: 1.1, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = time => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function scrollToEl(el) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -headerH() - 12 });
    else el.scrollIntoView({ behavior: isReduced() ? 'auto' : 'smooth', block: 'start' });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (root.classList.contains('menu-open')) setMenu(false);
    scrollToEl(el);
    history.replaceState(null, '', '#' + id);
  });

  /* ---------- Intro (home only), then page entrance ---------- */
  const intro = document.getElementById('intro');
  let introTimer = 0, finished = false;
  const evs = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
  function heroIn() { requestAnimationFrame(() => root.classList.add('hero-in')); }
  function finishIntro() {
    if (finished) return; finished = true;
    clearTimeout(introTimer);
    try { sessionStorage.setItem('ncahp-intro', '1'); } catch (e) {}
    root.classList.add('intro-out');
    setTimeout(heroIn, 240);
    setTimeout(() => { root.classList.remove('intro-on', 'intro-out', 'intro-play'); if (lenis) lenis.start(); }, 950);
    evs.forEach(ev => removeEventListener(ev, finishIntro));
  }
  function startIntro() {
    finished = false;
    if (lenis) lenis.stop();
    root.classList.add('intro-on');
    root.classList.remove('hero-in');
    void intro.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('intro-play')));
    introTimer = setTimeout(finishIntro, 1500);
    evs.forEach(ev => addEventListener(ev, finishIntro, { passive: true }));
  }
  if (intro && root.classList.contains('intro-on') && !isReduced()) {
    const wait = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 600))]) : Promise.resolve();
    wait.then(startIntro);
  } else {
    root.classList.remove('intro-on');
    heroIn();
  }
  if (intro) {
    intro.querySelector('.intro-skip').addEventListener('click', finishIntro);
    const replay = document.querySelector('.replay');
    if (replay) replay.addEventListener('click', () => {
      if (isReduced()) return;
      if (lenis) lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0);
      startIntro();
    });
  }

  /* ---------- Header: always visible, tightens after you start scrolling ---------- */
  let ticking = false;
  function onScroll() {
    if (header) header.classList.toggle('is-compact', window.scrollY > 40);
    updateParallax();
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.querySelector('.menu-btn');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (!menuBtn) return;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (lenis) open ? lenis.stop() : lenis.start();
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
    document.querySelectorAll('.sheet a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); } });
  }

  /* ---------- Reveals ---------- */
  const rvEls = document.querySelectorAll('.rv, .rv-img, .rv-lines, .timeline');
  if ('IntersectionObserver' in window && !isReduced()) {
    const rvWatch = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); rvWatch.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvEls.forEach(el => rvWatch.observe(el));
  } else {
    rvEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- Gentle parallax on photos (transform only, while visible) ---------- */
  const pxEls = [...document.querySelectorAll('[data-px]')];
  const visible = new Set();
  if ('IntersectionObserver' in window) {
    const pxWatch = new IntersectionObserver(es => { es.forEach(en => en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)); updateParallax(); });
    pxEls.forEach(el => pxWatch.observe(el));
  }
  function updateParallax() {
    if (isReduced()) { pxEls.forEach(el => { el.firstElementChild.style.transform = ''; }); return; }
    const vh = window.innerHeight;
    visible.forEach(el => {
      const r = el.getBoundingClientRect();
      const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      el.firstElementChild.style.transform = 'translate3d(0,' + (p * -4).toFixed(2) + '%,0) scale(1.1)';
    });
  }
  updateParallax();

  if (mq && mq.addEventListener) mq.addEventListener('change', e => {
    root.classList.toggle('reduced', e.matches);
    root.classList.toggle('motion', !e.matches);
    if (e.matches) {
      rvEls.forEach(el => el.classList.add('in'));
      updateParallax();
      if (lenis) { lenis.destroy(); lenis = null; }
    }
  });

  /* ---------- News rail: buttons, arrow keys, drag ---------- */
  document.querySelectorAll('[data-rail]').forEach(wrap => {
    const rail = wrap.querySelector('.rail');
    const btns = [...wrap.querySelectorAll('.rail-btn')];
    if (!rail) return;
    const state = () => {
      const max = rail.scrollWidth - rail.clientWidth - 2;
      if (btns[0]) btns[0].disabled = rail.scrollLeft <= 2;
      if (btns[1]) btns[1].disabled = rail.scrollLeft >= max;
    };
    const step = dir => {
      const card = rail.firstElementChild;
      const w = card ? card.getBoundingClientRect().width + 18 : 300;
      rail.scrollBy({ left: dir * w, behavior: isReduced() ? 'auto' : 'smooth' });
    };
    btns.forEach(b => b.addEventListener('click', () => step(Number(b.dataset.dir))));
    rail.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
    let down = false, startX = 0, startL = 0, moved = false;
    rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; startX = e.clientX; startL = rail.scrollLeft; });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) { moved = true; rail.classList.add('dragging'); }
      rail.scrollLeft = startL - dx;
    });
    addEventListener('pointerup', () => { if (!down) return; down = false; rail.classList.remove('dragging'); });
    rail.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
    rail.addEventListener('scroll', () => requestAnimationFrame(state), { passive: true });
    addEventListener('resize', state);
    state();
  });

  /* ---------- Contact form (draft only) ---------- */
  const form = document.querySelector('.form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    form.querySelector('.form-note').textContent = 'This draft isn’t connected to the live form. On ncahp.org, messages go to info@ncahp.org.';
  });

  /* ---------- Arriving with a #hash from another page ---------- */
  if (location.hash.length > 1) {
    const el = document.getElementById(location.hash.slice(1));
    if (el) setTimeout(() => scrollToEl(el), 350);
  }
}

/* ---------- Share: copy link ---------- */
document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
  const url = btn.getAttribute('data-copy') || location.href;
  try { await navigator.clipboard.writeText(url); }
  catch (e) { const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (_) {} t.remove(); }
  const lab = btn.querySelector('.lab'); const was = lab.textContent; lab.textContent = 'Copied'; setTimeout(() => { lab.textContent = was; }, 1800);
}));
/* One video at a time on the videos page */
document.querySelectorAll('.player video').forEach(v => v.addEventListener('play', () => {
  document.querySelectorAll('.player video').forEach(o => { if (o !== v) o.pause(); });
}));
/* Home hero video: pause when Reduce Motion is on */
const heroVid = document.querySelector('.hero-video');
if (heroVid && document.documentElement.classList.contains('reduced')) heroVid.pause();
