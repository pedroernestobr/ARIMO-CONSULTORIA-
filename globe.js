// Globo pontilhado azul (sem bibliotecas). Usa window.GLOBE_POINTS = [lon, lat, lon, lat, ...]
(function () {
  var canvases = document.querySelectorAll('canvas[data-globe]');
  if (!canvases.length || !window.GLOBE_POINTS) return;
  var P = window.GLOBE_POINTS, N = P.length / 2;
  var RAD = Math.PI / 180;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MARKERS = [
    { name: 'SÃO PAULO', lon: -46.6, lat: -23.5 },
    { name: 'GOIÂNIA', lon: -49.3, lat: -16.7 },
    { name: 'MIAMI', lon: -80.2, lat: 25.8 }
  ];
  // Pré-calcula vetores 3D
  var xs = new Float32Array(N), ys = new Float32Array(N), zs = new Float32Array(N);
  for (var i = 0; i < N; i++) {
    var lon = P[2 * i] * RAD, lat = P[2 * i + 1] * RAD;
    xs[i] = Math.cos(lat) * Math.sin(lon);
    ys[i] = Math.sin(lat);
    zs[i] = Math.cos(lat) * Math.cos(lon);
  }

  canvases.forEach(function (cv) {
    var ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, R = 0, visible = true, t0 = performance.now();
    var labels = cv.dataset.globe !== 'plain';

    function resize() {
      var r = cv.getBoundingClientRect();
      W = r.width; H = r.height; R = Math.min(W, H) * 0.46;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function project(x, y, z, rotLon, tilt) {
      // gira em torno do eixo Y (longitude) e depois inclina em X
      var c = Math.cos(rotLon), s = Math.sin(rotLon);
      var x1 = x * c - z * s, z1 = x * s + z * c;
      var ct = Math.cos(tilt), st = Math.sin(tilt);
      var y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      return [W / 2 + x1 * R, H / 2 - y2 * R, z2];
    }

    function draw(now) {
      var t = (now - t0) / 1000;
      var center = reduce ? -52 : -52 + Math.sin(t * 0.12) * 38; // balança mostrando Américas
      var rotLon = center * RAD, tilt = -12 * RAD;
      ctx.clearRect(0, 0, W, H);

      // halo
      var g = ctx.createRadialGradient(W / 2, H / 2, R * 0.2, W / 2, H / 2, Math.min(W, H) / 2);
      g.addColorStop(0, 'rgba(37,99,235,0.28)');
      g.addColorStop(0.6, 'rgba(37,99,235,0.10)');
      g.addColorStop(1, 'rgba(37,99,235,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      // esfera
      var s = ctx.createRadialGradient(W / 2 - R * 0.35, H / 2 - R * 0.4, R * 0.1, W / 2, H / 2, R);
      s.addColorStop(0, 'rgba(40,90,190,0.35)');
      s.addColorStop(1, 'rgba(6,16,40,0.85)');
      ctx.beginPath(); ctx.arc(W / 2, H / 2, R, 0, Math.PI * 2); ctx.fillStyle = s; ctx.fill();
      ctx.strokeStyle = 'rgba(120,170,255,0.25)'; ctx.lineWidth = 1; ctx.stroke();

      // pontos
      var base = Math.max(1, R / 170);
      for (var i = 0; i < N; i++) {
        var p = project(-xs[i], ys[i], zs[i], -rotLon, tilt);
        if (p[2] < 0) continue;
        var d = p[2];
        ctx.fillStyle = 'rgba(' + (70 + 120 * d | 0) + ',' + (130 + 90 * d | 0) + ',255,' + (0.25 + 0.75 * d) + ')';
        var r = base * (0.6 + 0.8 * d);
        ctx.fillRect(p[0] - r / 2, p[1] - r / 2, r, r);
      }

      // marcadores
      if (labels) {
        ctx.font = '500 ' + Math.max(9, R / 22) + 'px Geist, Inter, sans-serif';
        MARKERS.forEach(function (m) {
          var lon = m.lon * RAD, lat = m.lat * RAD;
          var p = project(-Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon), -rotLon, tilt);
          if (p[2] < 0.15) return;
          var a = Math.min(1, (p[2] - 0.15) * 3);
          var pulse = reduce ? 0 : (((t * 0.6 + m.lon / 97) % 1) + 1) % 1;
          ctx.beginPath(); ctx.arc(p[0], p[1], 3 + pulse * 10, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(160,200,255,' + (0.6 * (1 - pulse) * a) + ')'; ctx.stroke();
          ctx.beginPath(); ctx.arc(p[0], p[1], 3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.fill();
          ctx.fillStyle = 'rgba(220,232,255,' + 0.85 * a + ')';
          ctx.fillText(m.name, p[0] + 8, p[1] - 6);
        });
      }
      if (!reduce && visible) requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', function () { resize(); if (reduce || !visible) draw(performance.now()); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        var was = visible; visible = e[0].isIntersecting;
        if (visible && !was && !reduce) requestAnimationFrame(draw);
      }).observe(cv);
    }
    requestAnimationFrame(draw);
  });
})();
