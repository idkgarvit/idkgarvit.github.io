/* ═══════════════════════════════════════════════════════════
   ORBIT — FIELD FILES
   opener, reading progress, contents spy, reveals
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var d = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* tell the head-safety timer that we booted */
  d.classList.add('rv-ready');

  /* ── the jacket ─────────────────────────────────────────── */
  var opener = document.getElementById('opener');
  var page = document.getElementById('page');
  var head = document.querySelector('.site-head');
  var intro = d.classList.contains('intro') && opener;

  function closeOpener() {
    if (!opener) return;
    opener.classList.add('is-done');
    opener.setAttribute('aria-hidden', 'true');
    d.classList.remove('intro', 'intro-done');
    document.body.style.overflow = '';
    if (page) page.inert = false;
    if (head) head.inert = false;
    if (opener.parentNode) opener.parentNode.removeChild(opener);
    opener = null;
    var t = document.getElementById('case-title');
    if (t) {
      try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); }
    }
  }

  function playOpener() {
    if (!intro) return;

    try { sessionStorage.setItem('orbit-case-01', '1'); } catch (e) {}

    var timers = [];
    var done = false;
    var skipBtn = document.getElementById('skip-intro');
    var cover = document.getElementById('cover');

    document.body.style.overflow = 'hidden';
    if (page) page.inert = true;
    if (head) head.inert = true;
    try { opener.focus({ preventScroll: true }); } catch (e) {}

    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }

    function finish(instant) {
      if (done) return;
      done = true;
      timers.forEach(clearTimeout);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('wheel', onSkip);
      document.removeEventListener('touchstart', onSkip);
      if (skipBtn) skipBtn.removeEventListener('click', onSkip);

      if (instant) {
        closeOpener();
        return;
      }
      d.classList.add('intro-done');
      opener.classList.add('is-open');
      at(120, function () {
        if (!opener) return;
        opener.classList.add('is-gone');
        at(480, closeOpener);
      });
    }

    function onKey(e) {
      if (e.key === 'Tab') return; /* let keyboard users reach the skip button */
      finish(false);
    }
    function onSkip() { finish(false); }

    /* the sequence */
    at(900, function () { if (opener) opener.classList.add('is-unlacing'); });
    at(1500, function () { if (opener) opener.classList.add('is-open'); });
    at(2500, function () {
      if (!opener) return;
      opener.classList.add('is-gone');
    });
    at(3000, function () { d.classList.add('intro-done'); });
    at(3600, closeOpener);

    document.addEventListener('keydown', onKey);
    document.addEventListener('wheel', onSkip, { passive: true });
    document.addEventListener('touchstart', onSkip, { passive: true });
    if (skipBtn) skipBtn.addEventListener('click', function (e) { e.stopPropagation(); finish(false); });
    if (cover) cover.addEventListener('click', onSkip);

    /* belt and braces: if the animation never ends, end it */
    at(5200, closeOpener);
  }

  if (reduced) {
    d.classList.remove('intro');
    if (opener && opener.parentNode) opener.parentNode.removeChild(opener);
    opener = null;
  } else {
    playOpener();
  }

  /* ── reading progress ───────────────────────────────────── */
  var bar = document.querySelector('.read-bar');
  var heads = Array.prototype.slice.call(document.querySelectorAll('.case h2[id]'));
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('[data-toc]'));
  var ticking = false;

  function paint() {
    ticking = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var y = window.scrollY || window.pageYOffset;
    var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';

    if (!heads.length) return;
    var line = window.innerHeight * 0.34;
    var current = heads[0].id;
    for (var i = 0; i < heads.length; i++) {
      if (heads[i].getBoundingClientRect().top <= line) current = heads[i].id;
    }
    for (var j = 0; j < tocLinks.length; j++) {
      var on = tocLinks[j].getAttribute('data-toc') === current;
      tocLinks[j].classList.toggle('active', on);
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(paint);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  paint();

  /* ── reveals ────────────────────────────────────────────── */
  var rv = Array.prototype.slice.call(document.querySelectorAll('.rv'));
  if (reduced || !('IntersectionObserver' in window)) {
    rv.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  }
})();
