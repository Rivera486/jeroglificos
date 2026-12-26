'use strict';
const $ = s => document.querySelector(s), vista = $('#vista');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const car = c => GARDINER[c] ? String.fromCodePoint(GARDINER[c]) : '□';
const jer = s => s.split(' ').map(c => esDudoso(c) ? '?' : car(c)).join(' ');
// Un signo dudoso guarda sus candidatos, del más al menos parecido: 'N5|Aa1|O49'.
const esDudoso = c => c.includes('|');
const codigos = l => l.map(c => esDudoso(c) ? '(dudoso: ' + c.split('|').slice(0, 3).join(' o ') + ')' : c).join(' ');
const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const TODO = [...REYES, ...FRASES, ...DIOSES];
// Hatshepsut es también el nombre de un lugar: en ese caso se añade "-persona".
const slug = n => { const s = norm(n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return LUGARES.some(l => l.id === s) ? s + '-persona' : s; };
const PERSONAJES = Object.fromEntries([...REYES, ...DIOSES].filter(x => BIO[x.n]).map(x => [slug(x.n), x]));
// Lo mejor de cada lugar, todo junto: las piezas del Gran Museo (museo.js) y las guías de los demás sitios (guias.js).
// foto = su foto; tema = su nombre en #saber. Una guía puede usar la foto general del lugar poniendo foto: '<id del lugar>'.
const PIEZAS = [...MUSEO.map(m => ({ ...m, lugar: 'museocairo', foto: 'gem-' + m.id, tema: 'gem-' + m.id })),
  ...Object.entries(GUIAS).flatMap(([lugar, l]) => l.map(p => ({ ...p, lugar, id: `${lugar}-${p.id}`, foto: p.foto || `${lugar}-${p.id}`, tema: `${lugar}-${p.id}` })))];
const piezasDe = lugar => PIEZAS.filter(p => p.lugar === lugar);
// Un tema es un lugar, un rey o un dios: todo lo que tiene artículo y se puede preguntar.
function tema(id) {
  const l = LUGARES.find(x => x.id === id); if (l) return { n: l.n, wiki: HISTORIA[id].wiki, texto: fichaTexto(l), volver: 'lugar/' + id, preguntas: PREGUNTAS };
  const m = PIEZAS.find(p => p.tema === id); if (m) return { n: m.n, wiki: [], texto: textoPieza(m), volver: 'pieza/' + m.id, preguntas: m.lugar === 'museocairo' ? PREGUNTAS_PIEZA : PREGUNTAS_COSA };
  const x = Object.hasOwn(PERSONAJES, id) ? PERSONAJES[id] : null; if (!x) return null;
  return { n: x.n, wiki: [BIO[x.n].wiki], texto: `${x.tipo === 'dios' ? 'Dios o diosa' : 'Rey o reina'}: ${x.n}.\n${BIO[x.n].s.map(p => p.join(': ')).join('\n')}`, volver: 'quien/' + id, preguntas: x.tipo === 'dios' ? PREGUNTAS_DIOS : PREGUNTAS_REY };
}
const SIG = Object.fromEntries(SIGNOS.map(s => [s.c, s]));
const VERSION_APP = '21'; // la misma que en sw.js
let sel = [], cat = 'todos', filtro = '';

function avisar(t) { $('#aviso').textContent = t; clearTimeout(avisar.t); avisar.t = setTimeout(() => $('#aviso').textContent = '', 4500); }

/* ---------- Internet solo con permiso: se pregunta dos veces, por si se pulsa sin querer ---------- */
let cerrarAviso = null;
function permisoRed(que, { titulo = '¿Quieres usar internet?', si = 'Sí, usar internet', no = 'No, seguir sin internet', alNo } = {}) {
  cerrarAviso?.(false);
  if (!navigator.onLine) { avisar('Ahora no tienes internet. Lo guardado en la app sigue funcionando.'); return Promise.resolve(false); }
  return new Promise(ok => {
    const d = document.createElement('dialog'), fin = v => { if (!d.isConnected) return; cerrarAviso = null; d.remove(); ok(v); }; cerrarAviso = fin;
    d.onclose = () => fin(false); // Android puede cerrarlo por su cuenta con el botón Atrás
    d.oncancel = e => { e.preventDefault(); fin(false); };
    d.innerHTML = `<h2>${titulo}</h2><p>${esc(que)}</p><div class="opciones"><button class="${alNo ? '' : 'pri'}" data-r="no">${no}</button><button class="${alNo ? 'pri' : ''}" data-r="si">${si}</button></div>`;
    d.onclick = e => {
      const r = e.target.closest('[data-r]')?.dataset.r; if (r === 'no') { alNo?.(); fin(false); } else if (r === 'seguro') fin(true);
      else if (r === 'si') {
        // El botón de aceptar cambia de sitio y tarda un momento en activarse: un doble toque no lo pulsa.
        d.innerHTML = '<h2>Confírmalo otra vez</h2><p>Se van a usar los datos del móvil o el wifi. Fuera de tu país pueden tener coste.</p><div class="opciones"><button data-r="seguro" disabled>Sí, estoy seguro: conectar</button><button class="pri" data-r="no">No, cancelar</button></div>';
        d.querySelector('.pri').focus(); setTimeout(() => { const b = d.querySelector('[data-r=seguro]'); if (b) b.disabled = false; }, 700);
      }
    };
    document.body.append(d); d.showModal();
  });
}

/* ---------- Buscador: sin importar el orden, admite signos dudosos, confundidos o que falten ---------- */
// C2 y C12 (figuras de Ra y Amón) equivalen a sus nombres escritos con signos.
const normal = c => c === 'C2' ? ['N5'] : c === 'C12' ? ['M17', 'Y5', 'N35'] : [EQUIVALENTES[c] || c];
const PARECIDOS = ['G1 G43 G17 G5 G39 G25 G36 G14', 'N5 Aa1 O49 W24', 'V30 V31 X1', 'N17 N36 N37 S29 N35', 'Y5 R4 Q3', 'M17 C10 M23', 'X8 D36 D40 D45', 'E11 E1 E20', 'E23 E15 F4', 'F12 U21 S42', 'Z2 Z1 Z4', 'R8 S38 S40', 'L1 L2'].map(g => g.split(' '));
const TEXTOS = TODO.flatMap(x => x.s.map(([et, s]) => { const crudo = {}; s.split(' ').forEach(c => normal(c).forEach(n => crudo[n] ??= normal(c).length > 1 ? n : c)); return { x, et, s, crudo, n: Object.keys(crudo) }; }));
// Un signo raro da más información que uno que sale en todas partes.
const PESO = {}; TEXTOS.forEach(t => t.n.forEach(n => PESO[n] = (PESO[n] || 0) + 1)); for (const n in PESO) PESO[n] = Math.log(1 + TEXTOS.length / PESO[n]);
const peso = n => PESO[n] || 3;
function buscar(lista, lugar) {
  const seguros = [...new Set(lista.filter(c => !esDudoso(c)).flatMap(normal))];
  const vistos = [...seguros.map(n => ({ n, p: peso(n), v: { [n]: 1 } })), ...lista.filter(esDudoso).map(c => { const v = {}; c.split('|').forEach((a, i) => normal(a).forEach(n => v[n] = Math.max(v[n] || 0, .9 - .04 * i))); return { p: 1.2, v }; })];
  for (const o of vistos) if (o.n) for (const g of PARECIDOS) if (g.includes(o.n)) for (const n of g) o.v[n] ??= .4;
  const aqui = LUGARES.find(l => l.id === lugar), mejor = new Map();
  for (const t of TEXTOS) {
    const pares = []; for (const o of vistos) for (const n of t.n) if (o.v[n]) pares.push([o.v[n] * peso(n), o, n]); if (!pares.length) continue;
    pares.sort((a, b) => b[0] - a[0]); const uso = new Map(), hay = new Map(); let m = 0;
    for (const [v, o, n] of pares) if (!uso.has(o) && !hay.has(n)) { uso.set(o, n); hay.set(n, o); m += v; }
    let tot = 0; for (const n of t.n) tot += peso(n); for (const o of vistos) tot += uso.has(o) ? peso(uso.get(o)) : o.p;
    const directos = t.n.filter(n => seguros.includes(n)).length, dentro = directos === t.n.length, exacto = dentro && vistos.length === t.n.length;
    let p = 2 * m / tot; if (aqui && (aqui.b.includes(t.x.n) || t.x.l?.includes(lugar))) p += .06;
    const r = { ...t, p, exacto, dentro, com: directos, total: t.n.length, coincide: t.n.filter(n => hay.get(n)?.n === n || (hay.has(n) && !hay.get(n).n)), confuso: t.n.filter(n => hay.get(n)?.n && hay.get(n).n !== n).map(n => [hay.get(n).n, n]), falta: t.n.filter(n => !hay.has(n)), sobra: vistos.filter(o => o.n && !uso.has(o)).map(o => o.n), aqui: p > 2 * m / tot };
    const a = mejor.get(t.x); if (!a || r.exacto > a.exacto || (r.exacto === a.exacto && r.p > a.p)) mejor.set(t.x, r);
  }
  return [...mejor.values()].filter(r => r.exacto || r.dentro || r.p >= .3).sort((a, b) => b.exacto - a.exacto || b.p - a.p);
}
// Reparte los resultados: seguros, probables y trozos reconocidos dentro de un texto más largo.
function interpretar(lista, lugar) {
  const r = buscar(lista, lugar), seguro = r.filter(q => q.exacto), trozos = r.filter(q => q.dentro && !q.exacto && q.x.tipo !== 'rey' && q.total > 1).sort((a, b) => b.total - a.total).slice(0, 4);
  const probable = r.filter(q => !q.exacto && !trozos.includes(q) && q.p >= .3).slice(0, 5);
  probable.forEach((q, i) => q.nivel = i === 0 && q.p >= .6 && q.p - (probable[1]?.p || 0) >= .08 ? 'La opción más probable' : q.p >= .5 ? 'Bastante posible' : 'Menos probable');
  return { seguro, probable, trozos };
}
const dib = n => `<span class="j">${car(n)}</span> ${esc((SIG[n]?.ve || n).toLowerCase())}`;
function porque(r) {
  const c = n => r.crudo[n] || n, f = [];
  if (r.aqui) f.push('Suele verse en el lugar donde estás.');
  if (r.coincide.length) f.push(`Encaja: <span class="j">${r.coincide.map(n => car(c(n))).join(' ')}</span>`);
  if (r.confuso.length) f.push(`¿Puede que sea ${r.confuso.map(([a, b]) => `${dib(c(b))} en vez de ${dib(a)}`).join('; ')}?`);
  if (r.falta.length) f.push(`<strong>Para confirmarlo, busca:</strong> ${r.falta.slice(0, 4).map(n => dib(c(n))).join('; ')}`);
  if (r.sobra.length) f.push(`No encaja: <span class="j">${r.sobra.map(car).join(' ')}</span>`);
  return `<ul class="motivos">${f.map(x => `<li>${x}</li>`).join('')}</ul>`;
}
function ficha(x, r, entera) {
  const conf = !r ? '' : r.exacto ? '<p class="alta">Coinciden todos los signos</p>' : r.nivel ? `<p class="baja">${r.nivel}</p>${porque(r)}` : '<p class="alta">Está completa entre tus signos</p>';
  const esc1 = (r ? [[r.et, r.s]] : x.s).map(([e, s]) => `${e ? `<p class="s">${e === 'reina' ? 'Cartucho de la reina' : 'Nombre de ' + esc(e)}</p>` : ''}<p class="j g">${jer(s)}</p>`).join('');
  return `<article class="res"><p class="s">${{ rey: 'Rey o reina', frase: 'Frase', dios: 'Dios' }[x.tipo]}${x.f ? ', ' + esc(x.f) : ''}</p><h3>${esc(x.n)}</h3>${conf}${esc1}${x.son ? `<p><em>${esc(x.son)}</em></p>` : ''}${x.tr ? `<p>${x.trDe ? `Significado de su nombre de ${x.trDe}: ` : ''}<strong>${esc(x.tr)}</strong></p>` : ''}${x.v ? `<p>Cómo reconocerlo: ${esc(x.v)}</p>` : ''}<p>${esc(x.h)}</p>${!entera && BIO[x.n] ? `<a class="boton" href="#quien/${slug(x.n)}">Leer su historia completa</a>` : ''}</article>`;
}

/* ---------- Leer ---------- */
function leer() {
  const cats = ['todos', ...new Set(SIGNOS.map(s => s.cat))];
  vista.innerHTML = `<h2>Leer jeroglíficos</h2><a class="boton pri ancho" href="#foto">Leer con una foto</a><h3>O marca los signos que ves</h3><p class="s">Busca un óvalo con dibujos dentro: ahí va el nombre de un rey. El orden da igual.</p>
  <details><summary><strong>Cómo se usa</strong></summary><ol><li>Toca abajo los dibujos que veas en la pared. Irán apareciendo en el óvalo.</li><li>Si no encuentras uno, escribe lo que parece.</li><li>Pulsa Ver resultados. Si no es seguro, verás las opciones más probables y qué signo buscar para decidir.</li><li>Si no sale nada, guárdalo en Dudas y pregúntalo cuando tengas internet.</li></ol></details>
  <div class="cartucho"><div class="ovalo" id="ov"></div><div class="fila"><button id="ver" class="pri">Ver resultados</button><button id="borrar">Vaciar</button></div></div>
  <label for="q">Buscar un signo por lo que parece</label><input id="q" type="search" placeholder="pato, sol, cesto, letra N..." value="${esc(filtro)}">
  <div class="cats" role="group" aria-label="Tipo de signo">${cats.map(c => `<button data-cat="${c}" aria-pressed="${c === cat}">${c[0].toUpperCase() + c.slice(1)}</button>`).join('')}</div>
  <div class="rejilla" id="rej"></div><section id="res" tabindex="-1"></section>`;
  enlazarSel(); pintarRej();
  $('#q').oninput = e => { filtro = e.target.value; pintarRej(); };
  $('.cats').onclick = e => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; filtro = $('#q').value = ''; document.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === b)); pintarRej(); };
  $('#rej').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { sel.push(b.dataset.c); pintarSel(); } };
}
function enlazarSel() {
  pintarSel();
  $('#ov').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { sel.splice(+b.dataset.i, 1); pintarSel(); } };
  $('#borrar').onclick = () => { sel = []; pintarSel(); };
  $('#ver').onclick = () => { if (sel.length) location.hash = 'resultado'; else avisar('Marca primero algún signo'); };
}

