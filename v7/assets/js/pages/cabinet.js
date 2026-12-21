/* Home, section [01]: the animated cabinet (the user's pick, cabinet mockup 07-assembly, 20 Dec 2026).
   pages/home.js loads this file (after pages/cabinet.css) when the section comes near the screen. It fetches the five
   screens from assets/partials/cabinet.html, puts each into its panel frame and plays one scene per step:
   - every screen builds itself piece by piece (cards draw their outline, then their contents appear; the Dossier
     opens outward from the login field; the Reports pages assemble in the column beside the frame);
   - one rAF loop drives a virtual clock that stops on Pause, so typing, count-ups and staggers freeze with it; the
     loop runs only while something moves;
   - autoplay runs while the cabinet is in view and the page is visible; keyboard focus inside the cabinet holds it
     until Play is pressed; after the last step of a tab the next tab plays;
   - a step segment plays that step (once, when paused); the tab keys (arrows, Home, End) are site.js's, and a newly
     selected tab plays from its first step;
   - reduced motion: no movement, every tab shows its finished screen, all captions are listed, a step segment shows
     the screen as of that step.
   The step titles and captions are read from index.html (build_home_v7.py), one scene below per step, in order.
   Invented demo data on aceme.example. Test hook: window.CAB. */
(function () {
  'use strict';
  var root = document.getElementById('cab');
  if (!root || root.hasAttribute('data-cab')) return;
  root.setAttribute('data-cab', 'loading');
  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- the scenes, one per step (from the mockup's scenarios.js and 07's assembly.js) ---------- */
  function byAttr(list, name, val) { return list.filter(function (el) { return el.getAttribute(name) === val; }); }
  var SCN = {
    leaks: [
      { run: function (c) {
          c.scroll(0); c.focus(['kpis']);
          c.count('n-total', 4812, 1300, 200); c.count('n-high', 611, 1300, 350);
          c.count('n-med', 2374, 1300, 500); c.count('n-low', 1827, 1300, 650);
          c.stagger('up', 'in', 130, 1700);
        } },
      { run: function (c) {
          c.scroll('records', { pad: 10 }); c.focus(['records']);
          c.stagger('row', 'in', 130, 600);
        } },
      { run: function (c) {
          c.focus(['tags']);
          var d = 250;
          c.es('row').forEach(function (r) {
            [].slice.call(r.querySelectorAll('.tg')).forEach(function (tg) { c.add(tg, 'in', d); d += 75; });
          });
        } },
      { dur: 4200, run: function (c) {
          c.scroll('queue', { pad: 12 });
          c.focus(['q-now', 'rows']);
          c.press('q-now', 1000); c.rm('q-all', 'is-on', 1050); c.add('q-now', 'is-on', 1050);
          c.text('q-note', 'Do now: 42 people with records to act on today.', 1100);
          c.html('rec-meta', '<b>61</b> records · Do now', 1100);
          c.filter('row', function (r) { return r.getAttribute('data-now') === '1'; }, 1400);
        } },
      { run: function (c) {
          c.add('r-john', 'is-hl', 200); c.add('drawer', 'in', 600);
          c.focus(['drawer', 'r-john']);
        } }
    ],
    reports: [
      { run: function (c) { c.scroll(0); c.focus(['g-leak', 'g-brand', 'g-ext']); } },
      { run: function (c) {
          c.scroll(0); c.focus(['profiles']);
          c.stagger('pf', 'lit', 150, 300);
          var all = c.es('pf'), ex = byAttr(all, 'data-k', 'exec')[0];
          c.press(ex, 1600); c.add(ex, 'sel', 1650);
          all.forEach(function (p) { if (p !== ex) c.rm(p, 'lit', 1800); });
          c.text('doc-st', 'executive profile', 1700);
        } },
      { dur: 5200, run: function (c) {
          c.focus(['scope']);
          c.type('scope', 'shop.aceme.example', 20, 300);
          c.press('go', 1500);
          c.frame(2600, function (p) { var i = c.e('prog'); if (i) i.style.transform = 'scaleX(' + p.toFixed(3) + ')'; }, 1600);
          c.stagger('pg', 'in', 650, 1700);
          c.text('doc-st', '4 pages, No. 0142', 3700);
        } },
      { dur: 4200, run: function (c) {
          c.scroll('recent', { pad: 10 }); c.focus(['recent']);
          c.hide('rec-empty', 300); c.show('rec-row', 300);
          c.add('file', 'in', 1400); c.add('match', 'in', 2200);
        } },
      { dur: 4400, run: function (c) {
          c.scroll(99999); c.focus(['shared']);
          c.hide('sh-empty', 300); c.show('sh-row', 300);
          c.press('opens', 1800); c.text('opens', '1 open', 1850); c.add('open-log', 'in', 2000);
        } },
      { run: function (c) {
          c.scroll(c.narrow ? 'g-ext' : 'g-brand', { pad: 10 }); c.focus(['g-ext']);
          c.stagger('how', 'in', 550, 700);
          c.hide('pdf-slot', 2500); c.show('pdf', 2500);
        } }
    ],
    domains: [
      { dur: 4200, run: function (c) {
          c.scroll('inv', { pad: 10 }); c.focus(['inv']);
          var rows = c.e('inv-rows'), sc = c.e('scan'), st = c.es('st');
          c.add(sc, 'on', 400);
          c.frame(2400, function (p) { sc.style.transform = 'translateY(' + (p * (rows.offsetHeight - 2)).toFixed(1) + 'px)'; }, 400);
          st.forEach(function (x, i) { c.add(x, 'in', 400 + Math.round(2400 * (i + 0.7) / st.length)); });
          c.rm(sc, 'on', 3000);
        } },
      { run: function (c) {
          c.scroll(0); c.focus(['check']);
          c.count('c-need', 5, 900, 500); c.count('c-nr', 7, 900, 650);
          c.count('c-chg', 4, 900, 800); c.count('c-ok', 36, 1100, 950);
        } },
      { run: function (c) {
          c.scroll('changes', { pad: 10 }); c.focus(['changes']);
          c.stagger('ch', 'lit', 400, 1000); c.add('fold', 'in', 2700);
        } },
      { run: function (c) {
          c.focus(['ch-portal']);
          c.add('leakbox', 'in', 200); c.count('n-leak', 14, 900, 300); c.press('open-leaks', 1900);
        } },
      { run: function (c) {
          c.scroll('certs', { pad: 10 }); c.focus(['certs']);
          c.stagger('ci', 'in', 250, 800);
        } }
    ],
    dossier: [
      { dur: 4800, run: function (c) {
          c.scroll(0); c.focus(['search']);
          c.add('q-box', 'has', 300);
          var d = c.type('q', 'john.d@', 10, 300);
          c.add('sug', 'in', d + 150); c.add('sug1', 'is-pick', d + 750);
          c.text('q', 'john.d@aceme.example', d + 1250); c.rm('sug', 'in', d + 1350);
          c.press('open', d + 1650); c.add('body', 'in', d + 1950);
        } },
      { run: function (c) {
          c.add('body', 'in'); c.scroll('who', { pad: 12 }); c.focus(['who', 'counters']);
          c.count('n-acc', 7, 800, 400); c.count('n-leaks', 4, 800, 550);
          c.count('n-shared', 2, 800, 700); c.count('n-stealer', 1, 600, 850);
          c.add('stealer', 'in', 1500);
        } },
      { run: function (c) {
          c.scroll('accounts', { pad: 10 }); c.focus(['accounts']);
          c.stagger('acc', 'in', 140, 600);
        } },
      { run: function (c) {
          c.focus(['accounts', 'shared']);
          c.stagger('mark', 'in', 170, 300); c.stagger('spw', 'in', 450, 1300);
        } },
      { run: function (c) {
          c.scroll('months', { pad: 10 }); c.focus(['months']);
          c.stagger('m', 'in', 230, 700); c.stagger('ml', 'in', 170, 1700);
        } },
      { run: function (c) {
          c.scroll('todo', { pad: 10 }); c.focus(['todo']);
          c.stagger('td', 'in', 450, 700);
        } }
    ],
    brand: [
      { run: function (c) {
          c.scroll(0); c.focus(['new']);
          c.add('new-row', 'in', 700); c.count('new-n', 3, 400, 800, 2);
        } },
      { run: function (c) {
          c.scroll('record', { pad: 10 }); c.focus(['evidence']);
          c.stagger('shot', 'in', 380, 600); c.stagger('ev', 'in', 260, 1500);
        } },
      { dur: 4400, run: function (c) {
          c.scroll('decision', { pad: 70 }); c.focus(['decision', 'g-act']);
          c.add('d-an', 'in', 500); c.add('d-team', 'in', 1200);
          c.add('act-new', 'in', 2000); c.count('n-act', 3, 400, 2000, 2); c.count('n-na', 3, 400, 2000, 4);
        } },
      { dur: 4200, run: function (c) {
          c.scroll('case', { pad: 10 }); c.focus(['stages']);
          var st = c.es('st');
          [0, 1, 2, 3].forEach(function (i) { c.add(st[i], 'on', 600 + i * 560); });
          c.frame(1680, function (p) { var t = c.e('track'); if (t) t.style.transform = 'scaleX(' + (0.75 * p).toFixed(4) + ')'; }, 600);
          c.text('case-st', 'Analyzed', 1160); c.text('case-st', 'Takedown sent', 2280);
        } },
      { run: function (c) {
          c.focus(['case']);
          c.frame(600, function (p) { var t = c.e('track'); if (t) t.style.transform = 'scaleX(' + (0.75 + 0.25 * p).toFixed(4) + ')'; }, 300);
          c.add(c.es('st')[4], 'on', 850); c.text('case-st', 'Closed', 900); c.add('case-st', 'is-grn', 900);
          c.stagger('cl', 'in', 320, 1200);
        } }
    ]
  };

  /* ---------- assembly: the blocks that appear at each step; the step's own scene runs after the build ---------- */
  var GAP = 420, DRAW = 650;
  var BUILD = {
    leaks: [['head', 'kpis'], ['records'], [], ['creds'], []],
    reports: [['head', 'lead', 'g-leak', 'g-brand', 'g-ext'], [], [], ['recent'], ['shared'], []],
    domains: [['head', 'intro', 'check', 'inv'], [], ['changes'], [], ['certs']],
    dossier: [['head', 'search', 'acts'], ['who', 'counters'], ['accounts'], ['personal', 'shared'], ['months'], ['todo']],
    brand: [['head', 'intro', 'new'], ['record'], ['register'], ['case'], []]
  };
  /* Dossier: the pieces leave the login field and settle in place */
  var FROM = { dossier: [null, 'q-box', 'q-box', 'q-box', 'q-box', 'q-box'] };

  function center(o, el) {
    var x = 0, y = 0, e = el;
    while (e && e !== o.page) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2 };
  }
  /* mark the pieces before the snapshot is taken */
  function prep(o) {
    (BUILD[o.key] || []).forEach(function (names) {
      names.forEach(function (n) {
        [].forEach.call(o.ui.querySelectorAll('[data-b="' + n + '"]'), function (el) { el.setAttribute('data-asm', ''); });
      });
    });
  }
  function build(c, el, opt, at) {
    if (el.classList.contains('built')) return;
    var o = c.o;
    if (opt.from) {
      var f = c.e(opt.from);
      if (f) {
        var a = center(o, f), b = center(o, el);
        el.style.setProperty('--fx', Math.round(a.x - b.x) + 'px');
        el.style.setProperty('--fy', Math.round(a.y - b.y) + 'px');
      }
      el.classList.add('asm-fly');
      void el.offsetWidth;
      at(20, function () { el.classList.add('built'); });
      return;
    }
    if (el.classList.contains('c-card') && !c.instant) {
      var ns = 'http://www.w3.org/2000/svg', w = el.offsetWidth, h = el.offsetHeight;
      var svg = document.createElementNS(ns, 'svg'), r = document.createElementNS(ns, 'rect');
      svg.setAttribute('class', 'asm-o'); svg.setAttribute('width', w); svg.setAttribute('height', h);
      r.setAttribute('x', '0.75'); r.setAttribute('y', '0.75'); r.setAttribute('width', w - 1.5); r.setAttribute('height', h - 1.5);
      r.setAttribute('rx', '9.5'); r.setAttribute('pathLength', '1');
      svg.appendChild(r); el.appendChild(svg);
      void svg.getBoundingClientRect();
      at(20, function () { el.classList.add('drawing'); });
      at(DRAW, function () {
        [].forEach.call(el.children, function (ch, j) { if (ch !== svg) ch.style.transitionDelay = (j * 70) + 'ms'; });
        el.classList.add('built');
        at(1200, function () { [].forEach.call(el.children, function (ch) { ch.style.transitionDelay = ''; }); });
      });
      return;
    }
    el.classList.add('built');
  }
  /* returns the time the build takes, so the step's own scene starts after it */
  function reveal(c, names, opt, A, at) {
    var els = [];
    names.forEach(function (n) {
      c.es(n).forEach(function (el) { if (el.getAttribute('data-b') === n && el.hasAttribute('data-asm') && !el.classList.contains('built')) els.push(el); });
    });
    if (!els.length) return 0;
    var t = 0, gap = opt.gap == null ? GAP : opt.gap;
    if (!c.instant && !c.seen(els[0])) { var first = els[0]; A(0, function () { c.scrollNow(first, { pad: 12 }); }); t = 800; }
    els.forEach(function (el, i) {
      A(t + i * gap, function () {
        c.dimNow([el.getAttribute('data-b')]);
        build(c, el, opt, at);
      });
    });
    var last = t + (els.length - 1) * gap;
    return last + (els[els.length - 1].classList.contains('c-card') && !opt.from ? DRAW + 250 : 450);
  }
  function wrap(key, steps) {
    var lists = BUILD[key] || [];
    return steps.map(function (s, k) {
      var names = lists[k] || [];
      var extra = names.length ? 900 + names.length * 300 : 0;
      return {
        t: s.t, cap: s.cap, dur: (s.dur || 3800) + extra,
        run: function (c) {
          var lead = names.length ? c.reveal(names, { from: FROM[key] && FROM[key][k] }) : 0;
          c.offset(lead);
          s.run(c);
          if (k === steps.length - 1) c.focus([], { ms: 2900 });
        }
      };
    });
  }

  /* ---------- load the screens; if they cannot load, the list of steps stands in (pages/home.css .is-fail) ---------- */
  var src = root.getAttribute('data-src');
  if (!src || !window.fetch || !('content' in document.createElement('template'))) { root.classList.add('is-fail'); return; }
  fetch(src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (html) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    if (tpl.content.querySelectorAll('.cab-ui[data-scn]').length < 5) throw new Error('screens');
    init(tpl.content);
  }).catch(function () { root.classList.add('is-fail'); });

  function init(frag) {
    var MIN_SCALE = 0.78, NARROW_H = 540;
    if (RM) root.classList.add('is-rm');
    var sprite = frag.querySelector('.ck-sprite');
    if (sprite) root.appendChild(sprite);

    /* ---------- virtual clock ---------- */
    var T = 0, seq = 0, tasks = [], frames = [];
    function at(ms, fn) { tasks.push({ k: T + (ms || 0), s: seq++, fn: fn }); }
    function frame(dur, fn) { dur = Math.max(1, dur); frames.push({ st: T, k: T + dur, dur: dur, fn: fn }); }
    function nextKey() {
      var m = Infinity, i;
      for (i = 0; i < tasks.length; i++) if (tasks[i].k < m) m = tasks[i].k;
      for (i = 0; i < frames.length; i++) if (frames[i].k < m) m = frames[i].k;
      return m;
    }
    function runDue() {
      var guard = 0;
      for (;;) {
        var bi = -1;
        for (var i = 0; i < tasks.length; i++) {
          var t = tasks[i];
          if (t.k <= T && (bi < 0 || t.k < tasks[bi].k || (t.k === tasks[bi].k && t.s < tasks[bi].s))) bi = i;
        }
        if (bi < 0 || guard++ > 4000) break;
        tasks.splice(bi, 1)[0].fn();
      }
      for (var j = 0; j < frames.length; j++) {
        var f = frames[j], p = Math.min(1, Math.max(0, (T - f.st) / f.dur));
        f.fn(p);
        if (p >= 1) { frames.splice(j, 1); j--; }
      }
    }
    /* run everything pending now, in time order (fast-forward of the virtual clock) */
    function flush() {
      var g = 0;
      while ((tasks.length || frames.length) && g++ < 6000) {
        var k = nextKey();
        if (k > T) T = k;
        runDue();
      }
    }
    function clear() { tasks.length = 0; frames.length = 0; }
    function idle() { return !tasks.length && !frames.length; }

    /* ---------- panels ---------- */
    var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
    var list = tabs[0].parentElement;
    var pb = root.querySelector('.cab-pause');
    var P = tabs.map(function (tab, i) {
      var el = document.getElementById(tab.getAttribute('aria-controls'));
      var o = { i: i, el: el, key: el.getAttribute('data-scn'), name: tab.textContent.trim() };
      o.frame = el.querySelector('.cab-frame');
      o.ui = frag.querySelector('.cab-ui[data-scn="' + o.key + '"]');
      o.ui.removeAttribute('data-scn');
      o.frame.appendChild(o.ui);
      var doc = el.querySelector('.doc7'), part = frag.querySelector('[data-doc="' + o.key + '"]');
      if (doc && part) while (part.firstChild) doc.appendChild(part.firstChild);
      o.btns = [].slice.call(el.querySelectorAll('.dt-steps .dt'));
      o.bars = o.btns.map(function (b) { return b.querySelector('.bar i'); });
      o.cap = el.querySelector('.dt-cap');
      var caps = el.querySelectorAll('.cab-caps li > span');
      o.steps = wrap(o.key, (SCN[o.key] || []).slice(0, o.btns.length).map(function (s, k) {
        var t = o.btns[k].querySelector('.dt-t');
        return { t: t ? t.textContent : '', cap: caps[k] ? caps[k].textContent : '', dur: s.dur, run: s.run };
      }));
      o.cw = +(o.frame.getAttribute('data-cw') || 1100);
      o.ch = +(o.frame.getAttribute('data-ch') || 600);
      o.extra = [].slice.call(el.querySelectorAll('[data-reset]'));
      prep(o);
      o.snap = o.ui.innerHTML;
      o.snapX = o.extra.map(function (x) { return x.innerHTML; });
      o.step = -1; o.scrollY = 0; o.dimmed = null; o.narrow = null; o.W = 0; o.rmAll = false;
      bind(o);
      o.btns.forEach(function (b, k) { b.addEventListener('click', function () { stepClick(o, k); }); });
      return o;
    });
    function bind(o) {
      o.view = o.ui.querySelector('.c-view');
      o.scroller = o.ui.querySelector('.c-scroll');
      o.page = o.ui.querySelector('.c-page');
    }
    function roots(o) { return [o.ui].concat(o.extra); }
    function reset(o) {
      o.ui.innerHTML = o.snap;
      o.extra.forEach(function (x, j) { x.innerHTML = o.snapX[j]; });
      bind(o);
      o.scrollY = 0; o.dimmed = null;
    }
    function setNoAnim(o, on) { roots(o).forEach(function (r) { r.classList.toggle('ck-noanim', on); }); }
    function qa(o, x) {
      if (!x) return [];
      if (typeof x !== 'string') return (x.nodeType ? [x] : [].slice.call(x));
      var sel = '[data-el="' + x + '"],[data-b="' + x + '"]', out = [];
      roots(o).forEach(function (r) { out = out.concat([].slice.call(r.querySelectorAll(sel))); });
      return out;
    }

    /* ---------- focus: dim every block but the named ones (no opacity stacking) ---------- */
    function applyFocus(o, names) {
      names = names || [];
      o.dimmed = names;
      var F = [];
      names.forEach(function (nm) { F = F.concat([].slice.call(o.ui.querySelectorAll('[data-b="' + nm + '"]'))); });
      var all = o.ui.querySelectorAll('[data-b]');
      for (var i = 0; i < all.length; i++) {
        var el = all[i], dim = F.length > 0, j, a;
        if (dim) for (j = 0; j < F.length; j++) { if (F[j] === el || F[j].contains(el) || el.contains(F[j])) { dim = false; break; } }
        if (dim) { a = el.parentElement; while (a && a !== o.ui) { if (a.classList.contains('is-dim')) { dim = false; break; } a = a.parentElement; } }
        el.classList.toggle('is-dim', dim);
      }
    }
    /* layout offsets (transforms ignored), relative to the view, after the page scroll */
    function offs(o, el) {
      var x = 0, y = 0, e = el;
      while (e && e !== o.page && e !== o.view && e !== o.ui) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
      if (e === o.page) y -= o.scrollY;
      return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight };
    }

    /* ---------- the page scrolls inside the frame ---------- */
    function setScroll(o, y) {
      o.scrollY = y;
      if (RM) { o.page.style.transform = ''; o.scroller.scrollTop = y; }
      else o.page.style.transform = 'translate3d(0,' + (-y) + 'px,0)';
    }
    function pageTo(o, target, opt) {
      var y, vh = o.view.clientHeight;
      if (typeof target === 'number') y = target;
      else {
        var el = qa(o, target)[0];
        if (!el) return;
        var b = offs(o, el), pad = opt.pad == null ? 16 : opt.pad;
        b.y += o.scrollY;
        y = opt.center ? b.y + b.h / 2 - vh / 2 : opt.bottom ? b.y + b.h - vh + pad : b.y - pad;
      }
      var max = Math.max(0, o.page.offsetHeight - vh);
      setScroll(o, Math.round(Math.max(0, Math.min(max, y))));
    }

    /* ---------- the step context ---------- */
    function ctx(o, k, instant) {
      var off = 0;
      function A(ms, fn) { at((ms || 0) + off, fn); }
      var c = {
        offset: function (ms) { off = ms || 0; },
        o: o, k: k, instant: instant, rm: RM, narrow: o.narrow,
        e: function (x) { return qa(o, x)[0]; },
        es: function (x) { return qa(o, x); },
        after: function (ms, fn) { A(ms, fn); },
        add: function (x, cls, ms) { A(ms || 0, function () { qa(o, x).forEach(function (el) { el.classList.add(cls || 'in'); }); }); },
        rm: function (x, cls, ms) { A(ms || 0, function () { qa(o, x).forEach(function (el) { el.classList.remove(cls || 'in'); }); }); },
        text: function (x, s, ms) { A(ms || 0, function () { qa(o, x).forEach(function (el) { el.textContent = s; }); }); },
        html: function (x, s, ms) { A(ms || 0, function () { qa(o, x).forEach(function (el) { el.innerHTML = s; }); }); },
        hide: function (x, ms) { A(ms || 0, function () { qa(o, x).forEach(function (el) { el.classList.add('c-off'); }); }); },
        show: function (x, ms) {
          A(ms || 0, function () {
            var els = qa(o, x);
            els.forEach(function (el) { el.classList.remove('c-off'); void el.offsetWidth; });
            at(30, function () { els.forEach(function (el) { el.classList.add('in'); }); });
          });
        },
        stagger: function (x, cls, gap, delay) {
          qa(o, x).forEach(function (el, i) { A((delay || 0) + i * (gap == null ? 80 : gap), function () { el.classList.add(cls || 'in'); }); });
        },
        count: function (x, to, dur, delay, from) {
          from = from || 0;
          A(delay || 0, function () {
            var els = qa(o, x);
            frame(dur || 1000, function (p) {
              var v = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
              els.forEach(function (el) { el.textContent = v.toLocaleString('en-US'); });
            });
          });
        },
        type: function (x, s, cps, delay) {
          var dur = s.length * 1000 / (cps || 14);
          A(delay || 0, function () {
            var el = qa(o, x)[0];
            if (!el) return;
            el.classList.add('is-typing');
            frame(dur, function (p) {
              el.textContent = s.slice(0, Math.round(p * s.length));
              if (p >= 1) el.classList.remove('is-typing');
            });
          });
          return (delay || 0) + dur;
        },
        press: function (x, ms) {
          A(ms || 0, function () {
            var els = qa(o, x);
            els.forEach(function (el) { el.classList.add('is-press'); });
            at(170, function () { els.forEach(function (el) { el.classList.remove('is-press'); }); });
          });
        },
        frame: function (dur, fn, delay) { A(delay || 0, function () { frame(dur, fn); }); },
        focus: function (names, opt) { A((opt && opt.ms) || 0, function () { applyFocus(o, names); }); },
        scroll: function (target, opt) { opt = opt || {}; A(opt.ms || 0, function () { pageTo(o, target, opt); }); },
        filter: function (x, keep, ms) {
          A(ms || 0, function () {
            var rows = qa(o, x), out = rows.filter(function (r) { return !keep(r); }), kept = rows.filter(keep);
            out.forEach(function (r) { r.classList.add('is-out'); });
            at(340, function () {
              var first = kept.map(function (r) { return r.offsetTop; });
              out.forEach(function (r) { r.style.display = 'none'; });
              if (c.instant || RM) return;
              kept.forEach(function (r, i) {
                var d = first[i] - r.offsetTop;
                if (d) { r.style.transition = 'none'; r.style.transform = 'translate3d(0,' + d + 'px,0)'; }
              });
              void o.ui.offsetWidth;
              kept.forEach(function (r) { r.style.transition = ''; r.style.transform = ''; });
            });
          });
        },
        dimNow: function (names) { applyFocus(o, names); },
        scrollNow: function (target, opt) { pageTo(o, target, opt || {}); },
        seen: function (el) { var b = offs(o, el); return b.y >= -4 && b.y + Math.min(b.h, 160) <= o.view.clientHeight; },
        reveal: function (names, opt) { return reveal(c, names || [], opt || {}, A, at); }
      };
      return c;
    }

    /* ---------- steps ---------- */
    var cur = Math.max(0, tabs.findIndex(function (t) { return t.getAttribute('aria-selected') === 'true'; }));
    var elapsed = 0, curDur = 3800, playing = root.getAttribute('data-paused') !== '1', inView = false, started = false;
    var hold = false, override = false, oneShot = false;
    function stepDur(o, i) { var s = o.steps[i]; return (s.dur || 3800) + (i === o.steps.length - 1 ? 1200 : 0); }
    function runStep(o, i, instant) { var s = o.steps[i]; if (s) s.run(ctx(o, i, instant)); }
    function goTo(o, i, how) {
      if (how === 'next' && o.step === i - 1) flush();
      else {
        clear(); reset(o);
        setNoAnim(o, true);
        for (var k = 0; k < i; k++) { runStep(o, k, true); flush(); }
        void o.ui.offsetWidth;
        setNoAnim(o, false);
      }
      o.step = i; o.rmAll = false; elapsed = 0; curDur = stepDur(o, i);
      runStep(o, i, false);
      if (!autoOn()) oneShot = true;
      renderCtl(o);
      kick();
    }
    /* reduced motion: every step at once; k < 0 shows the final state with nothing dimmed */
    function rmShow(o, k) {
      clear(); reset(o);
      setNoAnim(o, true);
      var lastK = k < 0 ? o.steps.length - 1 : k;
      for (var j = 0; j <= lastK; j++) { runStep(o, j, true); flush(); }
      if (k < 0) { applyFocus(o, []); setScroll(o, 0); }
      o.step = lastK; o.rmAll = k < 0;
      renderCtl(o);
    }
    function refresh(o) { if (RM) rmShow(o, o.rmAll ? -1 : o.step); else if (o.step >= 0) goTo(o, o.step, 'jump'); }
    function advance() {
      var o = P[cur];
      if (o.step < o.steps.length - 1) goTo(o, o.step + 1, 'next');
      else select((cur + 1) % P.length, false, false);
    }
    function autoOn() { return !RM && started && playing && inView && !(hold && !override) && !document.hidden; }
    function showPlaying() { return playing && !(hold && !override); }

    /* ---------- tabs: site.js sets aria-selected, focus and the panels on click and keys; here the scene follows ---------- */
    function select(i, user, focusTab) {
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        P[j].el.hidden = !on;
      });
      if (focusTab) tabs[i].focus();
      else if (!user) showTab(i);
      cur = i; clear();
      var o = P[i];
      if (RM) rmShow(o, -1);
      else if (started) goTo(o, 0, 'jump');
      else { reset(o); o.step = -1; renderCtl(o); }
      if (user) userAct();
    }
    /* autoplay moved to another tab: on a phone the tab strip scrolls sideways to it (never the page) */
    function showTab(i) {
      if (list.scrollWidth <= list.clientWidth + 1) return;
      var lr = list.getBoundingClientRect(), tr = tabs[i].getBoundingClientRect();
      var pad = parseFloat(getComputedStyle(list).paddingLeft) || 0;
      if (tr.left < lr.left + pad || tr.right > lr.right - pad) {
        list.scrollTo({ left: list.scrollLeft + tr.left - lr.left - pad, behavior: 'smooth' });
      }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i, true, false); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % n;
        else if (e.key === 'ArrowLeft') j = (i - 1 + n) % n;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = n - 1;
        if (j === null) return;
        e.preventDefault();
        select(j, true, true);
      });
    });
    function userAct() { P.forEach(function (o) { if (o.cap) o.cap.setAttribute('aria-live', 'polite'); }); }
    function stepClick(o, k) {
      userAct();
      if (RM) { rmShow(o, k); return; }
      if (!started) started = true;
      goTo(o, k, 'jump');
    }

    /* ---------- the step segments and the caption ---------- */
    function renderCtl(o) {
      var all = RM && o.rmAll;
      o.btns.forEach(function (b, k) {
        if (!all && k === o.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
        b.classList.toggle('is-done', all || k < o.step);
      });
      o.bars.forEach(function (i) { if (i) i.style.transform = ''; });
      var s = o.steps[o.step];
      if (o.cap) setCap(o.cap, s && !all ? s : null);
    }
    function progress(o) {
      if (RM || o.step < 0) return;
      var b = o.bars[o.step];
      if (b) b.style.transform = 'scaleX(' + Math.min(1, elapsed / curDur).toFixed(4) + ')';
    }

    /* ---------- pause and play ---------- */
    function renderPause() {
      if (!pb) return;
      var on = showPlaying();
      pb.querySelector('use').setAttribute('href', on ? '#i-pause' : '#i-play');
      pb.querySelector('span').textContent = on ? 'Pause' : 'Play';
      pb.setAttribute('aria-label', on ? 'Pause the portal demo' : 'Play the portal demo');
    }
    function freezeCss(on) {
      roots(P[cur]).forEach(function (r) {
        if (r.getAnimations) r.getAnimations({ subtree: true }).forEach(function (a) { if (on) a.pause(); else a.play(); });
      });
    }
    if (pb) {
      if (RM) pb.hidden = true;
      pb.addEventListener('click', function () {
        if (showPlaying()) { playing = false; override = false; oneShot = false; freezeCss(true); }
        else { playing = true; if (hold) override = true; freezeCss(false); if (!started) start(); }
        renderPause(); userAct(); kick();
      });
    }
    /* focus inside holds auto-advance, but only keyboard focus: a mouse click on a tab, a segment or the text plays on */
    root.addEventListener('focusin', function (e) {
      var kb = false;
      try { kb = e.target.matches(':focus-visible'); } catch (x) { kb = false; }
      if (kb && !hold) { hold = true; oneShot = true; renderPause(); kick(); }
      else if (!kb && hold) { hold = false; override = false; renderPause(); kick(); }
    });
    root.addEventListener('focusout', function (e) {
      if (!root.contains(e.relatedTarget)) { hold = false; override = false; renderPause(); kick(); }
    });

    /* ---------- size: one scaled unit, or one column at full size when scaling would shrink the text below about 10 px ---------- */
    function fit(o) {
      o.frame.style.aspectRatio = 'auto';
      var W = o.frame.clientWidth;
      if (!W || W === o.W) return false;
      var narrow = W < o.cw * MIN_SCALE;
      var cw = narrow ? W : o.cw, ch = narrow ? NARROW_H : o.ch, s = narrow ? 1 : W / cw;
      o.s = s;
      o.ui.style.width = cw + 'px';
      o.ui.style.transform = narrow ? 'none' : 'scale(' + s.toFixed(5) + ')';
      o.bw = o.frame.offsetHeight - o.frame.clientHeight;
      o.base = Math.round(ch * s);
      setFrame(o, o.base);
      var relayout = o.narrow !== null && (narrow !== o.narrow || narrow);
      o.narrow = narrow; o.W = W;
      o.ui.classList.toggle('is-narrow', narrow);
      /* a bar too long for its screen (Reports, 900 px) drops the theme icon and the user name, as the product does */
      var nav = o.ui.querySelector('.c-nav');
      o.ui.classList.remove('is-tight');
      if (nav && !narrow && nav.scrollWidth > nav.clientWidth) o.ui.classList.add('is-tight');
      return relayout && o.step >= 0;
    }
    function setFrame(o, h) {
      o.fh = h;
      o.frame.style.height = (h + o.bw) + 'px';
      o.ui.style.height = (h / o.s) + 'px';
    }
    /* One height for the whole cabinet, so a new step or tab never moves the page: the live caption keeps the height
       of its longest caption; on a phone, where the report pages sit under the frame, the Reports frame gives up
       their height (the pages then assemble in view); every other frame grows to the tallest panel and shows more of
       its page. Measured on a hidden copy of the caption, so screen readers hear nothing. */
    var FLOOR = 340;
    /* The bold step title leads the caption only where the step labels are hidden (phones, pages/home.css), and never
       when the caption already opens with the title's words ("Type a login. Type a login. ..."), or its first clause
       holds them all ("Generators. Three report generators: ..."). Words compare on their first five letters. */
    var STOP = { a: 1, an: 1, the: 1, and: 1, by: 1, on: 1, of: 1, to: 1, with: 1, its: 1 };
    function stems(s) {
      return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter(function (w) { return w && !STOP[w]; })
        .map(function (w) { return w.slice(0, 5); });
    }
    function echoes(t, cap) {
      var tw = stems(t), cw = stems(cap.split(/[.:]/)[0]);
      if (!tw.length || !cw.length) return false;
      return tw.indexOf(cw[0]) >= 0 || tw.every(function (w) { return cw.indexOf(w) >= 0; });
    }
    function setCap(p, s) {
      p.textContent = '';
      if (!s) return;
      if (!echoes(s.t, s.cap)) {
        var b = document.createElement('b');
        b.className = 'dt-cap-t';
        b.textContent = s.t + '. ';
        p.appendChild(b);
      }
      p.appendChild(document.createTextNode(s.cap));
    }
    function balance() {
      var capH = 0;
      P.forEach(function (o) {
        if (!o.cap) return;
        o.cap.style.minHeight = '';
        if (!o.cap.offsetWidth) return;
        var m = o.cap.cloneNode(false);
        m.removeAttribute('aria-live');
        m.setAttribute('aria-hidden', 'true');
        m.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;min-height:0;width:' + o.cap.clientWidth + 'px';
        o.cap.parentNode.appendChild(m);
        o.steps.forEach(function (s) { setCap(m, s); capH = Math.max(capH, m.offsetHeight); });
        m.parentNode.removeChild(m);
      });
      P.forEach(function (o) { if (o.cap && capH) o.cap.style.minHeight = capH + 'px'; setFrame(o, o.base); });
      var R = P.filter(function (o) { return o.extra.length; })[0];
      var wrapR = R && R.el.querySelector('.rp-wrap');
      if (R && wrapR && getComputedStyle(wrapR).display === 'block') {
        var others = Math.max.apply(null, P.filter(function (o) { return o !== R; }).map(function (o) { return o.el.offsetHeight; }));
        var over = R.el.offsetHeight - others;
        if (over > 0) setFrame(R, Math.max(FLOOR, R.base - over));
      }
      for (var pass = 0; pass < 2; pass++) {
        var hs = P.map(function (o) { return o.el.offsetHeight; }), top = Math.max.apply(null, hs);
        P.forEach(function (o, i) { if (top > hs[i]) setFrame(o, o.fh + top - hs[i]); });
      }
    }
    function layout() {
      var re = false;
      P.forEach(function (o) { if (fit(o) && o === P[cur]) re = true; });
      balance();
      if (re) refresh(P[cur]);
    }
    /* the tab bar's width follows the cabinet's, and fitting never changes the bar, so this cannot loop */
    var barW = 0, bar = root.querySelector('.cab-bar') || root;
    function onResize() {
      var w = bar.clientWidth;
      if (w === barW) return;
      barW = w;
      layout();
    }
    if (window.ResizeObserver) new ResizeObserver(onResize).observe(bar);
    else window.addEventListener('resize', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { balance(); var o = P[cur]; if (o.step >= 0) refresh(o); });

    /* ---------- autoplay only in view and while the page is visible; the loop sleeps when nothing moves ---------- */
    function start() { if (started) return; started = true; if (!RM) goTo(P[cur], 0, 'jump'); }
    var raf = 0, lastNow = null;
    function loop(now) {
      raf = 0;
      var dt = lastNow == null ? 16 : Math.min(64, now - lastNow);
      lastNow = now;
      var a = autoOn();
      if (a || oneShot) { T += dt; runDue(); if (oneShot && idle()) oneShot = false; }
      var o = P[cur];
      if (a && o.step >= 0) { elapsed += dt; if (elapsed >= curDur) advance(); }
      progress(P[cur]);
      // advance() may already have started a chain through kick(): only one frame request may be pending at a time.
      if (!raf && (autoOn() || oneShot)) raf = requestAnimationFrame(loop);
      else if (!raf) lastNow = null;
    }
    function kick() { if (!raf && (autoOn() || oneShot)) raf = requestAnimationFrame(loop); }
    document.addEventListener('visibilitychange', kick);
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (ents) {
        ents.forEach(function (en) { inView = en.isIntersecting; if (inView && !started && playing) start(); });
        kick();
      }, { rootMargin: '-20% 0px -20% 0px' }).observe(root);
    } else { inView = true; start(); }

    barW = bar.clientWidth;
    layout();
    P.forEach(function (o) { renderCtl(o); });
    select(cur, false, false);
    renderPause();
    root.setAttribute('data-cab', 'ready');

    /* test hook for the headless checks (v7-tools/hometest.cjs) */
    window.CAB = {
      select: function (i) { select(i, true, false); },
      step: function (k) { stepClick(P[cur], k); },
      flush: flush,
      pause: function () { if (showPlaying() && pb) pb.click(); },
      state: function () {
        var o = P[cur];
        return { tab: cur, step: o.step, steps: o.steps.length, scenes: (SCN[o.key] || []).length, buttons: o.btns.length,
          playing: playing, inView: inView, started: started, hold: hold, narrow: o.narrow, looping: !!raf };
      }
    };
  }
})();
