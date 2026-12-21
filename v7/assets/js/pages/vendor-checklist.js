/* Vendor checklist, ported from the page's own script on the previous site:
   1. the raw export lines arrive, then each risk tier and its findings slide in, then the closing line, in the
      site's easing (site.css --ease). The sequence waits until the lanes are in view; the animations are built
      paused at their first frame, so nothing shows its end state first;
   2. the section and group filters show only the rows of the chosen group (the bars stay hidden without JS);
      on phones each bar scrolls sideways with an edge fade until its last button is in view. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lanes = document.getElementById('vcLanes');
  if (lanes && !reduced && lanes.animate) {
    const ease = getComputedStyle(document.documentElement).getPropertyValue('--ease').trim() || 'ease-out';
    const anims = [];
    const raws = lanes.querySelectorAll('.vc-raw');
    raws.forEach((el, i) => anims.push(el.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 220, easing: ease, fill: 'both' }))); // ds-allow-hardcode: the line's short drop-in distance
    const base = raws.length * 220 + 400;
    lanes.querySelectorAll('.vc-tier').forEach((t, ti) => {
      anims.push(t.querySelector('.vc-tier-h').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: base + ti * 380, easing: ease, fill: 'both' }));
      t.querySelectorAll('.vc-chip').forEach((c, i) => anims.push(c.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: base + ti * 380 + i * 200, easing: ease, fill: 'both' }))); // ds-allow-hardcode: the chip's short slide-in distance
    });
    const done = document.getElementById('vcDone');
    if (done) anims.push(done.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: base + 1500, easing: ease, fill: 'both' }));
    const play = () => anims.forEach(a => a.play());
    if ('IntersectionObserver' in window) {
      anims.forEach(a => a.pause());
      const io = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) { io.disconnect(); play(); }
      }, { threshold: 0.3 });
      io.observe(lanes);
    }
  }

  document.querySelectorAll('[data-vc-filter]').forEach(bar => {
    const body = document.getElementById(bar.dataset.vcFilter);
    if (!body) return;
    bar.hidden = false;
    // On a phone the bar scrolls sideways and fades at the right edge; the fade goes once the last button is in view.
    const edge = () => bar.classList.toggle('at-end', bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 2);
    bar.addEventListener('scroll', edge, { passive: true });
    addEventListener('resize', edge);
    edge();
    bar.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      bar.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      const key = b.dataset.key;
      body.querySelectorAll('tr[data-g]').forEach(tr => { tr.hidden = key !== 'all' && tr.dataset.g !== key; });
    });
  });
})();
