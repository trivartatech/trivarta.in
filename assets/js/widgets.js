/* ============================================================
   TRIVARTA TECH — homepage widgets
   live ERP dashboard · module explorer · scroll-filled statement
   savings calculator · stacking cards
   ============================================================ */
(function () {
  'use strict';

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HAS_GSAP = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  if (HAS_GSAP) gsap.registerPlugin(ScrollTrigger);

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function inr(n) { return Math.round(n).toLocaleString('en-IN'); }

  /* run cb once when el is (threshold) visible; returns nothing */
  function whenVisible(el, cb, threshold) {
    if (!('IntersectionObserver' in window)) { cb(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.disconnect(); cb(); }
      });
    }, { threshold: threshold || 0.2 });
    io.observe(el);
  }
  /* keep a live "is it on screen" flag */
  function trackVisible(el, onChange) {
    var state = { on: true };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        state.on = entries[0].isIntersecting;
        if (onChange) onChange(state.on);
      }).observe(el);
    }
    return state;
  }

  /* number tween (ease-out cubic) */
  function tween(from, to, ms, step, done) {
    if (REDUCED || ms <= 0) { step(to); if (done) done(); return; }
    var t0 = null;
    function frame(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / ms, 1);
      step(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(frame); else if (done) done();
    }
    requestAnimationFrame(frame);
  }

  /* ── 1. Live ERP dashboard ───────────────────────────── */
  (function () {
    var dash = $('#liveDash');
    var stage = $('#dashStage');
    if (!dash || !stage) return;
    var tilt = $('.dash-tilt', stage);

    /* ---- replica of the School's 1 web dashboard: live sample data ---- */
    var now = new Date(), hr = now.getHours();
    var dateEl = $('[data-dash-date]', dash);
    if (dateEl) dateEl.textContent = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var greetEl = $('[data-ew-greet]', dash);
    if (greetEl) greetEl.textContent = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';

    var notifEl = $('[data-dash-notif]', dash);
    var toastEl = $('[data-ew-toast]', dash);
    var scroller = $('[data-ew-scroll]', dash);
    function ew(k) { return $('[data-ew="' + k + '"]', dash); }
    function setTxt(k, v) { var el = ew(k); if (el) el.innerHTML = v; }
    function lakh(v) { return '₹' + (v / 1e5).toFixed(2) + 'L'; }
    function rupees(v) { return '₹' + inr(v); }
    function flash(el) { if (!el) return; el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 900); }

    var S = { present: 1189, late: 9, half: 5, total: 1248, unmarked: 14, today: 124500, week: 682300, month: 1860400,
              collected: 4862000, due: 1371000, dueCount: 186, visitors: 7, leave: 3 };
    function attPct() { var marked = S.total - S.unmarked; return Math.round((S.present + S.late + S.half) / Math.max(1, marked - 0) * 100); }
    function render() {
      var marked = S.total - S.unmarked, inn = S.present + S.late + S.half, pct = attPct();
      var need = [S.unmarked, S.leave, S.dueCount, 2].filter(function (n) { return n > 0; }).length;
      setTxt('pct', pct + '%'); setTxt('ringpct', pct + '%');
      setTxt('today', lakh(S.today)); setTxt('visitors', S.visitors);
      setTxt('unmarked', S.unmarked); setTxt('leave', S.leave); setTxt('due', S.dueCount);
      setTxt('duehint', lakh(S.due) + ' still to collect'); setTxt('duekpi', lakh(S.due)); setTxt('stilldue', lakh(S.due));
      setTxt('collected', lakh(S.collected) + ' <small>of ₹62.33L</small>');
      setTxt('mini-today', rupees(S.today)); setTxt('mini-week', rupees(S.week)); setTxt('mini-month', rupees(S.month));
      setTxt('attsub', inr(marked) + ' of ' + inr(S.total) + ' students marked so far');
      setTxt('m-present', inr(S.present) + ' <small>/ ' + inr(S.total) + '</small>');
      setTxt('m-none', S.unmarked + ' <small>/ ' + inr(S.total) + '</small>');
      var pRow = ew('m-present'), nRow = $('[data-ew-mrow="none"]', dash);
      if (pRow) pRow.parentElement.style.setProperty('--w', (S.present / S.total * 100).toFixed(1) + '%');
      if (nRow) nRow.style.setProperty('--w', (S.unmarked / S.total * 100).toFixed(1) + '%');
      var attItem = $('[data-ew-item="att"]', dash);
      if (attItem) attItem.classList.toggle('done', !S.unmarked);
      setTxt('sub', inr(inn) + ' of ' + inr(marked) + ' students marked so far are present (' + pct + '%) · ' + rupees(S.today) +
        ' fees collected today · ' + (need ? need + ' things need your attention.' : 'nothing needs your attention.'));
    }
    function setRing(el, pct) { if (el) el.style.strokeDashoffset = String(314.16 * (1 - pct / 100)); }

    var toastT;
    function toast(tone, icon, title, text) {
      if (!toastEl) return;
      toastEl.className = 'ew-toast t-' + tone;
      toastEl.innerHTML = '<i class="fas ' + icon + '"></i><div><b>' + title + '</b><span>' + text + '</span></div>';
      void toastEl.offsetWidth; toastEl.classList.add('show');
      clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2300);
    }
    function navPing(key) {
      var a = $('[data-ew-nav="' + key + '"]', dash); if (!a) return;
      a.classList.add('ping'); setTimeout(function () { a.classList.remove('ping'); }, 1100);
    }
    function bell() {
      if (!notifEl) return;
      notifEl.textContent = String(parseInt(notifEl.textContent, 10) + 1);
      notifEl.classList.remove('bump'); void notifEl.offsetWidth; notifEl.classList.add('bump');
    }

    var FEES = [[12500, 'Grade 9 B'], [8200, 'Grade 3 A'], [15000, 'Grade 10 C'], [6400, 'UKG B'], [9800, 'Grade 6 A']];
    var CLASSES = [['Grade 3 A', 6, 0], ['Grade 8 B', 5, 1], ['UKG A', 3, 0]];
    var fi = 0, ci = 0, step = 0;
    function feeEvent() {
      var f = FEES[fi++ % FEES.length], from = S.today;
      S.week += f[0]; S.month += f[0]; S.collected += f[0];
      S.due = Math.max(900000, S.due - f[0]);
      if (S.dueCount > 150) S.dueCount--;
      tween(from, from + f[0], 700, function (v) { S.today = v; setTxt('today', lakh(v)); setTxt('mini-today', rupees(v)); });
      S.today = from + f[0];
      render(); S.today = from; /* the tween finishes the count-up */
      flash(ew('today') && ew('today').parentElement); flash($('[data-ew-item="due"]', dash));
      navPing('fee');
      toast('emerald', 'fa-wallet', 'Fee received · ' + rupees(f[0]), f[1] + ' · receipt sent on WhatsApp');
    }
    function attEvent() {
      if (!S.unmarked) { visitorEvent(); return; }
      var c = CLASSES[ci++ % CLASSES.length], n = Math.min(S.unmarked, c[1] + c[2]);
      S.unmarked -= n; S.present += n - c[2];
      render(); setRing($('[data-ew-ring="97"]', dash), attPct());
      flash($('[data-ew-item="att"]', dash)); flash(ew('pct') && ew('pct').parentElement);
      navPing('att');
      toast('amber', 'fa-clipboard-check', 'Attendance marked · ' + c[0], n + ' students' + (c[2] ? ' · ' + c[2] + ' absent, parent alerted' : ' · all present'));
    }
    function visitorEvent() {
      S.visitors++; render(); flash(ew('visitors') && ew('visitors').parentElement); navPing('front');
      toast('sky', 'fa-door-open', 'Visitor signed in', 'Parent meeting · Grade 6 C');
    }
    function leaveEvent() {
      S.leave++; render(); flash($('[data-ew-item="leave"]', dash));
      toast('violet', 'fa-file-lines', 'Leave request', 'Staff · 2 days · waiting for approval');
    }
    var EVENTS = [feeEvent, attEvent, visitorEvent, feeEvent, attEvent, leaveEvent, feeEvent, attEvent];
    function nextEvent() {
      EVENTS[step++ % EVENTS.length]();
      bell();
      if (step % EVENTS.length === 0) { /* start the day over so the numbers stay believable */
        S.unmarked = 14; S.present = 1189; S.visitors = 7; S.leave = 3; render();
        setRing($('[data-ew-ring="97"]', dash), attPct());
      }
    }

    /* the screen scrolls through the dashboard like someone reading it */
    var scrollT = 0;
    function autoScroll(dt) {
      if (!scroller || REDUCED) return;
      scrollT = (scrollT + dt) % 20000;
      var sect = $('.ew-sect', dash), max = scroller.scrollHeight - scroller.clientHeight;
      var target = scrollT < 6500 ? 0 : scrollT < 12500 ? Math.min(max, sect ? sect.offsetTop - 12 : max / 2) : max;
      if (scrollT >= 18000) target = 0;
      if (Math.abs(scroller.scrollTop - target) > 2 && scroller._to !== target) { scroller._to = target; scroller.scrollTo({ top: target, behavior: 'smooth' }); }
    }

    var vis = trackVisible(dash);
    whenVisible(dash, function () {
      dash.classList.add('on');
      $$('[data-dash-count]', dash).forEach(function (el) {
        var target = parseFloat(el.getAttribute('data-dash-count'));
        tween(0, target, 1600, function (v) { el.textContent = inr(v); });
      });
      render();
      setTimeout(function () { $$('[data-ew-ring]', dash).forEach(function (r) { setRing(r, +r.getAttribute('data-ew-ring')); }); }, 80);
      if (!REDUCED) {
        setInterval(function () { if (vis.on && !document.hidden) nextEvent(); }, 3200);
        var last = null;
        (function frame(ts) {
          if (last !== null && vis.on && !document.hidden) autoScroll(Math.min(ts - last, 100));
          last = ts; requestAnimationFrame(frame);
        })(performance.now());
      }
    }, 0.15);

    /* mouse tilt (desktop) */
    if (!REDUCED && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      stage.addEventListener('mousemove', function (e) {
        var r = stage.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        dash.style.setProperty('--try', (dx * 7).toFixed(2) + 'deg');
        dash.style.setProperty('--trx', (-dy * 5).toFixed(2) + 'deg');
      });
      stage.addEventListener('mouseleave', function () {
        dash.style.setProperty('--try', '0deg');
        dash.style.setProperty('--trx', '0deg');
      });
    }

    /* scroll: the tilted screen straightens up as it rises into view */
    if (HAS_GSAP && !REDUCED && tilt) {
      gsap.fromTo(tilt,
        { rotationX: 24, scale: 0.9, y: 0 },
        {
          rotationX: 0, scale: 1, ease: 'none',
          scrollTrigger: { trigger: stage, start: 'top 92%', end: 'top 18%', scrub: 0.8 }
        });
      gsap.to('.dash-glow', {
        opacity: 0.9, scale: 1.08, ease: 'none',
        scrollTrigger: { trigger: stage, start: 'top 80%', end: 'bottom 40%', scrub: 1 }
      });
      /* chips drift at different speeds */
      [['.df-1', -60], ['.df-2', -110], ['.df-3', -40]].forEach(function (p) {
        if (!$(p[0])) return;
        gsap.to(p[0], {
          y: p[1], ease: 'none',
          scrollTrigger: { trigger: stage, start: 'top bottom', end: 'bottom top', scrub: 1 }
        });
      });
    }
  })();

  /* ── 2. Module explorer — six mini replicas of real ERP pages (sample data) ── */
  (function () {
    var mx = $('#moduleExplorer');
    if (!mx) return;
    var tabs = $$('.mx-tab', mx);
    var panels = $$('.mx-panel', mx);
    var tabBar = $('.mx-tabs', mx);
    var stage = $('.mx-stage', mx);
    var P = {};
    panels.forEach(function (p) { P[p.getAttribute('data-mx')] = p; });

    var today = new Date();
    var dd = ('0' + today.getDate()).slice(-2) + '-' + ('0' + (today.getMonth() + 1)).slice(-2) + '-' + today.getFullYear();
    $$('[data-ep-today]', mx).forEach(function (e) { e.textContent = dd; });

    /* scene timers — cleared whenever the panel changes */
    var timers = [], token = 0;
    function later(ms, fn) { var t = token; timers.push(setTimeout(function () { if (t === token) fn(); }, REDUCED ? 0 : ms)); }
    function clearScene() { token++; timers.forEach(clearTimeout); timers = []; }
    function toast(panel, text) {
      var el = $('[data-ep-toast]', panel);
      if (!el) return;
      $('span', el).textContent = text;
      el.classList.add('show');
      later(3200, function () { el.classList.remove('show'); });
    }
    function press(el, cb) {
      el.classList.add('press');
      later(180, function () { el.classList.remove('press'); if (cb) cb(); });
    }

    /* ── Fee Collection: type the amount, save, receipt goes out ── */
    function feeScene(p) {
      var typed = $('[data-fc="typed"]', p), paid = $('[data-fc="paid"]', p), bal = $('[data-fc="bal"]', p);
      var row = $('[data-fc="t2"]', p), save = $('[data-fc="save"]', p);
      typed.textContent = ''; typed.classList.add('caret');
      paid.textContent = '₹26,000'; bal.textContent = '₹12,000';
      row.classList.remove('hl');
      $('b', row.lastElementChild).className = 'o';
      var sm = $('small', row); sm.className = 'o'; sm.textContent = 'Bal: ₹10,500';
      $('[data-ep-toast]', p).classList.remove('show');
      var s = '10,500';
      for (var i = 1; i <= s.length; i++) (function (k) { later(700 + k * 170, function () { typed.textContent = s.slice(0, k); }); })(i);
      later(2400, function () {
        typed.classList.remove('caret');
        press(save, function () {
          paid.textContent = '₹36,500'; bal.textContent = '₹1,500';
          [paid, bal].forEach(function (e) { e.parentNode.classList.remove('flash'); void e.offsetWidth; e.parentNode.classList.add('flash'); });
          row.classList.add('hl');
          $('b', row.lastElementChild).className = 'g';
          sm.className = 'g'; sm.textContent = 'Fully paid ✓';
          toast(p, 'Payment saved · Receipt RCT-0418 sent to parent on WhatsApp');
        });
      });
    }

    /* ── Mark Attendance: P / A / L / H / LV, then save & notify ── */
    var ST = [['present', 'P', 'st-p'], ['absent', 'A', 'st-a'], ['late', 'L', 'st-l'], ['half_day', 'H', 'st-h'], ['leave', 'LV', 'st-v']];
    var STU = [[1, 'Aarav Sharma'], [2, 'Ananya Rao'], [3, 'Diya Kulkarni'], [4, 'Ishaan Patil'], [5, 'Kavya Nair'], [6, 'Rohan Mehta'], [7, 'Sneha Gowda'], [8, 'Vihaan Joshi']];
    var CLASS_SIZE = 38;
    var att = {};
    function attRender(p) {
      var rows = $('[data-at-rows]', p);
      if (!rows.children.length) {
        rows.innerHTML = STU.map(function (s, i) {
          return '<div class="at-tr" data-i="' + i + '"><span>' + s[0] + '</span><b>' + s[1] + '</b><div class="at-st">' +
            ST.map(function (t) { return '<s class="' + t[2] + '" data-st="' + t[0] + '" title="' + t[0].replace('_', ' ') + '">' + t[1] + '</s>'; }).join('') +
            '</div><span class="at-rem">Optional notes...</span></div>';
        }).join('');
        rows.addEventListener('click', function (e) {
          var b = e.target.closest('[data-st]');
          if (!b) return;
          stopAuto();
          clearScene();
          setAtt(p, +b.closest('.at-tr').getAttribute('data-i'), b.getAttribute('data-st'));
        });
        $$('[data-at-all]', p).forEach(function (b) {
          b.addEventListener('click', function () {
            stopAuto(); clearScene();
            STU.forEach(function (s, i) { att[i] = b.getAttribute('data-at-all'); });
            attPaint(p);
          });
        });
        $('[data-at-notify]', p).addEventListener('click', function () { stopAuto(); clearScene(); attSave(p, true); });
        $('[data-at-save]', p).addEventListener('click', function () { stopAuto(); clearScene(); attSave(p, false); });
      }
      attPaint(p);
    }
    function attPaint(p) {
      $$('.at-tr', p).forEach(function (r, i) {
        $$('[data-st]', r).forEach(function (s) { s.classList.toggle('on', s.getAttribute('data-st') === att[i]); });
      });
      var c = { present: CLASS_SIZE - STU.length, absent: 0, late: 0, half_day: 0, leave: 0 };
      STU.forEach(function (s, i) { c[att[i]]++; });
      $('[data-at-sum]', p).innerHTML =
        '<span><i style="--c:#10b981"></i>Present: <b>' + c.present + '</b></span>' +
        '<span><i style="--c:#e11d48"></i>Absent: <b>' + c.absent + '</b></span>' +
        '<span><i style="--c:#f59e0b"></i>Late: <b>' + c.late + '</b></span>' +
        '<span><i style="--c:#ea580c"></i>Half Day: <b>' + c.half_day + '</b></span>' +
        '<span><i style="--c:#2563eb"></i>Leave: <b>' + c.leave + '</b></span>';
      return c;
    }
    function setAtt(p, i, st, note) {
      att[i] = st;
      var r = $$('.at-tr', p)[i];
      $$('.at-tr', p).forEach(function (x) { x.classList.remove('hl'); });
      r.classList.add('hl');
      var b = $('[data-st="' + st + '"]', r);
      b.classList.add('pop'); setTimeout(function () { b.classList.remove('pop'); }, 220);
      if (note) { var rm = $('.at-rem', r); rm.textContent = note; rm.classList.add('has'); }
      attPaint(p);
    }
    function attSave(p, notify) {
      var c = attPaint(p);
      $$('.at-tr', p).forEach(function (x) { x.classList.remove('hl'); });
      press($(notify ? '[data-at-notify]' : '[data-at-save]', p), function () {
        var alerts = c.absent + c.late;
        toast(p, 'Attendance saved · ' + c.present + ' present' + (notify ? ' · ' + alerts + ' parent alert' + (alerts === 1 ? '' : 's') + ' sent' : ''));
      });
    }
    function attScene(p) {
      STU.forEach(function (s, i) { att[i] = 'present'; });
      $$('.at-rem', p).forEach(function (r) { r.textContent = 'Optional notes...'; r.classList.remove('has'); });
      $('[data-ep-toast]', p).classList.remove('show');
      attRender(p);
      later(900, function () { setAtt(p, 5, 'absent'); });
      later(1900, function () { setAtt(p, 6, 'late', 'Bus delayed'); });
      later(2900, function () { setAtt(p, 3, 'leave', 'Family function'); });
      later(4100, function () { attSave(p, true); });
    }

    /* ── Exam Results: rows slide in, then report cards are ready ── */
    function examScene(p) {
      $('[data-ep-toast]', p).classList.remove('show');
      later(2600, function () { toast(p, 'Report cards generated for 38 students · ready to print'); });
    }

    /* ── Live Bus Tracking: the bus moves stop to stop ── */
    var STOPS = [['Old Town', '7:32', 0], ['Market Road', '7:38', 0.2], ['Bus Stand', '7:45', 0.42], ['Hospital Cross', '7:51', 0.62], ['Temple Street', '7:56', 0.82], ['School', '8:05', 1]];
    var btBuilt = false;
    function busScene(p) {
      var route = $('[data-bt="route"]', p), done = $('[data-bt="done"]', p), bus = $('[data-bt="bus"]', p);
      var L = route.getTotalLength();
      if (!btBuilt) {
        btBuilt = true;
        $('[data-bt="stops"]', p).innerHTML = STOPS.slice(0, -1).map(function (s) {
          var pt = route.getPointAtLength(L * s[2]);
          return '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="5" fill="#fff" stroke="#6366f1" stroke-width="2.5"/>';
        }).join('');
        done.style.strokeDasharray = L;
      }
      var tl = $('[data-bt="tl"]', p), next = $('[data-bt="next"]', p), eta = $('[data-bt="eta"]', p);
      var sp1 = $('[data-bt="speed"]', p), sp2 = $('[data-bt="speed2"]', p);
      var from = 0.3, to = 0.96, dur = 7600, t0 = null, my = token, lastStop = -1;
      function paintTl(f) {
        var ni = STOPS.findIndex(function (s) { return s[2] > f; });
        if (ni === -1) ni = STOPS.length - 1;
        if (ni === lastStop) return;
        lastStop = ni;
        tl.innerHTML = STOPS.map(function (s, i) {
          var cls = i < ni ? 'done' : i === ni ? 'next' : '';
          if (i === STOPS.length - 1) cls += ' sch';
          return '<li class="' + cls + '"><span>' + s[0] + '</span><small>' + s[1] + '</small></li>';
        }).join('');
        next.textContent = STOPS[ni][0];
      }
      function frame(ts) {
        if (my !== token) return;
        if (t0 === null) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur);
        var f = from + (to - from) * k;
        var pt = route.getPointAtLength(L * f);
        bus.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
        done.style.strokeDashoffset = (L * (1 - f)).toFixed(1);
        paintTl(f);
        var ni = STOPS.findIndex(function (s) { return s[2] > f; });
        var gap = ni === -1 ? 0 : (STOPS[ni][2] - f) * 22;
        eta.textContent = gap < 0.6 ? 'Arriving' : Math.ceil(gap) + ' min';
        var spd = Math.round(30 + 6 * Math.sin(ts / 700));
        if (sp1) sp1.textContent = spd + ' km/h';
        if (sp2) sp2.textContent = spd + ' km/h';
        if (k < 1 && !REDUCED) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }

    /* ── Parent app: ring fills, page scrolls, bus reaches school ── */
    var paRing = $('[data-pa-ring]', mx);
    if (paRing) {
      var size = +paRing.getAttribute('data-size') || 62, n = 40, th = size * 0.11, h = '';
      for (var i = 0; i < n; i++) h += '<i style="transform:rotate(' + (360 / n * i) + 'deg) translateY(-' + (size / 2 - th / 2).toFixed(1) + 'px)"></i>';
      paRing.insertAdjacentHTML('afterbegin', h);
    }
    function appScene(p) {
      var ticks = $$('i', paRing), target = Math.round(+paRing.getAttribute('data-pa-ring') / 100 * ticks.length), k = 0;
      ticks.forEach(function (t) { t.classList.remove('on'); });
      var my = token;
      (function step() { if (my !== token || k >= target) return; ticks[k++].classList.add('on'); setTimeout(step, REDUCED ? 0 : 18); })();
      var sc = $('[data-pa-scroll]', p), bus = $('[data-pa-bus]', p);
      sc.scrollTop = 0;
      bus.textContent = 'On the way'; bus.style.color = '#E65100';
      later(2600, function () { bus.textContent = 'Reached school'; bus.style.color = '#2E7D32'; });
      later(3400, function () { smoothScroll(sc, sc.scrollHeight - sc.clientHeight, 1500); });
      later(6200, function () { smoothScroll(sc, 0, 900); });
    }
    function smoothScroll(el, to, ms) {
      var from = el.scrollTop, my = token;
      tween(0, 1, ms, function (v) { if (my === token) el.scrollTop = from + (to - from) * v; });
    }

    /* ── Communication: messages keep going out ── */
    var LOGS = [
      ['whatsapp', 'emerald', 'fab fa-whatsapp', 'Fee receipt RCT-0418', 'Parent of Aarav S. · delivered'],
      ['sms', 'indigo', 'far fa-message', 'Absent alert — Grade 7 B', 'Parent of Rohan M. · delivered'],
      ['voice', 'amber', 'fas fa-phone', 'Fee reminder voice call', '42 parents · Grade 9'],
      ['email', 'slate', 'far fa-envelope', 'Half-yearly report cards', '38 parents · Grade 10 A'],
      ['whatsapp', 'emerald', 'fab fa-whatsapp', 'PTM on Saturday, 10 AM', '312 parents · Primary'],
      ['sms', 'indigo', 'far fa-message', 'Bus arriving in 5 minutes', 'Route 3 · 38 parents'],
      ['whatsapp', 'emerald', 'fab fa-whatsapp', 'Winter break notice', 'All parents · 1,190 sent']
    ];
    function cmRow(l, fresh) {
      return '<div class="cm-row t-' + l[1] + (fresh ? ' fresh' : '') + '"><i class="' + l[2] + '"></i><div><b>' + l[3] + '</b><span>' + l[4] + '</span></div>' +
        '<i class="ep-badge t-' + (fresh ? 'sky' : 'emerald') + '" style="width:auto;height:auto;border-radius:99px;font-size:.54rem">' + (fresh ? 'sent' : 'delivered') + '</i></div>';
    }
    function cmScene(p) {
      var list = $('[data-cm-list]', p), sent = $('[data-cm="sent"]', p), n = 18420;
      list.innerHTML = LOGS.slice(3).map(function (l) { return cmRow(l, false); }).join('');
      sent.textContent = inr(n);
      [2, 1, 0].forEach(function (li, k) {
        later(900 + k * 1700, function () {
          list.insertAdjacentHTML('afterbegin', cmRow(LOGS[li], true));
          while (list.children.length > 6) list.removeChild(list.lastElementChild);
          var add = [1, 42, 1][k];
          tween(n, n + add, 600, function (v) { sent.textContent = inr(v); });
          n += add;
          later(1200, function () {
            var b = $('.ep-badge', list.firstElementChild);
            if (b) { b.className = 'ep-badge t-emerald'; b.textContent = 'delivered'; }
          });
        });
      });
    }

    var SCENES = { fees: feeScene, attendance: attScene, exams: examScene, transport: busScene, app: appScene, whatsapp: cmScene };

    var DUR = 8000;
    var idx = 0, elapsed = 0, auto = !REDUCED, hover = false, started = false;
    var vis = trackVisible(mx);
    function stopAuto() { auto = false; if (tabs[idx]) tabs[idx].style.setProperty('--p', 1); }

    function runScene() {
      clearScene();
      var key = tabs[idx].getAttribute('data-mx');
      if (started && SCENES[key] && P[key]) SCENES[key](P[key]);
    }

    function show(i, fromUser) {
      idx = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) {
        var on = k === idx;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        t.style.setProperty('--p', 0);
      });
      var key = tabs[idx].getAttribute('data-mx');
      panels.forEach(function (p) {
        /* re-adding the class restarts the panel's CSS animations */
        p.classList.remove('active');
        if (p.getAttribute('data-mx') === key) { void p.offsetWidth; p.classList.add('active'); }
      });
      elapsed = 0;
      if (fromUser) stopAuto();
      runScene();
      /* keep the active tab in view on narrow screens (scroll the strip only, never the page) */
      if (tabBar && tabBar.scrollWidth > tabBar.clientWidth) {
        var t = tabs[idx];
        tabBar.scrollTo({ left: t.offsetLeft - (tabBar.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
      }
    }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i, true); });
      t.addEventListener('keydown', function (e) {
        var k = e.key;
        if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); show(idx + 1, true); tabs[idx].focus(); }
        if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); show(idx - 1, true); tabs[idx].focus(); }
      });
    });
    if (stage) {
      stage.addEventListener('mouseenter', function () { hover = true; });
      stage.addEventListener('mouseleave', function () { hover = false; });
    }
    show(0, false);
    whenVisible(stage || mx, function () { started = true; runScene(); }, 0.35);

    var last = null;
    function loop(ts) {
      if (last === null) last = ts;
      var dt = ts - last; last = ts;
      if (auto && started && !hover && vis.on && !document.hidden) {
        elapsed += Math.min(dt, 100);
        tabs[idx].style.setProperty('--p', Math.min(1, elapsed / DUR).toFixed(4));
        if (elapsed >= DUR) show(idx + 1, false);
      }
      if (auto) requestAnimationFrame(loop);
    }
    if (auto) requestAnimationFrame(loop);
  })();

  /* ── 3. Statement: words light up as you scroll ─────── */
  (function () {
    var el = $('[data-fill-text]');
    if (!el) return;
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w, i) {
      return '<span class="fw' + (i >= 2 && i < 4 ? ' hl' : '') + '">' + w + '</span>';
    }).join(' ');
    var spans = $$('.fw', el);
    function paint(p) {
      var n = Math.round(p * spans.length);
      spans.forEach(function (s, i) { s.classList.toggle('lit', i < n); });
    }
    if (HAS_GSAP && !REDUCED) {
      ScrollTrigger.create({
        trigger: el, start: 'top 82%', end: 'bottom 42%', scrub: true,
        onUpdate: function (self) { paint(self.progress); }
      });
    } else {
      paint(1);
    }
  })();

  /* ── 4. Savings calculator ───────────────────────────── */
  (function () {
    var root = $('#roiCalc');
    if (!root) return;
    var inputs = {};
    $$('[data-roi]', root).forEach(function (inp) { inputs[inp.getAttribute('data-roi')] = inp; });
    var outs = {};
    $$('[data-roi-out]', root).forEach(function (o) { outs[o.getAttribute('data-roi-out')] = o; });
    var res = {};
    $$('[data-roi-res]', root).forEach(function (o) { res[o.getAttribute('data-roi-res')] = o; });
    var rows = {};
    $$('[data-rb]', root).forEach(function (r) { rows[r.getAttribute('data-rb')] = r; });
    var chips = $$('[data-inst]', root);
    var waLink = $('[data-roi-wa]', root);
    var inst = 3;
    var shown = { hours: 0, days: 0, money: 0, msgs: 0 };

    function fill(inp) {
      var p = (inp.value - inp.min) / (inp.max - inp.min) * 100;
      inp.style.setProperty('--fill', p + '%');
    }

    function calc() {
      var students = +inputs.students.value;
      var teachers = +inputs.teachers.value;
      var circ = +inputs.circulars.value;
      var classes = Math.max(1, Math.ceil(students / 35));
      var h = {
        attendance: classes * 10 * 220 / 60,            /* 10 min a day per class register, 220 school days */
        exams: students * 2 * 12 / 60,                  /* 12 min per student per exam, 2 exams */
        fees: students * inst * 5 / 60,                 /* 5 min per instalment per student */
        staff: teachers * 0.5 * 12,                     /* 30 min per staff member a month */
        circulars: circ * 10 * 3                        /* 3 office hours per printed circular, 10 months */
      };
      var hours = h.attendance + h.exams + h.fees + h.staff + h.circulars;
      var money = students * circ * 10 * 1.5            /* printed circulars */
                + students * 2 * 10                     /* printed report cards */
                + students * inst * 2                   /* printed receipts */
                + students * 10 * 10 * 0.25;            /* SMS alerts: 10 a month */
      var msgs = students * (circ * 10 + 200);          /* notices + daily attendance updates */
      return { h: h, hours: hours, days: hours / 8, money: money, msgs: msgs, students: students, teachers: teachers };
    }

    function animateTo(key, value, fmt) {
      var el = res[key];
      if (!el) return;
      var from = shown[key];
      shown[key] = value;
      tween(from, value, 450, function (v) { el.textContent = fmt(v); });
    }

    function render() {
      Object.keys(inputs).forEach(function (k) {
        fill(inputs[k]);
        if (outs[k]) outs[k].textContent = inr(+inputs[k].value);
      });
      var r = calc();
      animateTo('hours', r.hours, inr);
      animateTo('days', r.days, inr);
      animateTo('money', r.money, inr);
      animateTo('msgs', r.msgs, inr);
      var max = Math.max.apply(null, Object.keys(r.h).map(function (k) { return r.h[k]; }));
      Object.keys(rows).forEach(function (k) {
        var row = rows[k];
        $('i', row).style.setProperty('--w', (r.h[k] / max * 100).toFixed(1) + '%');
        $('em', row).textContent = inr(r.h[k]) + ' h';
      });
      if (waLink) {
        var msg = 'Hi Trivarta, our school has ' + inr(r.students) + ' students and ' + inr(r.teachers) +
          ' staff. Your calculator estimates about ' + inr(r.hours) + ' staff hours saved a year. I would like a demo.';
        waLink.href = 'https://wa.me/918660234312?text=' + encodeURIComponent(msg);
      }
    }

    Object.keys(inputs).forEach(function (k) { inputs[k].addEventListener('input', render); });
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        inst = +c.getAttribute('data-inst');
        chips.forEach(function (x) {
          var on = x === c;
          x.classList.toggle('on', on);
          x.setAttribute('aria-checked', on ? 'true' : 'false');
        });
        render();
      });
    });

    /* first render counts up when the calculator scrolls into view */
    Object.keys(inputs).forEach(function (k) { fill(inputs[k]); });
    whenVisible(root, render, 0.25);
  })();

  /* ── 5. Stacking "why" cards ─────────────────────────── */
  (function () {
    if (!HAS_GSAP || REDUCED) return;
    var cards = $$('.why-card');
    if (cards.length < 2) return;
    gsap.matchMedia().add('(min-width: 769px)', function () {
        cards.forEach(function (card, i) {
          if (i === cards.length - 1) return;
          gsap.to(card, {
            scale: 0.9 + i * 0.025, ease: 'none',
            scrollTrigger: {
              trigger: cards[i + 1], start: 'top 85%', end: 'top 30%', scrub: true
            }
          });
        });
    });
    /* bento tiles rise in with a stagger */
    var tiles = $$('.bento-tile');
    if (tiles.length) {
      gsap.from(tiles, {
        y: 70, opacity: 0, scale: 0.96, duration: 0.9, ease: 'power3.out', stagger: 0.09,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.bento', start: 'top 82%', once: true }
      });
    }
  })();

  /* ── 6. Schools One ERP app (interactive phone, mirrors the real admin app) ── */
  (function () {
    var phone = $('#s1App');
    if (!phone) return;
    var section = phone.closest('section');
    var steps = $$('.app-step', section);
    var views = $$('.s1-view', phone);
    var drawer = $('.s1-drawer', phone);
    var tabs = $$('.s1-tabbar [data-app-go]', phone);
    var titleEl = $('[data-s1-title]', phone);
    var toastEl = $('[data-s1-toast]', phone);
    var badge = $('[data-s1-badge]', phone);
    var homeScroll = $('[data-view="home"] .s1-scroll', phone);
    var TITLES = { home: 'Dashboard', students: 'Students', attendance: 'Mark Attendance', notifications: 'Notifications' };
    var C = { ok: '#2E7D32', bad: '#C62828', warn: '#E65100', pur: '#6A1B9A', a: '#1565C0', mut: '#78909C' };
    var fmt = function (n) { return Math.round(n).toLocaleString('en-IN'); };

    /* clock, greeting, dates */
    var clockEl = $('[data-s1-clock]', phone);
    function tick() { if (clockEl) clockEl.textContent = new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[ap]m/i, ''); }
    tick(); setInterval(tick, 30000);
    var now = new Date(), h = now.getHours();
    var greet = $('[data-s1-greet]', phone);
    if (greet) greet.textContent = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    var todayEl = $('[data-s1-today]', phone);
    if (todayEl) todayEl.textContent = now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
    var dateEl = $('[data-s1-date]', phone);
    if (dateEl) dateEl.textContent = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

    /* tick-ring gauges: 40 ticks that fill one by one */
    function buildRing(r) {
      var size = +r.getAttribute('data-size') || 62, n = 40, th = size * 0.11;
      var html = '';
      for (var i = 0; i < n; i++) html += '<i style="transform:rotate(' + (360 / n * i) + 'deg) translateY(-' + (size / 2 - th / 2).toFixed(1) + 'px)"></i>';
      r.insertAdjacentHTML('afterbegin', html);
    }
    function fillRing(r, pct) {
      var ticks = $$('i', r), target = Math.round(pct / 100 * ticks.length), k = 0;
      clearInterval(r._t);
      ticks.forEach(function (t) { t.classList.remove('on'); });
      $('b', r).textContent = Math.round(pct) + '%';
      if (REDUCED) { ticks.slice(0, target).forEach(function (t) { t.classList.add('on'); }); return; }
      r._t = setInterval(function () { if (k >= target) return clearInterval(r._t); ticks[k++].classList.add('on'); }, Math.max(12, 700 / target));
    }
    var rings = $$('[data-ring]', phone);
    rings.forEach(buildRing);

    /* bar charts — tap a bar for its value */
    function grade(v) { return v >= 90 ? C.ok : v >= 75 ? C.warn : C.bad; }
    $$('[data-s1-chart]', phone).forEach(function (el) {
      var data = JSON.parse(el.getAttribute('data-s1-chart'));
      var unit = el.getAttribute('data-unit'), max = +el.getAttribute('data-max') || Math.max.apply(null, data.map(function (d) { return d[1]; }));
      var graded = el.hasAttribute('data-grade');
      var show = function (d) { return unit === '%' ? d[1] + '%' : '₹' + d[1] + unit; };
      el.innerHTML = '<div class="s1-chart-tip">Tap a bar for details</div><div class="s1-bars">' +
        data.map(function (d) { return '<button type="button" aria-label="' + d[0] + ' ' + show(d) + '"><i style="--bc:' + (graded ? grade(d[1]) : 'var(--c)') + '" data-h="' + Math.max(6, d[1] / max * 76) + '"></i></button>'; }).join('') +
        '</div><div class="s1-blabels">' + data.map(function (d) { return '<span>' + d[0] + '</span>'; }).join('') + '</div>';
      var tip = $('.s1-chart-tip', el), bars = $('.s1-bars', el), btns = $$('button', bars);
      btns.forEach(function (b, i) {
        b.addEventListener('click', function () {
          var on = b.classList.contains('sel');
          btns.forEach(function (x) { x.classList.remove('sel'); });
          bars.classList.toggle('dim', !on);
          if (on) { tip.textContent = 'Tap a bar for details'; return; }
          b.classList.add('sel');
          tip.innerHTML = '<b>' + data[i][0] + ' <span>' + show(data[i]) + '</span></b>';
        });
      });
      el._grow = function () { $$('i', bars).forEach(function (i) { i.style.height = i.getAttribute('data-h') + 'px'; }); };
    });

    /* attendance today: Students | Staff */
    var ATT = {
      students: { present: 1189, late: 9, half: 5, absent: 26, leave: 5, none: 14, total: 1248, who: 'students' },
      staff:    { present: 79,   late: 2, half: 1, absent: 1,  leave: 3, none: 0,  total: 86,   who: 'staff' }
    };
    var attRing = $('[data-att-ring]', phone);
    function showAtt(key, animate) {
      var d = ATT[key], marked = d.total - d.none, inn = d.present + d.late + d.half, pct = inn / marked * 100;
      $$('[data-s1-seg] button', phone).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-att') === key); });
      Object.keys(d).forEach(function (k) { var c = $('[data-att-c="' + k + '"]', phone); if (c) c.textContent = fmt(d[k]); });
      $('[data-att-v="in"]', phone).textContent = fmt(inn);
      $('[data-att-v="marked"]', phone).textContent = fmt(marked);
      $('[data-att-v="total"]', phone).textContent = fmt(d.total);
      $('[data-att-v="who"]', phone).textContent = d.who;
      var pill = $('[data-att-pill]', phone);
      pill.classList.toggle('ok', !d.none);
      pill.innerHTML = d.none ? '<i class="fas fa-circle-exclamation"></i> ' + d.none + ' not marked yet' : '<i class="fas fa-check-double"></i> Everyone marked';
      attRing.style.setProperty('--rc', grade(pct));
      if (animate !== false) fillRing(attRing, pct);
    }

    /* students tab */
    var STU = [
      ['Aarav Sharma', 'Grade 7 · A · Roll 1', '#1565C0'], ['Ananya Rao', 'Grade 7 · A · Roll 2', '#EC407A'],
      ['Diya Kulkarni', 'Grade 7 · A · Roll 3', '#6A1B9A'], ['Ishaan Patil', 'Grade 7 · A · Roll 4', '#00695C'],
      ['Kavya Nair', 'Grade 7 · A · Roll 5', '#E65100'], ['Rohan Mehta', 'Grade 7 · A · Roll 6', '#0277BD'],
      ['Sneha Gowda', 'Grade 7 · A · Roll 7', '#2E7D32'], ['Vihaan Joshi', 'Grade 7 · A · Roll 8', '#37474F']
    ];
    var ini = function (n) { return n.split(' ').map(function (w) { return w[0]; }).join(''); };
    $('[data-s1-studlist]', phone).innerHTML = STU.map(function (s) {
      return '<div class="s1-srow"><span class="s1-av" style="--c:' + s[2] + '">' + ini(s[0]) + '</span><div><b>' + s[0] + '</b><span>' + s[1] + '</span></div><i class="fas fa-chevron-right"></i></div>';
    }).join('');

    /* mark attendance — same statuses and colours as the app */
    var ST = [
      { k: 'present', s: 'P', c: C.ok }, { k: 'absent', s: 'A', c: C.bad }, { k: 'late', s: 'L', c: C.warn },
      { k: 'half_day', s: 'H', c: C.pur }, { k: 'leave', s: 'Lv', c: C.a }
    ];
    var STM = {}; ST.forEach(function (x) { STM[x.k] = x; });
    var list = $('[data-s1-students]', phone), sumbar = $('[data-s1-sum]', phone);
    list.innerHTML = STU.slice(0, 7).map(function (s, i) {
      return '<button type="button" class="s1-stu"><span class="s1-avw"><span class="s1-av" style="--c:' + s[2] + '">' + ini(s[0]) + '</span></span>' +
        '<span class="s1-who"><b>' + s[0] + '</b><span>Roll #' + (i + 1) + '</span></span><span class="s1-st">–</span><i class="far fa-file-lines s1-note"></i></button>';
    }).join('');
    sumbar.innerHTML = ST.map(function (x) { return '<button type="button" data-all="' + x.k + '" style="--c:' + x.c + '"><b>0</b><small>' + x.s + '</small></button>'; }).join('') +
      '<button type="button" data-all="" style="--c:' + C.mut + '"><b>7</b><small>—</small></button><span class="s1-marked"><i class="fas fa-circle-check"></i> Marked</span>';
    var rows = $$('.s1-stu', list), state = rows.map(function () { return null; });
    function paint(i, pop) {
      var r = rows[i], m = state[i] ? STM[state[i]] : null;
      if (m) r.style.setProperty('--sc', m.c); else r.style.removeProperty('--sc');
      $('.s1-st', r).textContent = m ? m.s : '–';
      if (pop) { r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); }
    }
    function summary() {
      ST.forEach(function (x) { $('[data-all="' + x.k + '"] b', sumbar).textContent = state.filter(function (s) { return s === x.k; }).length; });
      var un = state.filter(function (s) { return !s; }).length, ub = $('[data-all=""]', sumbar);
      ub.style.display = un ? '' : 'none'; $('b', ub).textContent = un;
    }
    function setSt(i, k) { state[i] = k; paint(i, true); summary(); sumbar.classList.remove('saved'); }
    function cycleSt(i) {
      var idx = ST.map(function (x) { return x.k; }).indexOf(state[i]);
      setSt(i, ST[(idx + 1) % ST.length].k);
    }
    function markAll(k) { state.forEach(function (_, i) { setTimeout(function () { setSt(i, k || null); }, i * 70); }); }
    function resetAtt() { state = state.map(function () { return null; }); rows.forEach(function (_, i) { paint(i); }); summary(); sumbar.classList.remove('saved'); list.scrollTop = 0; }
    resetAtt();

    var toastT;
    function toast(msg, icon) {
      toastEl.innerHTML = '<i class="fas ' + (icon || 'fa-circle-check') + '"></i>' + msg;
      toastEl.classList.add('show');
      clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
    }
    function save() {
      if (state.some(function (s) { return !s; })) { toast('Mark every student first', 'fa-circle-exclamation'); return; }
      sumbar.classList.add('saved');
      var a = state.filter(function (s) { return s === 'absent'; }).length;
      toast('Attendance saved' + (a ? ' · ' + a + ' absent alert' + (a > 1 ? 's' : '') + ' sent' : ''));
    }

    /* notifications */
    var feed = $('[data-s1-feed]', phone), unreadEl = $('[data-s1-unread]', phone);
    var NEW = [
      ['#0277BD', 'fa-school', 'New admission enquiry', 'From the website · Grade 1 · call back today'],
      ['#2E7D32', 'fa-money-bill-wave', 'Fee payment received', '₹8,200 · Grade 5 A · UPI'],
      ['#00695C', 'fa-bus', 'Route 5 left school', '38 students on board']
    ], nIdx = 0;
    function setBadge(n) { badge.textContent = n; badge.style.display = n ? '' : 'none'; unreadEl.textContent = n; badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); }
    function pushNote() {
      var n = NEW[nIdx++ % NEW.length];
      feed.insertAdjacentHTML('afterbegin', '<div class="s1-feed unread fresh" style="--c:' + n[0] + '"><i class="fas ' + n[1] + '"></i><div><b>' + n[2] + '</b><span>' + n[3] + '</span></div><small>now</small></div>');
      var all = $$('.s1-feed', feed); if (all.length > 7) all[all.length - 1].remove();
      setBadge($$('.s1-feed.unread', feed).length);
    }

    /* navigation */
    var current = 'home';
    function go(name) {
      var prev = current; current = name;
      var base = name === 'menu' ? prev === 'menu' ? 'home' : $('.s1-view.active', phone).getAttribute('data-view') : name;
      views.forEach(function (v) { v.classList.toggle('active', v.getAttribute('data-view') === base); });
      drawer.classList.toggle('active', name === 'menu');
      drawer.setAttribute('aria-hidden', name === 'menu' ? 'false' : 'true');
      titleEl.textContent = TITLES[base] || 'Dashboard';
      tabs.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-app-go') === base); });
      steps.forEach(function (s) {
        var on = s.getAttribute('data-app-go') === name;
        s.classList.toggle('active', on);
        s.setAttribute('aria-selected', on ? 'true' : 'false');
        s.style.setProperty('--p', on && !auto ? 1 : 0);
      });
      var strip = steps.length ? steps[0].parentElement : null;
      var act = steps.filter(function (s) { return s.classList.contains('active'); })[0];
      if (strip && act && strip.scrollWidth > strip.clientWidth) {
        strip.scrollTo({ left: act.offsetLeft - (strip.clientWidth - act.offsetWidth) / 2, behavior: 'smooth' });
      }
      if (name === 'notifications' && prev !== 'notifications') setTimeout(function () { $$('.s1-feed.unread', feed).forEach(function (f, i) { if (i > 2) f.classList.remove('unread'); }); }, 50);
    }
    $$('.s1-menu button', phone).forEach(function (b, i) { b.style.setProperty('--i', i); });

    /* guided tour — plays until the visitor takes over */
    function scrollHome(y) { homeScroll.scrollTo({ top: y, behavior: REDUCED ? 'auto' : 'smooth' }); }
    function secTop(sel) { var el = $(sel, homeScroll); return el ? el.offsetTop - 6 : 0; }
    var ORDER = ['home', 'menu', 'attendance', 'notifications'];
    var CH = {
      home: { dur: 11000, enter: function () { scrollHome(0); showAtt('students'); }, acts: [
        [2600, function () { scrollHome(secTop('.s1-card')); }],
        [3800, function () { showAtt('staff'); }],
        [5600, function () { showAtt('students'); scrollHome(secTop('.s1-quick') - 26); }],
        [7600, function () { scrollHome(secTop('.s1-split') - 36); }],
        [9000, function () { var b = $$('.s1-bars button', homeScroll)[0]; if (b) b.click(); }],
        [10400, function () { var b = $('.s1-bars button.sel', homeScroll); if (b) b.click(); scrollHome(0); }]] },
      menu: { dur: 3800, acts: [] },
      attendance: { dur: 8000, enter: resetAtt, acts: [
        [1200, function () { markAll('present'); }],
        [2600, function () { cycleSt(2); }],
        [3500, function () { cycleSt(5); }], [3900, function () { cycleSt(5); }],
        [5200, save]] },
      notifications: { dur: 5000, acts: [[1400, pushNote]] }
    };
    var auto = !REDUCED, chIdx = 0, elapsed = 0, fired = 0, hover = false, last = null;
    var vis = trackVisible(section);
    function startChapter(i) {
      chIdx = i % ORDER.length; elapsed = 0; fired = 0;
      var ch = CH[ORDER[chIdx]];
      go(ORDER[chIdx]);
      if (ch.enter) ch.enter();
    }
    function stopAuto() {
      if (!auto) return;
      auto = false;
      steps.forEach(function (s) { s.style.setProperty('--p', s.classList.contains('active') ? 1 : 0); });
    }
    function loop(ts) {
      if (!auto) return;
      if (last === null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (!hover && vis.on && !document.hidden) {
        elapsed += dt;
        var ch = CH[ORDER[chIdx]];
        while (fired < ch.acts.length && elapsed >= ch.acts[fired][0]) { ch.acts[fired][1](); fired++; }
        var active = steps[chIdx];
        if (active) active.style.setProperty('--p', Math.min(1, elapsed / ch.dur).toFixed(4));
        if (elapsed >= ch.dur) startChapter(chIdx + 1);
      }
      requestAnimationFrame(loop);
    }

    /* visitor interaction */
    phone.addEventListener('mouseenter', function () { hover = true; });
    phone.addEventListener('mouseleave', function () { hover = false; });
    phone.addEventListener('wheel', stopAuto, { passive: true });
    phone.addEventListener('touchstart', stopAuto, { passive: true });
    phone.addEventListener('click', function (e) {
      var t = e.target.closest('button, .s1-scrim, .s1-tile, .s1-srow, .s1-feed');
      if (!t || !e.isTrusted && auto) return;
      stopAuto();
      if (t.hasAttribute('data-app-go')) {
        var to = t.getAttribute('data-app-go'), from = current;
        go(to);
        if (to === 'attendance' && from !== 'attendance' && from !== 'menu') resetAtt();
        return;
      }
      if (t.hasAttribute('data-att')) { showAtt(t.getAttribute('data-att')); return; }
      if (t.hasAttribute('data-s1-qa')) { toast(t.getAttribute('data-s1-qa'), 'fa-bolt'); return; }
      if (t.hasAttribute('data-all')) { markAll(t.getAttribute('data-all')); return; }
      if (t.classList.contains('s1-stu')) { cycleSt(rows.indexOf(t)); return; }
      if (t.classList.contains('s1-save')) { save(); return; }
      if (t.classList.contains('s1-notify')) { toast('SMS + app alert sent to 7 parents', 'fa-paper-plane'); return; }
      if (t.classList.contains('s1-tile')) { toast($('span', t).textContent + ': opens the full report', 'fa-arrow-right'); return; }
      if (t.classList.contains('s1-srow')) { toast('Opens ' + $('b', t).textContent + '’s profile', 'fa-user'); return; }
      if (t.classList.contains('s1-feed')) { t.classList.remove('unread'); setBadge($$('.s1-feed.unread', feed).length); return; }
      if (t.closest('.s1-menu')) { toast(t.textContent.trim() + ' — one of 30+ modules', 'fa-layer-group'); return; }
    });
    steps.forEach(function (s) {
      s.addEventListener('click', function () {
        stopAuto();
        var name = s.getAttribute('data-app-go');
        go(name);
        if (name === 'home') scrollHome(0);
        if (name === 'attendance') resetAtt();
      });
    });

    /* first time the app scrolls into view */
    whenVisible(phone, function () {
      phone.classList.add('seen');
      $$('[data-s1-count]', phone).forEach(function (el) {
        tween(0, +el.getAttribute('data-s1-count'), 1400, function (v) { el.textContent = fmt(v); });
      });
      fillRing(rings[0], 97);
      showAtt('students');
      $$('[data-s1-chart]', phone).forEach(function (c) { setTimeout(c._grow, 300); });
      startChapter(0);
      if (auto) requestAnimationFrame(loop);
    }, 0.3);
  })();
})();
