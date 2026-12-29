import { detector, progress } from './detector.js';
import { analyze, crop } from './face.js';
import { CAST, MEAN, portrait } from './draw.js';
import { rank, TAGS } from './match.js';
import { friend, invite, poster } from './share.js';

const $ = id => document.getElementById(id), show = (id, on = true) => { $(id).hidden = !on; };
const page = id => { for (const s of ['home', 'shoot', 'end']) show(s, s === id); scrollTo(0, 0); };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, PRIVACY = $('info').textContent, FRONT = $('msg').textContent;
let stream, busy = false, me = null, list = [], chosen = null;

/* portada: los afiches van pasando */
const order = [...CAST].sort(() => Math.random() - .5); let n = 0;
const next = () => { if (!$('home').hidden && !document.hidden) $('poster').innerHTML = portrait(MEAN, order[n++ % order.length]); };
next(); if (!calm) setInterval(next, 1700);
if (friend) { $('dare').textContent = `A alguien le tocó ${friend.name}. ¿Y a vos?`; show('dare'); $('poster').innerHTML = portrait(MEAN, friend); }
$('tags').innerHTML = TAGS.map((t, i) => `<label><input type="checkbox" id="tag${i}" value="${t}"><span>${t[0].toUpperCase() + t.slice(1)}</span></label>`).join('');

progress.fn = k => { $('load').firstElementChild.style.width = k * 100 + '%'; };
detector().catch(() => {}); // se baja mientras mirás la portada
async function ready() { show('load'); try { return await detector(); } finally { show('load', false); } }
const lock = on => { busy = on; $('go').disabled = $('file').disabled = $('snap').disabled = on; };
function home(text = PRIVACY) { stop(); page('home'); $('info').textContent = text; }
function stop() { stream?.getTracks().forEach(t => t.stop()); stream = null; $('cam').srcObject = null; $('count').textContent = ''; }

/* cámara */
const NOCAM = location.hostname.endsWith('github.io') ? 'No tengo permiso para usar la cámara. Habilitala desde el candado de la barra de direcciones, o elegí una foto.' : 'Acá no puedo usar la cámara. Elegí una foto, o sacate una desde ese mismo botón en el celular.';
$('go').onclick = async () => {
  if (busy) return; lock(true); $('info').textContent = 'Preparando la cámara…';
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Error('sin cámara');
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } } });
    $('cam').srcObject = stream; await $('cam').play();
  } catch (e) {
    console.warn(e); lock(false);
    return home(e.name === 'NotFoundError' ? 'No encontré ninguna cámara. Podés elegir una foto.' : e.name === 'NotReadableError' ? 'Otra app está usando la cámara. Cerrala y probá de nuevo.' : NOCAM);
  }
  try { $('info').textContent = 'Cargando el juego…'; await ready(); } catch (e) { console.error(e); lock(false); return home('No pude cargar el juego. Revisá la conexión y probá de nuevo.'); }
  $('msg').textContent = FRONT; page('shoot'); lock(false);
};
$('back').onclick = () => home();
const wait = ms => new Promise(r => setTimeout(r, ms));
$('snap').onclick = async () => {
  if (busy) return; lock(true); $('msg').textContent = 'Quedate así…'; const mine = stream;
  try {
    for (const s of [3, 2, 1]) { $('count').textContent = s; await wait(750); if (stream !== mine) return; }
    $('count').textContent = '';
    const v = $('cam'), c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
    const g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(v, 0, 0); // como en el espejo
    const bad = await take(c); if (bad) $('msg').textContent = bad; else stop();
  } catch (e) { console.error(e); $('msg').textContent = 'Algo falló. Probá otra vez.'; }
  finally { lock(false); }
};

/* foto elegida */
$('file').onchange = async e => {
  const file = e.target.files[0]; e.target.value = ''; if (!file || busy) return;
  lock(true); $('info').textContent = 'Mirando la foto…';
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url;
    try { await img.decode(); } catch { $('info').textContent = 'No pude abrir esa foto. Probá con otra.'; return; }
    try { await ready(); } catch (err) { console.error(err); $('info').textContent = 'No pude cargar el juego. Revisá la conexión y probá de nuevo.'; return; }
    const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    $('info').textContent = await take(c) ?? PRIVACY;
  } catch (err) { console.error(err); $('info').textContent = 'Algo falló con esa foto. Probá con otra.'; }
  finally { URL.revokeObjectURL(url); lock(false); }
};

