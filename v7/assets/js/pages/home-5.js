/* Home: the six raw records of the sorting frame sort themselves once (the login graph lives in assets/js/login-graph.js,
   the cabinet tabs, FAQ and calculator in assets/js/site.js). Logic and timing are the original ones; the flight uses the
   site's one easing curve (site.css --ease). Then the loader of the
   animated cabinet (pages/cabinet.css and pages/cabinet.js, only when section [01] comes near the screen).
   Without script the plate shows its finished state; with reduced motion it stays finished. */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const EASE = getComputedStyle(document.documentElement).getPropertyValue('--ease').trim() || 'ease-out';

  /* ---------- What lands in your portal: six raw records fly to their tier; "Replay the sorting" runs it again ---------- */
  const stage = document.getElementById('h-stage');
  if (stage) {
    const rows = [...stage.querySelectorAll('.raw li')];
    const counters = { t1: stage.querySelector('[data-tally="t1"]'), t2: stage.querySelector('[data-tally="t2"]'), nz: stage.querySelector('[data-tally="nz"]') };
    const finals = { t1: 2, t2: 1, nz: 3 };
    let run = 0;
    const reset = () => {
      rows.forEach(r => { r.classList.add('wait'); r.classList.remove('on', 'noise'); document.getElementById(r.dataset.to).classList.add('pending'); });
      Object.values(counters).forEach(c => { c.textContent = '0'; });
    };
    const finish = () => {
      rows.forEach(r => { r.classList.remove('wait', 'on'); if (r.dataset.kind === 'nz') r.classList.add('noise'); document.getElementById(r.dataset.to).classList.remove('pending'); });
      Object.keys(counters).forEach(k => { counters[k].textContent = String(finals[k]); });
    };
    const fly = (from, to) => {
      const s = stage.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      const g = document.createElement('span');
      g.className = 'h-ghost';
      g.setAttribute('aria-hidden', 'true');
      g.textContent = from.textContent;
      g.style.left = (a.left - s.left - 8) + 'px';
      g.style.top = (a.top - s.top - 3) + 'px';
      stage.appendChild(g);
      const anim = g.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${to.classList.contains('tag') ? .6 : 1})`, opacity: .2 }
      ], { duration: 460, easing: EASE, fill: 'forwards' });
      return anim.finished.then(() => g.remove(), () => g.remove());
    };
    const play = async () => {
      const id = ++run;
      stage.querySelectorAll('.h-ghost').forEach(g => g.remove());
      if (reduce || !Element.prototype.animate) { finish(); return; }
      reset();
      await wait(350);
      for (const r of rows) {
        if (id !== run) return;
        r.classList.add('on'); r.classList.remove('wait');
        await wait(200);
        const target = document.getElementById(r.dataset.to);
        await fly(r.querySelector('.rec'), target);
        if (id !== run) return;
        target.classList.remove('pending');
        const k = r.dataset.kind;
        counters[k].textContent = String(+counters[k].textContent + 1);
        r.classList.remove('on');
        if (k === 'nz') r.classList.add('noise');
        await wait(60);
      }
    };
    const replay = document.getElementById('h-replay');
    if (replay && !reduce) { replay.hidden = false; replay.addEventListener('click', play); }
    // The plate sits below the first screen: it sorts once when it comes into view.
    if (reduce || !Element.prototype.animate) finish();
    else if ('IntersectionObserver' in window) {
      reset();
      const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); play(); } }, { threshold: 0.35 });
      io.observe(stage);
    } else play();
  }

  /* ---------- [01] the animated cabinet: nothing of it loads with the page. When the section comes near the screen,
     pages/cabinet.css loads, then pages/cabinet.js, which fetches the screens (assets/partials/cabinet.html) and plays.
     A Pause pressed before that is kept. ---------- */
  const cab = document.getElementById('cab');
  if (cab && cab.dataset.src) {
    const pb = cab.querySelector('.cab-pause');
    if (pb) pb.addEventListener('click', () => {
      if (cab.dataset.cab === 'ready') return;
      const was = cab.dataset.paused === '1';
      cab.dataset.paused = was ? '0' : '1';
      pb.querySelector('span').textContent = was ? 'Pause' : 'Play';
      pb.setAttribute('aria-label', was ? 'Pause the portal demo' : 'Play the portal demo');
      pb.querySelector('use').setAttribute('href', was ? '#i-pause' : '#i-play');
    });
    const fail = () => cab.classList.add('is-fail');
    const load = () => {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://grimnir.github.io/hirdman-site-assets/v7/assets/css/pages/cabinet-5.tilda.css?v=1';
      css.onload = () => {
        const js = document.createElement('script');
        js.src = 'https://grimnir.github.io/hirdman-site-assets/v7/assets/js/pages/cabinet-5.js?v=1';
        js.onerror = fail;
        document.body.appendChild(js);
      };
      css.onerror = fail;
      document.head.appendChild(css);
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        if (es.some(e => e.isIntersecting)) { io.disconnect(); load(); }
      }, { rootMargin: '500px 0px' }); // ds-allow-hardcode: observer margin (start loading half a screen early), not a style
      io.observe(cab);
    } else load();
  }
})();
