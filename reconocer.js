'use strict';
// Compara un recorte de foto con los signos de la app por la dirección de sus bordes.
// No usa red ni IA. Da igual que el signo sea claro u oscuro, o que mire al otro lado.
const Reconocer = (() => {
  const M = 64, C = 8, O = 8, FUENTE = '"Noto Sans Egyptian Hieroglyphs","Segoe UI Historic",sans-serif';
  const P = { ruido: 1, pot: .65, base: .5, asp: .2 }; // ajustados con relieve simulado y fotos
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const ctx = c => c.getContext('2d', { willReadFrequently: true });

  function bordes(src, x, y, w, h, max) {
    const k = max / Math.max(w, h), W = Math.max(5, Math.round(w * k)), H = Math.max(5, Math.round(h * k));
    // Reducir a mitades evita perder líneas finas.
    let c = src, sx = x, sy = y, sw = w, sh = h;
    while (sw > W * 2 && sh > H * 2) { const n = lienzo(Math.ceil(sw / 2), Math.ceil(sh / 2)); ctx(n).drawImage(c, sx, sy, sw, sh, 0, 0, n.width, n.height); c = n; sx = sy = 0; sw = n.width; sh = n.height; }
    const f = lienzo(W, H), t = ctx(f); t.imageSmoothingQuality = 'high'; t.drawImage(c, sx, sy, sw, sh, 0, 0, W, H);
    const d = t.getImageData(0, 0, W, H).data, g = new Float32Array(W * H), b = new Float32Array(W * H);
    for (let i = 0; i < g.length; i++) g[i] = .3 * d[4 * i] + .59 * d[4 * i + 1] + .11 * d[4 * i + 2];
    const en = (i, j) => g[Math.min(H - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, i))];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) b[j * W + i] = (4 * en(i, j) + 2 * (en(i - 1, j) + en(i + 1, j) + en(i, j - 1) + en(i, j + 1)) + en(i - 1, j - 1) + en(i + 1, j - 1) + en(i - 1, j + 1) + en(i + 1, j + 1)) / 16;
    const m = new Float32Array(W * H), a = new Float32Array(W * H);
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const p = j * W + i, gx = b[p + 1] - b[p - 1], gy = b[p + W] - b[p - W];
      m[p] = Math.hypot(gx, gy); a[p] = (Math.atan2(gy, gx) + Math.PI) % Math.PI;
    }
    // Quitar el grano de la piedra: lo que no supera el nivel habitual del recorte.
    const o = Float32Array.from(m).sort(), piso = Math.min(o[o.length >> 1] * P.ruido, o[Math.floor(o.length * .97)] * .5);
    for (let p = 0; p < m.length; p++) m[p] = Math.max(0, m[p] - piso);
    let pico = 0; for (const q of o) if (q > pico) pico = q;
    return { m, a, W, H, pico };
  }

  function describir(src, x, y, w, h) {
    const { m, a, W, H } = bordes(src, x, y, w, h, M), v = new Float32Array(C * C * O), dx = (M - W) / 2, dy = (M - H) / 2, T = M / C;
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
      const p = j * W + i; if (!m[p]) continue;
      const cx = (i + dx + .5) / T - .5, cy = (j + dy + .5) / T - .5, o = a[p] / Math.PI * O, x0 = Math.floor(cx), y0 = Math.floor(cy), o0 = Math.floor(o), fx = cx - x0, fy = cy - y0, fo = o - o0;
      for (const [X, px] of [[x0, 1 - fx], [x0 + 1, fx]]) if (X >= 0 && X < C) for (const [Y, py] of [[y0, 1 - fy], [y0 + 1, fy]]) if (Y >= 0 && Y < C) {
        const q = (Y * C + X) * O; v[q + o0 % O] += m[p] * px * py * (1 - fo); v[q + (o0 + 1) % O] += m[p] * px * py * fo;
      }
    }
    // Igualar zonas con mucha y poca luz, sin inflar el ruido.
    const e = new Float32Array(C * C); let tot = 0;
    for (let q = 0; q < C * C; q++) { let s = 0; for (let o = 0; o < O; o++) s += v[q * O + o] ** 2; e[q] = s; tot += s; }
    const base = tot / (C * C) * P.base + 1e-6, r = new Float32Array(v.length); let n = 0;
    for (let Y = 0; Y < C; Y++) for (let X = 0; X < C; X++) {
      let s = 0, k = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const A = X + i, B = Y + j; if (A >= 0 && B >= 0 && A < C && B < C) { s += e[B * C + A]; k++; } }
      const d = Math.sqrt(s / k + base); for (let o = 0; o < O; o++) { const q = (Y * C + X) * O + o; r[q] = Math.pow(v[q] / d, P.pot); n += r[q] ** 2; }
    }
    n = Math.sqrt(n) || 1; for (let i = 0; i < r.length; i++) r[i] /= n;
    return { v: r, ar: Math.log(w / h) };
  }

  function dibujar(ch, relleno) {
    const S = 130, c = lienzo(S, S), t = ctx(c); t.fillStyle = '#fff'; t.fillRect(0, 0, S, S); t.fillStyle = '#000'; t.font = '76px ' + FUENTE; t.textBaseline = 'middle'; t.textAlign = 'center';
    t.fillText(ch, S / 2, S / 2);
    const im = t.getImageData(0, 0, S, S), d = im.data; let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let p = 0; p < S * S; p++) if (d[4 * p] < 128) { const x = p % S, y = p / S | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) return null;
    if (relleno) { // Silueta: todo lo que no se alcanza desde fuera.
      const f = new Uint8Array(S * S), pila = [0]; f[0] = 1;
      while (pila.length) { const p = pila.pop(), x = p % S; for (const q of [x ? p - 1 : -1, x < S - 1 ? p + 1 : -1, p - S, p + S]) if (q >= 0 && q < S * S && !f[q] && d[4 * q] > 128) { f[q] = 1; pila.push(q); } }
      for (let p = 0; p < S * S; p++) d[4 * p] = d[4 * p + 1] = d[4 * p + 2] = f[p] ? 255 : 0;
      t.putImageData(im, 0, 0);
    }
    return { c, x: x0 - 2, y: y0 - 2, w: x1 - x0 + 5, h: y1 - y0 + 5 };
  }

  function espejo(v) { const r = new Float32Array(v.length); for (let Y = 0; Y < C; Y++) for (let X = 0; X < C; X++) for (let o = 0; o < O; o++) r[(Y * C + C - 1 - X) * O + (O - o) % O] = v[(Y * C + X) * O + o]; return r; }

  // Las formas de los signos se calculan poco a poco para no congelar el móvil.
  const plantillas = []; let hechos = 0, enMarcha = false;
  function hacer(n) {
    for (; n-- > 0 && hechos < SIGNOS.length; hechos++) for (const r of [0, 1]) {
      const c = SIGNOS[hechos].c, g = dibujar(car(c), r); if (!g) continue;
      const d = describir(g.c, g.x, g.y, g.w, g.h);
      plantillas.push({ c, ...d }, { c, ar: d.ar, v: espejo(d.v) });
    }
  }
  function preparar() {
    if (enMarcha) return; enMarcha = true;
    const paso = () => { hacer(4); if (hechos < SIGNOS.length) setTimeout(paso, 15); }; paso();
  }
  // Ajusta el recorte del dedo a la zona donde de verdad hay dibujo.
  function ajustar(src, r) {
    const { m, W, H } = bordes(src, r.x, r.y, r.w, r.h, 96), o = [...m].sort((a, b) => a - b), u = o[Math.floor(o.length * .985)] * .45, X = new Float32Array(W), Y = new Float32Array(H); let t = 0;
    for (let p = 0; p < m.length; p++) if (m[p] > u) { X[p % W]++; Y[p / W | 0]++; t++; }
    const lim = A => { let s = 0, a = 0, b = A.length - 1; while (a < b && (s += A[a]) < t * .015) a++; s = 0; while (b > a && (s += A[b]) < t * .015) b--; return [a, b]; };
    const [a, b] = lim(X), [c, d] = lim(Y), kx = r.w / W, ky = r.h / H, x = Math.max(0, a - 1), y = Math.max(0, c - 1);
    return { x: r.x + x * kx, y: r.y + y * ky, w: Math.min(W, b + 2 - x) * kx, h: Math.min(H, d + 2 - y) * ky };
  }

  // Un recorte liso (cielo, pared sin tallar) no se parece a nada: mejor decirlo que inventar.
  function buscar(src, r, n = 8) {
    if (bordes(src, r.x, r.y, r.w, r.h, 96).pico < 6) return [];
    hacer(SIGNOS.length); // por si aún no había terminado
    const T = plantillas, j = ajustar(src, r), dentro = q => { const x = Math.max(0, q.x), y = Math.max(0, q.y); return { x, y, w: Math.min(src.width, q.x + q.w) - x, h: Math.min(src.height, q.y + q.h) - y }; };
    const crece = (q, k) => dentro({ x: q.x - q.w * k, y: q.y - q.h * k, w: q.w * (1 + 2 * k), h: q.h * (1 + 2 * k) });
    const Q = [r, crece(r, -.07), j, crece(j, .05), crece(j, -.05)].filter(q => q.w > 4 && q.h > 4).map(q => describir(src, q.x, q.y, q.w, q.h)), mejor = {};
    for (const p of T) for (const q of Q) { let s = 0; for (let i = 0; i < p.v.length; i++) s += p.v[i] * q.v[i]; s -= P.asp * Math.abs(p.ar - q.ar); if (!(mejor[p.c] >= s)) mejor[p.c] = s; }
    return Object.entries(mejor).map(([c, p]) => ({ c, p })).sort((a, b) => b.p - a.p).slice(0, n);
  }
  return { buscar, preparar };
})();
