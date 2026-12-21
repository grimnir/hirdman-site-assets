/* Hirdman v7: the one-pager (tools/one-pager.html), its script moved out of the page.
   Kept: the cover count-ups, the reverse-check graph shown round by round as you scroll (pinned on wide screens),
   the full-cycle line. The cover carries the site's redaction column (site.css .cover::after), not a canvas.
   Motion: one easing family, the site's --ease; no springs, no scale pops, no scroll reveals. The raw feed and the
   case figure sit at rest in their final state.
   The graph is option (a) of the site's reverse-check graph (login-graph.css): the step-0 identifier edges grey and
   dashed (hypotheses), rounds one to three in the analysis colour (--teal), ONE red line, the return arc from the
   shop back to "Corporate account", whose node turns red at that step, and the fixes as bright-teal badges ("2FA on"
   on the source node). The steps are classes (.off, .hit), the moves CSS transitions in --ease (one-pager.css);
   the scroll position only picks the step.
   Reduced motion, print and a missing GSAP show every final state. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // the site's easing (site.css --ease, a cubic-bezier) as a function of progress, for the GSAP tweens
  const ease = (() => {
    const m = css('--ease').match(/cubic-bezier\(([^)]+)\)/);
    if (!m) return x => x;
    const [x1, y1, x2, y2] = m[1].split(',').map(Number);
    const at = (a, b, t) => 3 * a * (1 - t) * (1 - t) * t + 3 * b * (1 - t) * t * t + t * t * t;
    return x => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let lo = 0, hi = 1, t = x;
      for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (at(x1, x2, t) < x) lo = t; else hi = t; }
      return at(y1, y2, t);
    };
  })();

  /* ---------- Count-up (cover figures, on load) ---------- */
  const fin = el => (el.dataset.prefix || '') + el.dataset.count + (el.dataset.suffix || '');
  const printMq = matchMedia('print');
  let printing = false;
  function countUp(el, dur = 1.2) {
    const to = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (!hasGsap || reduced || printing || printMq.matches) { el.textContent = fin(el); return; }
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: dur, ease, onUpdate: () => { el.textContent = printing ? fin(el) : pre + Math.round(o.v) + suf; } });
  }

  /* ---------- Reverse check graph (data-driven SVG, option (a)) ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };
  // s: the step a part belongs to (0 the breach and its identifiers, 1 to 3 the rounds, 4 the fixes)
  const RV = {
    src:   { x: 124, y: 215, w: 226, h: 84, s: 0, k: 'src', l: 'Corporate account', sub: 'login, password, sign-in site' },
    login: { x: 416, y: 70,  w: 244, h: 56, s: 0, k: 'id', l: 'John.D', sub: 'login from the breach' },
    mailp: { x: 416, y: 160, w: 244, h: 56, s: 0, k: 'id', l: 'john.d@', sub: 'mailbox name before @' },
    pass:  { x: 416, y: 265, w: 244, h: 56, s: 0, k: 'id', l: 'SecretJohn1986!', sub: 'password: name + year + symbol' },
    dom:   { x: 416, y: 360, w: 244, h: 56, s: 0, k: 'id', l: 'secretadminpanel.example', sub: 'unique domain' },
    nick:  { x: 776, y: 40,  w: 226, h: 52, s: 2, k: 'acc', l: 'john_d87', sub: 'username, same rule' },
    mail:  { x: 776, y: 120, w: 226, h: 52, s: 1, k: 'acc', l: 'john.d@mail.example', sub: 'personal mailbox' },
    old:   { x: 776, y: 200, w: 226, h: 52, s: 1, k: 'acc', l: 'john.d@old-aceme.example', sub: 'previous employer' },
    shop:  { x: 776, y: 280, w: 226, h: 52, s: 2, k: 'acc', l: 'shop-partner.example', sub: 'same password, work email' },
    admin: { x: 776, y: 360, w: 226, h: 52, s: 3, k: 'acc', l: 'admin.aceme.example', sub: 'admin login without email' },
  };
  const EDGES = [
    ['src', 'login', 0], ['src', 'mailp', 0], ['src', 'pass', 0], ['src', 'dom', 0],
    ['mailp', 'mail', 1], ['mailp', 'old', 1],
    ['login', 'nick', 2], ['pass', 'shop', 2],
    ['dom', 'admin', 3],
  ];
  // the return arc: from the shop's right side, over the top, down into "Corporate account"
  const RET = 'M889 280 C932 280 930 -28 858 -28 L188 -28 C124 -28 98 44 98 173';
  const FIXES = [['shop', 'fixed'], ['admin', 'fixed'], ['src', '2FA on']];
  const LAST = 4, HIT_AT = 3;

  const svg = $('#rvSvg'), gE = $('#rvEdges'), gN = $('#rvNodes'), gM = $('#rvMarks');
  svg.setAttribute('viewBox', '0 -56 920 456');
  EDGES.forEach(([a, b, s]) => {
    const A = RV[a], B = RV[b];
    const x1 = A.x + A.w / 2, x2 = B.x - B.w / 2, mx = (x1 + x2) / 2;
    const attrs = { d: `M${x1} ${A.y} C${mx} ${A.y} ${mx} ${B.y} ${x2} ${B.y}`, class: 'rv-e ' + (s ? 'acc' : 'th'), 'data-s': s };
    if (s) attrs.pathLength = 1; // the round edges draw in; the dashed hypotheses keep their own dash pattern
    svgEl('path', attrs, gE);
  });
  svgEl('path', { d: RET, class: 'rv-e bad ret', pathLength: 1, 'data-s': HIT_AT }, gE);
  svgEl('text', { class: 'ret-l', x: 480, y: -40, 'text-anchor': 'middle', 'data-s': HIT_AT }, gE).textContent = "the shop's password opens the corporate sign-in";
  Object.entries(RV).forEach(([id, n]) => {
    const g = svgEl('g', { class: 'node n-' + n.k, 'data-id': id, 'data-s': n.s }, gN);
    if (id === 'src') g.setAttribute('data-hit', HIT_AT);
    svgEl('rect', { class: 'nb', x: n.x - n.w / 2, y: n.y - n.h / 2, width: n.w, height: n.h, rx: 6 }, g);
    svgEl('text', { class: 'nl', x: n.x, y: n.y - 3, 'text-anchor': 'middle' }, g).textContent = n.l;
    svgEl('text', { class: 'ns', x: n.x, y: n.y + 16, 'text-anchor': 'middle' }, g).textContent = n.sub;
  });
  FIXES.forEach(([id, label]) => {
    const n = RV[id], w = label.length > 5 ? 64 : 56;
    const g = svgEl('g', { class: 'fixchip', 'data-s': LAST, transform: `translate(${n.x + n.w / 2 - 10 - w} ${n.y - n.h / 2 - 16})` }, gM);
    svgEl('rect', { x: 0, y: 0, width: w, height: 22, rx: 11 }, g);
    svgEl('text', { x: w / 2, y: 15, 'text-anchor': 'middle' }, g).textContent = label;
  });

  const parts = [...svg.querySelectorAll('[data-s]')];
  const hits = [...svg.querySelectorAll('[data-hit]')];
  const caps = $$('#caps .cap');
  const rvScroll = $('#rvScroll');
  let step = -1, capsAll = false;
  // On small screens the graph scrolls sideways: bring the step's new part into view. The arc ends on the source
  // node, which turns red, so steps 3 and 4 show the left end.
  const FOCUS = [0, (RV.mail.x + RV.old.x) / 2, (RV.nick.x + RV.shop.x) / 2, 0, 0];
  function follow(i) {
    const room = rvScroll.scrollWidth - rvScroll.clientWidth;
    if (room < 8) return;
    const k = svg.getBoundingClientRect().width / 920;
    const left = FOCUS[i] ? Math.max(0, Math.min(room, FOCUS[i] * k - rvScroll.clientWidth / 2)) : 0;
    rvScroll.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  }
  function show(n, pan) {
    if (n === step) return;
    step = n;
    parts.forEach(el => el.classList.toggle('off', +el.dataset.s > n));
    hits.forEach(el => el.classList.toggle('hit', n >= +el.dataset.hit));
    caps.forEach((c, k) => c.classList.toggle('on', capsAll || k === n));
    if (pan) follow(n);
  }
  // the scroll progress at which each step starts: the first holds the breach and its identifiers on the plate, the
  // last holds the fixes until the pin lets go
  const at = (p, marks) => { let n = 0; marks.forEach((m, k) => { if (p >= m) n = k; }); return n; };
  const PIN_MARKS = [0, .14, .34, .54, .78], PASS_MARKS = [0, .25, .45, .65, .9];

  /* ---------- Full cycle: the line along the steps ---------- */
  const procSteps = $$('#steps .op-step'), procLine = $('#procLine'), procTrack = $('#procTrack');
  let dotY = [];
  function measureProc() {
    const top0 = $('#steps').offsetTop;
    dotY = procSteps.map(s => top0 + s.offsetTop + s.querySelector('.dot').offsetTop + s.querySelector('.dot').offsetHeight / 2);
    const a = dotY[0], b = dotY[dotY.length - 1];
    [procLine, procTrack].forEach(el => { el.style.top = a + 'px'; el.style.height = (b - a) + 'px'; });
  }
  measureProc();
  addEventListener('resize', measureProc);
  function lightTo(progress) {
    const len = (dotY[dotY.length - 1] - dotY[0]) * progress;
    procSteps.forEach((s, k) => s.classList.toggle('lit', dotY[k] - dotY[0] <= len + 1));
  }

  /* ---------- Final states (reduced motion, no GSAP, print) ---------- */
  // the feed and the case figure are at rest in their final state from the start (no scroll reveal)
  $$('#feed .raw').forEach(r => r.classList.toggle('drop', r.dataset.verdict === 'drop')); // ds-allow-hardcode: '#feed' is the element id, not a colour
  function graphFinal() { capsAll = true; step = -1; show(LAST, false); }
  function finalStates() {
    $$('.num').forEach(el => { el.textContent = fin(el); });
    procSteps.forEach(s => s.classList.add('lit'));
  }
  // print: the stylesheet shows the graph and the line complete; the script fills in the figures
  addEventListener('beforeprint', () => { printing = true; finalStates(); });
  addEventListener('afterprint', () => { printing = false; });
  printMq.addEventListener('change', e => { printing = e.matches; if (e.matches) finalStates(); });

  if (!hasGsap || reduced) {
    // Library unavailable (offline attachment) or reduced motion: the page shows its final states. Then nothing
    // moves with the scroll, so ScrollTrigger (it registers itself on load) is switched off with its frame loop,
    // and GSAP's ticker, woken by that registration, sleeps now rather than after its idle 120 frames.
    graphFinal();
    finalStates();
    if (hasGsap) { ScrollTrigger.disable(); gsap.ticker.sleep(); }
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  /* ---------- Cover figures ---------- */
  $$('#stats .num').forEach(el => countUp(el, 1.6));

  /* ---------- Reverse check: the scroll position picks the round ---------- */
  // Wide screens pin the whole chapter; other screens pin the graph (with its hint, or alone) when it fits under the
  // bar, otherwise the graph changes step as it passes. Phones (under 640px) never pin: the rounds list sits above
  // the plate there and would be off screen for the whole pin; every round in the list stays marked as a key.
  const rvBody = $('.op-rv > .bd'), rvPlate = $('.op-rv-plate');
  const topH = () => $('#top').offsetHeight;
  const fits = el => el.offsetHeight + topH() + 12 <= innerHeight;
  // below 1101px the body is opened up (display: contents) so its heading can sit between the margin notes:
  // it has no box to pin then, and the plate is pinned alone
  const bodyBox = () => getComputedStyle(rvBody).display !== 'contents';
  function buildReverse(mode) {
    const phone = mode === 'phone', pinned = mode === 'section' || mode === 'graph' || mode === 'plate';
    capsAll = phone;
    step = -1;
    show(0, false);
    const marks = pinned ? PIN_MARKS : PASS_MARKS;
    const st = mode === 'section'
      ? { trigger: '#reverse', start: () => 'top ' + topH(), end: '+=2400', pin: true, anticipatePin: 1 }
      : pinned
        ? { trigger: mode === 'graph' ? rvBody : rvPlate, start: () => 'top ' + (topH() + 12), end: '+=1400', pin: true, pinSpacing: true, anticipatePin: 1 }
        : phone
          // from the plate's top at 70% of the screen until it reaches the bar: the last round lands with the whole plate in view
          ? { trigger: rvPlate, start: 'top 70%', end: 'top 10%' }
          : { trigger: rvPlate, start: 'top 75%', end: 'bottom 45%' };
    ScrollTrigger.create({ ...st, invalidateOnRefresh: true, onUpdate: self => show(at(self.progress, marks), mode !== 'section') });
  }
  mm.add({ wide: '(min-width: 1101px)', phone: '(max-width: 639px)', short: '(max-height: 860px)', portrait: '(orientation: portrait)', motion: '(prefers-reduced-motion: no-preference)' }, c => { // ds-allow-hardcode: the breakpoints of one-pager.css (1100/640) and the short-screen query
    if (c.conditions.motion) {
      const chapterFits = Math.max($('.op-rv > .mg').offsetHeight, bodyBox() ? rvBody.offsetHeight : 0) + 40 <= innerHeight - topH();
      buildReverse(c.conditions.phone ? 'phone' : c.conditions.wide && chapterFits ? 'section' : bodyBox() && fits(rvBody) ? 'graph' : fits(rvPlate) ? 'plate' : 'scroll');
      return;
    }
    graphFinal();
  });

  /* ---------- Full cycle line (follows the scroll, no easing of its own) ---------- */
  lightTo(0);
  gsap.fromTo(procLine, { scaleY: 0 }, { scaleY: 1, ease: 'none',
    scrollTrigger: { trigger: '#steps', start: 'top 70%', end: 'bottom 55%', scrub: true },
    onUpdate() { lightTo(this.progress()); } });

  ScrollTrigger.addEventListener('refreshInit', measureProc);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measureProc(); ScrollTrigger.refresh(); });
})();
