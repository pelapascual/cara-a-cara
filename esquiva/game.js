import { progress } from './detector.js';
import * as cam from './tracker.js';
import { loadStickers } from './things.js';
import { World, W, text } from './world.js';
import { challenge, invite, resultImage } from './share.js';

const $ = id => document.getElementById(id), show = (id, on = true) => { $(id).hidden = !on; };
const cv = $('stage'), g = cv.getContext('2d'), store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let mode = 'home', useCam = false, busy = false, paused = false, count = 0, dying = 0, shots = [], shotAt = [], best = +store.get('esquiva-mejor') || 0, lock;
const world = new World(event), PRIVACY = $('info').textContent;

/* sonido */
let audio, muted = store.get('esquiva-mudo') === '1';
function beep(f, to, ms, type = 'triangle', delay = 0, vol = .16) {
  if (muted || !audio) return; const t = audio.currentTime + delay, o = audio.createOscillator(), v = audio.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + ms / 1000); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + ms / 1000);
  o.connect(v).connect(audio.destination); o.start(t); o.stop(t + ms / 1000);
}
function wakeAudio() { try { audio ??= new AudioContext(); audio.resume(); } catch {} }
const label = () => { $('mute').textContent = muted ? 'Activar sonido' : 'Silenciar'; }; label();
$('mute').onclick = () => { muted = !muted; store.set('esquiva-mudo', muted ? '1' : '0'); label(); };

function event(name, x) {
  if (mode !== 'play') return;
  if (name === 'eat') { beep(300, 520 + x * 60, 90, 'square', 0, .07); beep(420, 760 + x * 60, 90, 'square', .09, .07); }
  if (name === 'heal') [523, 659, 784].forEach((f, i) => beep(f, f, 160, 'triangle', i * .08));
  if (name === 'hit') { beep(240, 50, 260, 'square', 0, .2); navigator.vibrate?.(120); }
  if (name === 'burn') { beep(500, 1300, 350, 'sawtooth', 0, .09); navigator.vibrate?.([60, 40, 60]); }
  if (name === 'hit' || name === 'burn') shotAt.push(world.t + .16);
  if (name === 'over') { dying = 1.4; [392, 330, 262, 196].forEach((f, i) => beep(f, f * .97, 240, 'triangle', .25 + i * .2)); }
}

/* pantalla */
function resize() {
  const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!b.width) return;
  cv.width = Math.round(b.width * d); cv.height = Math.round(b.height * d); world.H = W * b.height / b.width; if (mode === 'home') world.steer(0, 0);
}
new ResizeObserver(resize).observe(cv);
function snap() { // la cara justo en el golpe, para la foto final
  const s = 600, c = document.createElement('canvas'), q = c.getContext('2d'), x = Math.max(0, Math.min(W - s, world.p.x - s / 2)), y = Math.max(0, Math.min(world.H - s, world.p.y - s / 2 + 10));
  c.width = c.height = 480; q.setTransform(480 / s, 0, 0, 480 / s, -x * 480 / s, -y * 480 / s); world.draw(q, false, false); q.setTransform(1, 0, 0, 1, 0, 0);
  if (world.last) text(q, world.last, 240, 432, 62, '#ff5470', .24); shots.push(c);
}

/* el que juega solo en la portada */
function robot() {
  const food = world.items.filter(i => i.k.food && i.y < world.p.y + 120).sort((a, b) => b.y - a.y)[0], bad = world.items.find(i => !i.k.food && !i.gone && !i.wait && Math.abs(i.x - world.p.x) < 260 && world.p.y - i.y < 700 && i.y < world.p.y + 200);
  let x = food ? food.x : W / 2 + Math.sin(world.t) * 200; if (bad) x = bad.x + (bad.x > W / 2 ? -330 : 330);
  world.p.tx += (x - world.p.tx) * .07; world.p.ty = world.H * .47; world.p.open = !!food && world.p.y - food.y < 420; world.lives = 3; world.marks = 0; world.over = false; world.t %= 30;
}

