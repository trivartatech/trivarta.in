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

    var dateEl = $('[data-dash-date]', dash);
    if (dateEl) dateEl.textContent = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

    var feesEl = $('[data-dash-fees]', dash);
    var feeBar = $('[data-dash-feebar]', dash);
    var feeKpi = feesEl ? feesEl.closest('.kpi') : null;
    var notifEl = $('[data-dash-notif]', dash);
    var ring = $('[data-dash-ring]', dash);
    var feed = $('[data-dash-feed]', dash);
    var FEE_TARGET = 62.3;
    var fees = 48.6;

    function setFees(v) {
      if (feesEl) feesEl.textContent = v.toFixed(1);
      if (feeBar) feeBar.style.width = Math.min(100, v / FEE_TARGET * 100) + '%';
    }

    var FEED = [
      { ic: 'fas fa-rupee-sign', c: 'ic-coral', t: '<b>₹12,500</b> fee received · Class 7 B', fee: 0.125 },
      { ic: 'fab fa-whatsapp', c: 'ic-green', t: 'Daily report sent to <b>1,186</b> parents' },
      { ic: 'fas fa-bus', c: 'ic-amber', t: 'Bus 3 reached school · <b>42</b> students' },
      { ic: 'fas fa-user-check', c: 'ic-blue', t: 'Attendance marked · Class 5 A <b>34/35</b>' },
      { ic: 'fas fa-rupee-sign', c: 'ic-coral', t: '<b>₹8,200</b> fee received · Class 3 A', fee: 0.082 },
      { ic: 'fas fa-user-plus', c: 'ic-blue', t: 'New admission · <b>Class 1</b>' },
      { ic: 'fas fa-file-alt', c: 'ic-green', t: 'Report cards published · <b>Class 10</b>' },
      { ic: 'fas fa-rupee-sign', c: 'ic-coral', t: '<b>₹15,000</b> fee received · Class 9 C', fee: 0.15 },
      { ic: 'fas fa-calendar-alt', c: 'ic-amber', t: 'PTM scheduled · <b>Saturday, 10 AM</b>' },
      { ic: 'fas fa-id-card', c: 'ic-blue', t: 'Gate pass issued · <b>Class 8 B</b>' }
    ];
    var feedIdx = 0;

    function clock(minsAgo) {
      var d = new Date(Date.now() - minsAgo * 60000);
      return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
    }
    function feedItem(item, minsAgo, isNew) {
      var li = document.createElement('li');
      if (isNew) li.className = 'new';
      li.innerHTML = '<span class="df-ic ' + item.c + '"><i class="' + item.ic + '"></i></span>' +
        '<p>' + item.t + '</p><time>' + (minsAgo === 0 ? 'just now' : clock(minsAgo)) + '</time>';
      return li;
    }
    /* starting state: three earlier events */
    if (feed) {
      [6, 9, 3].forEach(function (k, i) { feed.appendChild(feedItem(FEED[k], [2, 5, 11][i], false)); });
    }

    function pushFeed() {
      if (!feed) return;
      var item = FEED[feedIdx++ % FEED.length];
      /* the previous "just now" gets its real time */
      var prevTime = feed.querySelector('li time');
      if (prevTime && prevTime.textContent === 'just now') prevTime.textContent = clock(0);
      feed.insertBefore(feedItem(item, 0, true), feed.firstChild);
      while (feed.children.length > 3) feed.removeChild(feed.lastChild);
      if (notifEl) {
        notifEl.textContent = String(parseInt(notifEl.textContent, 10) + 1);
        notifEl.classList.remove('bump'); void notifEl.offsetWidth; notifEl.classList.add('bump');
      }
      if (item.fee) {
        var from = fees;
        fees = Math.min(FEE_TARGET, fees + item.fee);
        tween(from, fees, 700, setFees);
        if (feeKpi) {
          feeKpi.classList.add('flash');
          setTimeout(function () { feeKpi.classList.remove('flash'); }, 900);
        }
      }
    }

    var vis = trackVisible(dash);
    whenVisible(dash, function () {
      dash.classList.add('on');
      $$('[data-dash-count]', dash).forEach(function (el) {
        var target = parseFloat(el.getAttribute('data-dash-count'));
        var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
        tween(0, target, 1600, function (v) {
          el.textContent = dec ? v.toFixed(dec) : inr(v);
        });
      });
      tween(0, fees, 1600, setFees);
      if (ring) setTimeout(function () { ring.style.strokeDashoffset = String(314.16 * (1 - 1203 / 1248)); }, 60);
      if (!REDUCED) {
        setInterval(function () {
          if (vis.on && !document.hidden) pushFeed();
        }, 2800);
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

  /* ── 2. Module explorer ──────────────────────────────── */
  (function () {
    var mx = $('#moduleExplorer');
    if (!mx) return;
    var tabs = $$('.mx-tab', mx);
    var panels = $$('.mx-panel', mx);
    var tabBar = $('.mx-tabs', mx);
    var stage = $('.mx-stage', mx);

    /* build the attendance grid: 35 students, 2 absent */
    var grid = $('[data-att-grid]', mx);
    if (grid) {
      var initials = ['AS','DK','RM','NP','VK','SR','AN','PG','KM','LT','MR','YS','HB','IJ','TK','GN','BR','CS','OM','EP',
                      'FA','UV','JD','QZ','WS','RK','ZA','XM','PL','NR','SB','KG','AT','MV','DY'];
      initials.forEach(function (ini, i) {
        var c = document.createElement('div');
        c.className = 'att ' + ((i === 8 || i === 23) ? 'a' : 'p');
        c.style.setProperty('--i', i);
        c.textContent = ini;
        grid.appendChild(c);
      });
    }

    var DUR = 7000;
    var idx = 0, elapsed = 0, auto = !REDUCED, hover = false;
    var vis = trackVisible(mx);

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
      if (fromUser) {
        auto = false;
        tabs[idx].style.setProperty('--p', 1);
      }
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

    var last = null;
    function loop(ts) {
      if (last === null) last = ts;
      var dt = ts - last; last = ts;
      if (auto && !hover && vis.on && !document.hidden) {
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

  /* ── 6. Schools One ERP app (interactive phone) ──────── */
  (function () {
    var phone = $('#s1App');
    if (!phone) return;
    var section = phone.closest('section');
    var steps = $$('.app-step', section);
    var views = $$('.s1-view', phone);
    var drawer = $('.s1-drawer', phone);
    var navBtns = $$('.s1-nav [data-app-go]', phone);
    var toastEl = $('[data-s1-toast]', phone);
    var badge = $('[data-s1-badge]', phone);
    var list = $('[data-s1-students]', phone);

    /* status bar clock + today's date */
    var clockEl = $('[data-s1-clock]', phone);
    function tick() { if (clockEl) clockEl.textContent = new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[ap]m/i, ''); }
    tick(); setInterval(tick, 30000);
    var dateEl = $('[data-s1-date]', phone);
    if (dateEl) dateEl.textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

    /* student list (sample data) */
    var STUDENTS = [
      ['Aarav Sharma', 'AS', 'TRVADM136'], ['Diya Kulkarni', 'DK', 'TRVADM146'], ['Rohan Mehta', 'RM', 'TRVADM139'],
      ['Nisha Patil', 'NP', 'TRVADM137'], ['Kiran Rao', 'KR', 'TRVADM141']
    ];
    var LABEL = { p: 'Present', a: 'Absent', l: 'Late' };
    var START = ['p', 'a', 'l', 'p', 'p'];
    STUDENTS.forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 's1-stu';
      b.innerHTML = '<span class="s1-av">' + s[1] + '</span><span><b>' + s[0] + '</b><span>Grade VII Batch II</span><span class="s1-st"></span></span><span class="s1-id">' + s[2] + '</span>';
      list.appendChild(b);
    });
    var rows = $$('.s1-stu', phone);
    function setSt(row, st) {
      row.setAttribute('data-st', st);
      $('.s1-st', row).textContent = LABEL[st];
      row.classList.remove('pulse'); void row.offsetWidth; row.classList.add('pulse');
    }
    function resetAtt() { rows.forEach(function (r, i) { setSt(r, START[i]); r.classList.remove('pulse'); }); }
    function cycle(i) { var r = rows[i]; var nx = { p: 'a', a: 'l', l: 'p' }[r.getAttribute('data-st')]; setSt(r, nx); }
    function markAll(st) { rows.forEach(function (r, i) { setTimeout(function () { setSt(r, st); }, i * 90); }); }
    resetAtt();

    var toastT;
    function toast(msg) {
      toastEl.innerHTML = msg;
      toastEl.classList.add('show');
      clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2000);
    }
    function bumpBadge() { badge.textContent = String(parseInt(badge.textContent, 10) + 1); }
    function submit() {
      var a = rows.filter(function (r) { return r.getAttribute('data-st') === 'a'; }).length;
      toast('<i class="fas fa-check-circle"></i> Attendance saved' + (a ? ' · ' + a + ' absent alert' + (a > 1 ? 's' : '') + ' sent' : ''));
      bumpBadge();
    }

    /* dashboard tabs */
    var tabs = $$('[data-s1-tab]', phone);
    function tab(key) {
      tabs.forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-s1-tab') === key); });
      $$('[data-s1-panel]', phone).forEach(function (p) { p.hidden = p.getAttribute('data-s1-panel') !== key; });
    }

    /* navigation between screens */
    var current = 'home';
    function go(name) {
      current = name;
      var base = name === 'menu' ? 'home' : name;
      views.forEach(function (v) { v.classList.toggle('active', v.getAttribute('data-view') === base); });
      drawer.classList.toggle('active', name === 'menu');
      drawer.setAttribute('aria-hidden', name === 'menu' ? 'false' : 'true');
      navBtns.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-app-go') === base); });
      steps.forEach(function (s) {
        var on = s.getAttribute('data-app-go') === name;
        s.classList.toggle('active', on);
        s.setAttribute('aria-selected', on ? 'true' : 'false');
        s.style.setProperty('--p', on && !auto ? 1 : 0);
      });
      /* phones: keep the active step visible in its scrolling strip (never scrolls the page) */
      var strip = steps.length ? steps[0].parentElement : null;
      var act = steps.filter(function (s) { return s.classList.contains('active'); })[0];
      if (strip && act && strip.scrollWidth > strip.clientWidth) {
        strip.scrollTo({ left: act.offsetLeft - (strip.clientWidth - act.offsetWidth) / 2, behavior: 'smooth' });
      }
    }

    /* guided tour: plays until the visitor takes over */
    var ORDER = ['home', 'menu', 'attendance', 'schedule'];
    var CH = {
      home: { dur: 7000, enter: function () { tab('att'); }, acts: [[2300, function () { tab('fee'); }], [4600, function () { tab('svc'); }]] },
      menu: { dur: 3600, acts: [] },
      attendance: { dur: 7000, enter: resetAtt, acts: [
        [1300, function () { cycle(1); }], [2500, function () { cycle(2); }],
        [3700, function () { markAll('p'); }], [5000, function () { submit(); }]] },
      schedule: { dur: 4600, acts: [] }
    };
    var auto = !REDUCED, chIdx = 0, elapsed = 0, fired = 0, hover = false;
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
    var last = null;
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
    phone.addEventListener('click', function (e) {
      var t = e.target.closest('button, li, .s1-scrim');
      if (!t) return;
      stopAuto();
      if (t.hasAttribute('data-app-go')) {
        var to = t.getAttribute('data-app-go'), from = current;
        go(to);
        if (to === 'attendance' && from !== 'attendance') resetAtt();
        return;
      }
      if (t.hasAttribute('data-s1-tab')) { tab(t.getAttribute('data-s1-tab')); return; }
      if (t.classList.contains('s1-stu')) { cycle(rows.indexOf(t)); return; }
      if (t.classList.contains('s1-allp')) { markAll('p'); return; }
      if (t.classList.contains('s1-alla')) { markAll('a'); return; }
      if (t.classList.contains('s1-notify')) { toast('<i class="fas fa-bell"></i> Notification sent to 5 parents'); bumpBadge(); return; }
      if (t.classList.contains('s1-submit')) { submit(); return; }
      if (t.classList.contains('s1-fab')) { toast('<i class="fas fa-plus-circle"></i> Quick add: student, fee, notice…'); return; }
    });
    steps.forEach(function (s) {
      s.addEventListener('click', function () {
        stopAuto();
        var name = s.getAttribute('data-app-go');
        go(name);
        if (name === 'home') tab('att');
        if (name === 'attendance') resetAtt();
      });
    });

    /* tiles count up the first time the app scrolls into view */
    whenVisible(phone, function () {
      $$('[data-s1-count]', phone).forEach(function (el) {
        tween(0, +el.getAttribute('data-s1-count'), 1400, function (v) { el.textContent = Math.round(v); });
      });
      startChapter(0);
      if (auto) requestAnimationFrame(loop);
    }, 0.3);
  })();
})();
