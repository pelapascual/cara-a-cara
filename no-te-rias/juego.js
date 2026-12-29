import { detector, progress } from './detector.js';
import { GAGS, byId, largo, orden } from './gags.js';
import { sonido, despertar, hablar, callar, efecto } from './sonido.js';
import { lienzo, deFoto, deVos } from './deforma.js';
import { leer, mediana, riesgo, dormido, RISUENO, cuadro, puntos, copiar } from './cara.js';
import { reto, invitar, placa, seg } from './compartir.js';

const $ = id => document.getElementById(id), show = (id, on = true) => { $(id).hidden = !on; };
const INFO = $('info').textContent, video = $('cam');
const page = id => { for (const s of ['home', 'play', 'end']) show(s, s === id); document.body.classList.toggle('jugando', id === 'play'); scrollTo(0, 0); };
const lienzoDe = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
let stream, busy = false, G = null, pintar, primera = true, record = 0;
try { record = Number(localStorage.noTeRias) || 0; } catch {}

/* portada */
let tiembla = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
if (!calm) setInterval(() => { if ($('home').hidden) return; tiembla = (tiembla + 1) % 60; const k = tiembla > 34 && tiembla < 52 ? (tiembla - 34) / 18 : 0, z = k * 5 * (tiembla % 2 ? 1 : -1); $('labio').setAttribute('d', `M96 ${190 - k * 16 + z}Q150 ${190 + k * 34} 204 ${190 - k * 16 - z}`); }, 80);
if (reto) { $('dare').textContent = `Te desafiaron a aguantar más de ${seg(reto.s)} segundos.${reto.gag ? ` Cuidado con ${reto.gag.name}.` : ''}`; show('dare'); }
const cred = $('credits'); cred.append('Flickr, licencia CC BY 2.0, recortadas y animadas: ');
GAGS.filter(g => g.src).forEach((g, i) => { const a = document.createElement('a'); a.href = g.src; a.textContent = g.by; a.rel = 'noopener'; a.target = '_blank'; cred.append(i ? ', ' : '', a); }); cred.append('.');
$('mute').onclick = () => { sonido.on = !sonido.on; $('mute').setAttribute('aria-pressed', !sonido.on); $('mute').textContent = sonido.on ? 'Jugar sin sonido' : 'Sin sonido. Tocá para activarlo'; };

progress.fn = k => { $('load').firstElementChild.style.width = k * 100 + '%'; };
detector().catch(() => {}); // se baja mientras mirás la portada
const fotos = {}; const foto = g => fotos[g.id] ??= (() => { const i = new Image(); i.src = `../fotos/${g.id}.jpg`; return i.decode().then(() => i, () => { delete fotos[g.id]; return null; }); })();

function apagar() { stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; callar(); }
function casa(text = INFO) { G = null; apagar(); page('home'); $('info').textContent = text; }
async function empezar() {
  if (busy) return; busy = true; $('go').disabled = $('again').disabled = true; despertar(); $('info').textContent = 'Preparando la cámara…';
  try {
    if (!stream?.active) {
      if (!navigator.mediaDevices?.getUserMedia) throw Error('sin cámara');
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } }); video.srcObject = stream; await video.play();
    }
    try { $('info').textContent = 'Cargando el juego…'; show('load'); await detector(); } catch (e) { console.error(e); return casa('No pude cargar el juego. Revisá la conexión y probá de nuevo.'); } finally { show('load', false); }
    partida();
  } catch (e) {
    console.warn(e); casa(e.name === 'NotFoundError' ? 'No encontré ninguna cámara, y sin cámara no te puedo vigilar.' : e.name === 'NotReadableError' ? 'Otra app está usando la cámara. Cerrala y probá de nuevo.' : 'Necesito la cámara para ver si te reís. Habilitala desde el candado de la barra de direcciones. Si abriste el link dentro de otra app, abrilo en Chrome o Safari.');
  } finally { busy = false; $('go').disabled = $('again').disabled = false; }
}
$('go').onclick = $('again').onclick = empezar; $('quit').onclick = () => casa();

