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
const SIG = Object.fromEntries(SIGNOS.map(s => [s.c, s]));
let sel = [], cat = 'todos', filtro = '';

function avisar(t) { $('#aviso').textContent = t; clearTimeout(avisar.t); avisar.t = setTimeout(() => $('#aviso').textContent = '', 4500); }

/* ---------- Internet solo con permiso: se pregunta dos veces, por si se pulsa sin querer ---------- */
let cerrarAviso = null;
function permisoRed(que) {
  cerrarAviso?.(false);
  if (!navigator.onLine) { avisar('Ahora no tienes internet. Lo guardado en la app sigue funcionando.'); return Promise.resolve(false); }
  return new Promise(ok => {
    const d = document.createElement('dialog'), fin = v => { cerrarAviso = null; d.close(); d.remove(); ok(v); }; cerrarAviso = fin;
    d.oncancel = e => { e.preventDefault(); fin(false); };
    d.innerHTML = `<h2>¿Quieres usar internet?</h2><p>${esc(que)}</p><div class="opciones"><button class="pri" data-r="no">No, seguir sin internet</button><button data-r="si">Sí, usar internet</button></div>`;
    d.onclick = e => {
      const r = e.target.closest('[data-r]')?.dataset.r; if (r === 'no') fin(false); else if (r === 'seguro') fin(true);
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
function ficha(x, r) {
  const conf = !r ? '' : r.exacto ? '<p class="alta">Coinciden todos los signos</p>' : r.nivel ? `<p class="baja">${r.nivel}</p>${porque(r)}` : '<p class="alta">Está completa entre tus signos</p>';
  const esc1 = (r ? [[r.et, r.s]] : x.s).map(([e, s]) => `${e ? `<p class="s">${e === 'reina' ? 'Cartucho de la reina' : 'Nombre de ' + esc(e)}</p>` : ''}<p class="j g">${jer(s)}</p>`).join('');
  return `<article class="res"><p class="s">${{ rey: 'Rey o reina', frase: 'Frase', dios: 'Dios' }[x.tipo]}${x.f ? ', ' + esc(x.f) : ''}</p><h3>${esc(x.n)}</h3>${conf}${esc1}${x.son ? `<p><em>${esc(x.son)}</em></p>` : ''}${x.tr ? `<p>${x.trDe ? `Significado de su nombre de ${x.trDe}: ` : ''}<strong>${esc(x.tr)}</strong></p>` : ''}${x.v ? `<p>Cómo reconocerlo: ${esc(x.v)}</p>` : ''}<p>${esc(x.h)}</p></article>`;
}

/* ---------- Leer ---------- */
let deFoto = false; // si los signos marcados salen de la foto abierta
function leer() {
  if (!sel.length) deFoto = false;
  const cats = ['todos', ...new Set(SIGNOS.map(s => s.cat))];
  vista.innerHTML = `<h2>Marca los signos que ves</h2><p class="s">Mejor si son los de dentro de un óvalo. El orden da igual.</p>
  <div class="cartucho"><div class="ovalo" id="ov"></div><div class="fila"><button id="ver" class="pri">Ver resultados</button><button id="borrar">Vaciar</button></div></div>
  <a class="boton" href="#foto">Buscar signos con una foto</a>
  <label for="q">Buscar un signo por lo que parece</label><input id="q" type="search" placeholder="pato, sol, cesto, letra N..." value="${esc(filtro)}">
  <div class="cats" role="group" aria-label="Tipo de signo">${cats.map(c => `<button data-cat="${c}" aria-pressed="${c === cat}">${c[0].toUpperCase() + c.slice(1)}</button>`).join('')}</div>
  <div class="rejilla" id="rej"></div><section id="res" tabindex="-1"></section>`;
  enlazarSel(); pintarRej();
  $('#q').oninput = e => { filtro = e.target.value; pintarRej(); };
  $('.cats').onclick = e => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; document.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === b)); pintarRej(); };
  $('#rej').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { sel.push(b.dataset.c); pintarSel(); } };
}
function enlazarSel() {
  pintarSel();
  $('#ov').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { sel.splice(+b.dataset.i, 1); pintarSel(); } };
  $('#borrar').onclick = () => { sel = []; pintarSel(); };
  $('#ver').onclick = () => { if (sel.length) location.hash = 'resultado'; else avisar('Marca primero algún signo'); };
}

