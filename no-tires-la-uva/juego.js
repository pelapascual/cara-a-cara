// Pantallas, pedales, cámara y ritmo del juego.
import { Mundo, TRACTORES, DT } from './fisica.js';
import { escena } from './dibujo.js';
import * as son from './sonido.js';
import { desafio, mensaje, imagen } from './compartir.js';
const $ = id => document.getElementById(id), lienzo = $('lienzo'), g = lienzo.getContext('2d');
const TITULOS = [[0, 'Pisaste más uva de la que llevaste'], [10, 'Primer día en la finca'], [25, 'Ya te prestan el tractor'], [40, 'Mano firme de contratista'], [55, 'Capataz de la finca'], [75, 'Leyenda de la Vendimia']];
const MOTIVO = { noche: 'Se hizo de noche y cerró la bodega.', vuelco: '¡Volcaste el tractor!', vacio: 'Te quedaste sin un solo cajón.' };
const leer = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
let tipo = desafio.t ?? leer('uva-tractor', 'tt4'); if (!Object.hasOwn(TRACTORES, tipo)) tipo = 'tt4';
let modo = 'inicio', m, semilla, previo = new Map(), acum = 0, antes = 0, vista = {}, noche = 0, partic = [], mov = 0, vy = 0, susto = 0, tAviso = 0, pausa = false, archivo = null, ultSeg = 0, usarReto = desafio.c != null, finEn = 0;
const pie = { gas: new Set(), freno: new Set() };

for (const [k, t] of Object.entries(TRACTORES)) { const l = document.createElement('label'), i = document.createElement('input'), b = document.createElement('b'); i.type = 'radio'; i.name = 'tractor'; i.value = k; i.checked = k === tipo; b.textContent = t.nombre; l.append(i, b, t.lema); $('elegir').append(l); i.onchange = () => { tipo = k; guardar('uva-tractor', k); usarReto = desafio.c != null; preparar(); }; }
if (desafio.n) { $('reto').hidden = false; $('reto').textContent = `Te desafiaron: ${desafio.n === 1 ? '1 cajón' : desafio.n + ' cajones'}${desafio.t ? ` con el ${TRACTORES[desafio.t].nombre}` : ''}. Mismo camino. ¿Podés más?`; }

function medir() { const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = $('juego').clientHeight; lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); const esc = Math.min(W / 11, H / 8.5, 95), alto = modo === 'inicio' ? document.querySelector('.panel').offsetHeight + 34 : Math.min(230, H * .3); Object.assign(vista, { dpr, W, H, esc, piso: H - alto, ancla: Math.min(W * .66, esc * 6.8 + (W - esc * 11) * .3) }); }
function preparar() { semilla = usarReto ? desafio.c : 1 + Math.floor(Math.random() * 999999); m = new Mundo(tipo, semilla); previo.clear(); partic = []; acum = 0; noche = 0; mov = susto = 0; for (let i = 0; i < 70; i++) m.paso(); m.resto = m.limite; m.reloj = 0; m.eventos.length = 0; foto(); Object.assign(vista, { cx: m.x, cy: m.camino.altura(m.x) }); $('dato').textContent = TRACTORES[tipo].dato; }
function foto() { for (const b of cuerpos()) { const p = b.getPosition(); previo.set(b, [p.x, p.y, b.getAngle()]); } }
const cuerpos = () => [m.tractor, m.acoplado, ...m.ruedas.map(r => r.b), ...m.ejes.map(r => r.b), ...m.cajones.map(c => c.b)];
vista.pose = b => { const p = b.getPosition(), a = b.getAngle(), q = previo.get(b), t = acum / DT; return q ? { x: q[0] + (p.x - q[0]) * t, y: q[1] + (p.y - q[1]) * t, a: q[2] + (a - q[2]) * t } : { x: p.x, y: p.y, a }; };