/* partida: G es la partida en curso; si cambia, los ciclos viejos se apagan solos */
function partida() {
  const seed = primera && reto?.seed ? reto.seed : Math.floor(Math.random() * 1e6) + 1; primera = false;
  const g = G = { seed, lista: orden(seed), i: -1, s: 0, fase: 'calma', muestras: [], base: null, cara: null, visto: 0, r: 0, alto: 0, fuera: 0, sinOjos: 0, q: null, rollo: [], gagT: 0, dur: 0, fx: [], susto: 0, last: performance.now(), pausa: false };
  $('art').innerHTML = ''; $('gl').style.visibility = 'hidden'; $('say').textContent = ''; $('time').textContent = '0,0'; medidor(0);
  $('meta').textContent = reto ? `A superar: ${seg(reto.s)}` : record ? `Tu récord: ${seg(record)}` : ''; $('stage').classList.remove('quieto');
  cartel('Cara seria', 'Mirá de frente y no muevas la boca.'); page('play');
  try { pintar ??= lienzo($('gl')); } catch (e) { console.error(e); pintar = () => {}; }
  g.lista.slice(0, 4).filter(x => x.tipo === 'foto').forEach(foto); mirar(g); requestAnimationFrame(() => cuadroAnim(g));
}
function cartel(big, sub = '') { const on = !!big; $('over').classList.toggle('on', on); if (on) { $('big').textContent = big; if ($('sub').textContent !== sub) $('sub').textContent = sub; } }
function medidor(r) { $('bar').firstElementChild.style.transform = `scaleX(${Math.min(1, r)})`; $('play').classList.toggle('hot', r > .55); }

const chico = document.createElement('canvas'), cg = chico.getContext('2d', { willReadFrequently: true });
async function mirar(g) {
  const det = await detector(); let fallas = 0;
  while (G === g && g.fase !== 'fin') {
    const t0 = performance.now();
    if (video.videoWidth && video.readyState > 1 && !document.hidden) {
      const k = Math.min(1, 384 / Math.max(video.videoWidth, video.videoHeight)); chico.width = Math.round(video.videoWidth * k); chico.height = Math.round(video.videoHeight * k); cg.drawImage(video, 0, 0, chico.width, chico.height);
      try { const c = leer(det.detectForVideo(chico, performance.now())); fallas = 0; observar(g, c); }
      catch (e) { console.error(e); if (++fallas > 5) return casa('Se trabó la cámara. Probá de nuevo.'); }
    }
    const costo = performance.now() - t0; await new Promise(r => setTimeout(r, Math.max(45, costo * .8))); // le deja aire a la animación
  }
}
function observar(g, c) {
  const now = performance.now(), dt = Math.min(.5, (now - (g.visto || now)) / 1000); g.visto = now; g.cara = c;
  if (c) { const q = cuadro(c.p, video.videoWidth, video.videoHeight), a = g.q ? .35 : 1; g.q ??= { ...q }; for (const k in q) g.q[k] += (q[k] - g.q[k]) * a; const p = puntos(c.p, g.q, video.videoWidth, video.videoHeight); g.p = p; }
  const bien = c && Math.abs(c.yaw) < 32;
  if (g.fase === 'calma') {
    if (!bien) { g.muestras = []; return cartel(c ? 'De frente' : '¿Dónde estás?', c ? 'Mirá directo a la pantalla.' : 'No veo tu cara. Acercate y buscá luz de frente.'); }
    if (c.sonrisa > RISUENO) { g.muestras = []; return cartel('¡Todavía no empezó!', 'Ya te estás riendo. Poné cara seria.'); }
    g.muestras.push(c); const t = g.muestras.t0 ??= now, van = (now - t) / 1000, n = 3 - Math.floor(van);
    if (n > 0) { if (g.n !== n) { g.n = n; efecto('tic'); } return cartel(String(n), 'Quedate así, con tu cara seria.'); }
    g.base = { sonrisa: mediana(g.muestras.map(m => m.sonrisa)), ojos: mediana(g.muestras.map(m => m.ojos)) };
    efecto('ya'); cartel(''); g.fase = 'juego'; g.last = now; guardarCuadro(g); return siguiente(g);
  }
  if (g.fase !== 'juego') return;
  g.sinOjos = bien && dormido(c, g.base) ? g.sinOjos + dt : 0;
  const trampa = !c ? 'Volvé' : !bien ? 'Mirá de frente' : g.sinOjos > 1.1 ? 'Abrí los ojos' : '';
  g.fuera = trampa ? g.fuera + dt : 0;
  const pausa = g.fuera > .35 || g.sinOjos > 1.1; if (pausa !== g.pausa) { g.pausa = pausa; $('stage').classList.toggle('quieto', pausa); }
  if (pausa) { cartel(trampa || 'Volvé', `El reloj está frenado. Te quedan ${Math.max(1, Math.ceil(7 - g.fuera))}.`); if (g.fuera > 7) return terminar(g, 'escape'); return; }
  cartel(''); if (!bien) return;
  const r = riesgo(c, g.base); g.r = g.r * .35 + r * .65; medidor(g.r);
  $('alert').textContent = g.r > .8 ? '¡Se te escapa!' : g.r > .55 ? 'Te vi esa comisura' : c.aprieta > .9 ? 'Estás mordiéndote los labios' : g.r > .28 ? 'Mmm, algo se movió' : 'Tu cara seria';
  g.alto = g.r >= 1 ? g.alto + 1 : 0; if (now - (g.foto || 0) > 450) guardarCuadro(g);
  if (g.alto >= 2) terminar(g, 'risa');
}
function guardarCuadro(g) { if (!g.q) return; g.foto = performance.now(); g.rollo.push({ c: copiar(video, g.q, lienzoDe(320)), r: g.r }); if (g.rollo.length > 8) g.rollo.splice(1, 1); } // la primera queda: es tu cara seria

