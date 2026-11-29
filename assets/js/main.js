(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  // Header state + mobile menu
  var header = $('#header'), nav = $('#nav'), btn = $('#menuBtn');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 24); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  function closeMenu() { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  // Scroll spy
  var links = $$('a[href^="#"], a[href^="index.html#"]', nav);
  var secs = links.map(function (a) { return $(a.getAttribute('href').replace('index.html', '')); }).filter(Boolean);
  if (secs.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href').replace('index.html', '') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { spy.observe(s); });
  }

  // Reveal on scroll
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    rev.forEach(function (r) { io.observe(r); });
  } else rev.forEach(function (r) { r.classList.add('in'); });

  // Division tabs
  var tabs = $$('.tab');
  function showTab(id, focus) {
    tabs.forEach(function (t) {
      var on = t.dataset.tab === id;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      var p = $('#p-' + t.dataset.tab); if (p) p.hidden = !on;
      if (on && focus) t.focus();
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { showTab(t.dataset.tab); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!n) return;
      showTab(tabs[(i + n + tabs.length) % tabs.length].dataset.tab, true);
    });
  });
  $$('a[data-tab]').forEach(function (a) { a.addEventListener('click', function () { showTab(a.dataset.tab); }); });
  if (location.hash.indexOf('#tab-') === 0) showTab(location.hash.slice(5));

  // Portfolio filter + lightbox
  var filters = $$('.filter'), works = $$('.work');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      filters.forEach(function (x) { x.setAttribute('aria-pressed', String(x === f)); });
      works.forEach(function (w) { w.hidden = !(f.dataset.f === 'all' || w.dataset.cat === f.dataset.f); });
    });
  });
  var lb = $('#lb'), lbImg = $('#lbImg');
  if (lb) {
    works.forEach(function (w) {
      w.addEventListener('click', function () {
        var im = $('img', w); lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt;
        if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
      });
    });
    $('#lbClose').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }

  // Showreel: load iframe only on click (privacy + speed)
  $$('.reel').forEach(function (r) {
    r.addEventListener('click', function () {
      if ($('iframe', r)) return;
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + r.dataset.id + '?autoplay=1&rel=0';
      f.title = 'Raghav Group showreel video'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      r.innerHTML = ''; r.appendChild(f);
    });
  });
  var more = $('#moreReels');
  if (more) more.addEventListener('click', function () {
    $$('.reel[hidden]').forEach(function (r) { r.hidden = false; }); more.hidden = true;
  });

  // Contact form -> mailto (static site, no backend)
  var form = $('#contactForm');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form), note = $('#formNote');
    if (!d.get('name').trim() || !d.get('message').trim() || !/^\S+@\S+\.\S+$/.test(d.get('email'))) {
      note.textContent = 'Please enter your name, a valid email and a message.'; note.style.color = '#e8a0a0'; return;
    }
    var body = 'Name: ' + d.get('name') + '\nPhone: ' + (d.get('phone') || '-') + '\nEmail: ' + d.get('email') + '\nInterested in: ' + d.get('topic') + '\n\n' + d.get('message');
    window.location.href = 'mailto:hi.raghavgroup@gmail.com?subject=' + encodeURIComponent('Website enquiry: ' + d.get('topic')) + '&body=' + encodeURIComponent(body);
    note.textContent = 'Opening your email app… if nothing happens, write to hi.raghavgroup@gmail.com.'; note.style.color = '';
  });
})();
