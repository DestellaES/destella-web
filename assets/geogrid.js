(function () {
  var svg = document.getElementById('geogrid');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  var W = 560, H = 420, CX = 318, CY = 238;

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(n);
    return n;
  }

  // Manzanas del Eixample: cuadrícula de Cerdà con chaflanes, girada como en el mapa real.
  var city = el('g', { transform: 'rotate(-44 ' + W / 2 + ' ' + H / 2 + ')', class: 'city' });
  var pitch = 58, side = 44, ch = 11;
  for (var gx = -520; gx < 1100; gx += pitch) {
    for (var gy = -520; gy < 960; gy += pitch) {
      var x = gx, y = gy, s = side, c = ch;
      var d = 'M' + (x + c) + ' ' + y + 'H' + (x + s - c) + 'L' + (x + s) + ' ' + (y + c) + 'V' + (y + s - c) +
              'L' + (x + s - c) + ' ' + (y + s) + 'H' + (x + c) + 'L' + x + ' ' + (y + s - c) + 'V' + (y + c) + 'Z';
      el('path', { d: d, class: 'block' }, city);
    }
  }
  // Avinguda Diagonal y Gran Via, como referencia visual.
  el('path', { d: 'M-40 330 L620 40', class: 'avenue' });
  el('path', { d: 'M-40 455 L620 -10', class: 'avenue thin' });

  // Puntos de medición: rejilla de 7 x 7.
  var pts = [], cols = 7, rows = 7;
  function noise(i) { var v = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); }
  var maxd = Math.hypot(260, 210);
  for (var r = 0; r < rows; r++) {
    for (var cI = 0; cI < cols; cI++) {
      var px = 52 + cI * 76, py = 38 + r * 57;
      var dist = Math.hypot(px - CX, py - CY) / maxd;
      var idx = r * cols + cI, n = noise(idx);
      var hoy = Math.max(5, Math.round(4 + dist * 23 + n * 5));
      var obj = Math.max(1, Math.round(dist * 6.4 + n * 1.8 - 0.4));
      var g = el('g', { class: 'pt', transform: 'translate(' + px + ' ' + py + ')' });
      var circ = el('circle', { r: 17 }, g);
      var txt = el('text', { 'text-anchor': 'middle', dy: '0.36em' }, g);
      pts.push({ g: g, t: txt, hoy: hoy, obj: obj });
    }
  }

  // Ubicación de la clínica.
  var pin = el('g', { class: 'clinic', transform: 'translate(' + (CX - 13) + ' ' + (CY - 27) + ')' });
  el('use', { href: '#logo-pin', width: 26, height: 29 }, pin);

  function band(v) { return v <= 3 ? 'r1' : v <= 10 ? 'r2' : v <= 20 ? 'r3' : 'r4'; }
  function fmt(n) { return n.toFixed(1).replace('.', ','); }

  var avgEl = document.getElementById('statAvg'), topEl = document.getElementById('statTop');
  function render(mode) {
    var sum = 0, top = 0;
    pts.forEach(function (p) {
      var v = mode === 'objetivo' ? p.obj : p.hoy;
      p.g.setAttribute('class', 'pt ' + band(v));
      p.t.textContent = v > 20 ? '20+' : v;
      sum += Math.min(v, 21);
      if (v <= 3) top++;
    });
    avgEl.textContent = fmt(sum / pts.length);
    topEl.textContent = top + '/' + pts.length;
  }

  var btns = document.querySelectorAll('.panel-toggle button');
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      btns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      render(b.getAttribute('data-mode'));
    });
  });
  render('hoy');

  // Cabecera con fondo al hacer scroll.
  var nav = document.getElementById('nav');
  window.addEventListener('scroll', function () { nav.classList.toggle('scrolled', window.scrollY > 24); }, { passive: true });
})();