/* dedo, mouse o teclado */
const finger = { x: 0, y: 0, down: false }, keys = {};
cv.onpointerdown = e => { finger.down = true; finger.px = e.clientX; finger.py = e.clientY; cv.setPointerCapture(e.pointerId); };
cv.onpointermove = e => { if (!finger.down) return; const b = cv.getBoundingClientRect(), c = v => Math.max(-1, Math.min(1, v)); finger.x = c(finger.x + (e.clientX - finger.px) / b.width * 2.8); finger.y = c(finger.y + (e.clientY - finger.py) / b.height * 5); finger.px = e.clientX; finger.py = e.clientY; };
cv.onpointerup = cv.onpointercancel = () => { finger.down = false; };
addEventListener('keydown', e => { if (mode !== 'home' && mode !== 'end' && /^(Arrow|Space)/.test(e.code) && e.target.tagName !== 'BUTTON') e.preventDefault(); keys[e.code] = true; }); addEventListener('keyup', e => { keys[e.code] = false; });
function byHand(dt) {
  const c = v => Math.max(-1, Math.min(1, v)); finger.x = c(finger.x + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * dt * 2.6); finger.y = c(finger.y + ((keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)) * dt * 3);
  world.steer(finger.x, finger.y); world.p.open = finger.down || !!keys.Space;
}

let last = performance.now(), centered = false;
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
  if (mode === 'end' || document.hidden || paused) return;
  if (useCam && mode !== 'home') { if (cam.look(now)) { world.face = cam.face; world.p.open = cam.face.open; } const l = cam.lean(); world.steer(l.x, l.y); }
  else if (mode === 'home') robot(); else byHand(dt);
  const lost = useCam && mode !== 'home' && now - cam.seen > 700; let msg = '';
  if (mode === 'ready') {
    world.idle = true;
    if (lost) { count = 3.4; centered = false; msg = 'Poné tu cara frente a la cámara'; }
    else { const was = Math.ceil(count); count -= dt; if (Math.ceil(count) !== was && count > 0) beep(440, 440, 120);
      if (useCam && count > 1.2) cam.center(); // el centro es donde te quedaste durante la cuenta
      msg = useCam ? 'Quedate en el centro' : 'Arrastrá para moverte. Tocar abre la boca'; world.step(dt);
      if (count <= 0) { const { x, y } = world.p; world.reset(true); Object.assign(world.p, { x, y }); world.idle = false; mode = 'play'; beep(880, 880, 250); msg = ''; } }
  } else if (lost && !world.over) msg = '¡No te veo! Volvé a la cámara'; // el juego espera
  else { world.step(world.over ? dt * .45 : dt); }
  const k = cv.width / W; g.setTransform(k, 0, 0, k, 0, 0); world.draw(g, mode === 'play');
  if (mode === 'play' && shotAt.length && (world.t >= shotAt[0])) { shotAt.shift(); snap(); }
  if (mode === 'ready' && !lost) text(g, Math.max(1, Math.ceil(count)), W / 2, world.H * .27, 260, '#ffd23f', .14);
  $('msg').textContent = msg; show('msg', !!msg);
  if (mode === 'play' && world.over && (dying -= dt) <= 0) finish();
}

/* pantallas */
function home(t = PRIVACY) {
  cam.stopCamera(); lock?.release?.().catch(() => {}); lock = null; useCam = false; world.face = null; mode = 'home'; paused = false; world.demo = true; world.idle = false; world.reset(); world.t = 9;
  for (const [id, on] of [['home', 1], ['bar', 0], ['msg', 0], ['pause', 0], ['end', 0]]) show(id, !!on); $('info').textContent = t; $('stage').inert = true;
}
async function start(withCam) {
  if (busy) return; busy = true; wakeAudio(); document.querySelectorAll('.start').forEach(b => { b.disabled = true; });
  const from = mode;
  try {
    if (withCam) {
      $('info').textContent = 'Preparando la cámara…';
      try { await cam.startCamera(); }
      catch (e) { console.warn(e); $('finger').className = 'start alt'; return home(e.name === 'NotFoundError' ? 'No encontré ninguna cámara. Podés jugar con el dedo.' : e.name === 'NotReadableError' ? 'Otra app está usando la cámara. Cerrala y probá de nuevo.' : 'No tengo permiso para usar la cámara. Habilitala desde el candado de la barra de direcciones, o jugá con el dedo. Si abriste el link dentro de Instagram u otra app, abrilo en Chrome o Safari.'); }
      $('info').textContent = 'Cargando el juego…'; show('load');
      try { await cam.startDetector(); } catch (e) { console.error(e); return home('No pude cargar el juego. Revisá la conexión y probá de nuevo.'); } finally { show('load', false); }
    }
    useCam = withCam; world.demo = false; world.face = null; world.reset(); world.idle = true; world.told = {}; shots = []; shotAt = []; count = 3.4; finger.x = finger.y = 0; finger.down = false; mode = 'ready'; paused = false;
    show('home', false); show('end', false); show('bar'); $('stage').inert = false; scrollTo(0, 0);
    try { lock = await navigator.wakeLock?.request('screen'); } catch {}
  } catch (e) { console.error(e); if (from !== 'end') home('Algo falló. Probá otra vez.'); }
  finally { busy = false; document.querySelectorAll('.start').forEach(b => { b.disabled = false; }); }
}
$('go').onclick = () => start(true); $('finger').onclick = () => start(false); $('again').onclick = () => start(useCam);
$('quit').onclick = $('back').onclick = () => home();
document.addEventListener('visibilitychange', () => { if (document.hidden && (mode === 'play' || mode === 'ready')) { paused = true; show('pause'); } });
$('resume').onclick = async () => { wakeAudio(); if (useCam) try { await cam.startCamera(); } catch (e) { console.warn(e); return home('Se cortó la cámara. Probá de nuevo.'); } paused = false; show('pause', false); };

