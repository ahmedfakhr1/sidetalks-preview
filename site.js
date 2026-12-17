(function () {
  var d = document.documentElement, c = d.classList, KEY = 'sidetalks-intro';

  /* first visit: the plum veil with the logo and its loading line; later visits: a plain plum cover until the hero is ready */
  (function () {
    if (!c.contains('veil') && !c.contains('hold')) return;
    var first = c.contains('veil'), MIN = first ? 1200 : 0, CAP = first ? 2500 : 3000;
    var line = document.querySelector('.veil-line i'), done = false, jobs = [], got = 0;
    function step() { got++; if (line) line.style.transform = 'scaleX(' + Math.min(1, got / jobs.length) + ')'; }
    function img(i) {
      if (!i) return Promise.resolve();
      var p = i.complete && i.naturalWidth ? Promise.resolve() : new Promise(function (r) { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); });
      return p.then(function () { return i.decode ? i.decode().catch(function () {}) : 0; });
    }
    jobs.push(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve());
    jobs.push(img(document.querySelector('.hero-ph img')));
    jobs.push(img(document.querySelector('.hero-logo')));
    if (first) jobs.push(img(document.querySelector('.veil-logo')));
    jobs.forEach(function (j) { j.then(step, step); });
    function lift() {
      if (done) return; done = true;
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      if (line) line.style.transform = 'scaleX(1)';
      if (c.contains('rm')) { c.remove('veil', 'hold'); return; }
      c.add('lift');
      setTimeout(function () { c.remove('veil', 'hold', 'lift'); }, 800);
    }
    Promise.all(jobs).then(function () { setTimeout(lift, Math.max(0, MIN - performance.now())); });
    setTimeout(lift, Math.max(0, CAP - performance.now()));
  })();

  /* header: on the home page it waits for the hero to pass (phones) and shows the small mark once the big one has gone */
  var hd = document.querySelector('.hd'), hero = document.querySelector('.hero');
  function head() {
    if (!hd) return;
    var past = !hero || scrollY > hero.offsetHeight * 0.55;
    hd.classList.toggle('past', past);
  }

  /* phone bottom bar: away while scrolling down, over the planner and over the footer */
  var bb = document.querySelector('.bb'), lastY = scrollY, cover = 0;
  if (bb && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.__on = e.isIntersecting; });
      cover = [].filter.call(document.querySelectorAll('.ft, .plan'), function (t) { return t.__on; }).length;
      bar();
    }, { rootMargin: '0px 0px -48px 0px' });
    [].forEach.call(document.querySelectorAll('.ft, .plan'), function (t) { io.observe(t); });
  }
  function bar() {
    if (!bb) return;
    var y = scrollY, down = y > lastY + 4, up = y < lastY - 4;
    if (cover || (down && y > 200)) bb.classList.add('away'); else if (up || y < 200) bb.classList.remove('away');
    if (down || up) lastY = y;
  }
  addEventListener('scroll', function () { head(); bar(); }, { passive: true });
  addEventListener('resize', head);
  head();

  /* drawer */
  var dr = document.getElementById('drawer'), tog = document.querySelector('.hd .tog');
  function drawer(open) {
    if (!dr) return;
    dr.classList.toggle('open', open); dr.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) dr.removeAttribute('inert'); else dr.setAttribute('inert', '');
    if (tog) tog.setAttribute('aria-expanded', open ? 'true' : 'false');
    d.style.overflow = open ? 'hidden' : '';
    if (open) { var f = dr.querySelector('.x-close'); if (f) f.focus(); } else if (tog) tog.focus({ preventScroll: true });
  }
  if (tog) tog.addEventListener('click', function () { drawer(true); });
  if (dr) {
    dr.addEventListener('click', function (e) { if (e.target.closest('.x-close') || e.target.closest('a')) drawer(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && dr.classList.contains('open')) drawer(false); });
  }

  /* the one AR control: a short note, nothing else */
  var dlg = document.getElementById('ar');
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-ar]') && dlg) { e.preventDefault(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
    if (e.target.closest('[data-close]') && dlg) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  });
  if (dlg) dlg.addEventListener('click', function (e) { if (e.target === dlg && dlg.close) dlg.close(); });

  /* Bring your people: one friendly line back, then a call */
  var plan = document.querySelector('.plan');
  if (plan) {
    var out = document.getElementById('plan-line'), note = document.getElementById('plan-note');
    var N = { '2': 'two', '34': '3 or 4', '5': '5 or more' };
    var T = { am: 'morning', pm: 'afternoon', late: 'late-night' };
    var O = { catch: 'catch-up', study: 'study session', first: 'first coffee' };
    var NOTE = { am: 'We open at 7 AM.', pm: 'Open all day, every day.', late: 'We\u2019re open until 1:30 AM.' };
    var pick = function (n) { var i = plan.querySelector('input[name="' + n + '"]:checked'); return i ? i.value : ''; };
    var say = function () {
      var n = pick('n'), t = pick('t'), o = pick('o');
      var s = T[t] + ' ' + O[o] + ' for ' + N[n];
      s = s.charAt(0).toUpperCase() + s.slice(1);
      var a = /^[AEIOU]/.test(s) ? 'An ' : 'A ';
      out.textContent = a + s.charAt(0).toLowerCase() + s.slice(1) + '? Call ahead and ask for a corner.';
      note.textContent = NOTE[t];
    };
    plan.addEventListener('change', say);
    plan.addEventListener('submit', function (e) { e.preventDefault(); });
    say();
  }
})();