/* ---------- Leer una foto: entera o el recuadro que elija el usuario ---------- */
// Foto abierta: v = zona visible, r = recuadro elegido, z = signos encontrados (null si aún no se ha leído). Todo en píxeles de la foto.
let fo = null;
const gemelos = {}; for (const [a, b] of Object.entries(EQUIVALENTES)) (gemelos[b] ??= [b]).push(a);
const PATRONES = TODO.flatMap(x => x.s.map(([et, s]) => ({ x, et, s: s.split(' ').map(c => { const b = EQUIVALENTES[c] || c; return b === 'N35' ? ['N35', 'S3'] : gemelos[b] || [c]; }) }))); // la corona roja también vale por la N
// Qué textos encajan con los signos de la foto: los más probables y las frases que se ven completas dentro.
function posibilidades(z, lugar) {
  const aqui = LUGARES.find(l => l.id === lugar), l = Lector.comparar(z.map(s => Object.fromEntries(s.l.map(q => [q.c, q.p]))), PATRONES), u = [];
  // Un rey con muchos monumentos en la ruta es más probable.
  for (const r of l) { r.p += .07 * Math.min(5, r.t.x.l?.length || 0); if (aqui && (aqui.b.includes(r.t.x.n) || r.t.x.l?.includes(lugar))) r.p += .3; }
  l.sort((a, b) => b.p - a.p); for (const r of l) if (r.p > 0 && r.pares.length > 1 + (z.length > 3) - (z.length < 2) && !u.some(q => q.t.x === r.t.x)) u.push(r);
  const top = u.slice(0, 5), dentro = l.filter(r => !top.some(q => q.t.x === r.t.x) && r.t.x.tipo !== 'rey' && r.n > 1 && r.pares.length === r.n && r.pares.every(q => q[2] > .3)).slice(0, 3);
  return { top, dentro };
}
function foto() {
  vista.innerHTML = `<p><a class="boton" href="#leer">Volver</a></p><h2>Leer una foto</h2>
  <p class="s">Haz la foto de frente y de cerca. Lo mejor es que un solo óvalo con signos (cartucho) llene la pantalla.</p>
  <div class="fila"><label class="boton ${fo ? '' : 'pri'}" for="cam">Hacer foto</label><input id="cam" type="file" accept="image/*" capture="environment"><label class="boton" for="gal">Elegir de la galería</label><input id="gal" type="file" accept="image/*"></div>
  <div id="zona" ${fo ? '' : 'hidden'}><p id="guia" role="status"></p><canvas id="lz" aria-label="Foto. Arrastra el dedo para rodear una parte"></canvas>
  <div class="fila" id="acc"></div><section id="lect" aria-live="polite"></section></div>`;
  $('#cam').onchange = $('#gal').onchange = async e => {
    const f = e.target.files[0]; if (!f) return; avisar('Preparando foto...');
    try { const blob = await reducir(f), img = await createImageBitmap(blob); fo?.img.close(); fo = { blob, img, v: { x: 0, y: 0, w: img.width, h: img.height }, r: null, z: null }; $('#aviso').textContent = ''; if (location.hash === '#foto') foto(); }
    catch { avisar('No he podido leer esa imagen. Prueba con otra.'); e.target.value = ''; }
  };
  if (!fo) return;
  const lz = $('#lz'), cx = lz.getContext('2d'), entera = () => ({ x: 0, y: 0, w: fo.img.width, h: fo.img.height });
  const pintar = () => {
    const { v, r, z, img } = fo, W = vista.clientWidth - 32, k = Math.min(W / v.w, innerHeight * .5 / v.h), dpr = devicePixelRatio || 1;
    lz.style.width = v.w * k + 'px'; lz.style.height = v.h * k + 'px'; lz.width = Math.round(v.w * k * dpr); lz.height = Math.round(v.h * k * dpr);
    cx.drawImage(img, v.x, v.y, v.w, v.h, 0, 0, lz.width, lz.height); const q = lz.width / v.w;
    const caja = b => { const a = [(b.x - v.x) * q, (b.y - v.y) * q, b.w * q, b.h * q]; cx.lineWidth = 5 * dpr; cx.strokeStyle = '#14262e'; cx.strokeRect(...a); cx.lineWidth = 3 * dpr; cx.strokeStyle = '#f0be5a'; cx.strokeRect(...a); return a; };
    (z || []).forEach((s, i) => { const [x, y] = caja(s), t = 20 * dpr; cx.fillStyle = '#f0be5a'; cx.fillRect(x, y, t * (i > 8 ? 1.4 : 1), t); cx.fillStyle = '#14262e'; cx.font = `bold ${15 * dpr}px system-ui,sans-serif`; cx.fillText(i + 1, x + 5 * dpr, y + 15.5 * dpr); });
    if (r) caja(r);
  };
  const punto = e => { const b = lz.getBoundingClientRect(), { v } = fo, l = n => Math.min(1, Math.max(0, n)); return [v.x + l((e.clientX - b.left) / b.width) * v.w, v.y + l((e.clientY - b.top) / b.height) * v.h]; };
  const traducir = async () => { try { trabajo = { foto: await zonaVisible(), vuelta: 'foto' }; location.hash = 'traduccion'; } catch { avisar('No he podido preparar la foto. Prueba con otra.'); } };
  const guardar = () => { borrador = { foto: fo.blob, lugar: lugarReciente, signos: fo.z?.length ? fo.z.map(s => s.l.slice(0, s.fijo ? 1 : 3).map(q => q.c).join('|')) : undefined }; location.hash = 'nueva'; };
  const mostrar = () => {
    pintar(); const { r, z } = fo;
    if (!z) {
      $('#guia').innerHTML = r ? '<strong>Se leerá solo lo que has rodeado.</strong>' : '<strong>Se leerá la foto entera.</strong> Si solo quieres una parte, rodéala con el dedo.';
      const con = '<button id="tr" class="ancho">Traducir con internet</button>', sin = '<button id="sin" class="ancho">Leer sin internet</button>';
      $('#acc').innerHTML = (navigator.onLine ? con + sin : sin + con).replace('ancho', 'pri ancho') + `${r ? '<button id="toda">Mejor la foto entera</button>' : ''}<button id="aduda">Guardar foto en Dudas</button>`;
      $('#lect').innerHTML = `<p class="s">Con internet se traduce el texto completo. Sin internet, la app busca los signos y te dice a qué reyes, dioses o frases se parecen.${r ? '' : ' En una pared entera falla mucho: rodea un solo óvalo.'}</p>`;
      $('#sin').onclick = leerZona; if (r) $('#toda').onclick = () => { fo.r = null; mostrar(); };
    } else {
      $('#guia').innerHTML = '<strong>Tiene que haber un recuadro por signo.</strong> Toca uno para quitarlo. Rodea con el dedo el que falte. No hace falta que sepas cuál es.';
      $('#acc').innerHTML = `${z.length ? '<button id="limpia">Quitar todos</button>' : ''}<button id="otra">Elegir otra zona</button><button id="tr">Traducir con internet</button><button id="aduda">Guardar en Dudas</button>`;
      if (z.length) $('#limpia').onclick = () => { fo.z = []; fo.auto = false; mostrar(); }; $('#otra').onclick = () => { fo.z = fo.r = null; fo.v = entera(); mostrar(); };
      lectura();
    }
    $('#tr').onclick = traducir; $('#aduda').onclick = guardar;
  };
  const lectura = () => {
    const z = fo.z; if (!z.length) { $('#lect').innerHTML = '<p>Rodea con el dedo los signos, uno a uno. Con tres o cuatro ya suele haber una buena pista.</p>'; return; }
    const { top, dentro } = posibilidades(z, lugarReciente), una = (r, i) => `<li><details><summary><strong>${i ? i + '. ' : ''}${esc(r.t.x.n)}</strong><br><span class="s">${esc({ rey: 'Rey o reina', frase: 'Frase', dios: 'Dios' }[r.t.x.tipo])}${r.t.x.tr ? ': ' + esc(r.t.x.tr) : ''}. Encajan ${r.pares.length} de sus ${r.n} signos</span></summary>${ficha(r.t.x)}</details></li>`;
    $('#lect').innerHTML = `${top.length ? `<h3>Puede que ponga</h3>${fo.auto ? '<p class="baja">Primer intento. Suele fallar si los recuadros no coinciden con los signos. Corrígelos en la foto y acertará mucho más.</p>' : ''}<p class="s">De más a menos probable. Es una pista: compárala con el dibujo antes de darla por buena.${z.length < 3 ? ' Con tan pocos signos es fácil equivocarse; rodea alguno más.' : ''}</p><ul class="lista">${top.map((r, i) => una(r, i + 1)).join('')}</ul>` : '<p class="baja">Con estos signos no me sale ningún texto conocido. Revisa los recuadros o tradúcela con internet.</p>'}
    ${dentro.length ? `<h3>También podría contener</h3><ul class="lista">${dentro.map(r => una(r)).join('')}</ul>` : ''}
    <label for="lu">¿Dónde estás? (ayuda a acertar)</label><select id="lu">${opcionesLugar()}</select>
    <h3>Signos que creo ver</h3><p class="s">No tienes que hacer nada. Si reconoces uno que está mal, ábrelo y elige el bueno.</p>
    <ul class="lista">${z.map((s, i) => `<li><details><summary>${i + 1}. <span class="j g">${car(s.l[0].c)}</span> ${esc(SIG[s.l[0].c].ve)}${s.fijo ? ' (elegido por ti)' : ''}</summary><div class="rejilla">${s.l.slice(0, 12).map(({ c }) => `<button class="signo" data-z="${i}" data-c="${c}"><span class="j">${car(c)}</span>${esc(SIG[c].ve)}</button>`).join('')}</div><p></p></details></li>`).join('')}</ul>`;
    $('#lu').value = lugarReciente; $('#lu').onchange = e => { ponerLugar(e.target.value); lectura(); };
  };
  $('#lect').onclick = e => { const b = e.target.closest('[data-z]'); if (!b) return; const s = fo.z[b.dataset.z]; s.fijo = true; s.l = [{ c: b.dataset.c, p: 1 }, ...s.l.filter(q => q.c !== b.dataset.c).map(q => ({ c: q.c, p: 0 }))]; lectura(); avisar('Cambiado: ' + SIG[b.dataset.c].ve); };
  const pausa = () => new Promise(r => setTimeout(r, 30));
  async function leerZona() {
    const yo = fo, zona = fo.r || fo.v, todo = zona.w === fo.img.width && zona.h === fo.img.height; if (Math.min(zona.w, zona.h) < 24) return avisar('Esa parte es demasiado pequeña. Haz la foto más de cerca.');
    // Si se sale a medias o falla, la foto vuelve a estar entera, con el mismo recuadro marcado.
    const deshacer = () => { yo.z = null; yo.v = { x: 0, y: 0, w: yo.img.width, h: yo.img.height }; yo.r = todo ? null : zona; };
    fo.v = zona; fo.r = null; pintar(); $('#guia').textContent = 'Buscando signos. Tarda unos segundos...'; $('#acc').innerHTML = $('#lect').innerHTML = ''; ocupado = true; await pausa();
    try {
      const l = Lector.partir(yo.img, zona), z = []; for (const r of l) { if (fo !== yo || !lz.isConnected) return deshacer(); const s = Lector.signo(yo.img, r); if (s.length) z.push({ ...r, l: s }); await pausa(); }
      if (fo !== yo || !lz.isConnected) return deshacer(); fo.z = z; fo.auto = true; mostrar();
      if (!z.length) $('#lect').innerHTML = '<p class="baja">Ahí no distingo signos. Rodéalos con el dedo uno a uno, o haz otra foto más de cerca y con luz de lado.</p>';
      else if (z.length > 12) $('#lect').insertAdjacentHTML('afterbegin', '<p class="baja">Hay demasiados signos juntos para acertar. Pulsa «Elegir otra zona» y rodea un solo óvalo.</p>');
    } catch { deshacer(); if (fo === yo && lz.isConnected) { mostrar(); avisar('No he podido leerla. Prueba con otra zona.'); } } finally { ocupado = false; }
  }
  let ini = null, ocupado = false;
  lz.onpointerdown = e => { if (!e.isPrimary || ocupado) return; ini = { p: punto(e), x: e.clientX, y: e.clientY }; try { lz.setPointerCapture(e.pointerId); } catch { } fo.r = null; pintar(); };
  lz.onpointermove = e => { if (!ini || !e.isPrimary) return; const p = punto(e), i = ini.p; fo.r = { x: Math.min(i[0], p[0]), y: Math.min(i[1], p[1]), w: Math.abs(p[0] - i[0]), h: Math.abs(p[1] - i[1]) }; pintar(); };
  lz.onpointercancel = () => { ini = null; fo.r = null; mostrar(); };
  lz.onpointerup = e => {
    if (!ini) return; const toque = Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < 12, [x, y] = ini.p, r = fo.r; ini = null;
    if (!fo.z) { if (toque || !r || Math.min(r.w, r.h) < 4) fo.r = null; return mostrar(); }
    fo.r = null;
    if (toque) { const s = fo.z.filter(q => x >= q.x && y >= q.y && x <= q.x + q.w && y <= q.y + q.h).sort((a, b) => a.w * a.h - b.w * b.h)[0]; if (s) { fo.auto = false; fo.z = fo.z.filter(q => q !== s); avisar('Recuadro quitado'); } return mostrar(); }
    if (!r || Math.max(r.w, r.h) < 24 || Math.min(r.w, r.h) < 4) { avisar('Ese signo se ve demasiado pequeño. Acércate más.'); return mostrar(); }
    const l = Lector.signo(fo.img, r); if (!l.length) { avisar('Ahí no distingo ningún dibujo'); return mostrar(); }
    // El recuadro nuevo sustituye al que ocupaba casi el mismo sitio.
    const tapa = q => Math.max(0, Math.min(q.x + q.w, r.x + r.w) - Math.max(q.x, r.x)) * Math.max(0, Math.min(q.y + q.h, r.y + r.h) - Math.max(q.y, r.y)); fo.z = [...fo.z.filter(q => tapa(q) < .45 * (q.w * q.h + r.w * r.h - tapa(q))), { ...r, l }]; fo.auto = false; mostrar();
  };
  let ancho = vista.clientWidth; // al girar el móvil hay que volver a encajar la foto
  onresize = () => { if (lz.isConnected && vista.clientWidth !== ancho) { ancho = vista.clientWidth; pintar(); } };
  mostrar(); setTimeout(Reconocer.preparar, 50);
}
function pintarSel() {
  $('#ov').innerHTML = sel.length ? sel.map((c, i) => `<button class="j" data-i="${i}" aria-label="Quitar ${esDudoso(c) ? 'signo dudoso' : esc(SIG[c].ve)}">${esDudoso(c) ? '?' : car(c)}</button>`).join('') : '<span class="s">Aquí aparecerán. Toca uno para quitarlo.</span>';
  $('#ov').scrollLeft = 1e5;
}
function pintarRej() {
  const f = norm(filtro.trim());
  const l = SIGNOS.filter(s => f ? norm([s.c, s.cat, s.ve, s.son, s.sig].join(' ')).includes(f) : cat === 'todos' || s.cat === cat);
  $('#rej').innerHTML = l.map(s => `<button class="signo" data-c="${s.c}"><span class="j">${car(s.c)}</span>${esc(s.ve)}</button>`).join('') || '<p>No hay ningún signo así. Prueba otra palabra o guarda una foto en Dudas.</p>';
}
function resultado() {
  if (!sel.length) return location.replace('#leer');
  const { seguro, probable, trozos } = interpretar(sel, lugarReciente), reyes = seguro.filter(x => x.x.tipo === 'rey').length;
  const pocos = sel.length === 1 && !seguro.length;
  const lista = l => l.map(x => ficha(x.x, x)).join('');
  vista.innerHTML = `<h2>Resultado</h2><p class="j g">${jer(sel.join(' '))}</p>
  <label for="lu">¿Dónde estás? (ayuda a ordenar las opciones)</label><select id="lu">${opcionesLugar()}</select>
  ${reyes > 1 ? '<p class="baja" style="margin-top:14px">Varios reyes usaron este mismo nombre. Mira el otro óvalo que suele haber al lado para distinguirlos.</p>' : ''}
  ${lista(seguro)}
  ${!seguro.length && probable.length ? `<h3>No es seguro. Lo más probable es:</h3><p class="s">${pocos ? 'Con un solo signo hay muchas posibilidades. Añade otro para afinar.' : 'De más a menos probable. Mira si está el signo que falta para decidir.'}</p>${lista(probable)}` : ''}
  ${trozos.length ? `<h3>También reconozco dentro</h3>${lista(trozos)}` : ''}
  ${seguro.length && probable.length ? `<details><summary>Si no te encaja, otras posibilidades</summary>${lista(probable.slice(0, 3))}</details>` : ''}
  ${!seguro.length && !probable.length && !trozos.length ? '<p style="margin-top:14px">No tengo ninguna opción razonable para esta combinación. Puede ser un texto que no está en la app.</p>' : ''}
  <h3>Signo a signo</h3><ul class="lista">${[...new Set(sel)].map(c => esDudoso(c) ? `<li style="padding:10px 0"><strong>Signo dudoso.</strong> Se parece a: ${c.split('|').slice(0, 4).map(dib).join('; ')}</li>` : `<li style="padding:10px 0"><span class="j g">${car(c)}</span> ${esc(SIG[c].ve)}. ${SIG[c].son !== '-' ? `Suena <strong>${esc(SIG[c].son)}</strong>. ` : ''}${esc(SIG[c].sig)}</li>`).join('')}</ul>
  <div class="fila"><a class="boton" href="#leer">Cambiar signos</a><button class="pri" id="aduda">Guardar en Dudas</button></div>`;
  $('#lu').value = lugarReciente; $('#lu').onchange = e => { ponerLugar(e.target.value); resultado(); };
  $('#aduda').onclick = () => { borrador = { signos: [...sel], lugar: lugarReciente }; location.hash = 'nueva'; };
}
/* ---------- Traducir la foto entera con internet ---------- */
let trabajo = null, enCurso = null; // trabajo: { foto, lugar, nota, signos, id, vuelta }
// Si el usuario ha ampliado una zona, se envía solo esa zona.
function zonaVisible() {
  const { img, blob } = fo, v = fo.r || fo.v; if (v.w === img.width && v.h === img.height) return blob;
  const c = document.createElement('canvas'), k = Math.min(3, Math.max(1, 1000 / Math.max(v.w, v.h))); c.width = Math.round(v.w * k); c.height = Math.round(v.h * k);
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, v.x, v.y, v.w, v.h, 0, 0, c.width, c.height);
  return new Promise((ok, mal) => c.toBlob(b => b ? ok(b) : mal(), 'image/jpeg', .92));
}
const opcionesLugar = () => `<option value="">Sin indicar</option>${LUGARES.map(l => `<option value="${l.id}">${esc(l.ciudad)}: ${esc(l.n)}</option>`).join('')}`;
const formato = t => t.split('\n').map(l => l.trim()).filter(l => l && !/^[-*_]{3,}$/.test(l)).map(l => {
  const h = l.match(/^#+\s+(.*)/), s = esc(h ? h[1] : l.replace(/^[-*]\s+/, '• ')).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*([^\s*][^*]*?)\*/g, '<em>$1</em>');
  return h ? `<h3>${s}</h3>` : `<p>${s}</p>`;
}).join('');
function traduccion() {
  const d = trabajo; if (!d) return location.replace('#foto');
  const conClave = !!Traducir.clave.leer(), volver = d.id ? 'duda/' + d.id : 'foto';
  vista.innerHTML = `<p><a class="boton" href="#${volver}">Volver</a></p><h2>Traducir con internet</h2><img class="foto" alt="Foto que se va a traducir" src="${url(d.foto)}">
  <label for="lu">Lugar (ayuda a acertar)</label><select id="lu">${opcionesLugar()}</select>
  ${conClave ? '<div class="fila"><button class="pri" id="ya">Traducir ahora</button><button id="no" hidden>Cancelar</button></div><p class="s">La foto se envía a Claude con tu clave. Suele costar unos céntimos. Mientras responde, no salgas de esta pantalla ni cambies de app.</p>'
    : '<p style="margin-top:14px">Envía la foto y la pregunta a la app de IA que tengas en el móvil. O activa la traducción aquí dentro con una clave propia, que es de pago.</p>'}
  <div class="fila"><button id="co" class="${conClave ? '' : 'pri'}">Compartir con mi app de IA</button>${conClave ? '' : '<a class="boton" href="#ajustes">Activar dentro de la app</a>'}</div>
  <p id="est" role="status"></p><section id="sal"></section><div id="fin"></div>`;
  const lu = $('#lu'); lu.value = d.lugar || lugarReciente; lu.onchange = () => { ponerLugar(d.lugar = lu.value); }; d.lugar = lu.value;
  $('#co').onclick = () => compartir(d);
  if (d.respuesta) terminar(d);
  if (!conClave) return;
  $('#ya').onclick = async () => {
    if (!navigator.onLine) { $('#est').innerHTML = '<span class="baja">Ahora no tienes internet.</span>'; return ofrecerDuda(d); }
    if (!await permisoRed('Se enviará la foto a Claude para traducirla. Se paga con tu clave.')) return;
    const ya = $('#ya'), no = $('#no'), est = $('#est'), sal = $('#sal'), ctl = enCurso = new AbortController(), t0 = Date.now();
    ya.disabled = true; no.hidden = false; no.onclick = () => ctl.abort(); sal.innerHTML = $('#fin').innerHTML = ''; let escrito = false;
    const tic = () => { est.textContent = `${escrito ? 'Escribiendo la respuesta' : 'Leyendo la foto. Puede tardar un minuto o más'} (${Math.round((Date.now() - t0) / 1000)} s)`; }; tic(); const reloj = setInterval(tic, 1000);
    try {
      const r = await Traducir.foto({ blob: d.foto, pistas: pistas(d), señal: ctl.signal, alTexto: t => { escrito = true; sal.innerHTML = formato(t); } });
      d.respuesta = r.texto; est.textContent = `Lista en ${Math.round((Date.now() - t0) / 1000)} s. Coste aproximado: ${r.coste.toFixed(2).replace('.', ',')} $.${r.cortado ? ' La respuesta era muy larga y está cortada.' : ''}`;
      if (d.id) { try { await guardarRespuesta(d); est.textContent += ' Guardada en la duda.'; } catch { est.textContent += ' No se ha podido guardar en la duda.'; } }
      if (est.isConnected) terminar(d);
    } catch (e) {
      est.innerHTML = e.cancelado ? 'Cancelado.' : `<span class="baja">${esc(e.message)}</span>`; if (est.isConnected) { if (d.respuesta) terminar(d); else if (!e.cancelado) ofrecerDuda(d); }
    } finally { clearInterval(reloj); ya.disabled = false; ya.textContent = 'Traducir otra vez'; no.hidden = true; if (enCurso === ctl) enCurso = null; }
  };
}
const pistas = d => `Foto hecha en: ${nomLugar(d.lugar)}.${d.nota ? ` Nota del visitante: ${d.nota}.` : ''}${d.signos ? ` Signos que el visitante cree ver (códigos Gardiner): ${codigos(d.signos)}.` : ''} ¿Qué pone?`;
async function guardarRespuesta(d) { const g = await op('readonly', s => s.get(d.id)); if (g) await op('readwrite', s => s.put({ ...g, lugar: d.lugar || g.lugar, respuesta: d.respuesta })); contar(); }
async function guardarDuda(d) { const id = Date.now(), { foto, lugar, nota, signos, respuesta } = d; await op('readwrite', s => s.put({ id, foto, lugar, nota, signos, respuesta })); d.id = id; navigator.storage?.persist?.(); contar(); }
const botonGuardar = (d, texto) => { $('#fin').innerHTML = `<div class="fila"><button id="gd">${texto}</button></div>`; $('#gd').onclick = async e => { const b = e.currentTarget, fin = $('#fin'); b.disabled = true; try { await guardarDuda(d); fin.innerHTML = '<p class="alta">Guardada en Dudas. Podrás verla sin internet.</p>'; } catch { b.disabled = false; avisar('No se ha podido guardar. Revisa si queda espacio.'); } }; };
function ofrecerDuda(d) { if (!d.id) botonGuardar(d, 'Guardar en Dudas para luego'); }
function terminar(d) { $('#sal').innerHTML = formato(d.respuesta) + '<p class="s">La IA puede equivocarse. Compárala con el cartel del lugar o con la app.</p>'; if (!d.id) botonGuardar(d, 'Guardar para verla sin internet'); }
let lugarReciente = (() => { try { return localStorage.getItem('lugar') || ''; } catch { return ''; } })();
const ponerLugar = v => { lugarReciente = v; try { localStorage.setItem('lugar', v); } catch { } };

async function compartir(d, texto = pregunta(d)) {
  if (!await permisoRed('Se abrirá otra app con la pregunta' + (d.foto ? ' y la foto' : '') + '. Esa app usará internet para responder.')) return;
  const datos = { text: texto };
  if (d.foto) { const f = new File([d.foto], 'jeroglifico.jpg', { type: 'image/jpeg' }); if (navigator.canShare?.({ files: [f] })) datos.files = [f]; }
  const copiada = copiar(d, texto);
  if (!navigator.share) return avisar(await copiada ? 'Aquí no se puede compartir. Pregunta copiada.' : 'Aquí no se puede compartir.');
  try { await navigator.share(datos); } catch (e) { if (e.name !== 'AbortError') avisar('No se ha podido compartir.'); }
}
const copiar = async (d, texto = pregunta(d)) => { try { await navigator.clipboard.writeText(texto); return true; } catch { return false; } };

function ajustes() {
  const hay = !!Traducir.clave.leer();
  vista.innerHTML = `<h2>Traducción dentro de la app</h2><p>Con una clave propia de Claude, la app traduce la foto entera sin salir de ella. Se paga por uso y va aparte de la app de Claude.</p>
  <ol><li>Crea la clave en platform.claude.com, dentro de un espacio de trabajo solo para esta app.</li><li>Pon a ese espacio un límite de gasto bajo.</li><li>Pégala directamente aquí. No se la envíes a nadie.</li></ol>
  <p class="${hay ? 'alta' : 's'}">${hay ? 'Hay una clave guardada en este móvil.' : 'No hay ninguna clave guardada.'}</p>
  <label for="cl">${hay ? 'Cambiar la clave' : 'Clave'}</label><input id="cl" type="password" autocomplete="off" autocapitalize="off" spellcheck="false">
  <div class="fila"><button class="pri" id="gc">Comprobar y guardar</button>${hay ? '<button id="bc">Quitar la clave</button>' : ''}</div><p id="ec" role="status"></p>
  <p class="s">Se guarda sin cifrar en este navegador y solo se envía a Claude. Si pierdes el móvil, borra la clave en la consola.</p><p><a class="boton" href="#foto">Ir a la foto</a></p>`;
  $('#gc').onclick = async () => {
    const k = $('#cl').value.trim(), e = $('#ec'), gc = $('#gc'); if (!k) return avisar('Pega primero la clave');
    if (!await permisoRed('Se comprobará la clave con Claude. No tiene coste.')) return;
    e.textContent = 'Comprobando...'; gc.disabled = true;
    try { await Traducir.comprobar(k); Traducir.clave.guardar(k); avisar('Clave guardada'); if (location.hash === '#ajustes') ajustes(); }
    catch (x) { e.innerHTML = `<span class="baja">${esc(x.claro ? x.message : 'No se ha podido guardar en este navegador.')}</span>`; gc.disabled = false; }
  };
  if (hay) $('#bc').onclick = () => { Traducir.clave.borrar(); ajustes(); avisar('Clave quitada de este móvil'); };
}

/* ---------- Fotos de los lugares: miniatura junto al nombre y grande al tocarla ---------- */
// Hay lugares y piezas con el mismo id (obelisco, hatshepsut): las fotos de las piezas llevan siempre gem- delante.
const piezaFoto = id => LUGARES.some(l => l.id === id) ? null : PIEZAS.find(m => m.foto === id), nomFoto = id => piezaFoto(id)?.n || nomLugar(id);
const mini = id => `<button class="mini" data-foto="${id}" aria-label="Ampliar la foto: ${esc(nomFoto(id))}"><img src="${MINIS[id]}" alt="" width="72" height="72" loading="lazy" decoding="async"></button>`;
const filaLugar = (l, sub = '', guia) => `<li class="confoto">${mini(l.id)}<a href="#lugar/${l.id}"><strong>${esc(l.n)}</strong>${sub ? `<br><span class="s">${esc(sub)}</span>` : ''}</a>${guia ? `<a class="boton" href="${rutaGuia(l.id)}">Lo mejor que ver aquí (${piezasDe(l.id).length})</a><a class="boton" href="#mapa/${l.id}">Distancia y mapa</a>` : ''}</li>`;
// Las grandes van en una caja aparte de la app: así no hay que bajarlas otra vez con cada versión.
const CAJA_FOTOS = 'fotos-lugares-1', archivo = id => `foto-${id}.jpg`;
async function fotosQueFaltan() {
  const ks = new Set((await (await caches.open(CAJA_FOTOS)).keys()).map(r => r.url.split('/').pop()));
  return Object.keys(FOTOS).filter(id => !ks.has(archivo(id)));
}
// Las fotos de las guías vienen juntas en lotes (lote-*.bin) para no subir tantos archivos. LOTES = { archivo: [[id, bytes], ...] }.
const PESOS = {}, LOTE_DE = {}; for (const [f, l] of Object.entries(LOTES)) for (const [id, b] of l) { PESOS[id] = b / 1048576; LOTE_DE[id] = f; }
const pesoFotos = (ids, mas = 0) => `unos ${Math.max(1, Math.round(ids.reduce((t, id) => t + (PESOS[id] || .82), mas)))} MB`;
let bajandoFotos = false, bajandoTextos = false, lleno = false; // lleno: no queda espacio en el móvil
const sinSitio = e => e?.name === 'QuotaExceededError' && (lleno = true);
// Lee un archivo a trozos. Si pasan 25 segundos sin llegar nada, se da por perdido: el wifi de un hotel puede quedarse colgado.
async function leerRed(ruta, corte, headers, trozo) {
  const c = new AbortController(), fin = () => c.abort(); let reloj; const vivo = () => { clearTimeout(reloj); reloj = setTimeout(fin, 25000); };
  if (corte?.aborted) fin(); corte?.addEventListener('abort', fin);
  try {
    vivo(); const r = await fetch(ruta, { cache: 'reload', signal: c.signal, headers }); if (!r.ok) throw new Error('red');
    const l = r.body.getReader(); for (;;) { const { done, value } = await l.read(); if (done) break; vivo(); await trozo(value, r.status); vivo(); }
  } finally { clearTimeout(reloj); corte?.removeEventListener('abort', fin); fin(); }
}
const esJpg = p => p?.[0] === 0xFF && p[1] === 0xD8; // si no lo es, puede ser la página de acceso del wifi
const respuesta = partes => new Response(new Blob(partes, { type: 'image/jpeg' }), { headers: { 'content-type': 'image/jpeg' } });
async function traerFoto(id, corte) {
  const partes = []; await leerRed(archivo(id), corte, {}, v => { partes.push(v); });
  if (!esJpg(partes[0])) throw new Error('no es una foto'); return respuesta(partes);
}
// Un lote trae varias fotos seguidas. Cada una se guarda en cuanto llega entera, así un corte no pierde las anteriores.
// Si ya están las primeras, pide solo desde la que falta (salvo con "entero", por si el servidor no lo hace bien).
async function traerLote(f, faltan, guardar, corte, entero) {
  const l = LOTES[f], desde = l.findIndex(([id]) => faltan.has(id)), salto = entero ? 0 : l.slice(0, desde).reduce((t, [, b]) => t + b, 0);
  let i = -1, buf, n = 0;
  await leerRed(f, corte, salto ? { Range: `bytes=${salto}-` } : {}, async (v, estado) => {
    if (i < 0) { i = salto && estado === 206 ? desde : 0; buf = new Uint8Array(l[i][1]); }
    for (let o = 0; o < v.length && i < l.length;) {
      const k = Math.min(buf.length - n, v.length - o); buf.set(v.subarray(o, o + k), n); n += k; o += k;
      if (n >= 2 && !esJpg(buf)) throw new Error('no es una foto');
      if (n === buf.length) { if (faltan.has(l[i][0])) await guardar(l[i][0], respuesta([buf])); n = 0; if (++i < l.length) buf = new Uint8Array(l[i][1]); }
    }
  });
  if (i < l.length) throw new Error('cortado');
}
// Baja las fotos de una en una y devuelve cuántas faltan. Con "corte" se puede parar; tras tres fallos seguidos lo deja.
async function traerFotos(faltan, paso, alLlegar, corte) {
  const quedan = new Set(faltan), total = faltan.length, vistos = new Set(); let seguidos = 0, n = 0; lleno = false;
  try {
    const caja = await caches.open(CAJA_FOTOS); navigator.storage?.persist?.();
    const cuenta = () => paso(Math.min(total, n + 1)), guardar = async (id, r) => { await caja.put(archivo(id), r); quedan.delete(id); seguidos = 0; n++; alLlegar?.(id); if (quedan.size) cuenta(); };
    fuera: for (const id of faltan) {
      if (corte?.aborted) break; const f = LOTE_DE[id]; if (!quedan.has(id) || vistos.has(f)) continue; if (f) vistos.add(f); cuenta();
      for (let intento = 0; intento < (f ? 3 : 1); intento++) {
        try { if (f) await traerLote(f, quedan, guardar, corte, intento > 1); else await guardar(id, await traerFoto(id, corte)); break; }
        catch (e) { if (sinSitio(e) || corte?.aborted || !navigator.onLine || ++seguidos > 2) break fuera; }
      }
      n = Math.max(n, total - quedan.size);
    }
  } catch { }
  return quedan.size;
}
async function bajarFotos(b, decir = avisar, primera, alLlegar) {
  if (bajandoFotos) return decir('Las fotos ya se están descargando. Espera un momento.');
  if (!navigator.onLine) return decir('Ahora no tienes internet. Descárgalas cuando tengas wifi.');
  let faltan; try { faltan = await fotosQueFaltan(); } catch { return decir('Este navegador no deja guardar las fotos. No uses el modo incógnito.'); }
  if (!await permisoRed(`Se descargarán las fotos grandes que faltan: ${pesoFotos(faltan)}. Mejor con wifi. Después se ven sin internet.`) || bajandoFotos) return;
  bajandoFotos = true; b.disabled = true; if (!b.closest('#fotos')) avisoFotos(); // la lista de detrás también lo cuenta
  if (faltan.includes(primera)) faltan = [primera, ...faltan.filter(id => id !== primera)];
  const mal = await traerFotos(faltan, n => { b.textContent = `Descargando foto ${n} de ${faltan.length}...`; }, alLlegar);
  bajandoFotos = false; b.disabled = false; b.textContent = 'Descargar las que faltan'; b.hidden = !mal;
  decir(mal ? lleno ? 'No queda espacio en el móvil. Borra algo y prueba otra vez.' : 'Faltan fotos. Prueba otra vez con mejor conexión.' : 'Fotos guardadas en el móvil'); avisoFotos();
}
async function avisoFotos() {
  const e = $('#fotos'); if (!e) return; let l, n; try { l = await fotosQueFaltan(); n = l.length; } catch { return; }
  if (bajandoFotos) return e.innerHTML = '<p class="s">Se están descargando las fotos grandes. No cierres la app.</p>';
  e.innerHTML = n ? `<p class="s">${n === Object.keys(FOTOS).length ? 'Para ver las fotos en grande y sin internet, descárgalas con wifi' : n === 1 ? 'Falta 1 foto grande' : `Faltan ${n} fotos grandes`}: ${pesoFotos(l)}.</p><button>Descargar las fotos grandes</button>` : '';
  if (n) e.querySelector('button').onclick = ev => bajarFotos(ev.target);
}

/* ---------- Descargarlo todo de una vez: fotos grandes y artículos ---------- */
// Se ofrece al abrir la app mientras falte algo, salvo que se haya pulsado "Ahora no". Siempre queda el botón en Información.
async function queFalta() {
  const hay = (await guardados()).map(k => k.slice(5));
  return { fotos: await fotosQueFaltan(), textos: ARTICULOS.filter(t => !hay.includes(t)) };
}
async function descargarTodo(primeraVez) {
  if (bajandoFotos || bajandoTextos) return avisar('Ya hay una descarga en marcha. Espera un momento.');
  if (!navigator.onLine) return avisar('Ahora no tienes internet. Hazlo cuando tengas wifi.');
  let f; try { f = await queFalta(); } catch { if (!primeraVez) avisar('Este navegador no deja guardar la descarga. No uses el modo incógnito.'); return; }
  const total = f.fotos.length + f.textos.length; if (!total) return primeraVez || avisar('Ya lo tienes todo en el móvil');
  const que = [f.fotos.length && `${f.fotos.length} fotos grandes`, f.textos.length && `${f.textos.length} artículos de Wikipedia`].filter(Boolean).join(' y ');
  const si = await permisoRed(`${primeraVez ? 'Así podrás usarlo todo en Egipto sin internet. ' : ''}Son ${que}: ${pesoFotos(f.fotos, f.textos.length && 2)} en total. Hazlo con wifi. Solo hay que hacerlo una vez.`,
    { titulo: '¿Descargar todo ahora?', si: 'Descargar todo', no: 'Ahora no', alNo: () => { if (!primeraVez) return; try { localStorage.sinDescarga = 1; } catch { } avisar('De acuerdo. Tienes el botón en Información.'); } });
  if (!si || bajandoFotos || bajandoTextos) return;
  bajandoFotos = bajandoTextos = true; lleno = false; let hechas = 0, seguidos = 0, luz; const e = $('#descarga'), corte = new AbortController(), parada = corte.signal;
  e.innerHTML = `<span role="status"></span><progress max="${total}" value="0" aria-label="Descarga"></progress><button>Parar</button>`; e.hidden = false;
  e.querySelector('button').onclick = () => corte.abort();
  const paso = n => { hechas = n; e.querySelector('span').textContent = `Descargando ${n} de ${total}. No cierres la app.`; e.querySelector('progress').value = n - 1; };
  try { luz = await navigator.wakeLock?.request('screen'); } catch { } // que no se apague la pantalla a medias
  avisoFotos(); todoPendiente();
  for (const t of f.textos) { if (parada.aborted) break; paso(hechas + 1); try { await bajar(t, parada, true); seguidos = 0; } catch { if (lleno || !navigator.onLine || ++seguidos > 2) break; } }
  if (!parada.aborted && !lleno && navigator.onLine) await traerFotos(f.fotos, n => paso(f.textos.length + n), null, parada);
  // Se mira lo que hay guardado de verdad, no lo que se cree haber bajado.
  let mal = total; try { const q = await queFalta(); mal = q.fotos.length + q.textos.length; } catch { }
  bajandoFotos = bajandoTextos = false; luz?.release?.().catch(() => {}); try { delete localStorage.sinDescarga; } catch { }
  e.innerHTML = `<span role="status">${mal ? `${parada.aborted ? 'Descarga parada.' : lleno ? 'No queda espacio en el móvil. Borra algo y pulsa Seguir.' : 'La conexión falla y no ha terminado.'} Lo que ya ha llegado está guardado.` : 'Todo descargado. Ya puedes usar la app sin internet.'}</span>${mal ? '<button data-otra>Seguir</button>' : ''}<button>Cerrar</button>`;
  e.onclick = ev => { const b = ev.target.closest('button'); if (!b || bajandoFotos) return; e.hidden = true; if ('otra' in b.dataset) descargarTodo(); };
  avisoFotos(); contarArticulos(); todoPendiente(); if (location.hash === '#prueba') prueba();
}
async function todoPendiente() {
  const e = $('#todo'); if (!e) return; let f; try { f = await queFalta(); } catch { return; }
  const n = f.fotos.length + f.textos.length; e.innerHTML = !n ? '<p class="alta">Lo tienes todo descargado en el móvil.</p>' : bajandoFotos || bajandoTextos ? '<p class="s">Se está descargando. No cierres la app.</p>' : `<button class="ancho">Descargar todo para usarlo sin internet</button><p class="s">Fotos grandes y artículos: ${pesoFotos(f.fotos, f.textos.length && 2)}. Mejor con wifi.</p>`;
  const b = e.querySelector('button'); if (b) b.onclick = () => descargarTodo();
}
let cerrarVisor = null;
async function ampliar(id, origen) {
  if (cerrarVisor || !Object.hasOwn(FOTOS, id)) return;
  const [alt, autor, lic, cc, original, w, h] = FOTOS[id], d = document.createElement('dialog'), toques = new Map(); let s = 1, x = 0, y = 0, toque = 0, movido = false;
  d.className = 'visor'; d.setAttribute('aria-label', 'Foto: ' + nomFoto(id));
  d.innerHTML = `<div class="barra"><strong>${esc(nomFoto(id))}</strong><button data-v="cerrar">Cerrar</button></div>
  <div class="lienzo"><img src="${MINIS[id]}" alt="${esc(alt)}" draggable="false"></div>
  <div class="pie"><p>${esc(alt)}.</p><p role="status" class="dice"></p><div class="fila"><button data-v="menos" aria-label="Alejar">−</button><button data-v="mas" aria-label="Acercar">+</button><button data-v="bajar" hidden>Descargar las fotos grandes</button></div>
  <p class="credito">Foto: ${esc(autor)}. ${cc ? `<a href="https://creativecommons.org/${cc.startsWith('zero') ? 'publicdomain' : 'licenses'}/${cc}/">${esc(lic)}</a>` : esc(lic)}, en <a href="https://commons.wikimedia.org/wiki/File:${original}">Wikimedia Commons</a>. Tamaño reducido.</p></div>`;
  const q = t => d.querySelector(t), img = q('img'), lienzo = q('.lienzo'), dice = t => { q('.dice').textContent = t; };
  // La foto nunca se sale del todo: solo se mueve lo que sobra por cada lado.
  const poner = () => {
    const b = lienzo.getBoundingClientRect(), k = Math.min(b.width / w, b.height / h) * s, mx = Math.max(0, (w * k - b.width) / 2), my = Math.max(0, (h * k - b.height) / 2);
    x = Math.min(mx, Math.max(-mx, x)); y = Math.min(my, Math.max(-my, y)); img.style.transform = `translate(${x}px,${y}px) scale(${s})`;
    q('[data-v=menos]').disabled = s <= 1; q('[data-v=mas]').disabled = s >= 5;
  };
  // Acerca dejando quieto el punto que se toca.
  const zoom = (n, px, py) => { const b = lienzo.getBoundingClientRect(), cx = (px ?? b.left + b.width / 2) - b.left - b.width / 2, cy = (py ?? b.top + b.height / 2) - b.top - b.height / 2; n = Math.min(5, Math.max(1, n)); x = cx - (cx - x) * n / s; y = cy - (cy - y) * n / s; s = n; poner(); };
  const centro = () => { const l = [...toques.values()], n = l.length; return { x: l.reduce((t, p) => t + p.x, 0) / n, y: l.reduce((t, p) => t + p.y, 0) / n, d: n > 1 ? Math.hypot(l[0].x - l[1].x, l[0].y - l[1].y) : 0 }; };
  lienzo.onpointerdown = e => { try { lienzo.setPointerCapture(e.pointerId); } catch { } toques.set(e.pointerId, { x: e.clientX, y: e.clientY }); movido = toques.size > 1; };
  lienzo.onpointermove = e => {
    if (!toques.has(e.pointerId)) return; const a = centro(), v = toques.get(e.pointerId); if (Math.hypot(e.clientX - v.x, e.clientY - v.y) > 6) movido = true;
    toques.set(e.pointerId, { x: e.clientX, y: e.clientY }); const c = centro(); x += c.x - a.x; y += c.y - a.y; a.d && c.d ? zoom(s * c.d / a.d, c.x, c.y) : poner();
  };
  lienzo.onpointerup = lienzo.onpointercancel = e => {
    if (!toques.delete(e.pointerId) || toques.size || movido || e.type !== 'pointerup') return;
    if (e.timeStamp - toque < 350) { toque = 0; zoom(s > 1 ? 1 : 2.5, e.clientX, e.clientY); } else toque = e.timeStamp;
  };
  lienzo.onwheel = e => { e.preventDefault(); zoom(s * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX, e.clientY); };
  // Se lee directamente de lo guardado: las fotos de los lotes no existen sueltas en la web.
  let direccion = '';
  const grande = async () => {
    const mal = () => { if (cerrarVisor === fin) dice('No se ha podido abrir la foto grande.'); };
    try {
      const r = await caches.match(archivo(id)); if (!r) return mal(); const b = await r.blob(); if (cerrarVisor !== fin) return;
      const g = new Image(); URL.revokeObjectURL(direccion); direccion = g.src = URL.createObjectURL(b);
      g.onerror = mal; g.onload = () => { img.src = g.src; dice('Separa dos dedos o toca dos veces para acercarla.'); };
    } catch { mal(); }
  };
  const fin = () => { if (cerrarVisor !== fin) return; cerrarVisor = null; removeEventListener('resize', poner); d.remove(); URL.revokeObjectURL(direccion); if (history.state?.visor) history.back(); if (origen?.isConnected) origen.focus({ preventScroll: true }); };
  d.onclick = async e => {
    const v = e.target.closest('[data-v]')?.dataset.v, a = e.target.closest('a');
    if (v === 'cerrar') fin(); else if (v === 'mas') zoom(s * 1.6); else if (v === 'menos') zoom(s / 1.6);
    else if (v === 'bajar') bajarFotos(q('[data-v=bajar]'), dice, id, llegada => { if (llegada === id) grande(); });
    else if (a) { e.preventDefault(); if (!navigator.onLine) dice('Ese enlace necesita internet.'); else if (await permisoRed('Se abrirá una página web con los datos de la foto.')) open(a.href, '_blank', 'noopener'); }
  };
  d.onclose = fin; cerrarVisor = fin; history.pushState({ visor: 1 }, ''); // el botón Atrás del móvil cierra la foto, no la pantalla
  document.body.append(d); d.showModal(); addEventListener('resize', poner); poner();
  let hay = false; try { hay = !!await caches.match(archivo(id)); } catch { }
  if (cerrarVisor !== fin) return;
  if (hay) grande(); else { dice('Esta es la versión pequeña. La grande todavía no está en el móvil.'); q('[data-v=bajar]').hidden = false; }
}
vista.addEventListener('click', e => { const b = e.target.closest('[data-foto]'); if (b) ampliar(b.dataset.foto, b); });
addEventListener('popstate', () => cerrarVisor?.());

/* ---------- Lugares ---------- */
function lugares() {
  vista.innerHTML = `<h2>Lugares</h2><p>Toca uno para ver su historia, qué buscar y qué nombres verás escritos. Toca su foto para ampliarla.</p><div id="fotos"></div><button class="pri" id="gps" style="margin-top:12px">Detectar dónde estoy</button><p class="s" style="margin-top:8px">Usa el GPS del móvil. Funciona sin internet y tu posición no se envía a nadie.</p><div id="cerca" role="status"></div>`
    + ['Luxor', 'Asuán', 'El Cairo', 'Alejandría'].map(c => `<h3>${c}</h3><ul class="lista">${LUGARES.filter(l => l.ciudad === c).map(l => filaLugar(l, l.res)).join('')}</ul>`).join('')
    + `<h3>Cómo construían los egipcios</h3><ul class="lista">${COMO_CONSTRUIAN.map(([t, d]) => `<li><details><summary><strong>${esc(t)}</strong></summary><p>${esc(d)}</p></details></li>`).join('')}</ul>
    <h3>Artículos para leer sin internet</h3><p class="s" id="nb"></p><button id="ba">Descargar los artículos de lugares, reyes y dioses</button>`;
  $('#gps').onclick = detectar; $('#ba').onclick = bajarTodo; contarArticulos(); avisoFotos();
}
const distancia = (a, b, c, d) => { const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r; return 6371 * Math.hypot(x, y); };
const cercanos = (la, lo) => LUGARES.map(l => ({ l, km: Math.min(...HISTORIA[l.id].gps.map(p => distancia(la, lo, ...p))) })).sort((a, b) => a.km - b.km);
const enKm = km => km < 1 ? `a unos ${Math.max(50, Math.round(km * 20) * 50)} m` : `a unos ${km < 10 ? km.toFixed(1).replace('.', ',') : Math.round(km)} km`;
function detectar() {
  const s = $('#cerca'), b = $('#gps'); if (!navigator.geolocation) return s.innerHTML = '<p class="baja">Este móvil no da la posición. Elige el lugar en la lista.</p>';
  s.innerHTML = '<p>Buscando tu posición. Al aire libre va más rápido.</p>'; b.disabled = true;
  navigator.geolocation.getCurrentPosition(p => {
    b.disabled = false; const c = cercanos(p.coords.latitude, p.coords.longitude), ya = c.filter(x => x.km < 2).slice(0, 3);
    const vago = p.coords.accuracy > 1500; if (ya.length && !vago) ponerLugar(ya[0].l.id);
    s.innerHTML = `<h3>${vago ? 'Posición poco precisa. Puede que estés cerca de' : ya.length ? 'Estás cerca de' : 'No estás junto a ningún lugar de la app. El más cercano es'}</h3><ul class="lista">${(ya.length ? ya : c.slice(0, 1)).map(x => filaLugar(x.l, enKm(x.km) + ' del centro del lugar')).join('')}</ul>`;
  }, e => { b.disabled = false; s.innerHTML = `<p class="baja">${e.code === 1 ? 'No has dado permiso para usar la ubicación. Actívalo en los permisos de la app o elige el lugar en la lista.' : 'No he podido encontrar tu posición. Sal al aire libre o elige el lugar en la lista.'}</p>`; }, { enableHighAccuracy: true, timeout: 30000, maximumAge: 60000 });
}
function lugar(id) {
  const l = LUGARES.find(x => x.id === id); if (!l) return lugares();
  const f = l.b.map(n => TODO.find(x => x.n === n)).filter(Boolean), h = HISTORIA[id];
  vista.innerHTML = `<div class="fila"><a class="boton" href="#lugares">Todos los lugares</a><a class="boton" href="#viaje">Mi viaje</a></div><div class="titulo">${mini(id)}<h2>${esc(l.n)}</h2></div><p>${esc(l.res)}</p><div class="menu">${id === 'museocairo' ? botonMuseo() : opcion('guia/' + id, 'ojo', 'Lo mejor que ver', piezasDe(id).length === 1 ? 'Con foto y en qué fijarte' : `${piezasDe(id).length} cosas con foto y en qué fijarte`)}${opcion('mapa/' + id, 'sitio', 'Distancia y mapa', 'Lo lejos que está y cómo llegar, sin internet')}</div><p><button id="aqui"></button></p>
  <section class="historia"><h3>Quién lo construyó</h3><p>${esc(h.quien)}</p><h3>Cuándo</h3><p>${esc(h.cuando)}</p><h3>Cómo</h3><p>${esc(h.como)}</p>
  <details><summary><strong>Su historia paso a paso</strong></summary><dl>${h.t.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></details>
  <p><strong>Un detalle:</strong> ${esc(h.dato)}</p></section>
  <h3>Saber más</h3><div class="fila"><a class="boton pri" href="#saber/${id}">Preguntar sobre este lugar</a><button id="wi">Leer el artículo de Wikipedia</button></div><div id="art"></div>
  <h3>Qué buscar</h3><ul>${l.mirar.map(m => `<li>${esc(m)}</li>`).join('')}</ul><h3>Lo que verás escrito</h3>${f.map(x => ficha(x)).join('')}<button class="pri" id="d">Guardar una duda de aquí</button>`;
  $('#d').onclick = () => { borrador = { lugar: l.id }; location.hash = 'nueva'; };
  $('#wi').onclick = () => verArticulos(id);
  const aqui = $('#aqui'), marca = () => { aqui.disabled = lugarReciente === id; aqui.textContent = aqui.disabled ? 'Has marcado que estás aquí' : 'Estoy aquí ahora'; }; marca();
  aqui.onclick = () => { ponerLugar(id); marca(); avisar('Anotado. Al leer signos, saldrá antes lo que suele verse aquí.'); };
}

/* ---------- Distancia y mapa: con el GPS y las calles guardadas, sin internet ---------- */
// Algunos lugares son varios sitios separados: nombres en el mismo orden que gps en historia.js.
const PUNTOS = { saqqara: ['Saqqara', 'Dahshur', 'Menfis'], nobles: ['Tumbas de Gurna', 'Deir el-Medina'], jalili: ['El bazar', 'Calle al-Muizz'], museoalejandria: ['Museo Grecorromano', 'Museo Nacional'], elefantina: ['Isla Elefantina', 'Tumbas de los nobles'] };
const corto = l => l.n.replace(/ \(.*\)$/, '');
const HACIA = ['el norte', 'el noreste', 'el este', 'el sureste', 'el sur', 'el suroeste', 'el oeste', 'el noroeste'];
const hacia = (a, b, c, d) => HACIA[Math.round(Math.atan2((d - b) * Math.cos((a + c) / 2 * Math.PI / 180), c - a) * 4 / Math.PI + 8) % 8];
let pararMapa = null, ultimaPos = null, puntoMapa = 0;
function mapa(id, punto) {
  const pal = PALOMAS.find(x => x.id === id && x.gps), l = pal || LUGARES.find(x => x.id === id); if (!l) return location.replace('#lugares');
  pararMapa?.(); const gps = pal ? [pal.gps] : HISTORIA[id].gps, nom = PUNTOS[id], i = puntoMapa = punto || 0, [lat, lon] = gps[i], n = pal ? pal.punto : nom ? nom[i] : corto(l);
  vista.innerHTML = `<div class="fila">${pal ? '<a class="boton" href="#palomas">Sobre los palomares</a>' : `<a class="boton" href="#lugar/${id}">Sobre este lugar</a><a class="boton" href="${rutaGuia(id)}">Lo mejor que ver</a>`}</div><h2>${esc(corto(l))}</h2>
  ${nom ? `<div class="cats">${nom.map((x, j) => `<button data-p="${j}" aria-pressed="${j === i}">${esc(x)}</button>`).join('')}</div>` : ''}
  ${DESDE_HOTEL[id] && !i ? `<p>Desde vuestro hotel: ${DESDE_HOTEL[id]}.</p>` : ''}<div id="lejos" role="status"></div><button class="pri ancho" id="dy">Ver lo lejos que estoy</button>
  <canvas id="mp" role="img" aria-label="Mapa de la zona de ${esc(n)}"></canvas>
  <div class="fila mandos"><button data-m="menos" aria-label="Alejar el mapa">−</button><button data-m="mas" aria-label="Acercar el mapa">+</button><button data-m="sitio">El sitio</button><button data-m="yo" hidden>Yo</button><button data-m="dos" hidden>Los dos</button></div>
  <p class="s">Mueve el mapa con un dedo y amplíalo con dos. El sitio está marcado en rojo y tú, en azul. Funciona sin internet y tu posición no se envía a nadie.</p>
  <button id="gm" class="ancho">Abrir la ruta en Google Maps</button><p class="s" style="margin-top:8px">Este mapa enseña las calles, pero no te guía paso a paso. Google Maps sí: usa internet, o la zona si la has descargado antes en su app.</p>
  <p class="s">Mapa: © colaboradores de <a href="https://www.openstreetmap.org/copyright" id="osm">OpenStreetMap</a>, licencia ODbL.</p>`;
  const otros = LUGARES.flatMap(o => HISTORIA[o.id].gps.map(([a, b], j) => ({ lat: a, lon: b, n: PUNTOS[o.id] ? PUNTOS[o.id][j] : corto(o), yo: o.id === id && j === i }))).filter(o => !o.yo);
  const m = Mapa.crear($('#mp'), { lat, lon, n }, otros), lejos = $('#lejos'), dy = $('#dy'); let reloj = null, primera = true;
  const pon = p => {
    const km = distancia(p.lat, p.lon, lat, lon), junto = km < Math.max(.06, p.margen / 1000), pie = Math.max(1, Math.round(km * 1.3 / 4.5 * 60));
    lejos.innerHTML = junto ? '<p class="lejos">Ya estás aquí</p>' : `<p class="lejos">${enKm(km)[0].toUpperCase() + enKm(km).slice(1)}, hacia ${hacia(p.lat, p.lon, lat, lon)}</p><p class="s">En línea recta. Por las calles es más.${km < 4 ? ` Andando, unos ${pie} minutos.` : ''}</p>`;
    if (p.margen > 200) lejos.innerHTML += `<p class="baja">La posición no es exacta todavía: puede fallar en ${enKm(p.margen / 1000).replace('a unos ', 'unos ')}. Sal al aire libre.</p>`;
    if (!Mapa.dentro(p.lat, p.lon)) lejos.innerHTML += '<p class="s">Ahora estás fuera de las zonas que tienen calles en el mapa.</p>';
    dy.hidden = true; m.yo(p); vista.querySelectorAll('[data-m=yo],[data-m=dos]').forEach(b => b.hidden = false); if (primera) { primera = false; m.ver('dos'); }
  };
  const brujula = e => { if (e.absolute && e.alpha !== null) m.rumbo((360 - e.alpha + (screen.orientation?.angle || 0)) % 360); };
  const seguir = () => {
    if (!navigator.geolocation) { lejos.innerHTML = '<p class="baja">Este aparato no da la posición. Puedes usar el mapa igualmente.</p>'; dy.hidden = true; return; }
    if (reloj !== null) return; dy.disabled = true; if (primera) lejos.innerHTML = '<p>Buscando tu posición. Sin internet puede tardar un minuto o dos: ponte al aire libre.</p>';
    addEventListener('deviceorientationabsolute', brujula);
    reloj = navigator.geolocation.watchPosition(p => { ultimaPos = { lat: p.coords.latitude, lon: p.coords.longitude, margen: p.coords.accuracy, t: Date.now() }; pon(ultimaPos); }, e => {
      if (e.code === 1) { quitar(); dy.disabled = false; dy.hidden = false; lejos.innerHTML = '<p class="baja">No has dado permiso para usar la ubicación. Actívalo en los permisos de la app. El mapa funciona igual.</p>'; }
      else if (primera) { quitar(); dy.disabled = false; lejos.innerHTML = '<p class="baja">Todavía no encuentro tu posición. Mira que la ubicación del móvil esté activada, sal al aire libre y prueba otra vez.</p>'; }
    }, { enableHighAccuracy: true, timeout: 90000, maximumAge: 10000 });
  };
  const quitar = () => { if (reloj !== null) navigator.geolocation.clearWatch(reloj); reloj = null; removeEventListener('deviceorientationabsolute', brujula); };
  pararMapa = () => { pararMapa = null; quitar(); m.parar(); };
  dy.onclick = seguir; vista.querySelector('.mandos').onclick = e => { const b = e.target.closest('button')?.dataset.m; if (b === 'mas') m.zoom(1.6); else if (b === 'menos') m.zoom(1 / 1.6); else if (b) m.ver(b); };
  if (nom) vista.querySelector('.cats').onclick = e => { const b = e.target.closest('button'); if (b) mapa(id, +b.dataset.p); };
  $('#gm').onclick = async () => { const u = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`; if (!navigator.onLine || await permisoRed('Se abrirá Google Maps con la ruta hasta ' + n + '. Google recibirá el sitio y tu posición.')) open(u, '_blank', 'noopener'); };
  $('#osm').onclick = async e => { e.preventDefault(); if (await permisoRed('Se abrirá la página de OpenStreetMap.')) open(e.target.href, '_blank', 'noopener'); };
  if (ultimaPos && Date.now() - ultimaPos.t < 600000) { pon(ultimaPos); seguir(); }
  else navigator.permissions?.query({ name: 'geolocation' }).then(p => { if (p.state === 'granted' && pararMapa && location.hash === '#mapa/' + id) seguir(); }).catch(() => {});
}

/* ---------- Lo mejor de cada lugar ---------- */
const pieza = id => PIEZAS.find(m => m.id === id), rutaGuia = lugar => lugar === 'museocairo' ? '#museo' : '#guia/' + lugar;
const textoPieza = m => `${m.lugar === 'museocairo' ? 'Pieza del Gran Museo Egipcio (Guiza)' : 'En ' + nomLugar(m.lugar)}: ${m.n}. ${m.f}\nQué es: ${m.que}\n${m.don ? `Dónde está: ${m.don}\n` : ''}En qué fijarse: ${m.mira.join(' ')}\nQuién lo hizo: ${m.quien}\nDe dónde viene: ${m.viene}\nUn detalle: ${m.d}`;
const botonMuseo = () => opcion('museo', 'vasija', 'Lo mejor del Gran Museo', `${MUSEO.length} piezas con foto y en qué fijarte`);
const filaPieza = (m, conLugar) => `<li class="confoto">${mini(m.foto)}<a href="#pieza/${m.id}"><strong>${esc(m.n)}</strong>${m.top ? ' <span class="alta s">Imprescindible</span>' : ''}<br><span class="s">${conLugar === true ? esc(nomLugar(m.lugar)) + '. ' : ''}${esc(m.f)}</span></a></li>`;
let soloTop = false;
const museo = () => guia('museocairo');
function guia(id) {
  const sitio = LUGARES.find(l => l.id === id), todas = piezasDe(id); if (!sitio || !todas.length) return location.replace('#mejor');
  const gem = id === 'museocairo', tops = todas.filter(m => m.top).length, filtra = todas.length > 5 && tops > 0, solo = filtra && soloTop, ver = todas.filter(m => !solo || m.top), lista = l => `<ul class="lista">${l.map(m => filaPieza(m)).join('')}</ul>`;
  vista.innerHTML = `<div class="fila"><a class="boton" href="#lugar/${id}">Sobre este lugar</a><a class="boton" href="#mapa/${id}">Distancia y mapa</a><a class="boton" href="#mejor">Otros lugares</a></div>${gem ? '<h2>Lo mejor del Gran Museo Egipcio</h2>' : `<h2>Lo mejor que ver</h2><p><strong>${esc(sitio.n)}</strong></p>`}<p>${todas.length > 1 ? 'Van en el orden de la visita. ' : ''}Toca ${todas.length > 1 ? 'un' : 'el'} nombre para leer su historia y la foto para ampliarla.</p>${NOTAS_GUIA[id] ? `<p class="nota">${esc(NOTAS_GUIA[id])}</p>` : ''}
  ${filtra ? `<div class="cats"><button data-t="" aria-pressed="${!solo}">Todas (${todas.length})</button><button data-t="1" aria-pressed="${solo}">Imprescindibles (${tops})</button></div>` : ''}
  ${gem ? ZONAS_MUSEO.map(([z, d], i) => { const l = ver.filter(m => m.z === i); return l.length ? `<h3>${esc(z)}</h3><p class="s">${esc(d)}</p>${lista(l)}` : ''; }).join('') : lista(ver)}
  <p class="s" style="margin-top:16px">${gem ? 'El museo puede cambiar piezas de sitio o llevarlas a restaurar. Si no encuentras una, pregunta a un vigilante. Haz las fotos sin flash y mira los carteles de cada sala.' : 'Puede haber zonas cerradas o en obras: pregunta al guía. Haz las fotos sin flash y no toques las paredes.'}</p><div id="fotos"></div>`;
  if (filtra) vista.querySelector('.cats').onclick = e => { const b = e.target.closest('button'); if (b) { soloTop = !!b.dataset.t; guia(id); } }; avisoFotos();
}
// Todos los lugares con su guía: primero los del viaje, en orden; después los demás.
function mejor() {
  const plan = [...new Set(VIAJE.flatMap(x => x.v))], fila = l => `<li class="confoto">${mini(l.id)}<a href="${rutaGuia(l.id)}"><strong>${esc(l.n)}</strong><br><span class="s">${piezasDe(l.id).length === 1 ? '1 cosa' : piezasDe(l.id).length + ' cosas'} que ver</span></a></li>`, otros = LUGARES.filter(l => !plan.includes(l.id));
  vista.innerHTML = `<p><a class="boton" href="#info">Información</a></p><h2>Lo mejor de cada lugar</h2><p>Qué ver en cada sitio, con foto, en qué fijarte, quién lo hizo y de dónde viene.</p><div id="fotos"></div>
  <h3>En vuestro viaje</h3><ul class="lista">${plan.map(id => fila(LUGARES.find(l => l.id === id))).join('')}</ul>
  ${['Asuán', 'Luxor', 'El Cairo', 'Alejandría'].map(c => { const l = otros.filter(x => x.ciudad === c); return l.length ? `<h3>Por si vais: ${c}</h3><ul class="lista">${l.map(fila).join('')}</ul>` : ''; }).join('')}`; avisoFotos();
}
function verPieza(id) {
  const m = pieza(id); if (!m) return location.replace('#mejor');
  const todas = piezasDe(m.lugar), l = soloTop && m.top && todas.length > 5 ? todas.filter(x => x.top) : todas, orden = l.slice().sort((a, b) => (a.z || 0) - (b.z || 0)), i = orden.indexOf(m), otra = (x, t, c = '') => x ? `<a class="boton ${c}" href="#pieza/${x.id}">${t}: ${esc(x.n)}</a>` : '';
  const rey = [...REYES, ...DIOSES].find(x => x.n === m.r), frase = !rey && TODO.find(x => x.n === m.r);
  vista.innerHTML = `<p><a class="boton" href="${rutaGuia(m.lugar)}">${m.lugar === 'museocairo' ? 'Todas las piezas' : 'Lo mejor de este lugar'}</a></p><div class="titulo">${mini(m.foto)}<h2>${esc(m.n)}</h2></div><p class="s">${esc(m.f)} ${esc(m.z === undefined ? nomLugar(m.lugar) : ZONAS_MUSEO[m.z][0])}.</p><p>${esc(m.que)}</p>
  <section class="historia">${m.don ? `<h3>Dónde está</h3><p>${esc(m.don)}</p>` : ''}<h3>En qué fijarte</h3><ul>${m.mira.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3>Quién lo hizo</h3><p>${esc(m.quien)}</p><h3>De dónde viene</h3><p>${esc(m.viene)}</p><h3>Un detalle</h3><p>${esc(m.d)}</p></section>${frase ? `<h3>Lo que verás escrito</h3>${ficha(frase)}` : ''}
  <div class="fila">${rey ? `<a class="boton" href="#quien/${slug(rey.n)}">Historia de ${esc(rey.n)}</a>` : ''}<a class="boton" href="#saber/${m.tema}">Preguntar con internet</a></div>
  <div class="ideas">${otra(orden[i + 1], 'Siguiente', 'pri')}${otra(orden[i - 1], 'Anterior')}</div>`;
}

/* ---------- Iconos ---------- */
const TRAZOS = {
  paloma: 'M3 11.500l3.200-.6C7 8.500 8.700 7 11 7c2.200 0 3.600 1.300 4.800 3.200L21 14.500l-5.500.7c-1.200 1.500-2.800 2.300-4.900 2.300-3.200 0-4.800-2.300-4.600-5.200M9.500 17.500V20.500M12.500 17.300V20.500M10 11.500c1.500 2 3.500 2.700 5.800 2.500',
  sitio: 'M12 21c-4.500-5-6.800-8.300-6.800-11.300a6.800 6.800 0 0 1 13.600 0c0 3-2.300 6.300-6.800 11.300zM12 7.300a2.400 2.400 0 1 0 0 4.800 2.400 2.400 0 0 0 0-4.800z',
  ojo: 'M2.500 12c2.600-4.300 5.800-6.500 9.500-6.500s6.900 2.200 9.500 6.500c-2.600 4.300-5.800 6.500-9.500 6.500S5.100 16.300 2.500 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  casa: 'M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-6h4v6',
  camara: 'M4 7.500h4L9.500 5h5L16 7.500h4a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.500a1 1 0 0 1 1-1zM12 9.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
  templo: 'M3 9l9-5 9 5zM3 20h18M5 17h14M6.500 9v8M10.200 9v8M13.800 9v8M17.500 9v8',
  libro: 'M12 6.500C10 5 7 4.500 3.500 4.500V18c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zM12 6.500V20',
  duda: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.500 9.500a2.500 2.500 0 1 1 3.600 2.200c-.8.4-1.100.9-1.100 1.800M12 16.700v.1',
  barco: 'M11 3v12.500M11 3c4.500 2.500 7.500 7 8 12.500h-8M8.500 7.500C6.500 10 5.300 12.500 5 15.500h3.500zM3 18.500h18c-1 1.700-2.500 2.500-4.500 2.500h-9c-2 0-3.500-.8-4.500-2.500z',
  vasija: 'M9 3h6M10 3v3c-3 1.300-4.500 3.800-4.500 7 0 3.600 2 6.300 4 8h5c2-1.700 4-4.400 4-8 0-3.200-1.500-5.700-4.500-7V3M5.700 11.500h12.600',
  anj: 'M12 12c-3-2.300-4.200-4.200-4.200-6a4.200 3.600 0 0 1 8.400 0c0 1.800-1.200 3.700-4.200 6zM12 12v9.500M6 13.500h12'
};
const icono = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZOS[n]}"/></svg>`;
document.querySelectorAll('nav [data-i]').forEach(e => e.innerHTML = icono(e.dataset.i));

/* ---------- Inicio ---------- */
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const diaDeHoy = () => { const f = new Date(); return VIAJE.findIndex(x => x.n === f.getDate() && x.d === DIAS[f.getDay()]); };
const opcion = (h, j, t, d) => `<a class="opcion" href="#${h}"><b>${icono(j)}</b><span><strong>${t}</strong><small>${d}</small></span></a>`;
function inicio() {
  for (const k in altura) altura[k] = 0;
  const hoy = VIAJE[diaDeHoy()];
  vista.innerHTML = `<div class="marca"><img src="icono-512.png" alt="Máscara de Tutankamón" width="512" height="512"><h2>Jeroglíficos de viaje</h2><p>Asuán, Luxor, El Cairo y Alejandría</p></div>
  <div class="menu">${opcion('viaje', 'barco', 'Mi viaje', hoy ? 'Hoy: ' + esc(hoy.t) : 'Qué toca cada día')}${opcion('info', 'anj', 'Información', 'Jeroglíficos, templos, reyes y dioses')}</div>`;
}
function info() {
  vista.innerHTML = `<p><a class="boton" href="#inicio">Inicio</a></p><h2>Información</h2><div id="todo"></div><div class="menu">${opcion('leer', 'camara', 'Leer jeroglíficos', 'Con una foto o marcando los signos')}${opcion('mejor', 'ojo', 'Lo mejor de cada lugar', 'Qué ver, con foto y en qué fijarte')}${botonMuseo()}${opcion('lugares', 'templo', 'Lugares', 'Historia de templos, tumbas y museos')}${opcion('libro', 'libro', 'Consultar', 'Reyes, dioses, frases y ajustes')}${opcion('dudas', 'duda', 'Dudas', 'Lo que has guardado para más tarde')}</div>`; todoPendiente();
}

/* ---------- Mi viaje ---------- */
function viaje() {
  const hoy = diaDeHoy();
  let nota = ''; try { nota = localStorage.notasViaje || ''; } catch { }
  vista.innerHTML = `<p><a class="boton" href="#inicio">Inicio</a></p><h2>Mi viaje</h2><p>Qué toca cada día. Toca un sitio para ver su historia y qué buscar. Funciona sin internet.</p><p class="s">El orden y las horas pueden cambiar: manda lo que diga el guía.</p>
  ${VIAJE.map((x, i) => `<section class="res dia"${i === hoy ? ' id="hoy"' : ''}>${i === hoy ? '<p class="alta">Hoy</p>' : ''}<h3>${x.d} ${x.n}: ${esc(x.t)}</h3><ul>${x.p.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${x.ojo ? `<p class="baja">${esc(x.ojo)}</p>` : ''}${x.v.length ? `<ul class="lista">${x.v.map(v => filaLugar(LUGARES.find(l => l.id === v), x.n === 6 ? DIA_LIBRE[v] : '', true)).join('')}</ul>` : ''}${x.n === 6 ? `<p class="s">Los kilómetros son por carretera desde vuestro hotel. Los tiempos son orientativos: el tráfico de El Cairo cambia mucho. Precios oficiales de adulto extranjero, mirados el 26 de diciembre de 2026; pueden cambiar. Un euro son unas 57 libras egipcias. Lleva tarjeta: muchas taquillas ya no aceptan efectivo.</p><div class="menu">${opcion('palomas', 'paloma', 'Palomares de la calle al-Muizz', 'Qué ver, historia y distancia')}</div>` : ''}</section>`).join('')}
  <label for="nv">Mis notas del viaje</label><textarea id="nv" rows="5" placeholder="Horas nuevas, teléfonos, qué preguntar al guía"></textarea><p class="s">Se guardan solas y solo en este móvil.</p>`;
  $('#nv').value = nota; $('#nv').oninput = e => { try { localStorage.notasViaje = e.target.value; } catch { avisar('No he podido guardar la nota'); } }; $('#nv').onchange = () => navigator.storage?.persist?.();
  if (hoy >= 0 && !altura['#viaje']) $('#hoy').scrollIntoView();
}

/* ---------- Palomares de la calle al-Muizz ---------- */
function palomas() {
  const p = PALOMAS[0], l = x => `<dl>${x.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;
  vista.innerHTML = `<p><a class="boton" href="#viaje">Mi viaje</a></p><h2>${esc(p.n)}</h2><p>${esc(p.que)}</p><div class="menu">${opcion('mapa/' + p.id, 'sitio', 'Distancia y mapa', 'Lo lejos que está y cómo llegar, sin internet')}</div>
  <section class="historia"><h3>La visita</h3>${l(p.d)}<h3>En qué fijarte</h3>${l(p.ver)}<h3>Su historia</h3>${l(p.his)}</section>
  <p class="nota">Los palomares están en azoteas de casas privadas: se ven desde la calle. No siempre se distinguen a la primera, y las palomas vuelan solo si sus dueños las sueltan.</p>
  <p class="s">Información buscada el 26 de diciembre de 2026.</p>`;
}
/* ---------- Ficha larga de un rey o un dios ---------- */
function quien(id) {
  const x = Object.hasOwn(PERSONAJES, id) ? PERSONAJES[id] : null; if (!x) return location.replace('#libro');
  const donde = LUGARES.filter(l => l.b.includes(x.n) || x.l?.includes(l.id));
  vista.innerHTML = `<p><a class="boton" href="#libro">Todos los reyes y dioses</a></p>${ficha(x, null, true)}
  <section class="historia">${BIO[x.n].s.map(([t, p]) => `<h3>${esc(t)}</h3><p>${esc(p)}</p>`).join('')}</section>
  ${donde.length ? `<h3>Lugares de la app relacionados</h3><ul class="lista">${donde.map(l => filaLugar(l)).join('')}</ul>` : ''}
  <h3>Saber más</h3><div class="fila"><a class="boton pri" href="#saber/${id}">Preguntar con internet</a><button id="wi">Leer el artículo de Wikipedia</button></div><div id="art"></div>`;
  $('#wi').onclick = () => verArticulos(id);
}

/* ---------- Artículos de Wikipedia: se leen con internet y quedan guardados ---------- */
const leerTexto = id => op('readonly', s => s.get(id), 'textos'), guardarTexto = o => op('readwrite', s => s.put(o), 'textos');
async function bajar(titulo, corte, exigir) { // exigir: si no se puede guardar, cuenta como fallo
  const tope = AbortSignal.timeout?.(25000), señal = corte ? AbortSignal.any?.([corte, tope]) || corte : tope;
  const r = await fetch('https://es.wikipedia.org/w/api.php?origin=*&action=query&prop=extracts&explaintext=1&exsectionformat=wiki&redirects=1&format=json&titles=' + encodeURIComponent(titulo), { signal: señal });
  if (!r.ok) throw new Error('red'); const p = Object.values((await r.json()).query.pages)[0]; if (!p.extract) throw new Error('vacio');
  const o = { id: 'wiki:' + titulo, titulo: p.title, texto: p.extract, fecha: Date.now() }; try { await guardarTexto(o); } catch (e) { sinSitio(e); if (exigir) throw e; } return o;
}
const SOBRAN = /^(véase también|referencias|notas|bibliografía|enlaces externos|fuentes|galería|notas y referencias)/i;
function articulo(o) {
  const [intro, ...sec] = o.texto.split(/\n(?===\s[^=])/), parr = t => t.split('\n').map(x => x.trim()).filter(Boolean).map(x => { const h = x.match(/^=+\s*(.+?)\s*=+$/); return h ? `<h4>${esc(h[1])}</h4>` : `<p>${esc(x)}</p>`; }).join('');
  const s = sec.map(x => { const i = (x + '\n').indexOf('\n'); return [x.slice(0, i).replace(/^=+\s*|\s*=+$/g, ''), x.slice(i)]; }).filter(([t, c]) => c.trim() && !SOBRAN.test(t));
  return `<article class="res"><h3>${esc(o.titulo)}</h3>${parr(intro)}${s.map(([t, c]) => `<details><summary><strong>${esc(t)}</strong></summary>${parr(c)}</details>`).join('')}<p class="s">Fuente: Wikipedia en español, artículo «${esc(o.titulo)}», licencia CC BY-SA. Copia del ${new Date(o.fecha).toLocaleDateString('es')}.</p></article>`;
}
async function verArticulos(id) {
  const wiki = tema(id).wiki, art = $('#art'), b = $('#wi'), hay = await guardados().catch(() => []), faltan = wiki.filter(t => !hay.includes('wiki:' + t));
  const red = faltan.length > 0 && await permisoRed('Se descargará de Wikipedia el artículo sobre este tema. Es gratis, ocupa muy poco y queda guardado.');
  if (faltan.length === wiki.length && !red) return; b.disabled = true; art.innerHTML = '<p>Cargando...</p>';
  const l = await Promise.all(wiki.map(async t => { const g = await leerTexto('wiki:' + t).catch(() => null); if (g) return g; if (!red) return null; try { return await bajar(t); } catch { return null; } }));
  b.disabled = false; const ok = l.filter(Boolean);
  art.innerHTML = ok.map(articulo).join('') + (ok.length < l.length ? `<p class="baja">${red ? 'No se ha podido descargar todo. Prueba otra vez con mejor conexión.' : 'Falta algún artículo que no está descargado en el móvil.'}</p>` : '');
}
const ARTICULOS = [...new Set([...Object.values(HISTORIA).flatMap(h => h.wiki), ...Object.values(BIO).map(b => b.wiki)])];
const guardados = async () => (await op('readonly', s => s.getAllKeys(), 'textos')).filter(k => ARTICULOS.includes(k.slice(5)));
async function contarArticulos() { try { const n = (await guardados()).length, e = $('#nb'); if (!e) return; e.textContent = n === ARTICULOS.length ? 'Los tienes todos guardados en el móvil.' : `Tienes ${n} de ${ARTICULOS.length}. Descárgalos con wifi antes de salir: ocupan muy poco.`; $('#ba').hidden = n === ARTICULOS.length; } catch { } }
async function bajarTodo() {
  if (bajandoTextos) return avisar('Ya hay una descarga en marcha. Espera un momento.');
  if (!await permisoRed('Se descargarán de Wikipedia los artículos que faltan. Es gratis y ocupa menos que una foto.') || bajandoTextos) return;
  const b = $('#ba'); b.disabled = bajandoTextos = true; lleno = false; let mal = 0;
  const hay = (await guardados().catch(() => [])).map(k => k.slice(5)), faltan = ARTICULOS.filter(t => !hay.includes(t));
  for (const [i, t] of faltan.entries()) { b.textContent = `Descargando ${i + 1} de ${faltan.length}...`; try { await bajar(t, null, true); } catch { if (++mal > 4 || lleno || !navigator.onLine) break; } }
  navigator.storage?.persist?.(); b.disabled = bajandoTextos = false; b.textContent = 'Descargar los que faltan'; await contarArticulos(); avisar(mal ? lleno ? 'No queda espacio en el móvil.' : 'Faltan artículos. Prueba con mejor conexión.' : 'Artículos guardados');
}

/* ---------- Preguntar sobre un lugar con internet ---------- */
const PREGUNTAS = ['Cuéntame cómo se construyó, con más detalle', '¿Qué es lo que no me puedo perder y por qué?', '¿Qué pasaba aquí en la antigüedad?', '¿Qué misterios o debates hay sobre este lugar?', 'Hazme un recorrido paso a paso desde la entrada'];
const PREGUNTAS_PIEZA = ['Cuéntame más de esta pieza y de su época', '¿Qué significan sus símbolos?', '¿Qué dice el texto que lleva escrito?', '¿Cómo la hicieron y con qué herramientas?', '¿Qué debaten hoy los egiptólogos sobre ella?'];
const PREGUNTAS_COSA = ['Cuéntame más de esto y de su época', '¿Qué significan sus escenas y sus símbolos?', '¿Cómo se hizo y con qué herramientas?', '¿Qué le ha pasado a lo largo de los siglos?', '¿Qué debaten hoy los expertos sobre esto?'];
const PREGUNTAS_REY = ['Cuéntame su vida con más detalle', '¿Qué fue lo más importante que hizo y por qué?', '¿Cómo murió y qué se sabe de su momia?', '¿Qué debaten hoy los egiptólogos sobre este reinado?', '¿Qué monumentos suyos puedo ver en Asuán, Luxor, El Cairo y Alejandría?'];
const PREGUNTAS_DIOS = ['Cuéntame sus mitos principales con detalle', '¿Cómo lo distingo de otros dioses parecidos en las paredes?', '¿Cómo era una fiesta en su honor?', '¿Cómo cambió su culto con los siglos?', '¿Dónde están sus mejores imágenes en Asuán, Luxor, El Cairo y Alejandría?'];
const fichaTexto = l => { const h = HISTORIA[l.id]; return `Lugar: ${l.n} (${l.ciudad}).\nQuién: ${h.quien}\nCuándo: ${h.cuando}\nCómo: ${h.como}\nHistoria: ${h.t.map(x => x.join(': ')).join(' ')}`; };
async function saber(id) {
  const l = tema(id); if (!l) return location.replace('#lugares');
  const g = await leerTexto('ia:' + id).catch(() => null) || { id: 'ia:' + id, r: [] }; if (location.hash !== '#saber/' + id) return;
  const conClave = !!Traducir.clave.leer();
  vista.innerHTML = `<p><a class="boton" href="#${l.volver}">Volver</a></p><h2>Preguntar sobre ${esc(l.n)}</h2><p class="s">Estés donde estés, con internet. Elige una pregunta o escribe la tuya.</p>
  <div class="ideas">${l.preguntas.map(p => `<button>${esc(p)}</button>`).join('')}</div>
  <label for="pq">Tu pregunta</label><textarea id="pq" rows="3" placeholder="Escribe aquí lo que quieras saber"></textarea>
  <div class="fila">${conClave ? '<button class="pri" id="ya">Preguntar ahora</button><button id="no" hidden>Cancelar</button>' : ''}<button id="co" class="${conClave ? '' : 'pri'}">Preguntar en mi app de IA</button></div>
  <p class="s">${conClave ? 'Se envía a Claude con tu clave. Suele costar unos céntimos. Mientras responde, no salgas de esta pantalla ni cambies de app.' : 'Para ver la respuesta aquí dentro hace falta una clave propia, que es de pago. </p><p><a class="boton" href="#ajustes">Configurar la clave</a>'}</p>
  <p id="est" role="status"></p><section id="sal"></section><div id="ant"></div>`;
  const pq = $('#pq'), est = $('#est'), sal = $('#sal');
  const anteriores = () => { $('#ant').innerHTML = g.r.length ? `<h3>Respuestas guardadas</h3><ul class="lista">${g.r.map((x, i) => `<li><details><summary><strong>${esc(x.p)}</strong></summary>${formato(x.t)}<button data-q="${i}">Borrar esta respuesta</button></details></li>`).join('')}</ul>` : ''; }; anteriores();
  $('#ant').onclick = async e => { const b = e.target.closest('[data-q]'); if (!b || !confirm('¿Borrar esta respuesta? No se puede deshacer.')) return; g.r.splice(+b.dataset.q, 1); try { await guardarTexto(g); } catch { } anteriores(); };
  $('.ideas').onclick = e => { const b = e.target.closest('button'); if (b) { pq.value = b.textContent; pq.scrollIntoView({ block: 'center' }); } };
  const lista = () => { const p = pq.value.trim(); if (!p) avisar('Elige o escribe una pregunta'); return p; };
  $('#co').onclick = () => { const p = lista(); if (p) compartir({}, `Estoy visitando Egipto y quiero saber más.\n${l.texto}\n\nPregunta: ${p}\nResponde en español claro, distingue lo demostrado de lo que se discute y no inventes nada.`); };
  if (!conClave) return;
  $('#ya').onclick = async () => {
    const p = lista(); if (!p) return; if (!navigator.onLine) return est.innerHTML = '<span class="baja">Ahora no tienes internet. La ficha y lo guardado sí se pueden leer.</span>';
    if (!await permisoRed('Se enviará tu pregunta a Claude. Se paga con tu clave.')) return;
    const ya = $('#ya'), no = $('#no'), ctl = enCurso = new AbortController(); ya.disabled = true; no.hidden = false; no.onclick = () => ctl.abort(); sal.innerHTML = ''; est.textContent = 'Preparando la respuesta...';
    try {
      const r = await Traducir.lugar({ texto: `${l.texto}\n\nPregunta del visitante: ${p}`, señal: ctl.signal, alTexto: t => { est.textContent = 'Escribiendo la respuesta...'; sal.innerHTML = formato(t); } });
      sal.innerHTML = formato(r.texto) + '<p class="s">La IA puede equivocarse, sobre todo en fechas y detalles.</p>'; est.textContent = `Coste aproximado: ${r.coste.toFixed(2).replace('.', ',')} $.${r.cortado ? ' La respuesta era muy larga y está cortada.' : ''}`;
      g.r.unshift({ p, t: r.texto }); anteriores(); try { await guardarTexto(g); est.textContent += ' Guardada para verla sin internet.'; } catch { est.textContent += ' No se ha podido guardar.'; }
    } catch (e) { est.innerHTML = e.cancelado ? 'Cancelado.' : `<span class="baja">${esc(e.message)}</span>`; }
    finally { ya.disabled = false; no.hidden = true; if (enCurso === ctl) enCurso = null; }
  };
}
/* ---------- Consultar ---------- */
let busca = '';
const personas = l => `<ul class="lista">${l.map(x => `<li><a href="#quien/${slug(x.n)}"><strong>${esc(x.n)}</strong><br><span class="s">${esc(x.h)}</span></a></li>`).join('')}</ul>`;
function libro() {
  vista.innerHTML = `<h2>Consultar</h2><label for="b">Buscar rey, dios, templo, frase o significado</label><input id="b" type="search" placeholder="Ramsés, vida, cocodrilo..." value="${esc(busca)}"><div id="r"></div>
  <div id="ind"><h3>Aprende a leer en cinco minutos</h3><ul class="lista">${GUIA.map(([t, d]) => `<li><details><summary><strong>${esc(t)}</strong></summary><p>${esc(d)}</p></details></li>`).join('')}</ul>
  ${[['Reyes y reinas', REYES], ['Dioses', DIOSES]].map(([t, l]) => `<h3>${t}</h3>${personas(l)}`).join('')}
  <h3>Frases</h3><ul class="lista">${FRASES.map(x => `<li><details><summary><strong>${esc(x.n)}</strong></summary>${ficha(x)}</details></li>`).join('')}</ul>
  <h3>Traducir con internet</h3><p><a class="boton" href="#ajustes">Configurar la traducción dentro de la app</a></p>
  <h3>Antes de viajar</h3><p><a class="boton" href="#prueba">Comprobar que todo funciona</a></p></div>`;
  $('#b').oninput = e => { busca = e.target.value; mirar(); };
  const mirar = () => {
    const q = norm(busca.trim()); $('#ind').hidden = !!q;
    if (!q) return $('#r').innerHTML = '';
    const a = TODO.filter(x => norm([x.n, x.tr, x.h, x.v, x.son].join(' ')).includes(q)).slice(0, 25);
    const s = SIGNOS.filter(x => norm([x.ve, x.sig, x.son, x.c].join(' ')).includes(q)).slice(0, 20);
    const g = LUGARES.filter(x => norm(x.n + ' ' + x.ciudad).includes(q)), otros = LUGARES.filter(x => !g.includes(x) && norm([x.res, ...x.mirar, fichaTexto(x), HISTORIA[x.id].dato].join(' ')).includes(q)).slice(0, 8);
    const citados = [...REYES, ...DIOSES].filter(x => !a.includes(x) && norm(BIO[x.n].s.map(p => p[1]).join(' ')).includes(q)).slice(0, 12);
    const enlaces = l => '<ul class="lista">' + l.map(x => filaLugar(x, x.res)).join('') + '</ul>';
    const piezas = PIEZAS.filter(m => norm(textoPieza(m)).includes(q)), pn = piezas.filter(m => norm(m.n).includes(q)).slice(0, 12), pm = piezas.filter(m => !norm(m.n).includes(q)).slice(0, 12), lp = (t, l) => l.length ? `<h3>${t}</h3><ul class="lista">${l.map(m => filaPieza(m, true)).join('')}</ul>` : '';
    const guia = [...GUIA, ...COMO_CONSTRUIAN].filter(x => norm(x.join(' ')).includes(q));
    $('#r').innerHTML = (g.length ? enlaces(g) : '') + lp('Qué ver', pn) + a.map(x => ficha(x)).join('') + s.map(x => `<p><span class="j g">${car(x.c)}</span> <strong>${esc(x.ve)}</strong>. ${esc(x.sig)}</p>`).join('') + (citados.length ? '<h3>Reyes y dioses donde se menciona</h3>' + personas(citados) : '') + (otros.length ? '<h3>Lugares donde se menciona</h3>' + enlaces(otros) : '') + lp('Cosas que ver donde se menciona', pm) + (guia.length ? '<h3>En las explicaciones</h3>' + guia.map(([t, d]) => `<p><strong>${esc(t)}</strong><br>${esc(d)}</p>`).join('') : '') || '<p>No he encontrado nada. Prueba con otra palabra.</p>';
  };
  if (busca) mirar();
}

/* ---------- Dudas (se guardan solo en el móvil) ---------- */
let borrador = {};
const db = new Promise((ok, mal) => { const r = indexedDB.open('jeroglificos', 2); r.onupgradeneeded = () => { for (const n of ['dudas', 'textos']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
db.catch(() => {});
const op = async (modo, f, caja = 'dudas') => { const t = (await db).transaction(caja, modo), q = f(t.objectStore(caja)); return new Promise((ok, mal) => { t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => mal(t.error); }); };
const todas = async () => (await op('readonly', s => s.getAll())).sort((a, b) => b.id - a.id);
const nomLugar = id => LUGARES.find(l => l.id === id)?.n || 'Lugar sin indicar';
async function contar() { try { $('#cuenta').textContent = (await todas()).filter(d => !d.respuesta).length || ''; } catch { } }
let urls = [];
const url = b => { const u = URL.createObjectURL(b); urls.push(u); return u; };

async function dudas() {
  const l = await todas(); if (location.hash !== '#dudas') return;
  const pen = l.filter(d => !d.respuesta).length;
  vista.innerHTML = `<h2>Dudas</h2><p>${pen ? `Tienes ${pen} sin resolver. ${navigator.onLine ? 'Parece que tienes red: abre una y pregúntala.' : 'Cuando tengas internet, abre una y pregúntala.'}` : 'Guarda aquí la foto de lo que la app no sepa leer y pregúntalo cuando tengas internet.'}</p><a class="boton pri" href="#nueva">Nueva duda</a>
  <ul class="lista" style="margin-top:16px">${l.map(d => `<li><a href="#duda/${d.id}"><strong>${esc(nomLugar(d.lugar))}</strong> <span class="${d.respuesta ? 'alta' : 'baja'}">${d.respuesta ? 'Resuelta' : 'Pendiente'}</span><br><span class="s">${new Date(d.id).toLocaleString('es')} ${esc((d.nota || '').slice(0, 70))}</span></a></li>`).join('')}</ul>`;
}
function nueva() {
  vista.innerHTML = `<h2>Nueva duda</h2><div class="fila"><label class="boton pri" for="cam">Hacer foto</label><input id="cam" type="file" accept="image/*" capture="environment"><label class="boton" for="gal">Elegir de la galería</label><input id="gal" type="file" accept="image/*"></div><div id="pre"></div>
  <label for="lu">Lugar</label><select id="lu">${opcionesLugar()}</select>
  <label for="no">Nota</label><textarea id="no" rows="3" placeholder="Muro de la derecha, junto a la puerta...">${esc(borrador.nota)}</textarea>
  ${borrador.signos ? `<p class="s">Signos que marcaste</p><p class="j g">${jer(borrador.signos.join(' '))}</p>` : ''}
  <div class="fila"><button class="pri" id="gu">Guardar</button><a class="boton" id="ca" href="#dudas">Cancelar</a></div>`;
  borrador.lugar ??= lugarReciente; $('#lu').value = borrador.lugar; $('#ca').onclick = () => { borrador = {}; };
  const ver = () => { $('#pre').innerHTML = borrador.foto ? `<img class="foto" alt="Foto de la duda" src="${url(borrador.foto)}">` : ''; }; ver();
  $('#cam').onchange = $('#gal').onchange = async e => { 
    const f = e.target.files[0], b = borrador, gu = $('#gu'); if (!f) return;
    // Guardar queda bloqueado hasta que la foto esté lista, para no perderla.
    gu.disabled = true; gu.textContent = 'Preparando foto...';
    try { b.foto = await reducir(f); if (b === borrador && gu.isConnected) ver(); } catch { avisar('No he podido leer esa imagen. Prueba con otra.'); }
    gu.disabled = false; gu.textContent = 'Guardar'; e.target.value = '';
  };
  $('#lu').onchange = e => borrador.lugar = e.target.value; $('#no').oninput = e => borrador.nota = e.target.value;
  $('#gu').onclick = async () => {
    if (!borrador.foto && !borrador.nota && !borrador.signos) return avisar('Añade una foto o una nota');
    $('#gu').disabled = true;
    try { const id = Date.now(); await op('readwrite', s => s.put({ ...borrador, id })); borrador = {}; navigator.storage?.persist?.(); contar(); avisar('Guardada en el móvil'); location.hash = 'duda/' + id; }
    catch { avisar('No se ha podido guardar. Revisa si queda espacio en el móvil.'); if ($('#gu')) $('#gu').disabled = false; }
  };
}
async function reducir(f) {
  const b = await createImageBitmap(f), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close(); // libera la memoria de la foto original
  return new Promise((ok, mal) => c.toBlob(x => x ? ok(x) : mal(), 'image/jpeg', .88));
}
function pregunta(d) {
  return `Ayúdame a leer estos jeroglíficos egipcios${d.foto ? ' de la foto' : ''}. Lugar: ${nomLugar(d.lugar)}.${d.nota ? ' Nota: ' + d.nota + '.' : ''}${d.signos ? ` Signos que creo ver (códigos Gardiner): ${codigos(d.signos)}.` : ''}
Dime: 1) dirección de lectura; 2) signos que distingues con seguridad, con su código Gardiner; 3) transliteración; 4) traducción al español; 5) qué rey o dios aparece. Indica la confianza de cada parte y di claramente lo que no se lea. No inventes nada.`;
}
async function duda(id) {
  const d = +id ? await op('readonly', s => s.get(+id)) : null; if (!d) return location.replace('#dudas');
  if (location.hash !== '#duda/' + id) return;
  vista.innerHTML = `<p><a class="boton" href="#dudas">Todas las dudas</a></p><h2>${esc(nomLugar(d.lugar))}</h2>${d.foto ? `<img class="foto" alt="Foto guardada" src="${url(d.foto)}">` : ''}<p>${esc(d.nota)}</p>${d.signos ? `<p class="j g">${jer(d.signos.join(' '))}</p>` : ''}
  <h3>Preguntar con internet</h3><p class="s">Se copia la pregunta y se abre el menú de compartir. Elige tu app de IA (Claude, ChatGPT, Gemini...). Si solo llega la foto, pega la pregunta.</p>
  <div class="fila">${d.foto ? '<button class="pri" id="tr">Traducir ahora</button>' : ''}<button id="co">Compartir foto y pregunta</button><button id="cp">Copiar pregunta</button>${d.foto ? `<a class="boton" download="jeroglifico-${d.id}.jpg" href="${url(d.foto)}">Descargar foto</a>` : ''}</div>
  <label for="re">Respuesta</label><textarea id="re" rows="6" placeholder="Pega aquí lo que te respondan">${esc(d.respuesta)}</textarea>
  <div class="fila"><button class="pri" id="gr">Guardar respuesta</button><button id="bo">Borrar duda</button></div>`;
  $('#cp').onclick = async () => avisar(await copiar(d) ? 'Pregunta copiada' : 'El móvil no ha dejado copiar');
  $('#co').onclick = () => compartir(d);
  if (d.foto) $('#tr').onclick = () => { trabajo = { ...d }; location.hash = 'traduccion'; };
  $('#gr').onclick = async () => { try { d.respuesta = $('#re').value.trim(); await op('readwrite', s => s.put(d)); contar(); avisar(d.respuesta ? 'Respuesta guardada' : 'Sin respuesta: la duda sigue pendiente'); } catch { avisar('No se ha podido guardar'); } };
  $('#bo').onclick = async () => { if (confirm('¿Borrar esta duda y su foto? No se puede deshacer.')) { try { await op('readwrite', s => s.delete(d.id)); contar(); location.hash = 'dudas'; } catch { avisar('No se ha podido borrar'); } } };
}

/* ---------- Comprobación previa al viaje ---------- */
function dibuja(t) { const c = document.createElement('canvas'); c.width = c.height = 60; const x = c.getContext('2d', { willReadFrequently: true }); x.font = '40px "Noto Sans Egyptian Hieroglyphs","Segoe UI Historic",sans-serif'; x.fillText(t, 5, 45); return x.getImageData(0, 0, 60, 60).data.join(); }
async function prueba() {
  // Si faltase la fuente, todos los signos se dibujarían como el mismo recuadro.
  const fuente = new Set(['N5', 'G5', 'S34', 'L1'].map(c => dibuja(car(c)))).size === 4;
  let copia = false, guarda = false, fotos = -1, textos = -1;
  try { const ks = await caches.keys(); copia = !!navigator.serviceWorker?.controller && ks.some(k => k.startsWith('jeroglificos-')) && !!(await caches.match('datos.js')); } catch { }
  try { await todas(); guarda = true; } catch { } try { fotos = (await fotosQueFaltan()).length; } catch { } try { textos = ARTICULOS.length - (await guardados()).length; } catch { }
  if (location.hash !== '#prueba') return;
  const li = (ok, si, no) => `<li style="padding:12px 0" class="${ok ? 'alta' : 'baja'}">${ok ? 'Bien: ' + si : 'Falta: ' + no}</li>`;
  vista.innerHTML = `<h2>Comprobación antes de viajar</h2><ul class="lista">${li(copia, 'la app está guardada para usarla sin internet', 'todavía no está guardada en el móvil. Con internet, cierra la app y vuelve a abrirla.')}${li(fuente, 'tu móvil dibuja los jeroglíficos', 'tu móvil no dibuja los jeroglíficos. Pide ayuda antes de viajar: hay que añadir una fuente a la app.')}${li(guarda, 'puedes guardar dudas y fotos', 'no se pueden guardar dudas. No uses el modo incógnito.')}${li(!fotos, 'las fotos grandes están guardadas', 'las fotos grandes. Con wifi, pulsa el botón de abajo.')}${li(!textos, 'los artículos de Wikipedia están guardados', 'los artículos de Wikipedia. Con wifi, pulsa el botón de abajo.')}</ul><div id="todo"></div><p>Tienes que ver aquí un sol, un halcón, una cruz con asa y un escarabajo:</p><p class="j g">${jer('N5 G5 S34 L1')}</p><p>Prueba final: activa el modo avión, cierra la app y ábrela de nuevo.</p><p class="s">Versión de la app: ${VERSION_APP}</p>`; todoPendiente();
}

/* ---------- Navegación ---------- */
const RUTAS = { inicio, info, quien, saber, leer, foto, traduccion, ajustes, resultado, lugares, lugar, mapa, palomas, museo, guia, mejor, pieza: verPieza, viaje, libro, dudas, nueva, duda, prueba };
// Al volver a una lista larga, se queda donde estabas.
const altura = {}; let antes = ''; history.scrollRestoration = 'manual';
$('nav').onclick = e => { const h = e.target.closest('a')?.getAttribute('href'); if (!h) return; if (h === location.hash) scrollTo(0, 0); else altura[h] = 0; };
function ir() {
  altura[antes] = scrollY; antes = location.hash;
  enCurso?.abort(); cerrarAviso?.(false); cerrarVisor?.(); pararMapa?.();
  urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
  const [r, a] = location.hash.slice(1).split('/'), f = Object.hasOwn(RUTAS, r) ? r : 'inicio';
  const tab = { quien: 'libro', saber: Object.hasOwn(PERSONAJES, a) ? 'libro' : 'lugares', foto: 'leer', traduccion: 'leer', ajustes: 'libro', resultado: 'leer', lugar: 'lugares', mapa: 'lugares', palomas: 'lugares', museo: 'lugares', guia: 'lugares', mejor: 'lugares', pieza: 'lugares', viaje: 'lugares', nueva: 'dudas', duda: 'dudas', prueba: 'libro' }[f] || f;
  document.querySelectorAll('nav a').forEach(x => x.getAttribute('href') === '#' + tab ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  document.body.className = f === 'inicio' ? 'portada solo' : f === 'info' || f === 'viaje' ? 'solo' : '';
  scrollTo(0, 0);
  (async () => RUTAS[f](a))().catch(() => { vista.innerHTML = '<p>No he podido abrir esta pantalla. Cierra la app y vuelve a abrirla. Si no estás en modo incógnito y sigue pasando, puede que falte espacio en el móvil.</p><p><a class="boton" href="#inicio">Ir al inicio</a></p>'; });
  if (f === 'lugares' || f === 'libro' || f === 'museo' || f === 'guia' || f === 'mejor' || f === 'viaje' && altura['#viaje']) scrollTo(0, altura[location.hash] || 0);
}
const red = () => $('#red').textContent = navigator.onLine ? 'Con conexión' : 'Sin conexión';
addEventListener('hashchange', ir); addEventListener('online', red); addEventListener('offline', red);
red(); contar(); ir();
try { if (!localStorage.sinDescarga && navigator.onLine) descargarTodo(true); } catch { }
if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(r => r?.active || navigator.serviceWorker.register('sw.js')).catch(() => {});