function siguiente(g) {
  if (++g.i >= g.lista.length) return terminar(g, 'gano');
  const x = g.gag = g.lista[g.i]; g.gagT = 0; g.dur = largo(x); g.fx = [...(x.fx ?? [])]; g.img = null; g.dicho = false;
  if (g.i > 5 && g.i % 3 === 0) g.fx.push([1.2 + Math.random() * 2, ['pedo', 'pato', 'boing'][g.i / 3 % 3 | 0]]); // más adelante hay sonidos de sorpresa
  $('art').innerHTML = x.art ?? ''; $('gl').style.visibility = x.art ? 'hidden' : 'visible'; $('say').textContent = '';
  if (x.tipo === 'foto') { $('gl').style.visibility = 'hidden'; foto(x).then(i => { if (G !== g || g.gag !== x) return; if (i) { g.img = i; $('gl').style.visibility = 'visible'; } else siguiente(g); }); }
  g.lista.slice(g.i + 1, g.i + 4).filter(y => y.tipo === 'foto').forEach(foto);
}
const mio = lienzoDe(480);
function cuadroAnim(g) {
  if (G !== g || g.fase === 'fin') return; requestAnimationFrame(() => cuadroAnim(g));
  const now = performance.now(), dt = Math.min(.1, (now - g.last) / 1000); g.last = now; const x = g.gag;
  if (g.fase !== 'juego' || !x || g.pausa || document.hidden || (x.tipo === 'foto' && !g.img)) return;
  g.s += dt; g.gagT += dt; $('time').textContent = seg(g.s); const t = g.gagT;
  if (!g.dicho && t > .35) { g.dicho = true; $('say').textContent = x.say; hablar(x.say, x.voz); }
  while (g.fx.some(f => f[0] <= t)) { const k = g.fx.findIndex(f => f[0] <= t); efecto(g.fx.splice(k, 1)[0][1]); }
  const fin = .35 + x.say.length * .07 / x.voz[1], m = t > .35 && t < fin ? Math.abs(Math.sin(t * 11) * .7 + Math.sin(t * 17.3) * .45) : 0, boca = Math.min(1, m);
  if (x.art) $('art').style.setProperty('--m', boca.toFixed(2));
  else if (x.tipo === 'foto') pintar(g.img, deFoto(x, t, boca));
  else if (g.p) pintar(copiar(video, g.q, mio), deVos(x.efecto, g.p, t, boca));
  if (t >= g.dur) siguiente(g);
}

