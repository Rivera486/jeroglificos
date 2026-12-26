'use strict';
// Lee una zona de la foto sin internet: la parte en signos, reconoce cada uno y busca qué texto conocido encaja.
// Usa una red pequeña (lector-datos.js) entrenada con relieves simulados, junto con la comparación de reconocer.js.
const Lector = (() => {
  const C = 8, O = 8, F = C * C * O, NF = F + 8, M = 2 * C; let red = null;
  function cargar() { // pesos guardados en 1 byte, con una escala por fila
    if (red) return red;
    const { h, nc, signos, w1, e1, b1, w2, e2, b2 } = LECTOR_DATOS, bytes = t => Int8Array.from(atob(t), c => c.charCodeAt(0));
    const abrir = (t, e, n) => { const b = bytes(t), r = new Float32Array(b.length); for (let i = 0; i < r.length; i++) r[i] = b[i] * e[i / n | 0]; return r; };
    return red = { h, nc, signos, W1: abrir(w1, e1, NF), B1: b1, W2: abrir(w2, e2, h), B2: b2 };
  }

  // Dirección de los bordes a varios tamaños, sumada de forma que cualquier rectángulo se calcula al momento.
  function piramide(g, W, H) {
    const N = []; let esc = 1;
    while (W >= 24 && H >= 24 && N.length < 7) {
      const w1 = W + 1, I = new Float64Array(w1 * (H + 1) * O), fila = new Float64Array(O); let tot = 0;
      for (let j = 0; j < H; j++) {
        fila.fill(0);
        for (let i = 0; i < W; i++) {
          if (i && j && i < W - 1 && j < H - 1) {
            const p = j * W + i, gx = g[p + 1] - g[p - 1], gy = g[p + W] - g[p - W], m = Math.sqrt(gx * gx + gy * gy);
            if (m > .5) { let a = Math.atan2(gy, gx) / Math.PI * O; if (a < 0) a += O; const o = Math.floor(a), f = a - o; fila[o % O] += m * (1 - f); fila[(o + 1) % O] += m * f; tot += m; }
          }
          const q = ((j + 1) * w1 + i + 1) * O, r = q - w1 * O; for (let o = 0; o < O; o++) I[q + o] = I[r + o] + fila[o];
        }
      }
      N.push({ I, W, H, w1, esc, media: tot / (W * H) });
      const k = Math.SQRT2, W2 = Math.floor(W / k), H2 = Math.floor(H / k), b = new Float32Array(W * H), s = new Float32Array(W2 * H2);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const p = j * W + i, l = i ? p - 1 : p, r = i < W - 1 ? p + 1 : p; b[p] = .22 * g[l] + .56 * g[p] + .22 * g[r]; }
      for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) {
        const x = Math.min(W - 1.001, (i + .5) * k - .5), y = Math.min(H - 1.001, (j + .5) * k - .5), x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0;
        const v = t => { const p = Math.min(H - 1, Math.max(0, t)) * W + x0; return b[p] * (1 - fx) + b[p + 1] * fx; };
        const c = t => .22 * v(t - 1) + .56 * v(t) + .22 * v(t + 1); s[j * W2 + i] = c(y0) * (1 - fy) + c(y0 + 1) * fy;
      }
      g = s; W = W2; H = H2; esc *= k;
    }
    return N;
  }

  const G = new Float64Array(M * M * O), v = new Float32Array(F), en = new Float32Array(C * C), f = new Float32Array(NF), X0 = new Int32Array(M), FX = new Float32Array(M), Y0 = new Int32Array(M), FY = new Float32Array(M);
  function rasgos(N, x, y, w, h) {
    const P = N[Math.max(0, Math.min(N.length - 1, Math.round(2 * Math.log2(Math.sqrt(w * h) / 46))))], e = P.esc, I = P.I, w1 = P.w1;
    const mx = w * .09, my = h * .09, bx = (x - mx) / e, by = (y - my) / e, tx = (w + 2 * mx) / e / C, ty = (h + 2 * my) / e / C, sx = Math.max(tx * .7, .8), sy = Math.max(ty * .7, .8);
    for (let i = 0; i < C; i++) for (let s = 0; s < 2; s++) {
      const a = Math.min(P.W - .001, Math.max(0, bx + (i + .5) * tx + (s ? sx : -sx))), b = Math.min(P.H - .001, Math.max(0, by + (i + .5) * ty + (s ? sy : -sy)));
      X0[2 * i + s] = a; FX[2 * i + s] = a - (a | 0); Y0[2 * i + s] = b; FY[2 * i + s] = b - (b | 0);
    }
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
      const p = (Y0[j] * w1 + X0[i]) * O, q = p + w1 * O, fx = FX[i], fy = FY[j], a = (1 - fx) * (1 - fy), b = fx * (1 - fy), c = (1 - fx) * fy, d = fx * fy, k = (j * M + i) * O;
      for (let o = 0; o < O; o++) G[k + o] = a * I[p + o] + b * I[p + O + o] + c * I[q + o] + d * I[q + O + o];
    }
    let tot = 0;
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) {
      const a = (2 * j * M + 2 * i) * O, b = a + O, c = a + M * O, d = c + O, q = (j * C + i) * O; let s = 0;
      for (let o = 0; o < O; o++) { const z = Math.max(0, G[d + o] - G[b + o] - G[c + o] + G[a + o]); v[q + o] = z; s += z * z; }
      en[j * C + i] = s; tot += s;
    }
    const base = tot / (C * C) * .5 + 1e-6; let n = 0;
    for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) {
      let s = 0, k = 0; for (let b = j ? j - 1 : 0; b <= j + 1 && b < C; b++) for (let a = i ? i - 1 : 0; a <= i + 1 && a < C; a++) { s += en[b * C + a]; k++; }
      const z = 1 / Math.sqrt(s / k + base), q = (j * C + i) * O; for (let o = 0; o < O; o++) { const r = Math.sqrt(v[q + o] * z); f[q + o] = r; n += r * r; }
    }
    n = 8 / (Math.sqrt(n) || 1); for (let q = 0; q < F; q++) f[q] *= n;
    const ar = Math.log2(w / h); for (let k = 0; k < 7; k++) f[F + k] = 1.5 * Math.exp(-((ar - (k - 3) * .8) ** 2));
    f[F + 7] = Math.max(-2, Math.min(2, Math.log2((Math.sqrt(tot) / (4 * sx * sy) / 8 + .01) / (P.media + .01))));
  }
  // Probabilidad de cada signo; la última es "esto no es un signo".
  function prob(N, x, y, w, h) {
    const { W1, B1, W2, B2, h: hh, nc } = red, a = new Float32Array(hh), z = new Float32Array(nc); rasgos(N, x, y, w, h);
    for (let j = 0; j < hh; j++) { let s = B1[j]; for (let i = 0, p = j * NF; i < NF; i++) s += W1[p + i] * f[i]; a[j] = s > 0 ? s : 0; }
    let m = -1e9, t = 0; for (let k = 0; k < nc; k++) { let s = B2[k]; for (let j = 0, p = k * hh; j < hh; j++) s += W2[p + j] * a[j]; z[k] = s; if (s > m) m = s; }
    for (let k = 0; k < nc; k++) t += z[k] = Math.exp(z[k] - m); for (let k = 0; k < nc; k++) z[k] /= t; return z;
  }

  // Copia en gris de una zona de la foto, con el lado mayor en "max" píxeles.
  function gris(img, r, max) {
    const k = Math.min(3, max / Math.max(r.w, r.h)), W = Math.max(24, Math.round(r.w * k)), H = Math.max(24, Math.round(r.h * k)), lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    let c = img, x = r.x, y = r.y, w = r.w, h = r.h;
    while (w > W * 2 && h > H * 2) { const n = lienzo(Math.ceil(w / 2), Math.ceil(h / 2)); n.getContext('2d').drawImage(c, x, y, w, h, 0, 0, n.width, n.height); c = n; x = y = 0; w = n.width; h = n.height; }
    const q = lienzo(W, H), t = q.getContext('2d', { willReadFrequently: true }); t.imageSmoothingQuality = 'high'; t.drawImage(c, x, y, w, h, 0, 0, W, H);
    const d = t.getImageData(0, 0, W, H).data, g = new Float32Array(W * H); for (let i = 0; i < g.length; i++) g[i] = .3 * d[4 * i] + .59 * d[4 * i + 1] + .11 * d[4 * i + 2];
    return { g, W, H, kx: r.w / W, ky: r.h / H };
  }

  // Parte la zona por los huecos entre signos, eligiendo el reparto que mejor se reconoce.
  function partir(img, r) {
    cargar(); const { g, W, H, kx, ky } = gris(img, r, 420), N = piramide(g, W, H), nc = red.nc, w1 = W + 1, E = new Float64Array(w1 * (H + 1)), m = new Float32Array(W * H);
    for (let p = 0; p < E.length; p++) { let s = 0; for (let k = 0; k < O; k++) s += N[0].I[p * O + k]; E[p] = s; }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const p = j * w1 + i; m[j * W + i] = E[p + w1 + 1] - E[p + 1] - E[p + w1] + E[p]; }
    const o = Float32Array.from(m).sort(), pico = o[Math.floor(o.length * .995)]; let piso = o[Math.floor(o.length * PISO)], techo = o[Math.floor(o.length * .97)]; if (techo < 5 && pico > 15) techo = pico * .4; // pocos signos y mucha pared lisa
    if (techo < 5) return []; // pared lisa o cielo
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const p = (j + 1) * w1 + i + 1; E[p] = Math.min(techo, Math.max(0, m[j * W + i] - piso)) + E[p - 1] + E[p - w1] - E[p - w1 - 1]; }
    const S = (x0, y0, x1, y1) => E[y1 * w1 + x1] - E[y0 * w1 + x1] - E[y1 * w1 + x0] + E[y0 * w1 + x0], total = S(0, 0, W, H) || 1, memo = new Map(); let vistos = 0;
    const ajusta = q => { let [x0, y0, x1, y1] = q; const t = S(...q), ux = t * .22 / (x1 - x0), uy = t * .22 / (y1 - y0); while (x1 - x0 > 8 && S(x0, y0, x0 + 1, y1) < ux) x0++; while (x1 - x0 > 8 && S(x1 - 1, y0, x1, y1) < ux) x1--; while (y1 - y0 > 6 && S(x0, y0, x1, y0 + 1) < uy) y0++; while (y1 - y0 > 6 && S(x0, y1 - 1, x1, y1) < uy) y1--; return [x0, y0, x1, y1]; };
    function mejor(q0, prof) {
      const q = ajusta(q0), id = q.map(n => n >> 1).join() + '|' + prof; if (memo.has(id)) return memo.get(id);
      const [x0, y0, x1, y1] = q, t = S(...q), w = x1 - x0, h = y1 - y0; let b = { v: 0, l: [] };
      if (t >= total * .012 && w >= 7 && h >= 5) {
        vistos++; const z = prob(N, x0, y0, w, h); let k = 0; for (let i = 1; i < nc - 1; i++) if (z[i] > z[k]) k = i; b = { v: (A * (1 - z[nc - 1]) + (1 - A) * z[k]) * t, l: [q] };
        if (prof && vistos < 2000) for (const ej of [0, 1]) {
          const n = ej ? h : w, min = Math.max(6, Math.round(n * .1)), d = Math.max(1, Math.round(n * .02)), L = [], usa = [];
          for (let i = min; i <= n - min; i++) L.push([(ej ? S(x0, Math.max(y0, y0 + i - d), x1, Math.min(y1, y0 + i + d)) : S(Math.max(x0, x0 + i - d), y0, Math.min(x1, x0 + i + d), y1)) / (2 * d) * n / t, i]);
          L.sort((p, s) => p[0] - s[0]);
          for (const [s, i] of L) {
            if (s > .75 || usa.length >= (prof > 2 ? 5 : 3)) break; if (usa.some(u => Math.abs(u - i) < n * .08)) continue; usa.push(i);
            const p = mejor(ej ? [x0, y0, x1, y0 + i] : [x0, y0, x0 + i, y1], prof - 1), u = mejor(ej ? [x0, y0 + i, x1, y1] : [x0 + i, y0, x1, y1], prof - 1), val = (p.v + u.v) * CORTE; if (val > b.v) b = { v: val, l: [...p.l, ...u.l] };
          }
        }
      }
      memo.set(id, b); return b;
    }
    return mejor([0, 0, W, H], 5).l.map(([a, b, c, d]) => ({ x: r.x + a * kx, y: r.y + b * ky, w: (c - a) * kx, h: (d - b) * ky }));
  }
  const PISO = .6, A = .7, CORTE = .94;

  // Qué signo puede ser una zona: { código: probabilidad }, de mayor a menor.
  function signo(img, r) {
    cargar(); const m = Math.max(r.w, r.h) * .35, x = Math.max(0, r.x - m), y = Math.max(0, r.y - m), z = { x, y, w: Math.min(img.width, r.x + r.w + m) - x, h: Math.min(img.height, r.y + r.h + m) - y };
    const { g, W, H, kx, ky } = gris(img, z, 260), N = piramide(g, W, H), n = red.nc - 1, p = new Float64Array(n), q = { x: (r.x - x) / kx, y: (r.y - y) / ky, w: r.w / kx, h: r.h / ky };
    for (const [dx, dy, e] of [[0, 0, 1], [.05, 0, 1], [-.05, 0, 1], [0, .05, 1], [0, -.05, 1], [0, 0, 1.1], [0, 0, .92]]) { const s = prob(N, q.x + dx * q.w + q.w * (1 - e) / 2, q.y + dy * q.h + q.h * (1 - e) / 2, q.w * e, q.h * e); let t = 0; for (let k = 0; k < n; k++) t += s[k]; for (let k = 0; k < n; k++) p[k] += s[k] / (t || 1) / 7; }
    const viejo = Reconocer.buscar(img, r, 999), de = Object.fromEntries(viejo.map(s => [s.c, s.p])), mx = viejo[0]?.p || 0; if (!viejo.length) return [];
    const l = red.signos.map((c, k) => [c, Math.log(p[k] + .003) + 14 * ((de[c] ?? 0) - mx)]).sort((a, b) => b[1] - a[1]), t = l.reduce((s, a) => s + Math.exp(a[1] - l[0][1]), 0);
    return l.map(([c, s]) => ({ c, p: Math.exp(s - l[0][1]) / t }));
  }

  // Compara lo visto (lista de { código: probabilidad }) con cada texto { s: [[códigos iguales], ...] }.
  function comparar(vistos, textos) {
    return textos.map(t => {
      const n = t.s.length, Q = [], a = new Set(), b = new Set(); let s = 0;
      t.s.forEach((cs, i) => vistos.forEach((p, j) => { let m = 0; for (const c of cs) m = Math.max(m, p[c] || 0); Q.push([Math.log((m + .004) / .025), i, j, m]); })); Q.sort((p, q) => q[0] - p[0]);
      const pares = []; for (const [val, i, j, m] of Q) { if (val <= 0) break; if (a.has(i) || b.has(j)) continue; a.add(i); b.add(j); s += val; pares.push([i, j, m]); }
      s -= .7 * (n - a.size) + .5 * (vistos.length - b.size); return { t, p: s / Math.sqrt(Math.max(n, vistos.length)), pares, n };
    }).sort((p, q) => q.p - p.p);
  }
  return { partir, signo, comparar };
})();
