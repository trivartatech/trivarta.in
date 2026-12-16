/* ============================================================
   TRIVARTA TECH — Digital brochure flipbook
   Page-turn physics by StPageFlip (assets/js/vendor, MIT):
   soft paper pages that bend along a fold line following the
   cursor/finger, stiff hard covers, live curl shadows.
   This file adds the book framing (cover centring, page-edge
   stacks) and the viewer UI around it.
   ============================================================ */
(function () {
  'use strict';

  var host = document.getElementById('book');
  if (!host) return;

  var TOTAL = 8;
  var BASE = 'assets/brochure/pages/';
  var TITLES = [
    'Cover', 'About Trivarta Tech', 'The Platform', 'Modules',
    'Mobile App', 'More Products', 'Our Schools', 'Back Cover'
  ];
  var ALTS = [].map.call(host.querySelectorAll('.bk-page img'), function (im) { return im.alt; });
  var SPREADS = [[1], [2, 3], [4, 5], [6, 7], [8]]; /* landscape, covers shown alone */
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* No engine (blocked script / very old browser): show every page stacked */
  if (typeof St === 'undefined' || !St.PageFlip) {
    document.documentElement.classList.remove('js');
    host.classList.remove('at-cover');
    host.classList.add('no-flip');
    return;
  }

  var flipbook = document.getElementById('flipbook');
  var prevBtn  = document.getElementById('flipPrev');
  var nextBtn  = document.getElementById('flipNext');
  var labelEl  = document.getElementById('flipLabel');
  var countEl  = document.getElementById('flipCount');
  var progEl   = document.getElementById('flipProgress');
  var thumbsEl = document.getElementById('flipThumbs');
  var zoomBtn  = document.getElementById('flipZoom');
  var fullBtn  = document.getElementById('flipFull');

  function src(n) { return BASE + 'page-' + n + '.webp'; }

  /* deep link: #page-5 */
  var startPage = 0;
  var m = /^#page-(\d+)$/.exec(window.location.hash);
  if (m) startPage = Math.max(0, Math.min(TOTAL - 1, parseInt(m[1], 10) - 1));

  /* ── Engine ─────────────────────────────────────────── */
  var pf = new St.PageFlip(host, {
    width: 620,            /* A4 page ratio (1240 × 1754) */
    height: 877,
    size: 'stretch',
    minWidth: 280,         /* < 560px wide → single-page (portrait) mode */
    maxWidth: 1240,
    minHeight: 396,
    maxHeight: 1754,
    autoSize: true,
    showCover: true,       /* covers open alone, like a real brochure */
    usePortrait: true,
    startPage: startPage,
    drawShadow: true,
    maxShadowOpacity: 0.55,
    flippingTime: REDUCED ? 350 : 1100,
    showPageCorners: true, /* corner peels when you hover it */
    mobileScrollSupport: true,
    swipeDistance: 30,
    disableFlipByClick: false,
    useMouseEvents: true
  });
  pf.loadFromHTML(host.querySelectorAll('.bk-page'));

  function idx() { return pf.getCurrentPageIndex(); }
  function landscape() { return pf.getOrientation() === 'landscape'; }
  function spreadIndex(i) { return i <= 0 ? 0 : (i >= TOTAL - 1 ? SPREADS.length - 1 : Math.ceil(i / 2)); }
  function pagesShown() { return landscape() ? SPREADS[spreadIndex(idx())] : [idx() + 1]; }

  /* ── Book framing ───────────────────────────────────── */
  /* Centre the closed book: the cover sits on the right half of the
     spread and the back cover on the left, so slide the whole book by
     a quarter. Pointer maths in the engine reads live positions, so
     dragging keeps working while it is shifted. */
  function syncShift() {
    var i = idx(), land = landscape();
    host.classList.toggle('at-cover', land && i === 0);
    host.classList.toggle('at-back', land && i === TOTAL - 1);
  }
  /* Paper-edge stacks: thicker on the side holding more pages */
  function syncStacks() {
    var shown = pagesShown();
    var left = shown[0] - 1, right = TOTAL - shown[shown.length - 1];
    if (!landscape()) left = 0;
    host.style.setProperty('--stack-l', Math.min(left, 7) * 1.1 + 'px');
    host.style.setProperty('--stack-r', Math.min(right, 7) * 1.1 + 'px');
  }

  /* ── Thumbnails ─────────────────────────────────────── */
  var thumbs = [];
  for (var t = 1; t <= TOTAL; t++) {
    var b = document.createElement('button');
    b.className = 'flip-thumb';
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', 'Go to page ' + t + ': ' + TITLES[t - 1]);
    b.dataset.page = t;
    b.innerHTML = '<img src="' + BASE + 'page-' + t + '-thumb.webp" alt="" loading="lazy" width="360" height="509"/><span class="n">' + t + '</span>';
    thumbsEl.appendChild(b);
    thumbs.push(b);
  }
  thumbsEl.addEventListener('click', function (e) {
    var b = e.target.closest('.flip-thumb');
    if (b) goTo(parseInt(b.dataset.page, 10));
  });

  /* ── UI state ───────────────────────────────────────── */
  function syncUI() {
    var shown = pagesShown();
    var first = shown[0], last = shown[shown.length - 1];

    labelEl.textContent = shown.map(function (n) { return TITLES[n - 1]; }).join(' · ');
    countEl.textContent = (shown.length > 1 ? 'Pages ' + first + '–' + last : 'Page ' + first) + ' of ' + TOTAL;
    progEl.style.width = (last / TOTAL * 100) + '%';
    prevBtn.disabled = first <= 1;
    nextBtn.disabled = last >= TOTAL;

    thumbs.forEach(function (b, i) {
      var on = shown.indexOf(i + 1) !== -1;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var active = thumbs[first - 1];
    if (active && thumbsEl.scrollWidth > thumbsEl.clientWidth) {
      thumbsEl.scrollTo({ left: active.offsetLeft - thumbsEl.clientWidth / 2 + active.offsetWidth / 2, behavior: 'smooth' });
    }
    if (history.replaceState) {
      history.replaceState(null, '', first === 1 ? location.pathname + location.search : '#page-' + first);
    }
    syncStacks();
  }

  /* ── Engine events ──────────────────────────────────── */
  pf.on('flip', function () { syncUI(); syncShift(); });
  pf.on('changeOrientation', function () { syncUI(); syncShift(); });
  pf.on('changeState', function (e) {
    host.classList.toggle('is-turning', e.data === 'flipping' || e.data === 'user_fold');
    /* opening the front cover / closing from the back: re-centre as the
       page starts its turn (not while the reader is still dragging) */
    if (e.data === 'flipping') {
      host.classList.remove('at-cover', 'at-back');
    } else if (e.data === 'read') {
      syncShift(); /* a released drag that falls back to the cover */
    }
  });

  /* ── Navigation ─────────────────────────────────────── */
  function next() { pf.flipNext('bottom'); }
  function prev() { pf.flipPrev('bottom'); }
  function goTo(n) {
    n = Math.max(1, Math.min(TOTAL, n | 0));
    if (pagesShown().indexOf(n) !== -1) return;
    if (REDUCED) { pf.turnToPage(n - 1); syncUI(); syncShift(); }
    else pf.flip(n - 1, 'bottom');
  }

  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);

  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    if (!reader.hidden) {
      if (e.key === 'Escape') closeReader();
      else if (e.key === 'ArrowRight') readerStep(1);
      else if (e.key === 'ArrowLeft') readerStep(-1);
      return;
    }
    if (e.key === 'ArrowRight') { next(); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { prev(); e.preventDefault(); }
    else if (e.key === 'Home') { goTo(1); e.preventDefault(); }
    else if (e.key === 'End') { goTo(TOTAL); e.preventDefault(); }
  });

  /* ── Full screen ────────────────────────────────────── */
  var fsEnabled = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  if (!fsEnabled) {
    fullBtn.style.display = 'none';
  } else {
    fullBtn.addEventListener('click', function () {
      var inFs = document.fullscreenElement || document.webkitFullscreenElement;
      if (inFs) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (flipbook.requestFullscreen || flipbook.webkitRequestFullscreen).call(flipbook);
    });
    var onFs = function () {
      var inFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
      fullBtn.innerHTML = inFs ? '<i class="fas fa-compress"></i>' : '<i class="fas fa-expand"></i>';
      fullBtn.setAttribute('aria-label', inFs ? 'Exit full screen' : 'Full screen');
      setTimeout(function () { pf.update(); syncUI(); syncShift(); }, 80);
      if (inFs) flipbook.focus();
    };
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('webkitfullscreenchange', onFs);
  }

  /* ── Reading mode (full-size page) ──────────────────── */
  var reader       = document.getElementById('reader');
  var readerImg    = document.getElementById('readerImg');
  var readerTitle  = document.getElementById('readerTitle');
  var readerScroll = document.getElementById('readerScroll');
  var readerPage   = 1;
  var lastFocus    = null;

  function showReaderPage(n) {
    readerPage = n;
    readerImg.src = src(n);
    readerImg.alt = ALTS[n - 1] || '';
    readerTitle.textContent = TITLES[n - 1] + ' — page ' + n + ' of ' + TOTAL;
    readerScroll.scrollTop = 0;
    document.getElementById('readerPrev').disabled = n <= 1;
    document.getElementById('readerNext').disabled = n >= TOTAL;
  }
  function openReader(n) {
    lastFocus = document.activeElement;
    showReaderPage(n);
    reader.hidden = false;
    document.documentElement.classList.add('reader-open');
    if (window.trvLenis) window.trvLenis.stop();
    document.getElementById('readerClose').focus();
  }
  function closeReader() {
    reader.hidden = true;
    document.documentElement.classList.remove('reader-open');
    if (window.trvLenis) window.trvLenis.start();
    if (pagesShown().indexOf(readerPage) === -1) {
      pf.turnToPage(readerPage - 1);
      syncUI(); syncShift();
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function readerStep(d) {
    var n = readerPage + d;
    if (n >= 1 && n <= TOTAL) showReaderPage(n);
  }
  zoomBtn.addEventListener('click', function () { openReader(pagesShown()[0]); });
  document.getElementById('readerClose').addEventListener('click', closeReader);
  document.getElementById('readerPrev').addEventListener('click', function () { readerStep(-1); });
  document.getElementById('readerNext').addEventListener('click', function () { readerStep(1); });
  readerScroll.addEventListener('click', function (e) { if (e.target === readerScroll) closeReader(); });

  /* ── "What's in the brochure" cards ─────────────────── */
  document.querySelectorAll('[data-goto]').forEach(function (card) {
    card.addEventListener('click', function () {
      var n = parseInt(card.dataset.goto, 10);
      var target = document.getElementById('viewer');
      if (window.trvLenis) window.trvLenis.scrollTo(target, { offset: -90 });
      else target.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
      setTimeout(function () { goTo(n); }, REDUCED ? 0 : 650);
    });
  });

  /* ── Start ──────────────────────────────────────────── */
  host.classList.add('is-ready');
  syncUI();
  syncShift();
}());