/* ---------- Recortar un signo de una foto ---------- */
let fo = null; // foto abierta: { blob, img, v: zona visible, r: recorte }, ambas en píxeles de la foto
function foto() {
  if (!sel.length) deFoto = true;
  vista.innerHTML = `<p><a class="boton" href="#leer">Volver a la lista</a></p><h2>Buscar signos con una foto</h2>
  <p class="s">Con internet, traduce la foto entera. Sin internet, rodea con el dedo un solo signo y elige entre los que más se parecen.</p>
  <div class="fila"><label class="boton ${fo ? '' : 'pri'}" for="cam">Hacer foto</label><input id="cam" type="file" accept="image/*" capture="environment"><label class="boton" for="gal">Elegir de la galería</label><input id="gal" type="file" accept="image/*"></div>
  <div id="zona" ${fo ? '' : 'hidden'}><canvas id="lz" aria-label="Foto. Arrastra para rodear un signo"></canvas>
  <div class="fila"><button id="mas">Ampliar lo rodeado</button><button id="toda">Ver foto entera</button></div>
  <button class="pri" id="tr">Traducir la foto con internet</button>
  <div id="cand" aria-live="polite"></div>
  <div class="cartucho"><div class="ovalo" id="ov"></div><div class="fila"><button id="ver" class="pri">Ver resultados</button><button id="borrar">Vaciar</button><button id="aduda">Guardar foto en Dudas</button></div></div></div>`;
  enlazarSel();
  $('#cam').onchange = $('#gal').onchange = async e => {
    const f = e.target.files[0]; if (!f) return; avisar('Preparando foto...');
    try { const blob = await reducir(f), img = await createImageBitmap(blob); fo = { blob, img, v: { x: 0, y: 0, w: img.width, h: img.height }, r: null }; sel = []; deFoto = true; $('#aviso').textContent = ''; if (location.hash === '#foto') foto(); }
    catch { avisar('No he podido leer esa imagen. Prueba con otra.'); e.target.value = ''; }
  };
  if (!fo) return;
  const lz = $('#lz'), cx = lz.getContext('2d');
  const pintar = () => {
    const { v, r, img } = fo, W = vista.clientWidth - 32, k = Math.min(W / v.w, innerHeight * .5 / v.h), dpr = devicePixelRatio || 1;
    lz.style.width = v.w * k + 'px'; lz.style.height = v.h * k + 'px'; lz.width = Math.round(v.w * k * dpr); lz.height = Math.round(v.h * k * dpr);
    cx.drawImage(img, v.x, v.y, v.w, v.h, 0, 0, lz.width, lz.height);
    if (r) { const q = lz.width / v.w, a = [(r.x - v.x) * q, (r.y - v.y) * q, r.w * q, r.h * q]; cx.lineWidth = 5 * dpr; cx.strokeStyle = '#14262e'; cx.strokeRect(...a); cx.lineWidth = 3 * dpr; cx.strokeStyle = '#f0be5a'; cx.strokeRect(...a); }
  };
  const punto = e => { const b = lz.getBoundingClientRect(), { v } = fo, l = (n, m) => Math.min(m, Math.max(0, n)); return [v.x + l((e.clientX - b.left) / b.width, 1) * v.w, v.y + l((e.clientY - b.top) / b.height, 1) * v.h]; };
  const limpiar = () => { fo.r = null; $('#cand').innerHTML = ''; pintar(); };
  let ini = null;
  lz.onpointerdown = e => { if (!e.isPrimary) return; ini = punto(e); try { lz.setPointerCapture(e.pointerId); } catch { } limpiar(); };
  lz.onpointermove = e => { if (!ini || !e.isPrimary) return; const p = punto(e); fo.r = { x: Math.min(ini[0], p[0]), y: Math.min(ini[1], p[1]), w: Math.abs(p[0] - ini[0]), h: Math.abs(p[1] - ini[1]) }; pintar(); };
  lz.onpointercancel = () => { ini = null; limpiar(); };
  lz.onpointerup = () => { if (!ini) return; ini = null; proponer(); };
  const proponer = () => {
    const r = fo.r; if (!r || Math.max(r.w, r.h) < fo.v.w * .02 || Math.min(r.w, r.h) < 4) { limpiar(); return avisar('Arrastra el dedo para rodear el signo'); }
    if (Math.max(r.w, r.h) < 24) { $('#cand').innerHTML = '<p class="baja">Ese signo se ve demasiado pequeño. Haz la foto más de cerca.</p>'; return; }
    const l = Reconocer.buscar(fo.img, r, 12);
    if (!l.length) { $('#cand').innerHTML = '<p class="baja">Ahí no distingo ningún dibujo. Rodea el signo entero o prueba con otra foto.</p>'; return; }
    $('#cand').innerHTML = `<h3>¿Cuál es?</h3><p class="s">De más a menos parecido. Compara el dibujo antes de elegir.</p><div class="rejilla">${l.map(({ c }) => `<button class="signo" data-c="${c}"><span class="j">${car(c)}</span>${esc(SIG[c].ve)}</button>`).join('')}</div><div class="fila"><button id="dudo">No sé cuál es</button></div><p class="s">Si no lo tienes claro, la app tendrá en cuenta todos los parecidos.</p>`;
    $('#dudo').onclick = () => { sel.push(l.map(x => x.c).join('|')); pintarSel(); limpiar(); avisar('Añadido como signo dudoso'); };
  };
  $('#cand').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; sel.push(b.dataset.c); pintarSel(); limpiar(); avisar(`Añadido: ${SIG[b.dataset.c].ve}`); };
  $('#mas').onclick = () => { const r = fo.r; if (!r) return avisar('Rodea primero la zona que quieres ampliar'); if (Math.min(r.w, r.h) < 20) return avisar('No se puede ampliar más. Haz la foto más de cerca.'); fo.v = { ...r }; limpiar(); };
  $('#toda').onclick = () => { fo.v = { x: 0, y: 0, w: fo.img.width, h: fo.img.height }; limpiar(); };
  $('#tr').onclick = async () => { try { trabajo = { foto: await zonaVisible(), signos: sel.length ? [...sel] : undefined, vuelta: 'foto' }; location.hash = 'traduccion'; } catch { avisar('No he podido preparar la foto. Prueba con otra.'); } };
  $('#aduda').onclick = () => { borrador = { foto: fo.blob, lugar: lugarReciente, signos: sel.length ? [...sel] : undefined }; location.hash = 'nueva'; };
  pintar(); setTimeout(Reconocer.preparar, 50);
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
  ${reyes > 1 ? '<p class="baja" style="margin-top:14px">Varios reyes usaron este mismo nombre. Mira el otro cartucho para distinguirlos.</p>' : ''}
  ${lista(seguro)}
  ${!seguro.length && probable.length ? `<h3>No es seguro. Lo más probable es:</h3><p class="s">${pocos ? 'Con un solo signo hay muchas posibilidades. Añade otro para afinar.' : 'De más a menos probable. Mira si está el signo que falta para decidir.'}</p>${lista(probable)}` : ''}
  ${trozos.length ? `<h3>También reconozco dentro</h3>${lista(trozos)}` : ''}
  ${seguro.length && probable.length ? `<details><summary>Si no te encaja, otras posibilidades</summary>${lista(probable.slice(0, 3))}</details>` : ''}
  ${!seguro.length && !probable.length && !trozos.length ? '<p style="margin-top:14px">No tengo ninguna opción razonable para esta combinación. Puede ser un texto que no está en la app.</p>' : ''}
  <h3>Signo a signo</h3><ul class="lista">${[...new Set(sel)].map(c => esDudoso(c) ? `<li style="padding:10px 0"><strong>Signo dudoso.</strong> Se parece a: ${c.split('|').slice(0, 4).map(dib).join('; ')}</li>` : `<li style="padding:10px 0"><span class="j g">${car(c)}</span> ${esc(SIG[c].ve)}. ${SIG[c].son !== '-' ? `Suena <strong>${esc(SIG[c].son)}</strong>. ` : ''}${esc(SIG[c].sig)}</li>`).join('')}</ul>
  <div class="fila"><a class="boton" href="#leer">Cambiar signos</a>${deFoto && fo ? '<a class="boton" href="#foto">Volver a la foto</a>' : ''}<button class="pri" id="aduda">Guardar en Dudas</button></div>`;
  $('#lu').value = lugarReciente; $('#lu').onchange = e => { ponerLugar(e.target.value); resultado(); };
  $('#aduda').onclick = () => { borrador = { signos: [...sel], lugar: lugarReciente, foto: deFoto && fo ? fo.blob : undefined }; location.hash = 'nueva'; };
}
/* ---------- Traducir la foto entera con internet ---------- */
let trabajo = null, enCurso = null; // trabajo: { foto, lugar, nota, signos, id, vuelta }
// Si el usuario ha ampliado una zona, se envía solo esa zona.
function zonaVisible() {
  const { v, img, blob } = fo; if (v.w === img.width && v.h === img.height) return blob;
  const c = document.createElement('canvas'), k = Math.min(3, Math.max(1, 1000 / Math.max(v.w, v.h))); c.width = Math.round(v.w * k); c.height = Math.round(v.h * k);
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, v.x, v.y, v.w, v.h, 0, 0, c.width, c.height);
  return new Promise((ok, mal) => c.toBlob(b => b ? ok(b) : mal(), 'image/jpeg', .92));
}
const opcionesLugar = () => `<option value="">Sin indicar</option>${LUGARES.map(l => `<option value="${l.id}">${esc(l.ciudad)}: ${esc(l.n)}</option>`).join('')}`;
const formato = t => t.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
  const h = l.match(/^#+\s+(.*)/), s = esc(h ? h[1] : l.replace(/^[-*]\s+/, '• ')).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*([^\s*][^*]*?)\*/g, '<em>$1</em>');
  return h ? `<h3>${s}</h3>` : `<p>${s}</p>`;
}).join('');
function traduccion() {
  const d = trabajo; if (!d) return location.replace('#foto');
  const conClave = !!Traducir.clave.leer(), volver = d.id ? 'duda/' + d.id : 'foto';
  vista.innerHTML = `<p><a class="boton" href="#${volver}">Volver</a></p><h2>Traducir con internet</h2><img class="foto" alt="Foto que se va a traducir" src="${url(d.foto)}">
  <label for="lu">Lugar (ayuda a acertar)</label><select id="lu">${opcionesLugar()}</select>
  ${conClave ? '<div class="fila"><button class="pri" id="ya">Traducir ahora</button><button id="no" hidden>Cancelar</button></div><p class="s">La foto se envía a Claude con tu clave. Suele costar unos céntimos.</p>'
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
      est.innerHTML = e.cancelado ? 'Cancelado.' : `<span class="baja">${esc(e.message)}</span>`; if (est.isConnected && !e.cancelado) ofrecerDuda(d);
    } finally { clearInterval(reloj); ya.disabled = false; ya.textContent = 'Traducir otra vez'; no.hidden = true; if (enCurso === ctl) enCurso = null; }
  };
}
const pistas = d => `Foto hecha en: ${nomLugar(d.lugar)}.${d.nota ? ` Nota del visitante: ${d.nota}.` : ''}${d.signos ? ` Signos que el visitante cree ver (códigos Gardiner): ${codigos(d.signos)}.` : ''} ¿Qué pone?`;
async function guardarRespuesta(d) { const g = await op('readonly', s => s.get(d.id)); if (g) await op('readwrite', s => s.put({ ...g, lugar: d.lugar || g.lugar, respuesta: d.respuesta })); contar(); }
async function guardarDuda(d) { const id = Date.now(), { foto, lugar, nota, signos, respuesta } = d; await op('readwrite', s => s.put({ id, foto, lugar, nota, signos, respuesta })); d.id = id; navigator.storage?.persist?.(); contar(); }
const botonGuardar = (d, texto) => { $('#fin').innerHTML = `<div class="fila"><button id="gd">${texto}</button></div>`; $('#gd').onclick = async () => { try { await guardarDuda(d); $('#fin').innerHTML = '<p class="alta">Guardada en Dudas. Podrás verla sin internet.</p>'; } catch { avisar('No se ha podido guardar. Revisa si queda espacio.'); } }; };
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
  vista.innerHTML = `<h2>Traducción dentro de la app</h2><p>Con una clave propia de la API de Claude, la app traduce la foto entera sin salir de ella. Se paga por uso y va aparte de la app de Claude.</p>
  <ol><li>Crea la clave en platform.claude.com, dentro de un espacio de trabajo solo para esta app.</li><li>Pon a ese espacio un límite de gasto bajo.</li><li>Pégala directamente aquí. No se la envíes a nadie.</li></ol>
  <p class="${hay ? 'alta' : 's'}">${hay ? 'Hay una clave guardada en este móvil.' : 'No hay ninguna clave guardada.'}</p>
  <label for="cl">${hay ? 'Cambiar la clave' : 'Clave'}</label><input id="cl" type="password" autocomplete="off" autocapitalize="off" spellcheck="false">
  <div class="fila"><button class="pri" id="gc">Comprobar y guardar</button>${hay ? '<button id="bc">Quitar la clave</button>' : ''}</div><p id="ec" role="status"></p>
  <p class="s">Se guarda sin cifrar en este navegador y solo se envía a Claude. Si pierdes el móvil, borra la clave en la consola.</p><p><a class="boton" href="#foto">Ir a la foto</a></p>`;
  $('#gc').onclick = async () => {
    const k = $('#cl').value.trim(), e = $('#ec'); if (!k) return avisar('Pega primero la clave');
    if (!await permisoRed('Se comprobará la clave con Claude. No tiene coste.')) return;
    e.textContent = 'Comprobando...'; $('#gc').disabled = true;
    try { await Traducir.comprobar(k); Traducir.clave.guardar(k); avisar('Clave guardada'); if (location.hash === '#ajustes') ajustes(); }
    catch (x) { e.innerHTML = `<span class="baja">${esc(x.claro ? x.message : 'No se ha podido guardar en este navegador.')}</span>`; $('#gc').disabled = false; }
  };
  if (hay) $('#bc').onclick = () => { Traducir.clave.borrar(); ajustes(); avisar('Clave quitada de este móvil'); };
}

