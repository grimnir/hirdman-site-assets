/* Glossary: the term index marks the entry being read (.on), and a jump from the index keeps the URL hash. */
(() => {
  const links = [...document.querySelectorAll('.gl-index a[href^="#"]')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map(a => [decodeURIComponent(a.getAttribute('href').slice(1)), a]));
  const seen = new Set();
  const mark = id => links.forEach(a => {
    const on = a === byId.get(id);
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
  });
  // A picked term keeps the mark while its entry is still in the reading band, even if the end of the entry
  // above it touches the band too; scrolling it out of the band releases it.
  let picked = null, reached = false;
  links[0].closest('.gl-index').addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = picked = decodeURIComponent(a.getAttribute('href').slice(1));
    reached = false; mark(id);
    // A term the page cannot bring into the band (near the end) holds the mark only until the jump settles.
    setTimeout(() => { if (picked === id) reached = true; }, 600);
  });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id));
    if (picked) {
      if (seen.has(picked)) { reached = true; return mark(picked); }
      if (!reached) return;
    }
    picked = null;
    const first = [...byId.keys()].find(id => seen.has(id));
    if (first) mark(first);
  }, { rootMargin: '-20% 0px -60% 0px' });
  byId.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
})();
