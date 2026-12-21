/* Reverse check demo (tools/reverse-check-demo.html), v7. Behaviour and text are the original demo's: one leaked
   record, eight steps in four chapters, a wide map over 900px and a top-to-bottom tree under it, and the side panel
   that adds up what each finding gives. Motion is quiet and in one easing family, the site's --ease, as in the
   reverse-check animation: an edge draws out, a node, a cross or a check fades in, and a finished step stands still
   (no travelling dots, pulses, rings or marching lines). Nothing moves for longer than the arrival (about 4.6 s) or a
   step change (1.4 s), so the demo needs no pause control. The look is pages/rc-demo.css (paper, ink, deep teal,
   --t1 red only for danger); the label halo takes --card from there.
   Reduced motion: every step is reached at once. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const $ = s => document.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const clamp01 = x => Math.min(1, Math.max(0, x));
  const prog = (t, a, d) => clamp01((t - a) / d);
  const lerp = (a, b, k) => a + (b - a) * k;
  // the site's easing (site.css --ease, a cubic-bezier) as a function of progress
  const E = (() => {
    const m = getComputedStyle(document.documentElement).getPropertyValue('--ease').match(/cubic-bezier\(([^)]+)\)/);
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
  const ramp = (t, a, d) => E(prog(t, a, d));
  const fade = (t, a, b, fi, fo) => E(clamp01((t - a) / fi)) * E(clamp01((b - t) / fo));
  const EASE_CSS = getComputedStyle(document.documentElement).getPropertyValue('--ease').trim() || 'ease-out';
  const setText = (node, s) => { if (node.textContent !== s) node.textContent = s; };
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // The story: the hub is the shared identifier; every other node is an account the reverse check found.
  // t is when the node lights; fixAt is when the defence closes it. An edge's tone is its colour, and
  // 'path' marks the hidden route.
  const NODES = [
    { id: 'corp',   kind: 'corp',   t: 10.9, label: 'john.d@aceme.example', sub: 'record from a breach' },
    { id: 'shop',   kind: 'risk',   t: 12.5, label: 'pc-shop.example', sub: 'sign-up with work email', fixAt: 40.2, fixSub: 'password changed, link removed' },
    { id: 'mail',   kind: 'risk',   t: 13.0, label: 'john.d@mail.example', sub: 'personal email' },
    { id: 'old',    kind: 'risk',   t: 13.5, label: 'john.d@old-aceme.example', sub: 'previous job' },
    { id: 'admin',  kind: 'priv',   t: 16.0, label: 'admin.aceme.example', sub: 'admin login, no email', fixAt: 43.0, fixSub: 'account closed' },
    { id: 'forum',  kind: 'risk',   t: 16.6, label: 'forum-games.example', sub: 'same password, other email', fixAt: 40.2, fixSub: 'password changed, link removed' },
    { id: 'nick',   kind: 'risk',   t: 22.5, label: 'john_d87', sub: 'forum nickname, same pattern', fixAt: 40.2, fixSub: 'new nickname, new password' },
    { id: 'portal', kind: 'danger', t: 29.5, label: 'portal.aceme.example', sub: 'corporate resource', fixAt: 41.5, fixSub: 'second factor required', chip: true },
  ];
  const EDGES = [
    { to: 'corp',   label: '', tone: 'base' },
    { to: 'shop',   label: 'same email', tone: 'warn', cut: 40.2 },
    { to: 'mail',   label: 'part before @ matches', tone: 'warn' },
    { to: 'old',    label: 'part before @ matches', tone: 'warn' },
    { to: 'admin',  label: 'login without email', tone: 'warn', cut: 43 },
    { to: 'forum',  label: 'same password', tone: 'warn', cut: 40.2 },
    { to: 'nick',   label: 'nickname mutated', tone: 'warn' },
    { from: 'shop', to: 'portal', label: 'password worked', tone: 'path', cut: 41.5 },
  ];
  const byId = Object.fromEntries(NODES.map(n => [n.id, n]));
  EDGES.forEach(e => { e.from = e.from || 'hub'; e.t = byId[e.to].t; });
  const ROUTE = EDGES.find(e => e.tone === 'path');

  // Two drawings of the same graph. Wide: a map around the identifier, edge labels on the lines.
  // Narrow (under 900 px): a tree read top to bottom, the link reason inside each box, text at 1:1.
  const WIDE = {
    svg: $('#gw'), w: 250, h: 58, hub: { x: 500, y: 250, r: 28 },
    pos: { corp: [250, 240], shop: [760, 100], mail: [740, 340], old: [210, 90], admin: [500, 70], forum: [250, 410], nick: [520, 430], portal: [800, 440] },
    edge(a, b, e) {
      if (e === ROUTE) return { d: `M${a.x} ${a.y} Q1000 260 ${b.x} ${b.y}`, mid: [890, 256] };
      const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
      const c = [(a.x + b.x) / 2 - dy / L * 26, (a.y + b.y) / 2 + dx / L * 26];
      const u = e.to === 'nick' ? 0.74 : 0.5; // nick: clear of the hub caption
      const q = k => (1 - u) ** 2 * a[k] + 2 * u * (1 - u) * c[k === 'x' ? 0 : 1] + u * u * b[k];
      return { d: `M${a.x} ${a.y} Q${c[0]} ${c[1]} ${b.x} ${b.y}`, mid: [q('x'), q('y') - 9] };
    },
    cycle: { d: 'M800 469 C800 505 760 508 700 508 H150 Q78 508 78 440 V270 Q78 240 125 240', label: [420, 498] },
    narrow: false,
  };
  // Rows follow the story order; the return loop runs from under the last row back up to the first.
  const rowY = i => 92 + i * 60;
  const firstY = rowY(0), lastY = rowY(NODES.length - 1);
  const NARROW = {
    svg: $('#gn'), w: 266, h: 52, hub: { x: 40, y: 30, r: 16 },
    pos: Object.fromEntries(NODES.map((n, i) => [n.id, [203, rowY(i)]])),
    edge(a, b, e) {
      if (e === ROUTE) return { d: `M336 ${a.y} C356 ${a.y} 356 ${b.y} 336 ${b.y}`, mid: [351, (a.y + b.y) / 2] };
      return { d: `M40 46 V${b.y - 12} Q40 ${b.y} 52 ${b.y} H70`, mid: [56, b.y] };
    },
    cycle: { d: `M70 ${lastY + 14} H26 Q14 ${lastY + 14} 14 ${lastY + 2} V${firstY + 16} Q14 ${firstY + 4} 26 ${firstY + 4} H70`, label: null },
    narrow: true,
  };

  function build(L) {
    const { svg, narrow, w, h } = L;
    /* functional: the label halo is a knock-out, not a glow. It dilates each label's shape and fills it with the
       panel colour (flood from rc-demo.css), so an edge never strikes through its own label.
       Filter ids are per drawing: one of the two SVGs is always display:none, and a filter that lives
       in a hidden SVG does not render for the other one. */
    const sfx = narrow ? 'n' : 'w', HALO = `url(#halo-${sfx})`;
    el('defs', {}, svg).innerHTML = `<filter id="halo-${sfx}" x="-10%" y="-50%" width="120%" height="200%"><feMorphology in="SourceAlpha" operator="dilate" radius="2.6" result="d"/><feFlood/><feComposite in2="d" operator="in" result="h"/><feMerge><feMergeNode in="h"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`
      ;
    const root = el('g', { opacity: 0 }, svg);
    const pt = id => id === 'hub' ? L.hub : { x: L.pos[id][0], y: L.pos[id][1] };
    const eG = el('g', {}, root), fxG = el('g', {}, root), nG = el('g', {}, root);
    const cycle = el('path', { class: 'cycle', d: L.cycle.d, opacity: 0 }, eG);
    let cycleLbl = null;
    if (L.cycle.label) {
      cycleLbl = el('text', { class: 'cycle-lbl', filter: HALO, x: L.cycle.label[0], y: L.cycle.label[1], 'text-anchor': 'middle', opacity: 0 }, eG);
      cycleLbl.textContent = 'return to the company: new round';
    }

    const edges = EDGES.map(e => {
      const g = L.edge(pt(e.from), pt(e.to), e);
      el('path', { class: 'e-dim', d: g.d }, eG);
      const lit = el('path', { class: 'e-lit ' + e.tone, d: g.d }, eG);
      const len = lit.getTotalLength();
      lit.style.strokeDasharray = len;
      lit.style.strokeDashoffset = len;
      let label = null, cutG = null;
      if (!narrow && e.label) {
        label = el('text', { class: 'elabel', filter: HALO, x: g.mid[0], y: g.mid[1], 'text-anchor': 'middle', opacity: 0 }, eG);
        label.textContent = e.label;
      }
      if (e.cut) {
        const at = narrow ? g.mid : [g.mid[0], g.mid[1] + 9];
        cutG = el('g', { class: 'cutx', opacity: 0, transform: `translate(${at[0]} ${at[1]})` }, fxG);
        el('line', { x1: -6, y1: -6, x2: 6, y2: 6 }, cutG);
        el('line', { x1: 6, y1: -6, x2: -6, y2: 6 }, cutG);
      }
      return { e, lit, len, label, cutG };
    });

    // The hub: the identifier everything is found from.
    const H = L.hub;
    el('circle', { class: 'hub-c', cx: H.x, cy: H.y, r: H.r }, nG);
    el('circle', { class: 'hub-d', cx: H.x, cy: H.y, r: H.r * 0.32 }, nG);
    // The caption sits to the right of the hub: in the wide map that is the one gap between edges.
    const hx = H.x + H.r + 10, hy = H.y - 2;
    el('text', { class: 'hublabel', filter: HALO, x: hx, y: hy, 'text-anchor': 'start' }, nG).textContent = 'john.d';
    el('text', { class: 'hubsub', filter: HALO, x: hx, y: hy + (narrow ? 16 : 17), 'text-anchor': 'start' }, nG).textContent = 'shared identifier';

    const nodes = NODES.map(n => {
      const [x, y] = L.pos[n.id];
      const g = el('g', { class: 'node n-off', transform: `translate(${x} ${y})` }, nG);
      el('rect', { class: 'nbox', x: -w / 2, y: -h / 2, width: w, height: h, rx: 12 }, g);
      el('circle', { class: 'ndot', cx: -w / 2 + 14, cy: narrow ? -12 : -9, r: 4 }, g);
      const tx = -w / 2 + (narrow ? 26 : 30);
      el('text', { class: 'nlabel', x: tx, y: narrow ? -8 : -4 }, g).textContent = n.label;
      const sub = el('text', { class: 'nsub', x: tx, y: narrow ? 8 : 15 }, g);
      sub.textContent = n.sub;
      // Narrow boxes carry the link reason that the wide map writes on the edge.
      const via = EDGES.find(e => e.to === n.id).label;
      if (narrow && via) el('text', { class: 'nvia', x: tx, y: 22 }, g).textContent = 'via ' + via;
      let chip = null, check = null;
      if (n.chip) {
        chip = el('g', { class: 'rd-chip', transform: `translate(${w / 2 - 40} ${-h / 2})`, opacity: 0 }, g);
        el('rect', { x: -33, y: -10, width: 70, height: 20, rx: 10 }, chip);
        el('text', { x: 2, y: 4, 'text-anchor': 'middle' }, chip).textContent = 'protected';
      } else if (n.fixAt !== undefined) {
        const ck = el('g', { class: 'fixck', transform: `translate(${w / 2 - 14} ${-h / 2})` }, g);
        check = el('g', { opacity: 0 }, ck);
        el('circle', { r: 11 }, check);
        el('path', { d: 'M20 6 9 17l-5-5', transform: 'translate(-12 -12)' }, check);
      }
      return { n, g, sub, chip, check, state: 'off', subText: n.sub };
    });
    return { L, root, edges, cycle, cycleLbl, nodes };
  }
  const graphs = [build(WIDE), build(NARROW)];

  // Scene 1: the company changes the password, and the risk looks closed.
  const stage = $('#stage'), s1 = $('#s1'), cursor = $('#cursor'), btn = $('#btn');
  const badge = $('#badge'), pwd = $('#pwd'), compare = $('#compare');
  const measures = [...document.querySelectorAll('.measures li')];
  let target = { x: 0, y: 0 }, start = { x: 0, y: 0 };
  function measure() {
    const sr = stage.getBoundingClientRect(), br = btn.getBoundingClientRect();
    target = { x: br.left - sr.left + br.width * 0.55, y: br.top - sr.top + br.height * 0.5 };
    start = { x: sr.width * 0.86, y: sr.height * 0.92 };
  }

  // t is story time in seconds: every frame of the demo is render(t), forwards and backwards.
  function render(t) {
    s1.style.opacity = fade(t, 0, 9.4, 0.4, 0.6);
    s1.style.visibility = t < 9.4 ? 'visible' : 'hidden';
    const mk = ramp(t, 2.0, 1.4);
    const pressed = t >= 3.3 && t < 3.5, changed = t >= 3.5;
    cursor.style.opacity = fade(t, 1.6, 5.0, 0.4, 0.5);
    cursor.style.transform = `translate(${lerp(start.x, target.x, mk)}px,${lerp(start.y, target.y, mk)}px) scale(${pressed ? 0.82 : 1})`;
    btn.classList.toggle('pressed', pressed);
    btn.classList.toggle('done', changed);
    setText(btn, changed ? 'Password changed' : 'Change password');
    setText(pwd, changed ? 'changed' : '••••••••••••');
    badge.style.opacity = ramp(t, 3.9, 0.6);
    compare.style.opacity = ramp(t, 4.4, 0.6);

    graphs.forEach(G => {
      G.root.setAttribute('opacity', ramp(t, 9.2, 0.8));

      G.edges.forEach(x => {
        x.lit.style.strokeDashoffset = x.len * (1 - ramp(t, x.e.t, 0.75));
        const cutP = x.e.cut ? ramp(t, x.e.cut, 0.45) : 0;
        x.lit.classList.toggle('cut', cutP > 0);
        if (x.cutG) x.cutG.setAttribute('opacity', cutP);
        if (x.label) x.label.setAttribute('opacity', ramp(t, x.e.t + 0.5, 0.4) * (1 - 0.6 * cutP));
      });

      G.nodes.forEach(v => {
        const n = v.n;
        const k = prog(t, n.t, 0.5);
        const fixed = n.fixAt !== undefined && t >= n.fixAt;
        let state = n.kind;
        if (k < 0.5) state = 'off';
        else if (fixed) state = 'safe';
        if (v.state !== state) { v.state = state; v.g.setAttribute('class', 'node n-' + state); }
        const fixK = fixed ? ramp(t, n.fixAt, 0.4) : 0;
        if (v.chip) v.chip.setAttribute('opacity', fixK);
        if (v.check) v.check.setAttribute('opacity', fixK);
        const subText = fixed ? n.fixSub : n.sub;
        if (v.subText !== subText) { v.subText = subText; v.sub.textContent = subText; }
      });

      // The return loop: the breached data goes back to the forums and a new round starts. It fades in and stays.
      G.cycle.setAttribute('opacity', ramp(t, 44, 0.8));
      if (G.cycleLbl) G.cycleLbl.setAttribute('opacity', ramp(t, 44.5, 0.8));
    });

    measures.forEach(m => m.classList.toggle('on', t >= +m.dataset.at));
  }

  // The viewer advances step by step. Each step eases t to a finished state, so every reveal is
  // reached by the same render(t), forwards and backwards.
  const CHAPTERS = [
    { name: '01 Leak', from: 0, to: 0 },
    { name: '02 Links', from: 1, to: 3 },
    { name: '03 Hidden route', from: 4, to: 4 },
    { name: '04 Protection', from: 5, to: 7 },
  ];
  const STEPS = [
    { t: 5.2, title: 'What the company sees', text: 'The compromised password was replaced, and the incident is marked closed. But only one address was checked, and the attacker already knows the password and is searching with it for everything linked to this person.' },
    { t: 12.4, title: 'Starting point', text: 'We take a shared identifier: an address, the part before the @, a login or a nickname. Every check starts from it.' },
    { t: 18.5, title: 'New accounts', text: 'Previous job, personal email, forums. Each finding gives new data and new identifiers for the next step.' },
    { t: 25.5, title: 'Nickname mutation', text: 'john_d → john_d87 → johndoe_2025. The pattern is the same, so the link is visible even without a matching address.' },
    { t: 31.5, title: 'Hidden route', text: 'The password from the shop sign-up worked on the company portal. A standard breach check will not show this route.' },
    { t: 41.2, title: 'What to close first', text: 'Not the list of breaches, but the links. Changing a password to an old pattern only moves the risk to the next site.' },
    { t: 46.5, title: 'Return to the company', text: 'Breached databases end up on forums, and new attackers run the check again. The incident is closed on paper, but the links are still open. Attackers come back the same way.' },
    { t: 49.5, title: 'Protective measures', text: 'Unique passwords for every service, passkeys and a second factor, short sessions, an inventory of forgotten accounts.' },
  ];
  const chapterOf = i => CHAPTERS.find(c => i >= c.from && i <= c.to);
  const coC = $('#coC'), coN = $('#coN'), coT = $('#coT'), coX = $('#coX');
  const prevBtn = $('#prev'), nextBtn = $('#next'), chapters = $('#chapters');
  CHAPTERS.forEach(c => {
    const b = document.createElement('button');
    b.className = 'rd-chap'; b.type = 'button'; b.textContent = c.name;
    b.addEventListener('click', () => go(c.from));
    chapters.append(b);
  });

  let idx = 0, t = 0, tFrom = 0, tTo = 0, tStart = 0, tDur = 0, linear = false;
  function go(i) {
    idx = Math.max(0, Math.min(STEPS.length - 1, i));
    tFrom = t; tTo = STEPS[idx].t; tStart = performance.now(); tDur = reduced ? 0 : 1400; linear = false;
    updateNav();
    wake();
  }
  const isLast = () => idx === STEPS.length - 1;
  const goNext = () => go(isLast() ? 0 : idx + 1);
  const goBack = () => go(idx - 1);
  function updateNav() {
    const s = STEPS[idx], chapter = chapterOf(idx);
    setText(coC, chapter.name);
    setText(coN, `step ${idx + 1} of ${STEPS.length}`);
    setText(coT, s.title);
    setText(coX, s.text);
    prevBtn.disabled = idx === 0;
    setText(nextBtn, isLast() ? 'Start over' : 'Next');
    [...chapters.children].forEach((b, i) => b.setAttribute('aria-pressed', String(CHAPTERS[i] === chapter)));
  }
  nextBtn.addEventListener('click', goNext);
  prevBtn.addEventListener('click', goBack);
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') goNext();
    if (e.key === 'ArrowLeft') goBack();
  });

  // Side panel: what each finding adds. Weights are illustrative units that sum into the 300 to 500
  // range from practice.
  const FEED = [
    { at: 10.9, kind: 'acc', title: 'Record from a breach', src: 'john.d@aceme.example', w: 40 },
    { at: 12.5, kind: 'acc', title: 'Online shop', src: 'work email and the same password', w: 55 },
    { at: 13.0, kind: 'acc', title: 'Personal email', src: 'john.d@mail.example', w: 45 },
    { at: 13.5, kind: 'acc', title: 'Previous job', src: 'john.d@old-aceme.example', w: 50 },
    { at: 16.0, kind: 'acc', title: 'Service login', src: 'admin, no email', w: 35 },
    { at: 16.6, kind: 'pat', title: 'Password habit', src: 'word + year + "!", repeated across services', w: 60 },
    { at: 22.5, kind: 'acc', title: 'Forum nickname', src: 'john_d87, same pattern', w: 50 },
    { at: 29.5, kind: 'acc', title: 'Portal sign-in', src: 'password worked on the corporate portal', w: 65 },
  ];
  const feedBox = $('#feed'), sumEls = [$('#dataSum'), $('#tSum')], accEls = [$('#dataAcc'), $('#tAcc')]; // ds-allow-hardcode: '#feed' is the element id, not a colour
  function renderFeed(tNow) {
    let sum = 0, acc = 0;
    FEED.forEach(f => {
      const on = tNow >= f.at;
      if (on) { sum += f.w; if (f.kind === 'acc') acc++; }
      if (on && !f.el) {
        const li = document.createElement('li');
        li.className = f.kind;
        for (const [cls, txt] of [['t', f.title], ['w', '+' + f.w], ['s', f.src]]) {
          const d = document.createElement('div'); d.className = cls; d.textContent = txt; li.append(d);
        }
        feedBox.append(li);
        if (!reduced) li.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: EASE_CSS });
        f.el = li;
      } else if (!on && f.el) {
        f.el.remove(); f.el = null;
      }
    });
    sumEls.forEach(e => setText(e, String(sum)));
    accEls.forEach(e => setText(e, String(acc)));
  }

  // The frame loop runs only while a step eases in (or the arrival plays); then it draws the frame and stops.
  // A step change or a resize wakes it.
  let raf = 0;
  function frame(now) {
    raf = 0;
    if (tDur > 0) {
      const k = clamp01((now - tStart) / tDur);
      t = lerp(tFrom, tTo, linear ? k : E(k));
      if (k >= 1) tDur = 0;
    } else t = tTo;
    render(t);
    renderFeed(t);
    if (tDur > 0) raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => { measure(); wake(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); wake(); });
  measure();
  updateNav();
  // On arrival the first step plays in real time: the cursor changes the password, the risk "closes". It starts one
  // second into the story (nothing moves before the cursor comes in at 1.6 s), so the first click lands a second sooner.
  tTo = STEPS[0].t;
  if (!reduced) { tFrom = 1; tStart = performance.now() + 400; tDur = (tTo - tFrom) * 1000; linear = true; }
  wake();
  window.__demo = { go, get t() { return t; }, get idx() { return idx; } };
})();
