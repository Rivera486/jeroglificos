'use strict';
// Traducción de la foto completa con Claude. Solo funciona con internet y con la clave del propio usuario,
// que se guarda en este móvil y se envía únicamente a api.anthropic.com.
const Traducir = (() => {
  const API = 'https://api.anthropic.com/v1/', MODELO = 'claude-opus-5-6', PRECIO = { entrada: 4, salida: 20 }; // dólares por millón
  const clave = { leer: () => { try { return localStorage.getItem('clave-ia') || ''; } catch { return ''; } }, guardar: k => localStorage.setItem('clave-ia', k), borrar: () => localStorage.removeItem('clave-ia') };
  const cabeceras = k => ({ 'x-api-key': k, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true' });

  const SISTEMA = `Eres egiptólogo y ayudas a una persona sin conocimientos previos que está visitando Egipto y te enseña una foto de una inscripción. Responde en español claro.
Usa exactamente estos apartados, cada uno en su línea con "## " delante:
## Qué pone
La traducción o, si no se puede leer todo, lo que se entiende. Dos o tres frases, lo primero que querría saber el visitante.
## Quién aparece
Reyes y dioses, con el cartucho o el rasgo que permite identificarlos.
## Lectura
Dirección de lectura y, por cada grupo legible: los signos con su código Gardiner, la transliteración y la traducción.
## Fiabilidad
Alta, media o baja para cada parte, y por qué. Di qué zonas no se leen.
Explica en pocas palabras cualquier término técnico que uses.
No completes con fórmulas habituales lo que no se vea: si lo deduces por el contexto, dilo. Si la foto no tiene jeroglíficos o no se distinguen, dilo y explica cómo repetirla. El lugar y los signos que da el visitante son pistas y pueden estar equivocados.`;

  const GUIA = `Eres un guía egiptólogo que acompaña a una persona sin conocimientos previos durante su visita a Egipto. Responde en español claro, en unas 250 palabras salvo que pida más detalle. Empieza por la respuesta directa y explica en pocas palabras cualquier término técnico. Usa "## " para los apartados si hacen falta.
Recibirás la ficha del lugar, rey o dios que ya ha leído: no la repitas, amplíala. Distingue lo que está demostrado, lo que se discute y lo que es leyenda. Si no sabes algo, dilo. No des horarios, precios ni qué zonas están abiertas, porque cambian: di que lo pregunte en la entrada.`;

  function motivo(estado, cuerpo) {
    const m = cuerpo?.error?.message || '';
    if (/credit balance/i.test(m)) return 'Tu cuenta de la API no tiene saldo. Añádelo en la consola de Claude.';
    if (/CORS/i.test(m)) return 'Tu organización no permite usar la clave desde una app web.';
    if (estado === 401) return 'La clave no es válida. Revísala en Consultar, Configurar la traducción.';
    if (estado === 403) return 'Tu clave no tiene permiso para esto.';
    if (estado === 413) return 'La foto pesa demasiado. Amplía una zona y prueba otra vez.';
    if (estado === 429) return 'Has llegado al límite de uso. Espera un poco o revisa el límite de gasto.';
    if (estado >= 500) return 'El servicio está saturado ahora mismo. Prueba en un minuto.';
    return 'El servicio no ha aceptado la petición' + (m ? ': ' + m : '.');
  }
  const fallo = t => Object.assign(new Error(t), { claro: true });
  const SIN_RED = 'No hay conexión o es demasiado débil.';

  async function comprobar(k) {
    let r; try { r = await fetch(API + 'models/' + MODELO, { headers: cabeceras(k) }); } catch { throw fallo(SIN_RED); }
    if (!r.ok) throw fallo(motivo(r.status, await r.json().catch(() => null)));
  }

  const base64 = b => new Promise((ok, mal) => { const l = new FileReader(); l.onload = () => ok(l.result.split(',')[1]); l.onerror = mal; l.readAsDataURL(b); });

  const foto = async ({ blob, pistas, ...resto }) => pedir({ sistema: SISTEMA, contenido: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: await base64(blob) } }, { type: 'text', text: pistas }], ...resto });
  const lugar = ({ texto, ...resto }) => pedir({ sistema: GUIA, contenido: texto, ...resto });

  // Va llamando a alTexto con todo lo recibido hasta el momento. Devuelve { texto, coste, cortado }.
  async function pedir({ sistema, contenido, señal, alTexto }) {
    const corte = new AbortController(); let reloj, vencido = false;
    const vivo = () => { clearTimeout(reloj); reloj = setTimeout(() => { vencido = true; corte.abort(); }, 90000); };
    if (señal.aborted) corte.abort(); señal.addEventListener('abort', () => corte.abort());
    try {
      vivo();
      const r = await fetch(API + 'messages', {
        method: 'POST', signal: corte.signal,
        headers: { ...cabeceras(clave.leer()), 'content-type': 'application/json', 'anthropic-beta': 'server-side-fallback-2026-07-01' },
        body: JSON.stringify({
          model: MODELO, max_tokens: 16000, stream: true, thinking: { type: 'adaptive' }, output_config: { effort: 'medium' }, fallbacks: 'default', system: sistema,
          messages: [{ role: 'user', content: contenido }]
        })
      });
      if (!r.ok) throw fallo(motivo(r.status, await r.json().catch(() => null)));
      const lector = r.body.getReader(), dec = new TextDecoder(); let resto = '', texto = '', ent = 0, sal = 0, fin = '';
      for (;;) {
        const { done, value } = await lector.read(); if (done) break; vivo();
        resto += dec.decode(value, { stream: true });
        const lineas = resto.split(/\r?\n/); resto = lineas.pop();
        for (const l of lineas) {
          if (!l.startsWith('data:')) continue;
          let e; try { e = JSON.parse(l.slice(5)); } catch { throw fallo('Ha llegado una respuesta que no se entiende. Prueba otra vez.'); }
          if (e.type === 'message_start') ent = e.message?.usage?.input_tokens || 0;
          else if (e.type === 'content_block_delta' && e.delta?.type === 'text_delta') { texto += e.delta.text; alTexto(texto); }
          else if (e.type === 'message_delta') { fin = e.delta?.stop_reason || fin; sal = e.usage?.output_tokens || sal; }
          else if (e.type === 'error') throw fallo(motivo(500));
        }
      }
      if (fin === 'refusal') throw fallo('El servicio no ha querido responder a esto. Prueba con otra foto o de otra manera.');
      if (!fin) throw fallo('Se ha cortado la conexión a mitad de la respuesta.');
      if (!texto.trim()) throw fallo('Ha llegado una respuesta vacía. Prueba otra vez.');
      return { texto, coste: (ent * PRECIO.entrada + sal * PRECIO.salida) / 1e6, cortado: fin === 'max_tokens' };
    } catch (e) {
      if (señal.aborted) throw Object.assign(new Error('cancelado'), { cancelado: true });
      if (vencido) throw fallo('La conexión va demasiado lenta y no ha llegado respuesta.');
      throw e.claro ? e : fallo(SIN_RED);
    } finally { clearTimeout(reloj); }
  }
  return { foto, lugar, comprobar, clave };
})();
