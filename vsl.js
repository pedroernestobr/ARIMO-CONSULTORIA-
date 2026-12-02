// Player estilo VTurb: começa mudo em loop com o aviso "Seu vídeo já começou";
// ao clicar, volta ao início com som. Barra de progresso acelerada no começo.
(function () {
  var box = document.getElementById('vsl-player');
  if (!box) return;
  var v = document.getElementById('vsl-video');
  var unmute = box.querySelector('.player__unmute');
  var toggle = box.querySelector('.player__toggle');
  var paused = box.querySelector('.player__paused');
  var bar = box.querySelector('.player__bar i');
  box.classList.add('is-muted');

  var tryPlay = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
  tryPlay();

  unmute.addEventListener('click', function () {
    v.loop = false; v.muted = false; v.currentTime = 0; tryPlay();
    box.classList.remove('is-muted');
    unmute.hidden = true; toggle.hidden = false;
  });

  toggle.addEventListener('click', function () {
    if (v.paused) { tryPlay(); } else { v.pause(); }
  });
  v.addEventListener('play', function () { paused.hidden = true; });
  v.addEventListener('pause', function () { if (!v.ended && !box.classList.contains('is-muted')) paused.hidden = false; });

  // Progresso "inteligente": anda rápido no início e desacelera no fim
  v.addEventListener('timeupdate', function () {
    if (!v.duration || box.classList.contains('is-muted')) return;
    var p = v.currentTime / v.duration;
    bar.style.width = (Math.pow(p, 0.55) * 100).toFixed(2) + '%';
  });
  v.addEventListener('ended', function () { bar.style.width = '100%'; paused.hidden = true; });

  // Economiza dados: pausa o loop mudo quando sai da tela
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      if (!box.classList.contains('is-muted')) return;
      if (e[0].isIntersecting) tryPlay(); else v.pause();
    }, { threshold: 0.2 }).observe(box);
  }
})();