/* ---------- Lugares ---------- */
function lugares() {
  vista.innerHTML = `<h2>¿Dónde estás?</h2><button class="pri" id="gps">Detectar dónde estoy</button><p class="s" style="margin-top:8px">Usa el GPS del móvil. Funciona sin internet y tu posición no se envía a nadie.</p><div id="cerca" role="status"></div>`
    + ['Luxor', 'Asuán', 'El Cairo', 'Alejandría'].map(c => `<h3>${c}</h3><ul class="lista">${LUGARES.filter(l => l.ciudad === c).map(l => `<li><a href="#lugar/${l.id}"><strong>${esc(l.n)}</strong><br><span class="s">${esc(l.res)}</span></a></li>`).join('')}</ul>`).join('')
    + `<h3>Cómo construían los egipcios</h3><ul class="lista">${COMO_CONSTRUIAN.map(([t, d]) => `<li><details><summary><strong>${esc(t)}</strong></summary><p>${esc(d)}</p></details></li>`).join('')}</ul>
    <h3>Artículos para leer sin internet</h3><p class="s" id="nb"></p><button id="ba">Descargar los artículos de todos los lugares</button>`;
  $('#gps').onclick = detectar; $('#ba').onclick = bajarTodo; contarArticulos();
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
    s.innerHTML = `<h3>${vago ? 'Posición poco precisa. Puede que estés cerca de' : ya.length ? 'Estás cerca de' : 'No estás junto a ningún lugar de la app. El más cercano es'}</h3><ul class="lista">${(ya.length ? ya : c.slice(0, 1)).map(x => `<li><a href="#lugar/${x.l.id}"><strong>${esc(x.l.n)}</strong><br><span class="s">${enKm(x.km)} del centro del lugar</span></a></li>`).join('')}</ul>`;
  }, e => { b.disabled = false; s.innerHTML = `<p class="baja">${e.code === 1 ? 'No has dado permiso para usar la ubicación. Actívalo en los permisos de la app o elige el lugar en la lista.' : 'No he podido encontrar tu posición. Sal al aire libre o elige el lugar en la lista.'}</p>`; }, { enableHighAccuracy: true, timeout: 30000, maximumAge: 60000 });
}
function lugar(id) {
  const l = LUGARES.find(x => x.id === id); if (!l) return lugares();
  const f = l.b.map(n => TODO.find(x => x.n === n)).filter(Boolean), h = HISTORIA[id];
  vista.innerHTML = `<p><a class="boton" href="#lugares">Todos los lugares</a></p><h2>${esc(l.n)}</h2><p>${esc(l.res)}</p>
  <section class="historia"><h3>Quién lo construyó</h3><p>${esc(h.quien)}</p><h3>Cuándo</h3><p>${esc(h.cuando)}</p><h3>Cómo</h3><p>${esc(h.como)}</p>
  <details><summary><strong>Su historia paso a paso</strong></summary><dl>${h.t.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></details>
  <p><strong>Un detalle:</strong> ${esc(h.dato)}</p></section>
  <h3>Saber más</h3><div class="fila"><a class="boton pri" href="#saber/${id}">Preguntar sobre este lugar</a><button id="wi">Leer el artículo de Wikipedia</button></div><div id="art"></div>
  <h3>Qué buscar</h3><ul>${l.mirar.map(m => `<li>${esc(m)}</li>`).join('')}</ul><h3>Lo que verás escrito</h3>${f.map(x => ficha(x)).join('')}<button class="pri" id="d">Guardar una duda de aquí</button>`;
  $('#d').onclick = () => { borrador = { lugar: l.id }; location.hash = 'nueva'; };
  $('#wi').onclick = () => verArticulos(id);
}

