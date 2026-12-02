// Interações: menu mobile, aparecer ao rolar, contagem dos números e botão do WhatsApp
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  // Menu
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav__toggle');
  if (nav && toggle) {
    var setOpen = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    };
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
    nav.querySelectorAll('.nav__links a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // Aparecer ao rolar
  var groups = [
    '.vsl__inner > :not(.player)', '.hero__title > *', '.hero__globe', '.hero__side', '.impact__photo', '.impact__text > *',
    '.light__head', '.phone-stage', '.light__foot', '.split-head', '.rows li', '.deliver .tag', '.gains li', '.how',
    '.cases-head', '.notes', '.section > .center', '.talk__media', '.talk > div:last-child > *', '.about__photo', '.about > div > *',
    '.contact > div > *', '.form', '.page-hero .wrap > *', '.cs__meta', '.cs__grid > div:last-child > *', '.cta-band .wrap > *'
  ];
  groups.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el, i) {
      if (el.hasAttribute('data-reveal')) return;
      el.setAttribute('data-reveal', '');
      el.style.setProperty('--d', (i % 6) * 0.07 + 's');
    });
  });
  var els = document.querySelectorAll('[data-reveal]');
  if (reduce || !hasIO) {
    els.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
  }

  // WhatsApp no celular: aparece depois do topo e some na área de contato
  var wa = document.querySelector('.wa-float');
  var hero = document.querySelector('.vsl, .hero, .page-hero');
  var contact = document.getElementById('contato');
  if (wa && hasIO) {
    if (hero) new IntersectionObserver(function (e) { wa.classList.toggle('is-visible', !e[0].isIntersecting); }, { threshold: 0.15 }).observe(hero);
    else wa.classList.add('is-visible');
    if (contact) new IntersectionObserver(function (e) { doc.classList.toggle('is-contact-visible', e[0].isIntersecting); }, { threshold: 0.1 }).observe(contact);
  } else if (wa) { wa.classList.add('is-visible'); }

  // Contagem dos números
  if (reduce || !hasIO) return;
  var nums = document.querySelectorAll('.bignums strong, .hero__stat strong, .cs__results strong');
  var countIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      var el = e.target, text = el.textContent, m = text.match(/\d+/);
      if (!m || /→| a \d|\//.test(text)) return;
      var target = parseInt(m[0], 10), start = null, dur = 1200;
      var step = function (t) {
        if (!start) start = t;
        var p = Math.min((t - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = text.replace(m[0], Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step); else el.textContent = text;
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  nums.forEach(function (n) { countIO.observe(n); });
})();