function mostrar(x) { modo = x; $('inicio').hidden = x !== 'inicio'; $('marcador').hidden = $('pedales').hidden = x !== 'juego'; $('final').hidden = x !== 'final'; if (x !== 'juego') $('aviso').hidden = true; medir(); }
function avisar(s, dur = 1.6) { $('aviso').textContent = s; $('aviso').hidden = false; tAviso = dur; }
function arrancar() { son.encender(); preparar(); soltar(); archivo = null; finEn = 0; $('hechos').textContent = 0; $('mano').hidden = true; mostrar('juego'); rotuloSon(); avisar(leer('uva-visto', '') ? '¡A la bodega!' : 'Mantené apretado Acelerar. En los pozos, aflojá.', leer('uva-visto', '') ? 1.4 : 4); guardar('uva-visto', '1'); }
function soltar() { for (const k in pie) { pie[k].clear(); $(k).classList.remove('on'); } }
for (const k of ['gas', 'freno']) { const b = $(k), fuera = e => { pie[k].delete(e.pointerId); if (!pie[k].size) b.classList.remove('on'); }; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} pie[k].add(e.pointerId); b.classList.add('on'); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, fuera); b.addEventListener('contextmenu', e => e.preventDefault()); }
const TECLA = { ArrowRight: 'gas', KeyD: 'gas', ArrowUp: 'gas', ArrowLeft: 'freno', KeyA: 'freno', ArrowDown: 'freno', Space: 'gas' };
addEventListener('keydown', e => { if (modo !== 'juego') return; const k = TECLA[e.code]; if (k && !(e.code === 'Space' && pausa)) { e.preventDefault(); pie[k].add(e.code); $(k).classList.add('on'); } });
addEventListener('keyup', e => { const k = TECLA[e.code]; if (k) { pie[k].delete(e.code); if (!pie[k].size) $(k).classList.remove('on'); } });
const rotuloSon = () => $('sonido').textContent = son.estaMudo() ? 'Poner sonido' : 'Silenciar';
$('sonido').onclick = () => { son.silenciar(!son.estaMudo()); rotuloSon(); };
function pausar(v) { if (v && (modo !== 'juego' || m.fin)) return; pausa = v; $('pausa').hidden = !v; if (v) { soltar(); son.motor(0, 0, false); } }
addEventListener('blur', () => { soltar(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { pausar(true); son.motor(0, 0, false); } }); $('seguir').onclick = () => { son.encender(); pausar(false); };
$('jugar').onclick = $('otra').onclick = arrancar; $('volver').onclick = () => { preparar(); mostrar('inicio'); }; addEventListener('resize', medir);

function chispa(x, y, n, c, f, r = .1) { for (let i = 0; i < n && partic.length < 160; i++) partic.push({ x, y, vx: (Math.random() - .5) * f, vy: Math.random() * f, r: r * (.6 + Math.random()), v: .5 + Math.random() * .5, c, g: 9 }); }
function evento(e) {
  if (e.tipo === 'uva') { chispa(e.x, e.y, 14, '#8d3c86', 6); chispa(e.x, e.y, 5, '#a9c25c', 5, .07); susto = .8; son.splash(); navigator.vibrate?.(35); }
  if (e.tipo === 'zonda') { avisar('¡Viento Zonda!', 2.4); son.zonda(); }
  if (e.tipo === 'bodega') { $('hechos').textContent = m.entregados; son.campana(e.n); avisar(e.yapa ? `¡Carga completa! +${e.n} y ${e.yapa} de yapa` : `+${e.n} ${e.n === 1 ? 'cajón' : 'cajones'}`, 2); for (let i = 0; i < 30; i++) chispa(e.x - 2 + Math.random() * 4, m.camino.altura(e.x) + 4 + Math.random() * 2, 1, ['#f2b632', '#fff1d6', '#c2452d'][i % 3], 5, .09); }
  if (e.tipo === 'fin') { finEn = 1.5; son.final(); avisar(e.por === 'noche' ? '¡Se hizo de noche!' : e.por === 'vuelco' ? '¡Volcaste!' : '¡Sin uva!', 9); soltar(); }
}
function cuadro(t) {
  requestAnimationFrame(cuadro); const dt = Math.min(.1, (t - antes) / 1000 || 0); antes = t; if (modo === 'final' || pausa) return;
  if (modo === 'juego') {
    m.pedal = pie.freno.size ? -1 : pie.gas.size ? 1 : 0; acum += dt;
    while (acum >= DT) { foto(); m.paso(); acum -= DT; const v = m.tractor.getLinearVelocity().y; mov += ((v - vy) * 6 - mov) * .2; vy = v; for (const e of m.eventos.splice(0)) evento(e);
      if (m.gas > .4 && m.vel > 1 && Math.random() < .3 && partic.length < 160) { const r = m.ruedas[0], p = r.b.getPosition(); partic.push({ x: p.x - .3, y: p.y - r.r + .1, vx: -1 - Math.random(), vy: .5 + Math.random(), r: .1 + Math.random() * .14, v: .6, c: '#e8bd86', g: 0, alfa: .6 }); } }
    for (const p of partic) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= p.g * dt; p.v -= dt; } partic = partic.filter(p => p.v > 0); susto = Math.max(0, susto - dt);
    if (tAviso > 0 && (tAviso -= dt) <= 0) $('aviso').hidden = true;
    const s = Math.ceil(m.resto); if (s !== ultSeg) { ultSeg = s; $('seg').textContent = s; $('tiempo').classList.toggle('poco', s <= 6); if (s <= 5 && s > 0) son.tic(); }
    const meta = Math.max(0, Math.min(1, 1 - m.resto / 26)); noche += (meta - noche) * Math.min(1, dt * 2.5); son.motor(m.vel, m.gas, !m.fin);
    if (finEn > 0 && (finEn -= dt) <= 0) return terminar();
  }
  const p = vista.pose(m.tractor), k = Math.min(1, dt * 5); vista.cx = p.x; vista.cy += (m.camino.altura(p.x) - vista.cy) * k; escena(g, m, vista, vista.W, vista.H, noche, { particulas: partic, mov, susto: susto > 0 || m.fin });
}
async function terminar() {
  const n = m.entregados, mejor = +leer('uva-record', 0) || 0, titulo = TITULOS.findLast(x => n >= x[0])[1]; son.motor(0, 0, false); if (n > mejor) guardar('uva-record', n);
  $('motivo').textContent = MOTIVO[m.fin]; $('cuenta').textContent = n === 1 ? '1 cajón' : `${n} cajones`; $('titulo').textContent = titulo; const d = $('duelo'), r = usarReto && desafio.n; d.hidden = !r && !(n > mejor && mejor); d.textContent = r ? n > r ? `¡Ganaste el desafío! Eran ${r}.` : n === r ? `Empataron en ${r}.` : `Te faltaron ${r - n} para empatar.` : '¡Tu mejor marca!';
  mostrar('final'); $('final').scrollTop = 0; const s = semilla, t = tipo; $('compartir').disabled = true; try { const f = await imagen(n, titulo, t); if (semilla !== s || modo !== 'final') return; archivo = f; URL.revokeObjectURL($('foto').src); $('foto').src = URL.createObjectURL(f); } finally { $('compartir').disabled = false; }
}
$('compartir').onclick = async () => {
  const text = mensaje(m.entregados, tipo, semilla); $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
  if (archivo && navigator.canShare?.({ files: [archivo] })) try { await navigator.share({ files: [archivo], text }); return; } catch (e) { if (e.name === 'AbortError') return; } $('mano').hidden = false; $('mano').scrollIntoView({ block: 'nearest' });
};
preparar(); mostrar('inicio'); document.fonts?.ready.then(medir); requestAnimationFrame(cuadro);
if (location.hostname === 'localhost') window.__uva = { get m() { return m; } };
