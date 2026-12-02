// Animações leves: aparecer ao rolar, sombra no menu e contagem dos números
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var groups = [
    '.hero__text > *', '.hero__photo',
    '.head', '.arimo__list li', '.problems li', '.services article', '.benefits', '.process',
    '.cases .case', '.talk__media figure', '.talk__text > *', '.about__photo', '.about__grid > div > *',
    '.contact > div > *', '.form', '.page-hero .wrap > *', '.cs__meta', '.cs__grid > div:last-child > *', '.cta-band .wrap > *'
  ];
  groups.forEach(function (sel) {
    var list = document.querySelectorAll(sel);
    list.forEach(function (el, i) {
      if (el.hasAttribute('data-reveal')) return;
      el.setAttribute('data-reveal', '');
      el.style.setProperty('--d', Math.min(i % 6, 5) * 0.08 + 's');
    });
  });

  var els = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  // Sombra no menu ao rolar
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // Contagem dos números (ex.: "+R$ 30 mi", "20%", "6x")
  if (reduce || !('IntersectionObserver' in window)) return;
  var nums = document.querySelectorAll('.proof dt, .stats strong, .cs__results strong, .case__num');
  var countIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      var el = e.target, text = el.textContent, m = text.match(/\d+/);
      if (!m || /→|a \d|\//.test(text)) return; // não anima faixas como "15 → 30" ou "7 a 10"
      var target = parseInt(m[0], 10), start = null, dur = 1100;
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