/* final */
const TITLES = [[0, 'Imán de ojotas'], [80, 'Cara de blanco fácil'], [200, 'Esquivás de casualidad'], [400, 'Cintura de barrio'], [700, 'Cuello de goma'], [1100, 'Devorador de empanadas'], [1800, 'Leyenda del conventillo']];
let shot = null, shotUrl;
async function finish() {
  mode = 'end'; shotAt.length && snap(); const { score, eaten, dodged } = world, title = TITLES.findLast(t => score >= t[0])[1], record = score > best && best > 0;
  if (score > best) { best = score; store.set('esquiva-mejor', best); }
  $('score').textContent = `${score} puntos`; $('title').textContent = title;
  $('sum').textContent = `Comiste ${eaten} ${eaten === 1 ? 'empanada' : 'empanadas'} y esquivaste ${dodged} ${dodged === 1 ? 'cosa' : 'cosas'}. ${record ? '¡Es tu récord!' : `Tu récord: ${best}.`}`;
  $('versus').textContent = challenge === null ? '' : score > challenge ? `¡Le ganaste al reto de ${challenge}! Mandale el tuyo.` : score === challenge ? `Empataste el reto de ${challenge}.` : `Te faltaron ${challenge - score} para empatar el reto de ${challenge}.`; show('versus', challenge !== null);
  show('bar', false); show('msg', false); show('end'); $('stage').inert = true; scrollTo(0, 0); lock?.release?.().catch(() => {}); lock = null;
  $('withface').checked = true; show('facerow', useCam); await prepare();
}
// La imagen se arma antes del toque: el navegador solo deja compartir en el momento del clic.
async function prepare() {
  shot = null; $('share').disabled = true; show('manual', false); const mine = shots, faces = $('withface').checked, { score, eaten, dodged } = world; let file = null;
  try { file = await resultImage(score, $('title').textContent, eaten, dodged, faces ? mine : []); } catch (e) { console.error(e); }
  if (shots !== mine || faces !== $('withface').checked) return;
  shot = { file, text: invite(score) }; if (shotUrl) URL.revokeObjectURL(shotUrl); $('pic').hidden = !file; if (file) $('pic').src = shotUrl = URL.createObjectURL(file);
  $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(shot.text); $('share').disabled = false;
}
$('withface').onchange = prepare;
$('share').onclick = async () => {
  if (!shot) return; const data = shot.file ? { files: [shot.file], text: shot.text } : { text: shot.text };
  try { if (!navigator.canShare?.(data)) return show('manual'); await navigator.share(data); } catch (e) { if (e.name !== 'AbortError') { console.warn(e); show('manual'); } }
};

if (challenge !== null) { $('dare').textContent = `Te desafiaron: superá ${challenge} puntos`; show('dare'); }
progress.fn = k => { $('load').firstElementChild.style.width = k * 100 + '%'; };
loadStickers(); document.fonts.load('60px Chango'); home(); requestAnimationFrame(loop);
cam.startDetector().catch(() => {}); // se baja mientras mirás la portada
