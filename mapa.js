'use strict';
// Mapa que funciona sin internet: dibuja las calles de mapas.js (OpenStreetMap). No calcula rutas: enseña las calles, dónde estás y dónde está el sitio.
const Mapa = (() => {
  const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', VALOR = {}; [...LETRAS].forEach((c, i) => VALOR[c] = i);
  const R = 6378137, G = Math.PI / 180, mx = lon => R * lon * G, my = lat => -R * Math.log(Math.tan(Math.PI / 4 + lat * G / 2));
  // tipo de calle: color, borde, ancho mínimo y máximo en pantalla, y zoom desde el que se ve (puntos por metro)
  const ESTILO = { 5: ['#b9a98c', '', .8, 2, .12], 4: ['#ffffff', '#d3cab8', .8, 9, .045], 3: ['#ffffff', '#c9bfab', 1, 12, .018], 2: ['#fff3c4', '#cdb878', 1.2, 14, .006], 6: ['#fbe3a1', '#cfa94e', 1, 9, .02], 1: ['#fbe3a1', '#cfa94e', 1.6, 16, 0], 0: ['#f6c56b', '#bf8a2c', 2, 18, 0] };
  const ORDEN = [5, 4, 3, 2, 6, 1, 0], listas = {};
  function linea(s, b) {
    const l = []; let i = 0, a = Math.round(b[0] * 1e5), o = Math.round(b[1] * 1e5);
    const n = () => { let v = 0, d = 0, x; do { x = VALOR[s[i++]]; v |= (x & 31) << d; d += 5; } while (x & 32); return v & 1 ? ~(v >> 1) : v >> 1; };
    while (i < s.length) { a += n(); o += n(); l.push(mx(o / 1e5), my(a / 1e5)); } return l;
  }
  // Las líneas se agrupan en cuadros de unos 2 km: al mover el mapa solo se dibujan los que se ven.
  function preparar(z) {
    if (listas[z]) return listas[z]; const d = MAPAS[z], [s, o, n, e] = d.b, x0 = mx(o), y0 = my(n), lado = 2200;
    const grupo = (lineas, cerrada) => {
      const m = new Map();
      for (const t of lineas) for (const [k, w] of [t].entries()) {
        const partes = (Array.isArray(w) ? w : [w]).map(q => linea(q, d.b)); let a = 1 / 0, b = 1 / 0, c = -1 / 0, f = -1 / 0;
        for (const l of partes) for (let i = 0; i < l.length; i += 2) { l[i] -= x0; l[i + 1] -= y0; a = Math.min(a, l[i]); c = Math.max(c, l[i]); b = Math.min(b, l[i + 1]); f = Math.max(f, l[i + 1]); }
        const id = cerrada ? m.size : `${Math.floor((a + c) / 2 / lado)},${Math.floor((b + f) / 2 / lado)}`; let g = m.get(id); if (!g) m.set(id, g = { a, b, c, f, p: new Path2D() });
        g.a = Math.min(g.a, a); g.b = Math.min(g.b, b); g.c = Math.max(g.c, c); g.f = Math.max(g.f, f);
        for (const l of partes) { g.p.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) g.p.lineTo(l[i], l[i + 1]); if (cerrada) g.p.closePath(); }
      }
      return [...m.values()];
    };
    return listas[z] = { x0, y0, w: mx(e) - x0, h: my(s) - y0, agua: grupo(d.agua, true), rios: grupo(d.rios), c: Object.fromEntries(Object.entries(d.c).map(([k, l]) => [k, grupo(l)])),
      calles: d.calles.map(([t, c, la, lo, g]) => ({ t, c, x: mx(lo), y: my(la), g })), sitios: d.sitios.map(([t, c, la, lo]) => ({ t, c, x: mx(lo), y: my(la) })) };
  }
  // meta = { lat, lon, n }; otros = los demás lugares de la app
  function crear(lienzo, meta, otros) {
    const t = lienzo.getContext('2d'), M = { x: mx(meta.lon), y: my(meta.lat) }, toques = new Map(); let w = 0, h = 0, dpr = 1, x = M.x, y = M.y, k = .25, yo = null, rumbo = null, pedido = 0, toque = 0, movido = false, vivo = true;
    const suelo = () => Math.cos(meta.lat * G); // Mercator estira los metros: corrige la escala
    const pintar = () => { if (!pedido && vivo) pedido = requestAnimationFrame(dibujar); };
    const medir = () => { const b = lienzo.getBoundingClientRect(); if (!b.width) return; dpr = Math.min(2.5, devicePixelRatio || 1); w = b.width; h = b.height; lienzo.width = Math.round(w * dpr); lienzo.height = Math.round(h * dpr); pintar(); };
    const px = (X, Y) => [(X - x) * k + w / 2, (Y - y) * k + h / 2];
    function dibujar() {
      pedido = 0; if (!w) return; t.setTransform(dpr, 0, 0, dpr, 0, 0); t.fillStyle = '#dcd8cd'; t.fillRect(0, 0, w, h); t.lineCap = t.lineJoin = 'round';
      const real = k / suelo(), cajas = [], zonas = Object.keys(MAPAS).filter(z => { const [s, o, n, e] = MAPAS[z].b, a = px(mx(o), my(n)), b = px(mx(e), my(s)); return a[0] < w && b[0] > 0 && a[1] < h && b[1] > 0; }).map(preparar);
      for (const z of zonas) {
        const [ox, oy] = px(z.x0, z.y0), ve = g => g.c * k + ox > -20 && g.a * k + ox < w + 20 && g.f * k + oy > -20 && g.b * k + oy < h + 20;
        t.setTransform(k * dpr, 0, 0, k * dpr, ox * dpr, oy * dpr); t.save(); t.beginPath(); t.rect(0, 0, z.w, z.h); t.clip(); t.fillStyle = '#f3efe4'; t.fillRect(0, 0, z.w, z.h);
        t.strokeStyle = t.fillStyle = '#a7cfe2'; t.lineWidth = Math.max(1.5, Math.min(8, real * 12)) / k; for (const g of z.rios) if (ve(g)) t.stroke(g.p); for (const g of z.agua) if (ve(g)) t.fill(g.p, 'evenodd');
        const capas = ORDEN.filter(c => z.c[c] && real >= ESTILO[c][4]), ancho = c => Math.max(ESTILO[c][2], Math.min(ESTILO[c][3], real * ESTILO[c][3] * 1.1));
        for (const c of capas) if (ESTILO[c][1] && ancho(c) > 1.5) { t.strokeStyle = ESTILO[c][1]; t.lineWidth = (ancho(c) + 1.6) / k; for (const g of z.c[c]) if (ve(g)) t.stroke(g.p); }
        for (const c of capas) { t.strokeStyle = ESTILO[c][1] && ancho(c) <= 1.5 ? ESTILO[c][1] : ESTILO[c][0]; t.lineWidth = ancho(c) / k; for (const g of z.c[c]) if (ve(g)) t.stroke(g.p); }
        t.restore();
      }
      t.setTransform(dpr, 0, 0, dpr, 0, 0); t.textAlign = 'center'; t.textBaseline = 'middle'; t.lineJoin = 'round';
      const cabe = (a, b, an, al) => { const c = [a - an / 2, b - al / 2, a + an / 2, b + al / 2]; if (c[2] < 0 || c[0] > w || c[3] < 0 || c[1] > h || cajas.some(o => c[0] < o[2] && c[2] > o[0] && c[1] < o[3] && c[3] > o[1])) return false; cajas.push(c); return true; };
      const rotulo = (s, a, b, color, fuente, g = 0) => { t.save(); t.translate(a, b); t.rotate(g * G); t.font = fuente; t.lineWidth = 3.5; t.strokeStyle = '#ffffffe6'; t.strokeText(s, 0, 0); t.fillStyle = color; t.fillText(s, 0, 0); t.restore(); };
      const letra = 'system-ui,Roboto,sans-serif', punto = (a, b, r, c) => { t.beginPath(); t.arc(a, b, r, 0, 7); t.fillStyle = c; t.fill(); t.lineWidth = 2; t.strokeStyle = '#fff'; t.stroke(); };
      // El destino se dibuja al final, pero reserva su sitio antes que los demás rótulos.
      const [dx, dy] = px(M.x, M.y); t.font = '700 15px ' + letra; const dw = t.measureText(meta.n).width, rx = dx > 0 && dx < w && dw < w - 12 ? Math.min(w - dw / 2 - 6, Math.max(dw / 2 + 6, dx)) : dx; cajas.push([dx - 16, dy - 38, dx + 16, dy + 4], [rx - dw / 2 - 4, dy + 4, rx + dw / 2 + 4, dy + 26]); let pies = null; if (yo) { pies = px(yo.x, yo.y); cajas.push([pies[0] - 14, pies[1] - 14, pies[0] + 14, pies[1] + 14]); }
      cajas.push([0, h - 30, 130, h]);
      if (real > .012) for (const o of otros) { const [a, b] = px(mx(o.lon), my(o.lat)); if (a < -50 || a > w + 50 || b < -20 || b > h + 20 || Math.hypot(a - dx, b - dy) < 14) continue; t.font = '600 13px ' + letra; const an = t.measureText(o.n).width; punto(a, b, 5, '#14603a'); if (cabe(a, b + 15, an + 8, 17)) rotulo(o.n, a, b + 15, '#14603a', '600 13px ' + letra); }
      for (const z of zonas) for (const s of z.sitios) { if (real < { c: 0, a: 0, b: .012, m: .035, t: .02, f: .05, q: .07 }[s.c]) continue; const [a, b] = px(s.x, s.y); if (a < -60 || a > w + 60 || b < 0 || b > h) continue; const texto = { m: 'Metro ', t: 'Tren ', f: 'Barco ' }[s.c] ? { m: 'Metro ', t: 'Tren ', f: 'Barco ' }[s.c] + s.t : s.t, fu = (s.c === 'c' ? '700 15px ' : '500 12px ') + letra; t.font = fu; if (cabe(a, b, t.measureText(texto).width + 10, 18)) rotulo(texto, a, b, /[mtfa]/.test(s.c) ? '#2b4f8f' : '#5a5348', fu); }
      const vistas = {}; for (const z of zonas) for (const s of z.calles) { if (real < [.03, .04, .07, .12][s.c]) continue; const [a, b] = px(s.x, s.y); if (a < 0 || a > w || b < 0 || b > h) continue; if ((vistas[s.t] ||= []).some(q => Math.hypot(q[0] - a, q[1] - b) < 220)) continue; t.font = '500 11.5px ' + letra; const an = t.measureText(s.t).width, r = Math.abs(s.g * G); if (cabe(a, b, an * Math.cos(r) + 14, an * Math.sin(r) + 14)) { vistas[s.t].push([a, b]); rotulo(s.t, a, b, '#4c463c', '500 11.5px ' + letra, s.g); } }
      if (pies) {
        t.setLineDash([7, 7]); t.lineWidth = 3; t.strokeStyle = '#b3261e'; t.beginPath(); t.moveTo(...pies); t.lineTo(dx, dy); t.stroke(); t.setLineDash([]);
        const r = yo.margen * real; if (r > 12) { t.beginPath(); t.arc(...pies, Math.min(r, 4000), 0, 7); t.fillStyle = '#1a6fd42e'; t.fill(); }
        if (rumbo !== null) { t.save(); t.translate(...pies); t.rotate(rumbo * G); t.beginPath(); t.moveTo(0, -25); t.lineTo(10, -8); t.lineTo(-10, -8); t.closePath(); t.fillStyle = '#1a6fd4'; t.fill(); t.restore(); }
        punto(...pies, 9, '#1a6fd4');
      }
      t.beginPath(); t.moveTo(dx, dy); t.bezierCurveTo(dx - 4, dy - 12, dx - 14, dy - 14, dx - 14, dy - 24); t.arc(dx, dy - 24, 14, Math.PI, 0); t.bezierCurveTo(dx + 14, dy - 14, dx + 4, dy - 12, dx, dy); t.fillStyle = '#b3261e'; t.fill(); t.lineWidth = 2; t.strokeStyle = '#fff'; t.stroke(); t.beginPath(); t.arc(dx, dy - 24, 5, 0, 7); t.fillStyle = '#fff'; t.fill();
      rotulo(meta.n, rx, dy + 15, '#8f1d17', '700 15px ' + letra);
      // Escala
      const m = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000].find(v => v * real > 50) || 200000, l = m * real; t.fillStyle = '#ffffffd9'; t.fillRect(4, h - 28, l + 16, 24); t.strokeStyle = t.fillStyle = '#14262e'; t.lineWidth = 2; t.beginPath(); t.moveTo(12, h - 13); t.lineTo(12, h - 9); t.lineTo(12 + l, h - 9); t.lineTo(12 + l, h - 13); t.stroke(); t.font = '600 11px ' + letra; t.fillText(m < 1000 ? m + ' m' : m / 1000 + ' km', 12 + l / 2, h - 19);
    }
    const zoom = (f, a = w / 2, b = h / 2) => { const n = Math.min(3, Math.max(.0004, k * f)), X = x + (a - w / 2) / k, Y = y + (b - h / 2) / k; k = n; x = X - (a - w / 2) / k; y = Y - (b - h / 2) / k; pintar(); };
    const centro = () => { const l = [...toques.values()], n = l.length; return { x: l.reduce((s, p) => s + p.x, 0) / n, y: l.reduce((s, p) => s + p.y, 0) / n, d: n > 1 ? Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y) : 0 }; };
    const donde = e => { const b = lienzo.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    lienzo.onpointerdown = e => { try { lienzo.setPointerCapture(e.pointerId); } catch { } toques.set(e.pointerId, donde(e)); movido = toques.size > 1; };
    lienzo.onpointermove = e => { if (!toques.has(e.pointerId)) return; const a = centro(), v = toques.get(e.pointerId), p = donde(e); if (Math.hypot(p.x - v.x, p.y - v.y) > 5) movido = true; toques.set(e.pointerId, p); const c = centro(); x -= (c.x - a.x) / k; y -= (c.y - a.y) / k; if (a.d && c.d) zoom(c.d / a.d, c.x, c.y); pintar(); };
    lienzo.onpointerup = lienzo.onpointercancel = e => { if (!toques.delete(e.pointerId) || toques.size || movido || e.type !== 'pointerup') return; const p = donde(e); if (e.timeStamp - toque < 350) { toque = 0; zoom(2, p.x, p.y); } else toque = e.timeStamp; };
    lienzo.onwheel = e => { e.preventDefault(); const p = donde(e); zoom(e.deltaY < 0 ? 1.25 : .8, p.x, p.y); };
    const ver = que => {
      if (que === 'yo' && yo) { x = yo.x; y = yo.y; k = Math.max(k, .3); }
      else if (que === 'dos' && yo) { x = (yo.x + M.x) / 2; y = (yo.y + M.y) / 2; k = Math.min(1, Math.max(.0004, Math.min((w - 90) / Math.max(1, Math.abs(yo.x - M.x)), (h - 130) / Math.max(1, Math.abs(yo.y - M.y))))); }
      else { x = M.x; y = M.y; k = .25; } pintar();
    };
    const ob = new ResizeObserver(medir); ob.observe(lienzo); medir();
    return { ver, zoom, medir, yo: p => { yo = p && { x: mx(p.lon), y: my(p.lat), margen: p.margen }; pintar(); }, rumbo: g => { if (rumbo === null || Math.abs(g - rumbo) > 3) { rumbo = g; pintar(); } }, parar: () => { vivo = false; cancelAnimationFrame(pedido); ob.disconnect(); }, estado: () => ({ x, y, k, w, h }), dibujar };
  }
  const dentro = (la, lo) => Object.values(MAPAS).some(({ b }) => la > b[0] && la < b[2] && lo > b[1] && lo < b[3]);
  return { crear, dentro };
})();
