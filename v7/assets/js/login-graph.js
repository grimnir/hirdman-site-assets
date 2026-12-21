/* Login graph (home and the Reverse check page): one pass through five steps when the graph comes into view,
   step buttons and a pause button. Without script, or with reduced motion, the finished graph shows
   (the markup ships the last step: no .off, caption 5 current, the source node .hit). */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- Where one leaked login leads: one pass through five steps when the graph comes into view ---------- */
  const svg = document.getElementById('lg');
  if (svg) {
    const parts = svg.querySelectorAll('[data-s]');
    const caps = document.querySelectorAll('.lg-caps li');
    // The captions stay silent while the graph plays by itself (a screen reader would read one every 3.4 s wherever the
    // user is); they speak once the user drives it with a step, an arrow key or the play button, as in cabinet.js.
    const capList = document.querySelector('.lg-caps');
    if (capList) capList.setAttribute('aria-live', 'off');
    const speak = () => { if (capList) capList.setAttribute('aria-live', 'polite'); };
    const goBtns = document.querySelectorAll('.lg-steps button');
    const pauseBtn = document.getElementById('lg-pause');
    const LAST = 4;
    let step = LAST, timer = 0, paused = true, visible = false;
    const scroller = svg.closest('.lg-scroll');
    // On a narrow screen the graph scrolls sideways: bring the part a step adds into view.
    // The red return arc is wider than a phone screen: from the step it draws, the scroller rides along its tip, from the
    // shop back to "Corporate account" (the source node turns red there), and the later step keeps that end in view.
    const ret = svg.querySelector('.lg-e.ret');
    const retAt = ret ? +ret.getAttribute('data-s') : Infinity;
    let chase = 0;
    const stopChase = () => { cancelAnimationFrame(chase); chase = 0; };
    if (scroller) ['pointerdown', 'wheel', 'touchstart'].forEach(t => scroller.addEventListener(t, stopChase, { passive: true }));
    const chaseArc = () => {
      stopChase();
      const L = ret.getTotalLength(), vb = svg.viewBox.baseVal, t0 = performance.now();
      const tick = now => {
        const f = Math.min(1, Math.max(0, 1 - (parseFloat(getComputedStyle(ret).strokeDashoffset) || 0)));
        const k = svg.getBoundingClientRect().width / vb.width, p = ret.getPointAtLength(f * L);
        const max = scroller.scrollWidth - scroller.clientWidth;
        const goal = Math.min(max, Math.max(0, (p.x - vb.x) * k - scroller.clientWidth / 2));
        const x = reduce ? goal : scroller.scrollLeft + (goal - scroller.scrollLeft) * 0.2;
        scroller.scrollLeft = x;
        chase = (f < 1 || Math.abs(goal - x) > 1) && now - t0 < 4000 ? requestAnimationFrame(tick) : 0;
      };
      chase = requestAnimationFrame(tick);
    };
    const follow = (n, arcNew) => {
      stopChase();
      if (!scroller || scroller.scrollWidth <= scroller.clientWidth + 1) return;
      if (n >= retAt) {
        if (arcNew) chaseArc(); else scroller.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' });
        return;
      }
      const box = scroller.getBoundingClientRect();
      let lo = Infinity, hi = -Infinity;
      parts.forEach(el => {
        if (+el.getAttribute('data-s') !== n) return;
        const r = el.getBoundingClientRect();
        lo = Math.min(lo, r.left); hi = Math.max(hi, r.right);
      });
      if (lo === Infinity) return;
      const w = scroller.clientWidth, x0 = lo - box.left + scroller.scrollLeft, x1 = hi - box.left + scroller.scrollLeft;
      // A step reads left to right and ends on its new node, so a step wider than the screen shows its right end.
      const left = n === 0 ? 0 : x1 - x0 > w - 48 ? x1 - w + 24 : (x0 + x1) / 2 - w / 2;
      scroller.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' });
    };
    const show = n => {
      step = n;
      const arcNew = !!ret && ret.classList.contains('off') && n >= retAt;
      parts.forEach(el => el.classList.toggle('off', +el.getAttribute('data-s') > n));
      // option (a): the source node turns red from the step the return arc reaches it (the markup ships it red)
      svg.querySelectorAll('[data-hit]').forEach(el => el.classList.toggle('hit', n >= +el.getAttribute('data-hit')));
      caps.forEach((li, i) => li.classList.toggle('is-cur', i === n));
      goBtns.forEach((b, i) => { if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      follow(n, arcNew);
    };
    const label = () => {
      pauseBtn.querySelector('span').textContent = paused ? 'Play animation' : 'Pause animation';
      pauseBtn.querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause');
    };
    const schedule = () => {
      clearTimeout(timer);
      if (paused || !visible) return;
      timer = setTimeout(() => {
        show(step + 1);
        if (step >= LAST) { paused = true; label(); return; }
        schedule();
      }, 3400);
    };
    const play = () => { if (step >= LAST) show(0); paused = false; label(); schedule(); };
    const pause = () => { paused = true; label(); clearTimeout(timer); };
    goBtns.forEach(b => b.addEventListener('click', () => { speak(); pause(); show(+b.getAttribute('data-go')); }));
    // From a focused step, the arrow keys and Home / End move to the next step and show it (every step stays a tab stop).
    goBtns.forEach((b, i) => b.addEventListener('keydown', e => {
      let n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = Math.min(goBtns.length - 1, i + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = Math.max(0, i - 1);
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = goBtns.length - 1;
      if (n === null) return;
      e.preventDefault(); speak(); pause(); show(n); goBtns[n].focus();
    }));
    pauseBtn.addEventListener('click', () => { speak(); if (paused) play(); else pause(); });
    if (!reduce && 'IntersectionObserver' in window) {
      pauseBtn.hidden = false;
      label();
      let started = false;
      // Watch the whole panel: on a phone the graph is wider than the screen and scrolls sideways.
      new IntersectionObserver(es => {
        visible = es[0].isIntersecting;
        if (visible && !started) { started = true; show(0); play(); } else schedule();
      }, { threshold: 0.3 }).observe(svg.closest('.lg-stage') || svg);
    }
  }
})();
