/* Long reading pages: the contents note is open and pinned beside the text on desktop and closed between the cover
   and the text on phones (Escape closes it there); the link of the section being read is marked (a.on) and kept in view inside the note's list. */
(() => {
  const toc = document.querySelector('.doc-toc');
  if (!toc) return;
  const box = toc.querySelector('details');
  const list = (box && box.querySelector(':scope > ol')) || toc;
  const wide = matchMedia('(min-width: 1101px)'); // ds-allow-hardcode: doc.css's two-column breakpoint (a media query cannot read a token)
  // A list taller than the pinned note scrolls inside it; .fade softens its top and bottom edges.
  const fit = () => { if (list !== toc) list.classList.toggle('fade', wide.matches && list.scrollHeight > list.clientHeight + 1); };
  const setOpen = () => { if (box) box.open = wide.matches; fit(); };
  setOpen();
  wide.addEventListener('change', setOpen);
  addEventListener('resize', fit);

  // On desktop the note stays open: its heading is a label, not a toggle (mouse and keyboard alike).
  const summary = box && box.querySelector('summary');
  if (summary) summary.addEventListener('click', e => { if (wide.matches) e.preventDefault(); });

  // On phones the contents is a box that opens; Escape closes it and returns focus to its heading.
  if (box && summary) box.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || wide.matches || !box.open) return;
    box.open = false;
    summary.focus();
  });

  // On phones, picking a section closes the contents so the text is in view.
  // Close first, then jump, or the closing block would push the section down after the jump.
  toc.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || !box || wide.matches) return;
    const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    box.open = false;
    history.pushState(null, '', a.hash);
    el.scrollIntoView({ block: 'start' });
  });

  const links = [...toc.querySelectorAll('a[href^="#"]')];
  const pairs = links.map(a => [a, document.getElementById(decodeURIComponent(a.hash.slice(1)))]).filter(p => p[1]);
  if (!pairs.length) return;
  // A picked link keeps the mark while the page scrolls to it and while its heading sits at the top, even when a
  // short section lets the next heading cross the reading line too; scrolling on from there releases it.
  let cur = null, queued = false, pinned = null, pinnedAt = 0;
  toc.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && pairs.some(p => p[0] === a)) { pinned = a; pinnedAt = performance.now(); queueMicrotask(update); }
  });
  const update = () => {
    queued = false;
    const line = innerHeight * 0.3;
    let hit = null;
    if (pinned) {
      const top = pairs.find(p => p[0] === pinned)[1].getBoundingClientRect().top;
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      if (performance.now() - pinnedAt < 1200 || (top > -10 && (top <= line || atEnd))) hit = pinned; else pinned = null;
    }
    if (!hit) for (const [a, el] of pairs) { if (el.getBoundingClientRect().top - line <= 0) hit = a; else break; }
    if (hit === cur) return;
    if (cur) { cur.classList.remove('on'); cur.removeAttribute('aria-current'); }
    cur = hit;
    if (!cur) return;
    cur.classList.add('on');
    cur.setAttribute('aria-current', 'location');
    // While a keyboard user moves through the list, the list stays where their focus is.
    if (wide.matches && list.scrollHeight > list.clientHeight && !keyFocus()) {
      const r = cur.getBoundingClientRect(), t = list.getBoundingClientRect();
      if (r.top < t.top + 40 || r.bottom > t.bottom - 40) list.scrollTop += r.top - t.top - t.height / 3;
    }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();

  // A link reached with Tab stays in view. Before the note pins, its list runs below the fold, and the note can pin
  // while the browser scrolls the link in; once that scroll settles, bring the link fully into view.
  list.addEventListener('focusin', e => {
    const a = e.target.closest('a');
    if (!a || !wide.matches) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (document.activeElement === a && keyFocus()) a.scrollIntoView({ block: 'nearest' });
    }));
  });
  function keyFocus() { try { return !!list.querySelector(':focus-visible'); } catch (err) { return false; } }
})();
