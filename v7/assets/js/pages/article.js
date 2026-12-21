/* Tech Library article: reading progress, contents rail, copy link. Each block is guarded by its markup. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Reading progress (the post's T602 bar) */
  const bar = document.querySelector('.art-progress i');
  const body = document.querySelector('.art-body');
  if (bar && body && !reduced) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = body.getBoundingClientRect();
      const total = r.height - innerHeight * 0.6;
      const done = Math.min(1, Math.max(0, -r.top / (total > 0 ? total : 1)));
      bar.style.transform = `scaleX(${done})`;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* Contents: open as a rail on desktop, a closed box on phones; mark the section in view */
  const toc = document.querySelector('.art-toc');
  if (toc) {
    const wide = matchMedia('(min-width: 1101px)'); // ds-allow-hardcode: the article.css breakpoint (max-width:1100px), a media query cannot read a token
    const sync = () => { if (wide.matches) toc.open = true; };
    sync();
    wide.addEventListener('change', sync);
    toc.querySelector('summary').addEventListener('click', e => { if (wide.matches) e.preventDefault(); });
    toc.addEventListener('click', e => { if (e.target.closest('a') && !wide.matches) toc.open = false; });
    /* the closed box on narrow screens: Escape folds it and returns focus to its summary */
    toc.addEventListener('keydown', e => {
      if (e.key === 'Escape' && toc.open && !wide.matches) { toc.open = false; toc.querySelector('summary').focus(); }
    });

    const links = [...toc.querySelectorAll('a[href^="#"]')];
    const targets = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
    if (targets.length) {
      const mark = id => links.forEach(a => {
        const on = a.hash.slice(1) === id;
        a.classList.toggle('on', on);
        if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
      let ticking = false;
      const spy = () => {
        ticking = false;
        const current = targets.filter(t => t.getBoundingClientRect().top < innerHeight * 0.35).pop();
        mark(current ? current.id : '');
      };
      addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
      spy();
    }
  }

  /* Copy link (the colophon's share row .art-share, and its copy .side-share in the aside of an article without a contents box) */
  const copies = document.querySelectorAll('.art-share button[data-share="copy"], .side-share button[data-share="copy"]');
  if (copies.length) {
    const url = (document.querySelector('link[rel="canonical"]') || {}).href || location.href;
    copies.forEach(copy => {
      const label = copy.textContent;
      // A screen reader does not read a button's new label by itself: a polite status region says it.
      const status = document.createElement('span');
      status.className = 'sr-only';
      status.setAttribute('role', 'status');
      copy.after(status);
      copy.addEventListener('click', () => {
        (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(
          () => { copy.textContent = status.textContent = 'Link copied'; setTimeout(() => { copy.textContent = label; status.textContent = ''; }, 2400); },
          () => { prompt('Copy this link', url); });
      });
    });
  }
})();