/* ---------- Artículos de Wikipedia: se leen con internet y quedan guardados ---------- */
const leerTexto = id => op('readonly', s => s.get(id), 'textos'), guardarTexto = o => op('readwrite', s => s.put(o), 'textos');
async function bajar(titulo) {
  const r = await fetch('https://es.wikipedia.org/w/api.php?origin=*&action=query&prop=extracts&explaintext=1&exsectionformat=wiki&redirects=1&format=json&titles=' + encodeURIComponent(titulo), { signal: AbortSignal.timeout?.(25000) });
  if (!r.ok) throw new Error('red'); const p = Object.values((await r.json()).query.pages)[0]; if (!p.extract) throw new Error('vacio');
  const o = { id: 'wiki:' + titulo, titulo: p.title, texto: p.extract, fecha: Date.now() }; try { await guardarTexto(o); } catch { } return o;
}
const SOBRAN = /^(véase también|referencias|notas|bibliografía|enlaces externos|fuentes|galería|notas y referencias)/i;
function articulo(o) {
  const [intro, ...sec] = o.texto.split(/\n(?===\s[^=])/), parr = t => t.split('\n').map(x => x.trim()).filter(Boolean).map(x => { const h = x.match(/^=+\s*(.+?)\s*=+$/); return h ? `<h4>${esc(h[1])}</h4>` : `<p>${esc(x)}</p>`; }).join('');
  const s = sec.map(x => { const i = (x + '\n').indexOf('\n'); return [x.slice(0, i).replace(/^=+\s*|\s*=+$/g, ''), x.slice(i)]; }).filter(([t, c]) => c.trim() && !SOBRAN.test(t));
  return `<article class="res"><h3>${esc(o.titulo)}</h3>${parr(intro)}${s.map(([t, c]) => `<details><summary><strong>${esc(t)}</strong></summary>${parr(c)}</details>`).join('')}<p class="s">Fuente: Wikipedia en español, artículo «${esc(o.titulo)}», licencia CC BY-SA. Copia del ${new Date(o.fecha).toLocaleDateString('es')}.</p></article>`;
}
async function verArticulos(id) {
  const art = $('#art'), b = $('#wi'), hay = await guardados().catch(() => []), faltan = HISTORIA[id].wiki.filter(t => !hay.includes('wiki:' + t));
  const red = faltan.length > 0 && await permisoRed('Se descargará de Wikipedia el artículo de este lugar. Es gratis, ocupa muy poco y queda guardado.');
  if (faltan.length === HISTORIA[id].wiki.length && !red) return; b.disabled = true; art.innerHTML = '<p>Cargando...</p>';
  const l = await Promise.all(HISTORIA[id].wiki.map(async t => { const g = await leerTexto('wiki:' + t).catch(() => null); if (g) return g; if (!red) return null; try { return await bajar(t); } catch { return null; } }));
  b.disabled = false; const ok = l.filter(Boolean);
  art.innerHTML = ok.map(articulo).join('') + (ok.length < l.length ? '<p class="baja">Falta algún artículo que no está descargado en el móvil.</p>' : '');
}
const ARTICULOS = [...new Set(Object.values(HISTORIA).flatMap(h => h.wiki))];
const guardados = async () => (await op('readonly', s => s.getAllKeys(), 'textos')).filter(k => ARTICULOS.includes(k.slice(5)));
async function contarArticulos() { try { const n = (await guardados()).length, e = $('#nb'); if (!e) return; e.textContent = n === ARTICULOS.length ? 'Los tienes todos guardados en el móvil.' : `Tienes ${n} de ${ARTICULOS.length}. Descárgalos con wifi antes de salir: ocupan muy poco.`; $('#ba').hidden = n === ARTICULOS.length; } catch { } }
async function bajarTodo() {
  if (!await permisoRed('Se descargarán de Wikipedia los artículos que faltan. Es gratis y ocupa menos que una foto.')) return;
  const b = $('#ba'); b.disabled = true; let mal = 0;
  const hay = (await guardados().catch(() => [])).map(k => k.slice(5)), faltan = ARTICULOS.filter(t => !hay.includes(t));
  for (const [i, t] of faltan.entries()) { b.textContent = `Descargando ${i + 1} de ${faltan.length}...`; try { await bajar(t); } catch { mal++; if (!navigator.onLine) break; } }
  navigator.storage?.persist?.(); b.disabled = false; b.textContent = 'Descargar los que faltan'; await contarArticulos(); if (b.isConnected) avisar(mal ? 'Faltan artículos. Prueba con mejor conexión.' : 'Artículos guardados');
}

