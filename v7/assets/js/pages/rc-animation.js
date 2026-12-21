/* Reverse check animation (tools/reverse-check-animation.html), v7. The 52-second timeline, the captions, the graph
   and its camera are the original animation's; time drives everything, so the scrub bar, the scene buttons and the
   pause are exact. The look comes from pages/rc-animation.css (a white stage on paper, ink, deep teal; red, --t1, only
   for the danger: the hidden route, the portal it opens and the return loop).
   Motion is quiet and in one easing family, the site's --ease: a caption arrives as a whole, a node with a short fade
   and rise, an edge draws out; no particles, bursts, flowing dots, halos or flashes. Two things around the timeline:
   with reduced motion the stage opens paused on the final picture (t = 48 s), and on phones the graph scrolls
   sideways inside its frame, centred on the shared identifier. */
(() => {
  const T_END = 52;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = s => document.querySelector(s);

  const stage = $('#stage'), cam = $('#cam'), edgesG = $('#edges'), nodesG = $('#nodes');
  const cursor = $('#cursor'), btn = $('#btn');
  const badge = $('#badge'), pwd = $('#pwd'), question = $('#compare'), s1 = $('#s1');
  const cap2 = $('#cap2'), sub2 = $('#sub2'), cap3 = $('#cap3'), cap4 = $('#cap4');
  const graphBox = $('.graph'), hint = $('.ra-hint');
  const counter = $('#counter'), countEl = $('#count'), dataEl = $('#data'), values = $('#values'), veil = $('#veil');
  const cyc = $('#cycle'), cycLbl = $('#cycleLabel');
  const stagePause = $('#stagePause');
  const PAUSE_ICON = '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><rect x="1" y="1" width="3" height="8" fill="currentColor"/><rect x="6" y="1" width="3" height="8" fill="currentColor"/></svg>';
  const PLAY_ICON = '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1 L9 5 L2 9 Z" fill="currentColor"/></svg>';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timeEl = $('#time'), scrub = $('#scrub'), playBtn = $('#play');
  const cards = [...document.querySelectorAll('.ra-card')];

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
  const clamp01 = x => Math.min(1, Math.max(0, x));
  const prog = (t, a, d) => clamp01((t - a) / d);
  const lerp = (a, b, k) => a + (b - a) * k;
  const fade = (t, a, b, fi = 0.5, fo = 0.5) => E(clamp01((t - a) / fi)) * E(clamp01((b - t) / fo));
  function track(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
      if (t <= t1) return lerp(v0, v1, E((t - t0) / (t1 - t0)));
    }
    return keys[keys.length - 1][1];
  }
  const setText = (node, s) => { if (node.textContent !== s) node.textContent = s; };
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  const SUB2_AT = 15.6;

  // Graph: the hub is the shared identifier; every other node is an account the reverse check found.
  const NODES = [
    { id: 'hub',    x: 500, y: 240, kind: 'hub',    t: 10.2, label: 'john.d', sub: 'shared identifier' },
    { id: 'corp',   x: 250, y: 230, kind: 'corp',   t: 10.9, label: 'john.d@aceme.example', sub: 'record from a breach' },
    { id: 'shop',   x: 760, y: 90,  kind: 'risk',   t: 12.5, label: 'pc-shop.example', sub: 'signed up with work email', fixAt: 40.2, fixSub: 'password changed, link removed' },
    { id: 'mail',   x: 790, y: 330, kind: 'risk',   t: 13.0, label: 'john.d@mail.example', sub: 'personal email' },
    { id: 'old',    x: 210, y: 80,  kind: 'risk',   t: 13.5, label: 'john.d@old-aceme.example', sub: 'previous employer' },
    { id: 'admin',  x: 500, y: 60,  kind: 'priv',   t: 16.0, label: 'admin.aceme.example', sub: 'admin login, no email', fixAt: 43.0, fixSub: 'account closed' },
    { id: 'forum',  x: 250, y: 400, kind: 'risk',   t: 16.6, label: 'forum-games.example', sub: 'same password, different email', fixAt: 40.2, fixSub: 'password changed, link removed' },
    { id: 'portal', x: 800, y: 430, kind: 'danger', t: 29.5, label: 'portal.aceme.example', sub: 'corporate resource', fixAt: 41.5, fixSub: 'sign-in only with a second factor', chip: true },
    { id: 'nick',   x: 520, y: 420, kind: 'risk',   t: 22.5, label: 'john_d87', sub: 'forum nickname: same pattern', fixAt: 40.2, fixSub: 'nickname reissued, password changed' },
  ];
  const EDGES = [
    { from: 'hub',  to: 'corp',   t: 10.9, label: '', u: 0.82 },
    { from: 'hub',  to: 'shop',   t: 12.5, label: 'same email', warn: true, cut: 40 },
    { from: 'hub',  to: 'mail',   t: 13.0, label: 'name before @ matched', warn: true },
    { from: 'hub',  to: 'old',    t: 13.5, label: 'name before @ matched', warn: true },
    { from: 'hub',  to: 'admin',  t: 16.0, label: 'login without email', warn: true, cut: 43 },
    { from: 'hub',  to: 'forum',  t: 16.6, label: 'same password', warn: true, cut: 40 },
    { from: 'hub',  to: 'nick',   t: 22.5, label: 'nickname mutated', warn: true, u: 0.78 },
    { from: 'shop', to: 'portal', t: 29.5, label: 'password worked', path: true, ctrl: [980, 250] },
  ];
  const byId = {};
  NODES.forEach(n => { byId[n.id] = n; });

  function curveFor(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
    return [(a.x + b.x) / 2 - dy / L * 26, (a.y + b.y) / 2 + dx / L * 26];
  }
  const quad = (a, c, b, u) => ({
    x: (1 - u) ** 2 * a.x + 2 * u * (1 - u) * c[0] + u * u * b.x,
    y: (1 - u) ** 2 * a.y + 2 * u * (1 - u) * c[1] + u * u * b.y,
  });

  // Edges: a curve that draws outward, a label, and a cross where a fix cuts the link.
  const edges = EDGES.map(e => {
    const a = byId[e.from], b = byId[e.to];
    const c = e.ctrl || curveFor(a, b);
    const cls = 'edge ' + (e.path ? 'path' : e.warn ? 'warn' : 'base');
    const path = el('path', { d: `M${a.x} ${a.y} Q${c[0]} ${c[1]} ${b.x} ${b.y}`, class: cls }, edgesG);
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len;
    const mid = quad(a, c, b, e.u || 0.5);
    const label = el('text', { class: 'elabel', x: mid.x, y: mid.y - 9, 'text-anchor': 'middle' }, edgesG);
    label.textContent = e.label;
    const cutG = el('g', { class: 'cutx', opacity: 0, transform: `translate(${mid.x} ${mid.y})` }, edgesG);
    el('line', { x1: -7, y1: -7, x2: 7, y2: 7 }, cutG);
    el('line', { x1: 7, y1: -7, x2: -7, y2: 7 }, cutG);
    return { e, path, len, label, cutG };
  });

  // Nodes: white boxes with a coloured dot; the hub is a teal disc in one ring.
  const nodeEls = NODES.map(n => {
    const g = el('g', {}, nodesG);
    if (n.kind === 'hub') {
      el('circle', { class: 'hub-o', r: 30 }, g);
      el('circle', { class: 'hub-d', r: 10 }, g);
      el('text', { class: 'hublabel', x: 0, y: 56, 'text-anchor': 'middle' }, g).textContent = n.label;
      const sub = el('text', { class: 'hubsub', x: 0, y: 73, 'text-anchor': 'middle' }, g);
      sub.textContent = n.sub;
      return { n, g, sub, chip: null, check: null, state: 'hub', subText: n.sub, hub: true };
    }
    const w = 236, h = 56;
    const rect = el('rect', { class: 'nbox s-' + n.kind, x: -w / 2, y: -h / 2, width: w, height: h, rx: 16 }, g);
    const dot = el('circle', { class: 'ndot d-' + n.kind, cx: -w / 2 + 20, cy: -6, r: 4 }, g);
    el('text', { class: 'nlabel', x: -w / 2 + 34, y: -2, 'text-anchor': 'start' }, g).textContent = n.label;
    const sub = el('text', { class: 'nsub', x: -w / 2 + 34, y: 15, 'text-anchor': 'start' }, g);
    sub.textContent = n.sub;
    let chip = null;
    if (n.chip) {
      chip = el('g', { transform: `translate(${w / 2 - 8} ${-h / 2 - 8})`, opacity: 0 }, g);
      el('rect', { class: 'mfabg', x: -46, y: -9, width: 48, height: 18, rx: 9 }, chip);
      el('text', { class: 'mfatx', x: -22, y: 4, 'text-anchor': 'middle' }, chip).textContent = '2FA';
    }
    let check = null;
    if (n.fixAt !== undefined) {
      check = el('g', { class: 'fixck', transform: `translate(${w / 2} 0)`, opacity: 0 }, g);
      el('circle', { r: 12 }, check);
      el('path', { d: 'M20 6 9 17l-5-5', transform: 'translate(-12 -12)' }, check);
    }
    return { n, g, rect, dot, sub, chip, check, state: n.kind, subText: n.sub, hub: false };
  });

  // Cursor target: the button centre in stage coordinates.
  let target = { x: 0, y: 0 }, start = { x: 0, y: 0 };
  // Scene 4 per layout, from rc-animation.css: how far the graph band shrinks, and whether the cards take its place.
  let s4Scale = 0.74, s4Fade = false;
  function measure() {
    const sr = stage.getBoundingClientRect(), br = btn.getBoundingClientRect();
    target = { x: br.left - sr.left + br.width * 0.55, y: br.top - sr.top + br.height * 0.5 };
    start = { x: sr.width * 0.86, y: sr.height * 0.9 };
    const gs = getComputedStyle(graphBox);
    s4Scale = parseFloat(gs.getPropertyValue('--s4-scale')) || 0.74;
    s4Fade = gs.getPropertyValue('--s4-fade').trim() === '1';
  }

  // Camera track: still, then a push toward the hidden route, then back to the overview.
  const CAM_X = [[0, 500], [27, 500], [30.5, 640], [38, 640], [41.5, 500], [52, 500]];
  // scene 4 frames the graph between the caption and the cards (camera y 270; the band scale is --s4-scale)
  const CAM_Y = [[0, 240], [27, 240], [30.5, 200], [38, 200], [41.5, 270], [52, 270]];

  function render(t) {
    veil.style.opacity = track(t, [[0, 1], [0.7, 0], [50.5, 0], [52, 1]]);

    // Scene 1: the password changes; the risk appears closed.
    s1.style.opacity = fade(t, 0, 9.4, 0.4, 0.6);
    const mk = E(prog(t, 2.0, 1.4));
    const pressed = t >= 3.3 && t < 3.5;
    cursor.style.opacity = fade(t, 1.6, 5.4, 0.4, 0.5);
    cursor.style.transform = `translate(${lerp(start.x, target.x, mk)}px,${lerp(start.y, target.y, mk)}px) scale(${pressed ? 0.82 : 1})`;
    btn.classList.toggle('pressed', pressed);
    btn.classList.toggle('done', t >= 3.5);
    setText(btn, t >= 3.5 ? 'Password replaced' : 'Change password');
    setText(pwd, t >= 3.5 ? 'replaced' : '••••••••••••');
    badge.style.opacity = E(prog(t, 3.9, 0.6));
    question.style.opacity = fade(t, 6.0, 9.4, 0.5, 0.6);

    // Camera: a push toward the hidden route, then back to the overview.
    const cx = track(t, CAM_X), cy = track(t, CAM_Y);
    const z = track(t, [[0, 1], [27, 1], [30.5, 1.05], [38, 1.05], [41.5, 0.88], [52, 0.88]]);
    cam.setAttribute('transform', `translate(500 240) scale(${z}) translate(${-cx} ${-cy})`);
    // Scene 4: the graph shrinks into the top band and the cards get the bottom band; on phones the cards take the
    // graph's place instead, and the graph fades as the first card arrives.
    graphBox.style.transform = `scale(${track(t, [[38.4, 1], [41.5, s4Scale], [52, s4Scale]])})`;
    const gOp = s4Fade ? 1 - E(prog(t, 40, 0.5)) : 1;
    graphBox.style.opacity = gOp;
    graphBox.style.visibility = gOp > 0 ? '' : 'hidden';
    // the phone hint to scroll the graph sideways shows only while the graph is the picture (scenes 2 and 3)
    hint.style.opacity = fade(t, 9.8, 38.4);

    // Edges draw outward; a fix cuts a link with a cross and turns it grey.
    edges.forEach(x => {
      const p = prog(t, x.e.t, 0.75);
      x.path.style.strokeDashoffset = x.len * (1 - E(p));
      const cutAt = x.e.cut;
      const cutP = cutAt ? E(prog(t, cutAt, 0.45)) : 0;
      x.path.classList.toggle('cut', t >= (cutAt || Infinity));
      x.cutG.setAttribute('opacity', cutP);
      x.label.setAttribute('opacity', E(prog(t, x.e.t + 0.6, 0.4)) * (1 - cutP));
    });

    // Nodes: a short fade and rise; after a fix they turn teal-pale, a check appears and their caption changes.
    let found = 0;
    nodeEls.forEach(v => {
      const n = v.n;
      const k = E(prog(t, n.t, 0.45));
      v.g.setAttribute('transform', `translate(${n.x} ${n.y + (1 - k) * 8})`);
      v.g.setAttribute('opacity', k);
      if (!v.hub && t >= n.t) found++;
      const fixed = n.fixAt !== undefined && t >= n.fixAt;
      if (!v.hub) {
        const state = fixed ? 'safe' : n.kind;
        if (v.state !== state) {
          v.state = state;
          v.rect.setAttribute('class', 'nbox s-' + state);
          v.dot.setAttribute('class', 'ndot d-' + state);
        }
        if (v.chip) v.chip.setAttribute('opacity', E(prog(t, 41.5, 0.4)));
        if (v.check) v.check.setAttribute('opacity', fixed ? E(prog(t, n.fixAt, 0.4)) : 0);
      }
      const subText = fixed ? n.fixSub : n.sub;
      if (v.subText !== subText) { v.subText = subText; v.sub.textContent = subText; }
    });

    // Captions: each arrives and leaves as a whole.
    cap2.style.opacity = fade(t, 9.8, 27.4, 0.5, 0.6);
    setText(sub2, t < SUB2_AT
      ? 'We take one identifier: an address, a login or a nickname. Each check yields new data: a previous employer, a personal email, other accounts.'
      : 'The nickname mutates the same way: john_d → john_d87 → johndoe_2025. One account yields 300 to 500 new data items.');
    // the second sentence of scene 2 replaces the first as a whole line
    sub2.style.opacity = t < SUB2_AT ? 1 : E(prog(t, SUB2_AT, 0.35));
    cap3.style.opacity = fade(t, 27.4, 38.4, 0.5, 0.5);
    cap4.style.opacity = fade(t, 38.4, 52, 0.5, 0.6);
    counter.style.opacity = fade(t, 10.6, 27.4, 0.4, 0.6);
    setText(countEl, String(found));
    setText(dataEl, String(Math.round(track(t, [[10.6, 0], [27.4, 420]]))));

    // Cycle: the breached password comes back to the company as a new reverse check (a still dashed line).
    cyc.style.opacity = E(prog(t, 44, 0.8));
    cycLbl.setAttribute('opacity', E(prog(t, 44.5, 0.8)));

    // Scene 4 cards and value pills
    cards.forEach(c => {
      const p = E(prog(t, +c.dataset.at, 0.5));
      c.style.opacity = p;
      c.style.transform = `translateY(${(1 - p) * 12}px)`;
    });
    values.style.opacity = E(prog(t, 46, 0.7));
  }

  // Timeline: time drives everything, so scrubbing and replay are exact.
  // Reduced motion: the stage opens paused on the final picture (the measures, the values and the return loop).
  let t = reduced ? 48 : 0, playing = !reduced, last = null;
  const fmt = x => {
    const s = Math.floor(x);
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  };
  function updateUI() {
    scrub.value = t;
    timeEl.textContent = `${fmt(t)} / ${fmt(T_END)}`;
    playBtn.textContent = playing ? 'Pause' : 'Resume';
    const label = playing ? 'Pause' : 'Resume';
    setText(stagePause.querySelector('span'), label);
    stagePause.querySelector('i').innerHTML = playing ? PAUSE_ICON : PLAY_ICON;
    stagePause.setAttribute('aria-label', playing ? 'Pause animation' : 'Resume animation');
  }
  // The frame loop runs only while playing. Paused (and with reduced motion, which opens paused) it draws one frame
  // and stops; Resume, the space bar or a resize wakes it. The scrub bar and the scene buttons draw on their own.
  let raf = 0;
  function frame(now) {
    raf = 0;
    if (last === null) last = now;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (playing) { t += dt; if (t >= T_END) t -= T_END; }
    render(t);
    updateUI();
    if (playing) raf = requestAnimationFrame(frame);
    else last = null;
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const togglePlay = () => { playing = !playing; wake(); };
  playBtn.addEventListener('click', togglePlay);
  stagePause.addEventListener('click', togglePlay);
  scrub.addEventListener('input', () => { t = +scrub.value; render(t); updateUI(); });
  document.querySelectorAll('[data-jump]').forEach(b => {
    b.addEventListener('click', () => { t = +b.dataset.jump; render(t); updateUI(); });
  });
  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); togglePlay(); }
  });
  // Phones: the graph is wider than the stage and scrolls sideways; it opens centred on the shared identifier.
  const centreGraph = () => { if (graphBox.scrollWidth > graphBox.clientWidth + 1) graphBox.scrollLeft = (graphBox.scrollWidth - graphBox.clientWidth) / 2; };
  window.addEventListener('resize', () => { measure(); centreGraph(); wake(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); wake(); });
  measure();
  centreGraph();
  render(t);
  updateUI();
  wake();
})();