/* tono para pintar el dibujo: la mediana de mejillas y frente */
function tone(c) {
  const g = c.getContext('2d'), k = c.width / 600, px = [[], [], []];
  for (const i of [205, 425, 50, 280, 151]) { const [x, y] = me.pts[i], d = g.getImageData(Math.max(0, x * k - 8), Math.max(0, y * k - 8), 16, 16).data; for (let j = 0; j < d.length; j += 4) for (const q of [0, 1, 2]) px[q].push(d[j + q]); }
  return '#' + px.map(a => a.sort((x, y) => x - y)[a.length >> 1]).map(v => Math.max(40, Math.min(250, v)).toString(16).padStart(2, '0')).join('');
}
// Devuelve null si salió bien, o qué corregir.
async function take(canvas) {
  const a = analyze((await detector()).detect(canvas), canvas.width, canvas.height);
  if (!a) return 'No encontré una cara. Probá más cerca y con luz de frente.';
  if (Math.abs(a.yaw) > 28 || Math.abs(a.pitch) > 30) return 'Estás muy de costado. Mirá de frente y probá otra vez.';
  me = a; me.photo = crop(canvas, a.frame); me.skin = tone(me.photo);
  const p = $('photo'); p.width = me.photo.width; p.height = me.photo.height; p.getContext('2d').drawImage(me.photo, 0, 0);
  document.querySelectorAll('#tags input').forEach(i => { i.checked = false; });
  page('end'); refresh(); reveal(); return null;
}

/* resultado */
function refresh() {
  const tags = [...document.querySelectorAll('#tags :checked')].map(i => i.value); list = rank(me.feats, tags).slice(0, 3);
  $('others').replaceChildren(...list.map(r => { const b = document.createElement('button'); b.innerHTML = `<div>${portrait(me.pts, r.c, { skin: me.skin })}</div><span>${r.c.name}, ${r.score}%</span>`; b.onclick = () => { pick(r); reveal(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }; return b; }));
  pick(list[0]);
}
function pick(r) {
  chosen = r; const i = list.indexOf(r);
  [...$('others').children].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  $('art').innerHTML = portrait(me.pts, r.c, { skin: me.skin, label: `Vos como ${r.c.name}` });
  $('lead').textContent = i ? 'También sos' : 'Sos'; $('who').textContent = r.c.name; $('from').textContent = r.c.from; $('say').textContent = r.c.say;
  $('pct').textContent = `${r.score}% de parecido${r.why.length ? ', por:' : ''}`;
  $('why').replaceChildren(...r.why.map(w => { const li = document.createElement('li'); li.textContent = w; return li; }));
  prepare();
}
$('tags').onchange = () => { const was = chosen.c.id; refresh(); if (chosen.c.id !== was) reveal(); };
const cut = v => { $('art').parentElement.style.setProperty('--cut', v + '%'); $('wipe').value = v; };
let anim = 0;
$('wipe').oninput = () => { cancelAnimationFrame(anim); cut($('wipe').value); };
function reveal() { // la foto se va convirtiendo en el dibujo
  cancelAnimationFrame(anim); if (calm) return cut(0);
  cut(100); const t0 = performance.now() + 500;
  const step = () => { const k = Math.max(0, Math.min(1, (performance.now() - t0) / 1500)); cut(100 * (1 - k * k * (3 - 2 * k))); if (k < 1) anim = requestAnimationFrame(step); };
  step();
}
$('again').onclick = () => home();

/* compartir: la imagen se arma antes del toque, porque el navegador solo deja compartir en el momento del clic */
let shot = null, shotUrl;
async function prepare() {
  const mine = chosen; shot = null; show('manual', false); $('share').disabled = true; const photo = $('withphoto').checked ? me.photo : null;
  let file = null; try { file = await poster(me.pts, mine.c, me.skin, photo); } catch (e) { console.error(e); }
  if (chosen !== mine || !!photo !== $('withphoto').checked) return;
  shot = { file, text: invite(mine.c) }; $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(shot.text); $('share').disabled = false;
}
$('withphoto').onchange = prepare;
function byHand() {
  if (shotUrl) URL.revokeObjectURL(shotUrl);
  $('shotimg').hidden = !shot.file; if (shot.file) $('shotimg').src = shotUrl = URL.createObjectURL(shot.file);
  show('manual'); $('manual').scrollIntoView({ block: 'nearest' });
}
$('share').onclick = async () => {
  if (!shot) return; const data = shot.file ? { files: [shot.file], text: shot.text } : { text: shot.text };
  try { if (!navigator.canShare?.(data)) return byHand(); await navigator.share(data); }
  catch (e) { if (e.name !== 'AbortError') { console.warn(e); byHand(); } }
};