/* ---------- Preguntar sobre un lugar con internet ---------- */
const PREGUNTAS = ['Cuéntame cómo se construyó, con más detalle', '¿Qué es lo que no me puedo perder y por qué?', '¿Qué pasaba aquí en la antigüedad?', '¿Qué misterios o debates hay sobre este lugar?', 'Hazme un recorrido paso a paso desde la entrada'];
const fichaTexto = l => { const h = HISTORIA[l.id]; return `Lugar: ${l.n} (${l.ciudad}).\nQuién: ${h.quien}\nCuándo: ${h.cuando}\nCómo: ${h.como}\nHistoria: ${h.t.map(x => x.join(': ')).join(' ')}`; };
async function saber(id) {
  const l = LUGARES.find(x => x.id === id); if (!l) return location.replace('#lugares');
  const g = await leerTexto('ia:' + id).catch(() => null) || { id: 'ia:' + id, r: [] }; if (location.hash !== '#saber/' + id) return;
  const conClave = !!Traducir.clave.leer();
  vista.innerHTML = `<p><a class="boton" href="#lugar/${id}">Volver</a></p><h2>Preguntar sobre ${esc(l.n)}</h2><p class="s">Estés donde estés, con internet. Elige una pregunta o escribe la tuya.</p>
  <div class="ideas">${PREGUNTAS.map(p => `<button>${esc(p)}</button>`).join('')}</div>
  <label for="pq">Tu pregunta</label><textarea id="pq" rows="3" placeholder="¿Qué significa la estatua de la entrada?"></textarea>
  <div class="fila">${conClave ? '<button class="pri" id="ya">Preguntar ahora</button><button id="no" hidden>Cancelar</button>' : ''}<button id="co" class="${conClave ? '' : 'pri'}">Preguntar en mi app de IA</button></div>
  <p class="s">${conClave ? 'Se envía a Claude con tu clave. Suele costar unos céntimos.' : 'Para ver la respuesta aquí dentro hace falta una clave propia, que es de pago. </p><p><a class="boton" href="#ajustes">Configurar la clave</a>'}</p>
  <p id="est" role="status"></p><section id="sal"></section><div id="ant"></div>`;
  const pq = $('#pq'), est = $('#est'), sal = $('#sal');
  const anteriores = () => { $('#ant').innerHTML = g.r.length ? `<h3>Respuestas guardadas</h3><ul class="lista">${g.r.map((x, i) => `<li><details><summary><strong>${esc(x.p)}</strong></summary>${formato(x.t)}<button data-q="${i}">Borrar esta respuesta</button></details></li>`).join('')}</ul>` : ''; }; anteriores();
  $('#ant').onclick = async e => { const b = e.target.closest('[data-q]'); if (!b) return; g.r.splice(+b.dataset.q, 1); try { await guardarTexto(g); } catch { } anteriores(); };
  $('.ideas').onclick = e => { const b = e.target.closest('button'); if (b) { pq.value = b.textContent; pq.scrollIntoView({ block: 'center' }); } };
  const lista = () => { const p = pq.value.trim(); if (!p) avisar('Elige o escribe una pregunta'); return p; };
  $('#co').onclick = () => { const p = lista(); if (p) compartir({}, `Estoy visitando un lugar de Egipto y quiero saber más.\n${fichaTexto(l)}\n\nPregunta: ${p}\nResponde en español claro, distingue lo demostrado de lo que se discute y no inventes nada.`); };
  if (!conClave) return;
  $('#ya').onclick = async () => {
    const p = lista(); if (!p) return; if (!navigator.onLine) return est.innerHTML = '<span class="baja">Ahora no tienes internet. La ficha del lugar y lo guardado sí se pueden leer.</span>';
    if (!await permisoRed('Se enviará tu pregunta a Claude. Se paga con tu clave.')) return;
    const ya = $('#ya'), no = $('#no'), ctl = enCurso = new AbortController(); ya.disabled = true; no.hidden = false; no.onclick = () => ctl.abort(); sal.innerHTML = ''; est.textContent = 'Preparando la respuesta...';
    try {
      const r = await Traducir.lugar({ texto: `${fichaTexto(l)}\n\nPregunta del visitante: ${p}`, señal: ctl.signal, alTexto: t => { est.textContent = 'Escribiendo la respuesta...'; sal.innerHTML = formato(t); } });
      sal.innerHTML = formato(r.texto) + '<p class="s">La IA puede equivocarse, sobre todo en fechas y detalles.</p>'; est.textContent = `Coste aproximado: ${r.coste.toFixed(2).replace('.', ',')} $.${r.cortado ? ' La respuesta era muy larga y está cortada.' : ''}`;
      g.r.unshift({ p, t: r.texto }); try { await guardarTexto(g); est.textContent += ' Guardada para verla sin internet.'; } catch { est.textContent += ' No se ha podido guardar.'; }
    } catch (e) { est.innerHTML = e.cancelado ? 'Cancelado.' : `<span class="baja">${esc(e.message)}</span>`; }
    finally { ya.disabled = false; no.hidden = true; if (enCurso === ctl) enCurso = null; }
  };
}
/* ---------- Consultar ---------- */
function libro() {
  vista.innerHTML = `<h2>Consultar</h2><label for="b">Buscar rey, dios, templo, frase o significado</label><input id="b" type="search" placeholder="Ramsés, vida, cocodrilo..."><div id="r"></div>
  <div id="ind"><h3>Aprende a leer en cinco minutos</h3><ul class="lista">${GUIA.map(([t, d]) => `<li><details><summary><strong>${esc(t)}</strong></summary><p>${esc(d)}</p></details></li>`).join('')}</ul>
  ${[['Reyes y reinas', REYES], ['Dioses', DIOSES], ['Frases', FRASES]].map(([t, l]) => `<h3>${t}</h3><ul class="lista">${l.map(x => `<li><details><summary><strong>${esc(x.n)}</strong></summary>${ficha(x)}</details></li>`).join('')}</ul>`).join('')}
  <h3>Traducir con internet</h3><p><a class="boton" href="#ajustes">Configurar la traducción dentro de la app</a></p>
  <h3>Antes de viajar</h3><p><a class="boton" href="#prueba">Comprobar que todo funciona</a></p></div>`;
  $('#b').oninput = e => {
    const q = norm(e.target.value.trim()); $('#ind').hidden = !!q;
    if (!q) return $('#r').innerHTML = '';
    const a = TODO.filter(x => norm([x.n, x.tr, x.h, x.v, x.son].join(' ')).includes(q)).slice(0, 25);
    const s = SIGNOS.filter(x => norm([x.ve, x.sig, x.son, x.c].join(' ')).includes(q)).slice(0, 20);
    const g = LUGARES.filter(x => norm([x.n, x.ciudad, x.res, HISTORIA[x.id].quien].join(' ')).includes(q)).slice(0, 8);
    $('#r').innerHTML = (g.length ? '<ul class="lista">' + g.map(x => `<li><a href="#lugar/${x.id}"><strong>${esc(x.n)}</strong><br><span class="s">${esc(x.res)}</span></a></li>`).join('') + '</ul>' : '') + a.map(x => ficha(x)).join('') + s.map(x => `<p><span class="j g">${car(x.c)}</span> <strong>${esc(x.ve)}</strong>. ${esc(x.sig)}</p>`).join('') || '<p>Nada con ese nombre.</p>';
  };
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
    try { const id = Date.now(); await op('readwrite', s => s.put({ ...borrador, id })); borrador = {}; navigator.storage?.persist?.(); contar(); avisar('Guardada en el móvil'); location.hash = 'duda/' + id; }
    catch { avisar('No se ha podido guardar. Revisa si queda espacio en el móvil.'); }
  };
}
async function reducir(f) {
  const b = await createImageBitmap(f), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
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
  $('#gr').onclick = async () => { try { d.respuesta = $('#re').value.trim(); await op('readwrite', s => s.put(d)); contar(); avisar('Respuesta guardada'); } catch { avisar('No se ha podido guardar'); } };
  $('#bo').onclick = async () => { if (confirm('¿Borrar esta duda y su foto? No se puede deshacer.')) { await op('readwrite', s => s.delete(d.id)); contar(); location.hash = 'dudas'; } };
}

