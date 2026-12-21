/* Tech Library index: topic filters. Cards carry data-topics="News|Our Tech|...".
   The URL hash keeps the choice (#news, #our-tech, ...); links in the old blog format (#!/tfeeds/<id>/c/News) still land
   on the topic. The cards shown are renumbered from 01, and the first of them becomes the lead card (.lib-lead). */
(() => {
  const group = document.querySelector('.filters[aria-label="Topics"]');
  const cards = [...document.querySelectorAll('.lib > .lib-card')];
  if (!group || !cards.length) return;
  const buttons = [...group.querySelectorAll('button')];
  const status = document.getElementById('lib-status');
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const apply = (topic, push) => {
    const btn = buttons.find(b => b.dataset.topic === topic) || buttons[0];
    topic = btn.dataset.topic;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    let shown = 0;
    cards.forEach(c => {
      const on = topic === 'all' || c.dataset.topics.split('|').includes(topic);
      c.hidden = !on;
      // the cards shown are numbered 01, 02, ... and the first one is the lead card
      c.classList.toggle('lib-lead', on && shown === 0);
      if (on) {
        shown++;
        const n = c.querySelector('.lib-n');
        if (n) n.textContent = String(shown).padStart(2, '0');
      }
    });
    if (status) status.textContent = `${shown} ${shown === 1 ? 'article' : 'articles'}`;
    if (push) history.replaceState(null, '', topic === 'all' ? location.pathname + location.search : '#' + slug(topic));
  };

  const fromHash = () => {
    // A malformed hash (a stray %) falls back to the raw text instead of throwing.
    let h = location.hash.replace(/^#!?/, '');
    try { h = decodeURIComponent(h); } catch (e) {}
    if (!h) return 'all';
    const legacy = h.match(/\/c\/(.+)$/);
    const key = slug(legacy ? legacy[1] : h);
    const btn = buttons.find(b => slug(b.dataset.topic) === key);
    return btn ? btn.dataset.topic : 'all';
  };

  buttons.forEach(b => b.addEventListener('click', () => apply(b.dataset.topic, true)));
  addEventListener('hashchange', () => apply(fromHash(), false));
  apply(fromHash(), false);
})();