/* final */
function terminar(g, como) {
  if (g.fase === 'fin') return; g.fase = 'fin'; callar(); efecto(como === 'gano' ? 'gloria' : 'chicharra');
  $('stage').classList.add('quieto'); $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on');
  if (como === 'risa') { guardarCuadro(g); cartel('¡Te reíste!'); } else cartel(como === 'gano' ? '¡Ganaste!' : 'Te escapaste');
  const gag = g.gag, s = Math.max(.1, Math.round(g.s * 10) / 10), tira = como === 'escape' ? [] : elegirTres(g.rollo);
  setTimeout(() => { if (G === g) resultado({ s, gag, seed: g.seed, gano: como === 'gano', como, tira }); }, 1500);
}
function elegirTres(r) { if (r.length < 3) return r.map(x => x.c); const medio = r.slice(1, -1).reduce((a, b) => b.r > a.r ? b : a); return [r[0].c, medio.c, r.at(-1).c]; }
const RANGOS = [[8, 'Nivel: te reís en los velorios.'], [20, 'Nivel: risa fácil. Se te gana con una papa.'], [45, 'Nivel: jugador de truco. Algo disimulás.'], [90, 'Nivel: empleado de oficina pública a las 13:55.'], [150, 'Nivel: estatua viviente. Alguien te dejó una moneda.'], [1e9, 'Nivel: cara de piedra. ¿Está todo bien en casa?']];
function resultado(r) {
  apagar(); page('end'); ultimo = r; const nuevo = r.s > record; if (nuevo) { record = r.s; try { localStorage.noTeRias = r.s; } catch {} }
  const gana = reto && r.s > reto.s; $('verdict').textContent = r.gano ? 'No te reíste nunca' : reto ? gana ? '¡Superaste el desafío!' : r.s === reto.s ? 'Empate exacto' : 'Perdiste el desafío' : r.como === 'escape' ? 'Te escapaste' : '¡Te reíste!'; $('verdict').className = r.gano || gana ? 'ok' : '';
  $('secs').textContent = seg(r.s); $('killer').textContent = r.gano ? 'Viste todas las pavadas sin mover un músculo.' : r.como === 'escape' ? 'Dejaste de mirar la pantalla. Eso también es perder.' : `Te liquidó ${r.gag.name}.`;
  $('rank').textContent = RANGOS.find(x => r.s < x[0])[1] + (reto ? ` Había que pasar ${seg(reto.s)}.` : nuevo ? ' Es tu récord.' : ` Tu récord es ${seg(record)}.`);
  const pie = r.gano ? ['Al empezar', 'En el medio', 'Al final'] : ['Al empezar', 'Tentado', 'Eliminado'];
  $('strip').replaceChildren(...r.tira.map((c, i) => { const f = document.createElement('figure'), p = document.createElement('figcaption'); p.textContent = pie[r.tira.length < 3 && i === r.tira.length - 1 ? 2 : i]; f.append(c, p); return f; }));
  $('withphoto').checked = false; $('withphoto').parentElement.hidden = !r.tira.length; preparar();
}
async function mini(gag) {
  if (gag.tipo === 'foto') { const i = await foto(gag); if (i) return i; }
  const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent((gag.art ?? byId('inodoro').art).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" ')); await i.decode(); return i;
}
/* la imagen se arma antes del toque: el navegador solo deja compartir en el momento del clic */
let ultimo, listo = null, url;
async function preparar() {
  const r = ultimo, con = $('withphoto').checked; listo = null; show('manual', false); $('share').disabled = true;
  let file = null; try { file = await placa(r, con ? r.tira : null, await mini(r.gag)); } catch (e) { console.error(e); }
  if (ultimo !== r || con !== $('withphoto').checked) return; listo = { file, text: invitar(r) }; $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(listo.text); $('share').disabled = false;
}
$('withphoto').onchange = preparar;
function aMano() { if (url) URL.revokeObjectURL(url); $('shotimg').hidden = !listo.file; if (listo.file) $('shotimg').src = url = URL.createObjectURL(listo.file); show('manual'); $('manual').scrollIntoView({ block: 'nearest' }); }
$('share').onclick = async () => {
  if (!listo) return; const d = listo.file ? { files: [listo.file], text: listo.text } : { text: listo.text };
  try { if (!navigator.canShare?.(d)) return aMano(); await navigator.share(d); } catch (e) { if (e.name !== 'AbortError') { console.warn(e); aMano(); } }
};