/* ---------- Comprobación previa al viaje ---------- */
function dibuja(t) { const c = document.createElement('canvas'); c.width = c.height = 60; const x = c.getContext('2d', { willReadFrequently: true }); x.font = '40px "Noto Sans Egyptian Hieroglyphs","Segoe UI Historic",sans-serif'; x.fillText(t, 5, 45); return x.getImageData(0, 0, 60, 60).data.join(); }
async function prueba() {
  // Si faltase la fuente, todos los signos se dibujarían como el mismo recuadro.
  const fuente = new Set(['N5', 'G5', 'S34', 'L1'].map(c => dibuja(car(c)))).size === 4;
  let copia = false, guarda = false;
  try { const ks = await caches.keys(); copia = !!navigator.serviceWorker?.controller && ks.some(k => k.startsWith('jeroglificos-')) && !!(await caches.match('datos.js')); } catch { }
  try { await todas(); guarda = true; } catch { }
  if (location.hash !== '#prueba') return;
  const li = (ok, si, no) => `<li style="padding:12px 0" class="${ok ? 'alta' : 'baja'}">${ok ? 'Bien: ' + si : 'Falta: ' + no}</li>`;
  vista.innerHTML = `<h2>Comprobación antes de viajar</h2><ul class="lista">${li(copia, 'la app está guardada para usarla sin internet', 'todavía no está guardada en el móvil. Con internet, cierra la app y vuelve a abrirla.')}${li(fuente, 'tu móvil dibuja los jeroglíficos', 'tu móvil no dibuja los jeroglíficos y necesitas añadir una fuente.')}${li(guarda, 'puedes guardar dudas y fotos', 'no se pueden guardar dudas. No uses el modo incógnito.')}</ul><p>Tienes que ver aquí un sol, un halcón, un anj y un escarabajo:</p><p class="j g">${jer('N5 G5 S34 L1')}</p><p>Prueba final: activa el modo avión, cierra la app y ábrela de nuevo.</p>`;
}

