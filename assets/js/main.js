/* ============================================================
   TRIVARTA TECH — Motion Graphics JS
   ============================================================ */
(function () {
  'use strict';

  /* ── Motion preferences ───────────────────────────── */
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Preloader (every homepage visit) ─────────────── */
  var preActive = false;
  var introDelay = 0.15;
  var isHomepage = /^\/(index\.html)?$/.test(window.location.pathname);
  if (!REDUCED && isHomepage) {
    preActive = true;
    introDelay = 1.9;
    var pre = document.createElement('div');
    pre.className = 'preloader';
    var letters = 'TRIVARTA'.split('').map(function (ch, i) {
      return '<span style="animation-delay:' + (0.08 * i + 0.1).toFixed(2) + 's">' + ch + '</span>';
    }).join('');
    pre.innerHTML =
      '<div class="preloader-inner">' +
        '<div class="preloader-logo">' + letters + '</div>' +
        '<div class="preloader-bar"><span></span></div>' +
        '<div class="preloader-count">0%</div>' +
      '</div>';
    document.body.appendChild(pre);
    document.body.style.overflow = 'hidden';

    var preCount = pre.querySelector('.preloader-count');
    var preBar   = pre.querySelector('.preloader-bar span');
    var preStart = null;
    function preStep(ts) {
      if (!preStart) preStart = ts;
      var p = Math.min((ts - preStart) / 1300, 1);
      var val = Math.floor((1 - Math.pow(1 - p, 3)) * 100);
      preCount.textContent = val + '%';
      preBar.style.width = val + '%';
      if (p < 1) requestAnimationFrame(preStep);
      else setTimeout(function () {
        pre.classList.add('done');
        document.body.style.overflow = '';
        setTimeout(function () { pre.remove(); }, 1000);
      }, 250);
    }
    requestAnimationFrame(preStep);
  }

  /* ── Lenis smooth scrolling ───────────────────────── */
  var lenis = null;
  if (typeof Lenis !== 'undefined' && !REDUCED) {
    lenis = new Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }
    });
    window.trvLenis = lenis; /* page scripts (e.g. brochure viewer) can stop/scroll it */
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function rafLoop(time) {
        lenis.raf(time);
        requestAnimationFrame(rafLoop);
      })(0);
    }
    /* smooth in-page anchors */
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length > 1 && document.querySelector(id)) {
          e.preventDefault();
          lenis.scrollTo(id, { offset: -80 });
        }
      });
    });
  }

  /* ── Scroll progress bar ──────────────────────────── */
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.prepend(bar);

  /* ── Back-to-top ──────────────────────────────────── */
  var btt = document.createElement('button');
  btt.className = 'back-to-top';
  btt.setAttribute('aria-label', 'Back to top');
  btt.innerHTML = '<i class="fas fa-arrow-up"></i>';
  document.body.appendChild(btt);
  btt.addEventListener('click', function () {
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', function () {
    var st = window.scrollY;
    var dh = document.documentElement.scrollHeight - window.innerHeight;
    if (dh > 0) bar.style.width = (st / dh * 100) + '%';
    btt.classList.toggle('visible', st > 500);
  }, { passive: true });

  /* ── Custom cursor (desktop only) ────────────────── */
  if (window.matchMedia('(pointer: fine)').matches) {
    var dot = document.createElement('div');
    dot.className = 'cursor-dot';
    var ring = document.createElement('div');
    ring.className = 'cursor-ring';
    document.body.append(dot, ring);

    var mx = -100, my = -100, rx = -100, ry = -100;
    var isHover = false;

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top  = my + 'px';
    });

    document.addEventListener('mousedown', function () {
      ring.classList.add('clicking');
    });
    document.addEventListener('mouseup', function () {
      ring.classList.remove('clicking');
    });

    /* lerp ring */
    (function lerpRing() {
      rx += (mx - rx) * 0.11;
      ry += (my - ry) * 0.11;
      ring.style.left = rx + 'px';
      ring.style.top  = ry + 'px';
      requestAnimationFrame(lerpRing);
    })();

    /* hover effect on interactive elements */
    var hoverSel = 'a, button, .card, .role-card, .module-chip, .tech-item, .nav-dropdown-toggle';
    document.querySelectorAll(hoverSel).forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        ring.classList.add('hover');
        dot.style.opacity = '0';
      });
      el.addEventListener('mouseleave', function () {
        ring.classList.remove('hover');
        dot.style.opacity = '1';
      });
    });
  }

  /* ── Navbar scroll ────────────────────────────────── */
  var navbar = document.querySelector('.navbar');
  if (navbar) {
    function onScroll() { navbar.classList.toggle('scrolled', window.scrollY > 30); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── Mobile hamburger ─────────────────────────────── */
  var hamburger = document.querySelector('.nav-hamburger');
  var mobileMenu = document.querySelector('.mobile-menu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () {
      var open = mobileMenu.classList.contains('open');
      mobileMenu.classList.toggle('open', !open);
      hamburger.classList.toggle('open', !open);
      document.body.style.overflow = open ? '' : 'hidden';
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── Accordion ────────────────────────────────────── */
  document.querySelectorAll('.accordion-trigger').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var body = trigger.nextElementSibling;
      var open = trigger.classList.contains('open');
      var parent = trigger.closest('[data-accordion]');
      if (parent) {
        parent.querySelectorAll('.accordion-trigger.open').forEach(function (t) {
          t.classList.remove('open');
          t.nextElementSibling.style.maxHeight = '0px';
        });
      }
      if (!open) {
        trigger.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });

  /* ── Counter animation ────────────────────────────── */
  function animateCounter(el) {
    var target = parseInt(el.dataset.counter, 10);
    var suffix = el.dataset.suffix || '';
    var dur = 1800;
    var start = null;
    function easeOut(t) { return 1 - Math.pow(1 - t, 4); }
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.floor(easeOut(p) * target).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(step);
      else {
        el.textContent = target.toLocaleString() + suffix;
        el.classList.add('counted');
      }
    }
    requestAnimationFrame(step);
  }
  var counterObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { animateCounter(e.target); counterObs.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-counter]').forEach(function (el) { counterObs.observe(el); });

  /* ── Scroll reveal (all classes) ─────────────────── */
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });

  document.querySelectorAll(
    '.reveal, .reveal-l, .reveal-r, .reveal-scale, .flip-up, .clip-reveal, .divider, .line-draw'
  ).forEach(function (el) { revealObs.observe(el); });

  /* ── Particles canvas ─────────────────────────────── */
  var canvas = document.querySelector('.particles-canvas');
  if (canvas) {
    var ctx = canvas.getContext('2d');
    var W, H, particles = [];

    function resizeCanvas() {
      W = canvas.width  = canvas.parentElement.offsetWidth;
      H = canvas.height = canvas.parentElement.offsetHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    /* cursor interaction */
    var pMouse = { x: -9999, y: -9999 };
    canvas.parentElement.addEventListener('mousemove', function (e) {
      var r = canvas.getBoundingClientRect();
      pMouse.x = e.clientX - r.left;
      pMouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener('mouseleave', function () {
      pMouse.x = -9999; pMouse.y = -9999;
    });

    var COUNT = 55;
    for (var i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.4 + 0.4,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        o: Math.random() * 0.5 + 0.2
      });
    }

    function drawParticles() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        /* repel from cursor */
        var dxm = p.x - pMouse.x, dym = p.y - pMouse.y;
        var dm = Math.sqrt(dxm * dxm + dym * dym);
        if (dm < 110 && dm > 0.001) {
          var f = (110 - dm) / 110;
          p.x += (dxm / dm) * f * 1.8;
          p.y += (dym / dm) * f * 1.8;
        }
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(92,165,255,' + p.o + ')';
        ctx.fill();
      });
      /* connect nearby particles */
      for (var a = 0; a < particles.length; a++) {
        for (var b = a + 1; b < particles.length; b++) {
          var dx = particles[a].x - particles[b].x;
          var dy = particles[a].y - particles[b].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 90) {
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(92,165,255,' + (0.08 * (1 - dist / 90)) + ')';
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.stroke();
          }
        }
      }
      /* connect to cursor */
      for (var c = 0; c < particles.length; c++) {
        var dxc = particles[c].x - pMouse.x;
        var dyc = particles[c].y - pMouse.y;
        var dc = Math.sqrt(dxc * dxc + dyc * dyc);
        if (dc < 140) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(252,66,54,' + (0.16 * (1 - dc / 140)) + ')';
          ctx.lineWidth = 0.6;
          ctx.moveTo(particles[c].x, particles[c].y);
          ctx.lineTo(pMouse.x, pMouse.y);
          ctx.stroke();
        }
      }
      requestAnimationFrame(drawParticles);
    }
    drawParticles();
  }

  /* ── 3D card tilt ─────────────────────────────────── */
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card, .glass, .role-card, .hero-stat').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r  = card.getBoundingClientRect();
        var cx = r.left + r.width  / 2;
        var cy = r.top  + r.height / 2;
        var dx = (e.clientX - cx) / (r.width  / 2);
        var dy = (e.clientY - cy) / (r.height / 2);
        var rotX = -dy * 6;
        var rotY =  dx * 6;
        card.style.transform =
          'perspective(800px) rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg) translateY(-4px)';
        card.style.transition = 'transform 0.1s';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transition = 'transform 0.5s cubic-bezier(0.4,0,0.2,1)';
        card.style.transform  = '';
      });
    });

    /* Cursor spotlight glow on cards */
    document.querySelectorAll('.card, .glass, .role-card, .hero-stat, .pricing-card-new, .testimonial-card, .feature-item, .bento-tile').forEach(function (el) {
      el.classList.add('spotlight-host');
      var layer = document.createElement('span');
      layer.className = 'spotlight-layer';
      el.appendChild(layer);
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    /* Magnetic buttons */
    document.querySelectorAll('.magnetic').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r  = btn.getBoundingClientRect();
        var x  = (e.clientX - r.left - r.width  / 2) * 0.22;
        var y  = (e.clientY - r.top  - r.height / 2) * 0.28;
        btn.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        btn.style.transition = 'transform 0.1s';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transition = 'transform 0.5s cubic-bezier(0.4,0,0.2,1)';
        btn.style.transform  = '';
      });
    });
  }

  /* ── Ripple effect ────────────────────────────────── */
  var rippleCSS = document.createElement('style');
  rippleCSS.textContent = '@keyframes ripple{to{transform:scale(3);opacity:0}}';
  document.head.appendChild(rippleCSS);

  document.querySelectorAll('.btn-primary,.btn-ghost,.btn-outline,.btn-wa').forEach(function (btn) {
    btn.style.overflow = 'hidden';
    btn.addEventListener('click', function (e) {
      var r   = btn.getBoundingClientRect();
      var sz  = Math.max(r.width, r.height);
      var rip = document.createElement('span');
      rip.style.cssText =
        'position:absolute;border-radius:50%;pointer-events:none;' +
        'background:' + (/btn-primary|btn-wa/.test(btn.className) ? 'rgba(255,255,255,0.3)' : 'rgba(12,102,204,0.16)') + ';' +
        'width:' + sz + 'px;height:' + sz + 'px;' +
        'left:'  + (e.clientX - r.left - sz / 2) + 'px;' +
        'top:'   + (e.clientY - r.top  - sz / 2) + 'px;' +
        'transform:scale(0);animation:ripple 0.6s ease-out forwards;';
      btn.appendChild(rip);
      setTimeout(function () { rip.remove(); }, 700);
    });
  });

  /* ── GSAP animations ──────────────────────────────── */
  if (typeof gsap !== 'undefined') {
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }
    var hasSplit = typeof SplitText !== 'undefined' && !REDUCED;
    if (hasSplit) gsap.registerPlugin(SplitText);
    /* split only after webfonts load, so line metrics are correct */
    var fontsReady = (document.fonts && document.fonts.load)
      ? Promise.all([
          document.fonts.load('700 1em "Space Grotesk"'),
          document.fonts.load('400 1em Inter')
        ]).then(function () { return document.fonts.ready; }).catch(function () {})
      : Promise.resolve();

    /* Hero entrance */
    var heroLabels  = document.querySelectorAll('.hero-label');
    var heroWords   = document.querySelectorAll('.hero-word');
    var heroSub     = document.querySelectorAll('.hero-sub');
    var heroActions = document.querySelectorAll('.hero-actions');
    var heroVisual  = document.querySelectorAll('.hero-stat, .hero-mockup');

    if (heroWords.length) {
      var heroTitle = document.querySelector('.hero-title');

      gsap.set(heroLabels, { opacity: 0, y: -14 });
      if (hasSplit && heroTitle) gsap.set(heroTitle, { autoAlpha: 0 });
      else gsap.set(heroWords, { opacity: 0, y: 60, skewY: 3 });
      gsap.set(heroSub,     { opacity: 0, y: 20 });
      gsap.set(heroActions, { opacity: 0, y: 20 });
      gsap.set(heroVisual,  { opacity: 0, x: 50, scale: 0.96 });
      var heroDash = document.querySelectorAll('.dash-stage');
      if (heroDash.length) gsap.set(heroDash, { opacity: 0, y: 120 });

      fontsReady.then(function () {
        var heroSplit = null;
        if (hasSplit && heroTitle) {
          heroSplit = new SplitText(heroTitle, { type: 'words,chars', charsClass: 'split-char' });
          gsap.set(heroSplit.chars, { opacity: 0, yPercent: 110, rotateX: -60, transformOrigin: '50% 100%' });
          gsap.set(heroTitle, { autoAlpha: 1 });
        }

        var tl = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: introDelay });
        tl.to(heroLabels, { opacity: 1, y: 0, duration: 0.7 });
        if (heroSplit) {
          tl.to(heroSplit.chars, { opacity: 1, yPercent: 0, rotateX: 0, duration: 0.95, stagger: 0.028 }, '-=0.35');
        } else {
          tl.to(heroWords, { opacity: 1, y: 0, skewY: 0, duration: 0.85, stagger: 0.07 }, '-=0.35');
        }
        tl.to(heroSub,     { opacity: 1, y: 0, duration: 0.7 }, '-=0.45')
          .to(heroActions, { opacity: 1, y: 0, duration: 0.7 }, '-=0.45')
          .to(heroVisual,  { opacity: 1, x: 0, scale: 1, duration: 0.8, stagger: 0.1 }, '-=0.55');
        if (heroDash.length) tl.to(heroDash, { opacity: 1, y: 0, duration: 1.4, ease: 'expo.out' }, '-=0.6');
      });
    }

    /* Inner-page hero headline char reveal */
    var pageHeroTitle = document.querySelector('.page-hero h1');
    if (hasSplit && pageHeroTitle) {
      gsap.set(pageHeroTitle, { autoAlpha: 0 });
      var pageHeroLead = document.querySelector('.page-hero p.lead');
      if (pageHeroLead) gsap.set(pageHeroLead, { opacity: 0, y: 24 });
      fontsReady.then(function () {
        var phSplit = new SplitText(pageHeroTitle, { type: 'words,chars', charsClass: 'split-char' });
        gsap.set(pageHeroTitle, { autoAlpha: 1 });
        gsap.from(phSplit.chars, {
          opacity: 0, yPercent: 100, rotateX: -55,
          transformOrigin: '50% 100%',
          duration: 0.9, stagger: 0.022, ease: 'power4.out',
          delay: introDelay
        });
        if (pageHeroLead) {
          gsap.to(pageHeroLead, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: introDelay + 0.45 });
        }
      });
    }

    if (typeof ScrollTrigger !== 'undefined') {

      /* GSAP owns these elements — strip the CSS reveal classes so the
         IntersectionObserver system doesn't double-hide them (gsap.from
         would otherwise record the hidden state as its end value). */
      document.querySelectorAll(
        '.gsap-reveal, .gsap-card, .stat-num, .feature-item, .role-card, .module-chip, .tech-item, .cta-block, .footer'
      ).forEach(function (el) {
        el.classList.remove(
          'reveal', 'reveal-l', 'reveal-r', 'reveal-scale', 'flip-up', 'clip-reveal',
          'reveal-d1', 'reveal-d2', 'reveal-d3', 'reveal-d4', 'reveal-d5'
        );
      });

      /* Section heading char reveals */
      if (hasSplit) {
        fontsReady.then(function () {
          document.querySelectorAll('.section-head h2, .cta-block h2').forEach(function (h) {
            var sp = new SplitText(h, { type: 'words,chars', charsClass: 'split-char' });
            gsap.from(sp.chars, {
              scrollTrigger: { trigger: h, start: 'top 86%', once: true },
              opacity: 0, yPercent: 80, rotateX: -50,
              transformOrigin: '50% 100%',
              duration: 0.75, stagger: 0.018, ease: 'power3.out',
              onComplete: function () { sp.revert(); }
            });
          });
        });
      }

      /* Scroll-velocity skew on marquees */
      document.querySelectorAll('.marquee-section, .schools-strip').forEach(function (strip) {
        if (REDUCED) return;
        var proxy = { skew: 0 };
        var setter = gsap.quickSetter(strip, 'skewX', 'deg');
        var clampSkew = gsap.utils.clamp(-10, 10);
        ScrollTrigger.create({
          onUpdate: function (self) {
            var skew = clampSkew(self.getVelocity() / -260);
            if (Math.abs(skew) > Math.abs(proxy.skew)) {
              proxy.skew = skew;
              gsap.to(proxy, {
                skew: 0, duration: 0.8, ease: 'power3',
                overwrite: true,
                onUpdate: function () { setter(proxy.skew); }
              });
            }
          }
        });
      });

      /* Hero depth parallax */
      if (document.querySelector('.hero .hero-visual')) {
        gsap.to('.hero .hero-visual', {
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 },
          y: -80, ease: 'none'
        });
      }
      if (document.querySelector('.hero .hero-text')) {
        gsap.to('.hero .hero-text', {
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 },
          y: 70, opacity: 0.3, ease: 'none'
        });
      }

      /* Orb parallax */
      if (document.querySelector('.orb-1')) {
        gsap.to('.orb-1', { scrollTrigger: { trigger: '.hero', scrub: 2 }, y: -120, x:  60 });
        gsap.to('.orb-2', { scrollTrigger: { trigger: '.hero', scrub: 2 }, y:  -70, x: -50 });
        if (document.querySelector('.orb-3')) {
          gsap.to('.orb-3', { scrollTrigger: { trigger: '.hero', scrub: 2 }, y: -90, x: 30 });
        }
      }

      /* Section reveals with stagger */
      document.querySelectorAll('.gsap-reveal').forEach(function (el) {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          opacity: 0, y: 50, duration: 0.9, ease: 'power3.out', clearProps: 'all'
        });
      });

      /* Card groups stagger */
      var cardGroups = {};
      document.querySelectorAll('.gsap-card').forEach(function (el) {
        var key = el.parentElement;
        if (!cardGroups[key]) cardGroups[key] = [];
        cardGroups[key].push(el);
      });
      Object.values(cardGroups).forEach(function (group) {
        group.forEach(function (el, i) {
          gsap.from(el, {
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            opacity: 0, y: 60, scale: 0.95,
            duration: 0.75, ease: 'power3.out', delay: i * 0.1, clearProps: 'all'
          });
        });
      });

      /* Horizontal marquee speed boost on scroll */
      if (document.querySelector('.marquee-track')) {
        ScrollTrigger.create({
          trigger: '.marquee-section',
          onEnter: function () {
            var t = document.querySelector('.marquee-track');
            if (t) t.style.animationDuration = '14s';
          },
          onLeave: function () {
            var t = document.querySelector('.marquee-track');
            if (t) t.style.animationDuration = '22s';
          },
          onEnterBack: function () {
            var t = document.querySelector('.marquee-track');
            if (t) t.style.animationDuration = '14s';
          },
          onLeaveBack: function () {
            var t = document.querySelector('.marquee-track');
            if (t) t.style.animationDuration = '22s';
          }
        });
      }

      /* Stats section number pop */
      document.querySelectorAll('.stat-num').forEach(function (el) {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          scale: 0.7, opacity: 0, duration: 0.5, ease: 'back.out(1.7)', clearProps: 'all'
        });
      });

      /* Feature items slide in */
      document.querySelectorAll('.feature-item').forEach(function (el, i) {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          opacity: 0, x: -30, duration: 0.6, ease: 'power3.out', delay: i * 0.08, clearProps: 'all'
        });
      });

      /* Roles grid bounce in */
      document.querySelectorAll('.role-card').forEach(function (el, i) {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          opacity: 0, y: 30, scale: 0.85,
          duration: 0.55, ease: 'back.out(1.4)', delay: i * 0.05, clearProps: 'all'
        });
      });

      /* Module chips stagger */
      document.querySelectorAll('.module-chip').forEach(function (el, i) {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          opacity: 0, scale: 0.8, duration: 0.4, ease: 'back.out(1.7)', delay: i * 0.04, clearProps: 'all'
        });
      });

      /* Tech items flip in */
      document.querySelectorAll('.tech-item').forEach(function (el, i) {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          opacity: 0, rotationY: 30, duration: 0.5, ease: 'power3.out', delay: i * 0.06, clearProps: 'all'
        });
      });

      /* CTA block dramatic entrance */
      var ctaBlock = document.querySelector('.cta-block');
      if (ctaBlock) {
        gsap.from(ctaBlock, {
          scrollTrigger: { trigger: ctaBlock, start: 'top 82%', once: true },
          opacity: 0, y: 60, scale: 0.97, duration: 0.85, ease: 'power3.out', clearProps: 'all'
        });
      }

      /* Footer subtle slide */
      var footer = document.querySelector('.footer');
      if (footer) {
        gsap.from(footer, {
          scrollTrigger: { trigger: footer, start: 'top 95%', once: true },
          opacity: 0, y: 30, duration: 0.7, ease: 'power3.out', clearProps: 'all'
        });
      }
    }

  } else {
    /* Fallback — show everything if GSAP fails */
    setTimeout(function () {
      document.querySelectorAll(
        '.hero-label,.hero-word,.hero-sub,.hero-actions,.hero-stat,.hero-mockup'
      ).forEach(function (el) {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    }, 400);
  }

  /* ── Active nav link ──────────────────────────────── */
  /* compare resolved paths without ".html" / "index", so clean URLs
     (/brochure), relative links (blog's "index.html") and section
     pages (/blog/some-article → Blog) all match */
  function normPath(p) {
    return p.replace(/\.html$/, '').replace(/\/index$/, '').replace(/\/$/, '') || '/';
  }
  var path = normPath(window.location.pathname);
  document.querySelectorAll('.nav-link[href]').forEach(function (a) {
    a.classList.remove('active');
    if (a.host !== window.location.host) return;
    var href = normPath(a.pathname);
    if (href === path || (href !== '/' && path.indexOf(href + '/') === 0)) {
      a.classList.add('active');
    }
  });

  /* ── Text scramble on hover (headings with data-scramble) ── */
  document.querySelectorAll('[data-scramble]').forEach(function (el) {
    var original = el.textContent;
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&';
    var frame, iter;
    el.addEventListener('mouseenter', function () {
      clearInterval(frame);
      iter = 0;
      frame = setInterval(function () {
        el.textContent = original.split('').map(function (ch, i) {
          if (i < iter) return original[i];
          if (ch === ' ') return ' ';
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('');
        iter += 0.4;
        if (iter >= original.length) {
          el.textContent = original;
          clearInterval(frame);
        }
      }, 30);
    });
  });

  /* ── Smooth page-load fade-in (skipped when preloader runs) ──
     Fades <body>, not <html> — the html element keeps its dark
     background so navigation never flashes white. */
  if (!preActive) {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.35s ease';
    var revealPage = function () { document.body.style.opacity = '1'; };
    if (document.readyState === 'complete') {
      revealPage();
    } else {
      window.addEventListener('load', revealPage);
      setTimeout(revealPage, 900); /* never hold a blank page on slow assets */
    }
  }


  /* ── Sticky CTA bar ──────────────────────────────── */
  (function(){
    var bar = document.querySelector('.sticky-cta');
    if(!bar) return;
    /* once closed, stay closed on every page for 7 days */
    var KEY = 'sticky-cta-closed', WEEK = 7 * 24 * 60 * 60 * 1000;
    var closed = false;
    try { closed = Date.now() - parseInt(localStorage.getItem(KEY) || '0', 10) < WEEK; } catch(e){}
    if(closed){ bar.remove(); return; }
    var closeBtn = bar.querySelector('.sticky-cta-close');
    if(closeBtn) closeBtn.addEventListener('click', function(){
      bar.classList.remove('show');
      document.body.classList.remove('has-sticky');
      closed = true;
      try { localStorage.setItem(KEY, String(Date.now())); } catch(e){}
    });
    /* never cover content that needs the bottom of the screen (e.g. the brochure viewer) */
    var blockers = 0;
    var avoid = document.querySelectorAll('[data-no-sticky-cta]');
    if(avoid.length && 'IntersectionObserver' in window){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if(en.isIntersecting !== !!en.target._nscIn){ en.target._nscIn = en.isIntersecting; blockers += en.isIntersecting ? 1 : -1; }
        });
        update();
      });
      avoid.forEach(function(el){ io.observe(el); });
    }
    window.addEventListener('scroll', update, {passive:true});
    function update(){
      if(closed) return;
      var scrollY = window.scrollY;
      var docH = document.documentElement.scrollHeight;
      var winH = window.innerHeight;
      var nearBottom = scrollY + winH > docH - 300;
      var show = scrollY > 400 && !nearBottom && blockers === 0;
      bar.classList.toggle('show', show);
      if (show) document.body.style.setProperty('--sticky-h', bar.offsetHeight + 'px');
      document.body.classList.toggle('has-sticky', show); /* lifts the chat + back-to-top buttons */
    }
  })();

  /* ── Page transition (fade-out on navigate) ──────── */
  (function(){
    document.addEventListener('click', function(e){
      var link = e.target.closest('a[href]');
      if(!link) return;
      var href = link.getAttribute('href');
      if(!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel') || href.startsWith('https') || link.target === '_blank') return;
      /* downloads and files don't leave the page — never fade for them */
      if(link.hasAttribute('download') || /\.(pdf|zip|jpe?g|png|webp)(\?|#|$)/i.test(href)) return;
      if(e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return; /* new tab / window */
      e.preventDefault();
      document.documentElement.classList.add('page-transition-out');
      setTimeout(function(){ window.location.href = href; }, 260);
    });
    /* Back/forward cache restores the page mid-fade — undo it */
    window.addEventListener('pageshow', function(e){
      if(e.persisted) document.documentElement.classList.remove('page-transition-out');
    });
  })();

  /* ── Help assistant (scripted answers + WhatsApp hand-off) ── */
  (function () {
    if (document.querySelector('.ta-launch')) return;
    var WA = 'https://wa.me/918660234312';
    var PHONE = '+91 86602 34312';
    var EMAIL = 'contactus@trivarta.in';
    function wa(text) { return WA + '?text=' + encodeURIComponent(text); }

    /* answers — kept in step with the site's own pages */
    var L = {
      demo:    { href: 'https://erp.trivarta.in/', label: 'Try the live ERP demo', icon: 'fa-play-circle', ext: true },
      book:    { href: '/contact.html', label: 'Book a free demo', icon: 'fa-calendar-check' },
      erp:     { href: '/school-erp.html', label: 'School ERP features', icon: 'fa-graduation-cap' },
      pricing: { href: '/index.html#savings', label: 'Savings calculator', icon: 'fa-calculator' },
      brochure:{ href: '/brochure.html', label: 'Read the brochure', icon: 'fa-book-open' },
      panel:   { href: '/smart-panel.html', label: 'Smart Panel', icon: 'fa-chalkboard' },
      syl:     { href: '/syllabus-content.html', label: 'Syllabus Content', icon: 'fa-book' },
      contact: { href: '/contact.html', label: 'Contact page', icon: 'fa-envelope' },
      call:    { href: 'tel:+918660234312', label: 'Call us', icon: 'fa-phone' }
    };
    var INTENTS = [
      { k: /\b(hi|hello|hey|namaste|namaskara|good (morning|afternoon|evening))\b/i,
        a: 'Hello! 👋 How can I help you today? You can ask about the School ERP, pricing, a demo, or our apps and websites.' },
      { k: /\b(price|pricing|costs?|charges?|plans?|quote|how much|rates?|budget|afford)\b/i,
        a: 'Our plans are priced <b>per school, per year</b>, based on student count and the modules you need:<ul><li><b>Starter</b> — up to 500 students</li><li><b>Growth</b> — up to 2,000 students, all 30+ modules</li><li><b>Enterprise</b> — unlimited students, Smart Panel and custom features</li></ul>Tell us about your school and we\'ll send an exact quote.',
        l: ['book', 'wa:Hi Trivarta, I would like a price quote for the School ERP.'] },
      { k: /\b(demo|trial|try|test drive|see it|show me)\b/i,
        a: 'You can explore the <b>live ERP demo</b> right now, or book a <b>free 30-minute guided demo</b> with our team.',
        l: ['demo', 'book'] },
      { k: /\b(erp|modules?|features?|what can|attendance|fees?|exams?|report cards?|payroll|timetable|library|hostel|admissions?|face|biometric|marks)\b/i,
        a: 'The Trivarta School ERP has <b>30+ modules</b>, including:<ul><li>Admissions, attendance (face &amp; biometric) and timetable</li><li>Fees with online payment, receipts and reminders</li><li>Exams, report cards and online MCQ tests</li><li>Payroll, staff leave, library, hostel and inventory</li><li>Live GPS bus tracking and WhatsApp alerts</li></ul>',
        l: ['erp', 'demo'] },
      { k: /\b(bus|buses|gps|transport|track(ing)?|van|drivers?)\b/i,
        a: 'Parents can see the school bus <b>live on the map</b> in the app, and get alerts when it\'s close to their stop or reaches school.',
        l: ['erp'] },
      { k: /\b(apps?|android|ios|iphone|play ?store|mobile)\b/i,
        a: 'Yes — parents and teachers get the <b>Schools 1 app</b> on Android and iOS: attendance, homework, results, fee payments, bus tracking and notices. We can also publish an app with <b>your school\'s own name and logo</b>. We build custom mobile apps for businesses too.',
        l: ['erp', 'book'] },
      { k: /\b(whatsapp|sms|notifications?|alerts?|circulars?)\b/i,
        a: 'The ERP sends <b>automatic WhatsApp updates</b> to parents: daily reports, absence alerts, fee receipts and reminders, and circulars.',
        l: ['erp'] },
      { k: /\b(setup|set up|onboard\w*|how long|migrat\w*|training|implement\w*|go live)\b/i,
        a: 'Most schools are <b>fully onboarded in 3–5 working days</b>. Our team handles data migration, staff training and configuration — no technical knowledge needed.',
        l: ['book'] },
      { k: /\b(secur\w*|safe\w*|privacy|data|backups?|encrypt\w*)\b/i,
        a: 'All data is <b>encrypted in transit and at rest</b> on secure cloud servers, with role-based access so only authorised staff see sensitive records. We never sell or share student data.' },
      { k: /\b(support|help ?desk|problems?|issues?|complain\w*|timings?|working hours)\b/i,
        a: 'Every school gets a <b>dedicated account manager</b>, plus support on WhatsApp and phone, <b>Mon–Sat, 9 AM–7 PM IST</b>. Training and product updates are included.',
        l: ['wa:Hi Trivarta, I need support.', 'call'] },
      { k: /\b(smart ?panels?|panels?|smart ?boards?|interactive|smart ?class\w*)\b/i,
        a: 'The <b>Trivarta Smart Panel</b> is a 4K interactive flat panel for classrooms — 40-point touch, dual OS and a built-in K-12 content library.',
        l: ['panel', 'book'] },
      { k: /\b(syllabus|content|videos?|cbse|icse|state boards?|curriculum|lessons?|ncert)\b/i,
        a: 'Our <b>Syllabus Content</b> covers CBSE, ICSE and major State Boards for Classes 1–12: 90,000+ animated videos, 350,000+ recorded lectures and 17 million+ practice questions, aligned to NEP 2020.',
        l: ['syl'] },
      { k: /\b(websites?|web ?sites?|web apps?|web application\w*|software|custom|develop\w*|build)\b/i,
        a: 'Besides schools, we build <b>websites, web applications and mobile apps</b> for businesses — from admin panels to full SaaS platforms, using Laravel, Vue, React and React Native.',
        l: ['wa:Hi Trivarta, I would like to discuss a website / app project.', 'contact'] },
      { k: /\b(brochure|pdf|catalogue?|download)\b/i,
        a: 'You can flip through our brochure right here on the site.',
        l: ['brochure'] },
      { k: /\b(contact|phone|call|number|e-?mail|address|where|location|office|visit)\b/i,
        a: 'You can reach us at:<ul><li>📞 <a href="tel:+918660234312">' + PHONE + '</a></li><li>✉️ <a href="mailto:' + EMAIL + '">' + EMAIL + '</a></li><li>📍 D.R.M Hospital Building, KSRTC Depot Road, Chitradurga 577501</li></ul>',
        l: ['wa:Hi Trivarta!', 'contact'] },
      { k: /\b(savings?|roi|save time|calculat\w*)\b/i,
        a: 'Try our <b>savings calculator</b> — set your number of students and staff to see an estimate of the hours saved each year.',
        l: ['pricing'] },
      { k: /\b(schools?|clients?|who uses?|customers?|trust\w*)\b/i,
        a: '<b>55+ schools</b> across Karnataka use Trivarta, managing over 24,000 students — including schools in Chitradurga, Davangere, Pavagada and Vijayapura.',
        l: ['demo', 'book'] },
      { k: /\b(thanks?|ok(ay)?|great|cool|nice|super)\b/i,
        a: 'You\'re welcome! 😊 Anything else I can help with?' }
    ];
    var QUICK = ['Pricing', 'ERP features', 'Book a demo', 'Parent app', 'Setup time', 'Support', 'Contact'];

    var root = document.createElement('div');
    root.className = 'ta';
    root.innerHTML =
      '<button class="ta-launch" type="button" aria-label="Open chat" aria-expanded="false" aria-controls="taPanel">' +
        '<i class="fas fa-comment-dots ta-ic ta-ic-chat"></i><i class="fas fa-times ta-ic ta-ic-close"></i>' +
        '<span class="ta-badge" hidden>1</span>' +
      '</button>' +
      '<div class="ta-teaser" role="status"><button type="button" aria-label="Dismiss">&times;</button>Hi! 👋 Have a question about Trivarta? I can help.</div>' +
      '<section class="ta-panel" id="taPanel" role="dialog" aria-label="Trivarta assistant" aria-modal="false">' +
        '<header class="ta-head"><div class="ta-av">T</div><div><b>Trivarta Assistant</b><span>Instant answers · team on WhatsApp</span></div>' +
          '<button class="ta-x" type="button" aria-label="Close chat">&times;</button></header>' +
        '<div class="ta-body" data-lenis-prevent aria-live="polite"></div>' +
        '<div class="ta-quick" data-lenis-prevent></div>' +
        '<form class="ta-form" autocomplete="off"><input type="text" maxlength="300" placeholder="Type your question…" aria-label="Your question"/>' +
          '<button type="submit" aria-label="Send"><i class="fas fa-paper-plane"></i></button></form>' +
        '<div class="ta-foot">Automated answers · <a href="' + WA + '" target="_blank" rel="noopener">chat with a person on WhatsApp</a></div>' +
      '</section>';
    document.body.appendChild(root);

    var launch = root.querySelector('.ta-launch');
    var badge = root.querySelector('.ta-badge');
    var teaser = root.querySelector('.ta-teaser');
    var panel = root.querySelector('.ta-panel');
    var body = root.querySelector('.ta-body');
    var quick = root.querySelector('.ta-quick');
    var form = root.querySelector('.ta-form');
    var input = form.querySelector('input');
    var started = false, busy = false, queue = [];

    var seen = false;
    try { seen = localStorage.getItem('ta-seen') === '1'; } catch (e) {}
    if (!seen) badge.hidden = false;

    QUICK.forEach(function (q) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ta-q'; b.textContent = q;
      b.addEventListener('click', function () { ask(q); });
      quick.appendChild(b);
    });

    function scrollDown() { body.scrollTop = body.scrollHeight; }
    function esc(s) { return s.replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function addMsg(html, who) {
      var m = document.createElement('div');
      m.className = 'ta-msg ' + who;
      m.innerHTML = html;
      body.appendChild(m);
      scrollDown();
    }
    function addLinks(keys, question) {
      if (!keys || !keys.length) return;
      var wrap = document.createElement('div');
      wrap.className = 'ta-links';
      keys.forEach(function (k) {
        var a = document.createElement('a');
        if (k.indexOf('wa:') === 0) {
          a.href = wa(k.slice(3)); a.className = 'ta-link wa'; a.target = '_blank'; a.rel = 'noopener';
          a.innerHTML = '<i class="fab fa-whatsapp"></i>Chat on WhatsApp';
        } else if (k === 'wa-q') {
          a.href = wa('Hi Trivarta, ' + question); a.className = 'ta-link wa'; a.target = '_blank'; a.rel = 'noopener';
          a.innerHTML = '<i class="fab fa-whatsapp"></i>Ask our team on WhatsApp';
        } else {
          var d = L[k]; if (!d) return;
          a.href = d.href; a.className = 'ta-link';
          if (d.ext) { a.target = '_blank'; a.rel = 'noopener'; }
          a.innerHTML = '<i class="fas ' + d.icon + '"></i>' + d.label;
        }
        wrap.appendChild(a);
      });
      body.appendChild(wrap);
      scrollDown();
    }
    function reply(html, links, question) {
      busy = true;
      var t = document.createElement('div');
      t.className = 'ta-typing';
      t.innerHTML = '<i></i><i></i><i></i>';
      body.appendChild(t); scrollDown();
      setTimeout(function () {
        t.remove();
        addMsg(html, 'bot');
        addLinks(links, question);
        busy = false;
        if (queue.length) ask(queue.shift());
      }, REDUCED ? 0 : 550 + Math.min(html.length, 400));
    }
    function answer(q) {
      var text = q.toLowerCase();
      if (/^book a demo$/i.test(q)) return INTENTS[2];
      if (/^parent app$/i.test(q)) return INTENTS[5];
      for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i].k.test(text)) return INTENTS[i];
      return null;
    }
    function ask(q) {
      q = q.trim();
      if (!q) return;
      if (busy) { queue.push(q); return; }
      addMsg(esc(q), 'me');
      var hit = answer(q);
      if (hit) reply(hit.a, hit.l, q);
      else reply('I\'m not sure about that one — but our team can answer on WhatsApp, usually within minutes during working hours.', ['wa-q', 'call'], q);
    }

    function open() {
      document.documentElement.classList.add('ta-open');
      launch.setAttribute('aria-expanded', 'true');
      launch.setAttribute('aria-label', 'Close chat');
      teaser.classList.remove('show');
      badge.hidden = true;
      try { localStorage.setItem('ta-seen', '1'); sessionStorage.setItem('ta-teased', '1'); } catch (e) {}
      if (!started) {
        started = true;
        addMsg('Hi there! 👋 I\'m the Trivarta assistant.', 'bot');
        reply('Ask me anything about our <b>School ERP</b>, <b>Smart Panel</b>, <b>Syllabus Content</b> or <b>app &amp; website development</b> — or tap a topic below.', ['demo', 'wa:Hi Trivarta!']);
      }
      if (window.matchMedia('(pointer: fine)').matches) setTimeout(function () { input.focus(); }, 350);
    }
    function close() {
      document.documentElement.classList.remove('ta-open');
      launch.setAttribute('aria-expanded', 'false');
      launch.setAttribute('aria-label', 'Open chat');
    }
    function isOpen() { return document.documentElement.classList.contains('ta-open'); }

    launch.addEventListener('click', function () { isOpen() ? close() : open(); });
    root.querySelector('.ta-x').addEventListener('click', function () { close(); launch.focus(); });
    teaser.addEventListener('click', function (e) {
      if (e.target.tagName === 'BUTTON') {
        teaser.classList.remove('show');
        try { sessionStorage.setItem('ta-teased', '1'); } catch (err) {}
        return;
      }
      open();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; ask(v); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { close(); launch.focus(); } });

    /* a gentle nudge, once per visit */
    var teased = false;
    try { teased = sessionStorage.getItem('ta-teased') === '1'; } catch (e) {}
    if (!teased) {
      setTimeout(function () {
        if (isOpen()) return;
        teaser.classList.add('show');
        try { sessionStorage.setItem('ta-teased', '1'); } catch (e) {}
        setTimeout(function () { teaser.classList.remove('show'); }, 9000);
      }, 14000);
    }
  })();

  /* ── GA4 — loaded only after consent ────────────── */
  function loadGA4() {
    if (window._ga4Loaded) return;
    window._ga4Loaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-9FMW17QRMZ';
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date());
    gtag('config', 'G-9FMW17QRMZ');
  }

  /* ── Cookie consent (GDPR) ───────────────────────── */
  (function(){
    var stored = localStorage.getItem('cookie-consent');
    if (stored === 'accepted') { loadGA4(); return; }
    if (stored === 'declined') return;
    var bar = document.createElement('div');
    bar.className = 'cookie-bar';
    bar.id = 'cookie-bar';
    bar.innerHTML = '<p>We use cookies to improve your experience. By continuing, you agree to our <a href="privacy-policy.html">Privacy Policy</a>.</p><div class="cookie-bar-btns"><button class="btn btn-primary btn-sm" id="cookie-accept">Accept All</button><button class="btn btn-ghost btn-sm" id="cookie-decline">Decline</button></div>';
    document.body.appendChild(bar);
    setTimeout(function(){ bar.classList.add('show'); }, 1200);
    function dismiss(val){
      localStorage.setItem('cookie-consent', val);
      if (val === 'accepted') loadGA4();
      bar.classList.remove('show');
      setTimeout(function(){ bar.remove(); }, 400);
    }
    document.getElementById('cookie-accept').addEventListener('click', function(){ dismiss('accepted'); });
    document.getElementById('cookie-decline').addEventListener('click', function(){ dismiss('declined'); });
  })();
}());