/* ---------- Navegación ---------- */
const RUTAS = { saber, leer, foto, traduccion, ajustes, resultado, lugares, lugar, libro, dudas, nueva, duda, prueba };
function ir() {
  enCurso?.abort(); cerrarAviso?.(false);
  urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
  const [r, a] = location.hash.slice(1).split('/'), f = RUTAS[r] ? r : 'leer';
  const tab = { saber: 'lugares', foto: 'leer', traduccion: 'leer', ajustes: 'libro', resultado: 'leer', lugar: 'lugares', nueva: 'dudas', duda: 'dudas', prueba: 'libro' }[f] || f;
  document.querySelectorAll('nav a').forEach(x => x.getAttribute('href') === '#' + tab ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  scrollTo(0, 0);
  (async () => RUTAS[f](a))().catch(() => { vista.innerHTML = '<p>No he podido abrir esta pantalla. Cierra la app y vuelve a abrirla. Si no estás en modo incógnito y sigue pasando, puede que falte espacio en el móvil.</p><p><a class="boton" href="#leer">Ir al inicio</a></p>'; });
}
const red = () => $('#red').textContent = navigator.onLine ? 'Con red' : 'Sin internet';
addEventListener('hashchange', ir); addEventListener('online', red); addEventListener('offline', red);
red(); contar(); ir();
if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(r => r?.active || navigator.serviceWorker.register('sw.js')).catch(() => {});
