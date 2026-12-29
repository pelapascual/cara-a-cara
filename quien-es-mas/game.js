import { detector, progress } from './detector.js';
import { findFaces } from './find.js';
import { CRIMES, PENALTIES, deck, dice } from './cards.js';
import { lineup, SPOTS } from './lineup.js';
import { groupPoster, inviteAll, inviteOne, onePoster, records } from './share.js';

const $ = id => document.getElementById(id), show = (id, on = true) => { $(id).hidden = !on; }, wait = ms => new Promise(r => setTimeout(r, ms));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, ROUNDS = 6, INFO = $('info').textContent;
const nextCrime = deck(CRIMES), nextPenalty = deck(PENALTIES);
let photo, faces = [], rounds = [], crime = '', now = null, stream, busy = false;
const page = id => { for (const s of ['home', 'shoot', 'check', 'play', 'end']) show(s, s === id); document.querySelectorAll('.manual').forEach(m => { m.hidden = true; }); scrollTo(0, 0); };

/* portada */
$('wall').innerHTML = lineup() + '<div class="spot"></div>';
const wallSpot = $('wall').lastChild, aim = i => { wallSpot.style.left = SPOTS[i][0] / 6.5 + '%'; wallSpot.style.top = SPOTS[i][1] / 6 + '%'; };
aim(2); let lit = 2; if (!calm) setInterval(() => { if (!$('home').hidden) { lit = (lit + 1 + dice(4)) % 5; aim(lit); } }, 900);
// En el celular abre la cámara del teléfono, con su temporizador. En la compu usa la cámara web.
const phone = matchMedia('(pointer:coarse)').matches; $('native').hidden = phone ? false : true; show('webcam', !phone);
progress.fn = k => { $('load').firstElementChild.style.width = k * 100 + '%'; };
detector().catch(() => {}); // se baja mientras miran la portada
const lock = on => { busy = on; $('webcam').disabled = on; for (const id of ['native', 'pickbtn']) $(id).classList.toggle('off', on); for (const id of ['file', 'shotfile']) $(id).disabled = on; };
function home(text = INFO) { stop(); page('home'); show('load', false); $('info').textContent = text; }
document.querySelectorAll('.other').forEach(b => { b.onclick = () => home(); });

/* foto */
for (const id of ['file', 'shotfile']) $(id).onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f || busy) return; lock(true);
  const url = URL.createObjectURL(f), img = new Image(); img.src = url;
  try { await img.decode(); await use(img, img.naturalWidth, img.naturalHeight); }
  catch (err) { console.error(err); home('No pude abrir esa foto. Prueben con otra.'); }
  finally { URL.revokeObjectURL(url); lock(false); }
};
function stop() { stream?.getTracks().forEach(t => t.stop()); stream = null; $('cam').srcObject = null; $('count').textContent = ''; }
$('webcam').onclick = async () => {
  if (busy) return; lock(true); $('info').textContent = 'Preparando la cámara…';
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 1920 }, height: { ideal: 1080 } } });
    const v = $('cam'); v.srcObject = stream; await v.play(); $('live').style.setProperty('--ar', v.videoWidth / v.videoHeight); page('shoot');
  } catch (e) { console.warn(e); home(e.name === 'NotFoundError' ? 'No encontré ninguna cámara. Pueden elegir una foto.' : 'No pude usar la cámara. Habilítenla desde el candado de la barra de direcciones, o elijan una foto.'); }
  lock(false);
};
$('back').onclick = () => home();
$('snap').onclick = async () => {
  if (busy) return; lock(true); $('snap').disabled = true; const mine = stream;
  try {
    for (const s of [5, 4, 3, 2, 1]) { $('count').textContent = s; tick(500); await wait(900); if (stream !== mine) return; }
    const v = $('cam'), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = v.videoWidth; c.height = v.videoHeight;
    g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(v, 0, 0); stop(); await use(c, c.width, c.height);
  } catch (e) { console.error(e); home('Algo falló con la cámara. Prueben otra vez.'); }
  finally { lock(false); $('snap').disabled = false; }
};
async function use(src, w, h) {
  const k = Math.min(1, 1800 / Math.max(w, h)); photo = document.createElement('canvas'); photo.width = Math.round(w * k); photo.height = Math.round(h * k);
  photo.getContext('2d').drawImage(src, 0, 0, photo.width, photo.height);
  page('home'); $('info').textContent = 'Buscando sospechosos…'; show('load'); faces = [];
  try { await detector(); faces = await findFaces(photo, progress.fn); } catch (e) { console.error(e); } // sin detector igual se juega: marcan las caras a mano
  show('load', false); $('info').textContent = INFO; rounds = [];
  page('check'); mount('faces'); marks();
}
function mount(id) {
  const c = document.createElement('canvas'), pan = document.createElement('div'); c.width = photo.width; c.height = photo.height; c.getContext('2d').drawImage(photo, 0, 0);
  pan.className = 'pan'; pan.append(c); $(id).style.setProperty('--ar', photo.width / photo.height); $(id).replaceChildren(pan); return pan;
}
const place = (el, f, grow = 1) => { el.style.left = f.x / photo.width * 100 + '%'; el.style.top = f.y / photo.height * 100 + '%'; el.style.width = f.r * 2 * grow / photo.width * 100 + '%'; };

/* quiénes juegan */
function marks() {
  $('faces').querySelectorAll('.hit').forEach(b => b.remove());
  for (const [i, f] of faces.entries()) { const b = document.createElement('button'); b.className = 'hit'; b.ariaLabel = `Sacar a la persona ${i + 1}`; place(b, f); b.onclick = e => { e.stopPropagation(); faces = faces.filter(o => o !== f); marks(); }; $('faces').append(b); }
  const n = faces.length; $('total').textContent = n > 1 ? `Hay ${n} sospechosos` : n ? 'Hay una sola cara. Toquen otra.' : 'No encontré caras. Toquen cada una.'; $('begin').disabled = n < 2;
}
$('faces').onclick = e => {
  const b = $('faces').getBoundingClientRect(), edge = $('faces').clientLeft, k = photo.width / $('faces').clientWidth, rs = faces.map(f => f.r).sort((a, z) => a - z);
  faces.push({ x: (e.clientX - b.left - edge) * k, y: (e.clientY - b.top - edge) * k, r: rs[rs.length >> 1] ?? Math.min(photo.width, photo.height) * .1 }); marks();
};

/* sonido */
let audio, quiet = false;
function tone(freq, len, at = 0, type = 'square', vol = .05) {
  if (quiet) return; try {
    audio ??= new AudioContext(); audio.resume(); const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
  } catch {} // sin sonido se juega igual
}
const tick = f => tone(f, .05), siren = () => [0, 1, 2, 3].forEach(i => tone(i % 2 ? 660 : 880, .28, i * .25, 'triangle', .16));
$('mute').onclick = () => { quiet = !quiet; $('mute').textContent = quiet ? 'Poner el sonido' : 'Sacar el sonido'; $('mute').setAttribute('aria-pressed', quiet); };

/* rondas */
let pan, spot;
$('begin').onclick = begin; $('more').onclick = begin;
function begin() { rounds = []; page('play'); pan = mount('stage'); ask(); }
function setCrime(t) { crime = t; $('q').textContent = `¿Quién es más de ${t}?`; }
function ask() {
  now = null; pan.style.transform = ''; spot?.remove(); $('stamp')?.remove(); setCrime(nextCrime());
  $('turn').textContent = `Caso ${rounds.length + 1} de ${ROUNDS}`; show('ask'); show('ownform', false); show('verdict', false); show('after', false); document.querySelector('#play .manual').hidden = true; scrollTo(0, 0);
}
$('skip').onclick = () => { setCrime(nextCrime()); show('ownform', false); };
$('own').onclick = () => { show('ownform', $('ownform').hidden); if (!$('ownform').hidden) $('owntext').focus(); };
$('ownform').onsubmit = e => {
  e.preventDefault(); const t = $('owntext').value.trim().replace(/^[¿\s]*(qui[eé]n es m[aá]s )?(de )?/i, '').replace(/[?.\s]+$/, ''); if (!t) return;
  setCrime(t); $('owntext').value = ''; $('owntext').blur(); show('ownform', false);
};
$('spin').onclick = () => { now = { crime, penalties: [nextPenalty()] }; rounds.push(now); show('ask', false); show('ownform', false); roulette('Pruebas: ninguna. Lo eligió el azar.'); };

async function roulette(why) {
  show('after', false); show('verdict', false); document.querySelector('#play .manual').hidden = true; $('stamp')?.remove(); spot?.remove(); pan.style.transform = ''; scrollTo(0, 0);
  spot = document.createElement('div'); spot.className = 'spot'; $('stage').append(spot);
  const win = dice(faces.length), hops = calm ? 1 : 20, path = [win]; // se sortea primero; la luz solo hace suspenso
  while (path.length < hops) { let i; do i = dice(faces.length); while (i === path[0]); path.unshift(i); }
  for (const [n, i] of path.entries()) { place(spot, faces[i], 1.25); tick(420 + n * 22); await wait(60 + 420 * (n / hops) ** 3); }
  await wait(450); now.face = faces[win]; siren(); zoom(now.face);
  const s = document.createElement('div'); s.id = 'stamp'; s.textContent = 'CULPABLE'; $('stage').append(s); navigator.vibrate?.([80, 60, 160]);
  verdict(why); show('after'); $('appeal').hidden = !!now.appealed; $('next').textContent = rounds.length < ROUNDS ? 'Siguiente' : 'Ver el prontuario';
}
function verdict(why) {
  $('why').textContent = why; const b = document.createElement('b'); b.textContent = 'Condena: '; $('pen').replaceChildren(b, now.penalties.join(' ')); show('verdict');
  const r = now; prepare('shareone', () => onePoster(photo, r), inviteOne(r.crime));
}
function zoom(f) { // acerca la foto hasta el culpable, sin mostrar fuera del borde
  const w = $('stage').clientWidth, h = $('stage').clientHeight, k = w / photo.width, z = Math.max(1, Math.min(6, Math.min(w, h) * .27 / (f.r * k)));
  const x = Math.min(0, Math.max(w - w * z, w / 2 - f.x * k * z)), y = Math.min(0, Math.max(h - h * z, h * .44 - f.y * k * z));
  pan.style.transform = `translate(${x}px,${y}px) scale(${z})`;
  spot.classList.add('caught'); spot.style.left = f.x * k * z + x + 'px'; spot.style.top = f.y * k * z + y + 'px'; spot.style.width = f.r * k * z * 2.5 + 'px';
}
addEventListener('resize', () => { if (now?.face && $('stamp') && !$('play').hidden) zoom(now.face); });
$('appeal').onclick = () => {
  now.appealed = true;
  if (dice(2)) return roulette('Apelación aceptada: se sorteó de nuevo. Pruebas: siguen sin aparecer.');
  now.penalties.push(nextPenalty()); show('appeal', false); tick(180); verdict('Apelación denegada. Ahora son dos condenas.');
};
$('next').onclick = () => rounds.length < ROUNDS ? ask() : finish();

/* final */
let finalUrl;
async function finish() {
  page('end'); $('final').removeAttribute('src'); const top = records(rounds), n = top[0].crimes.length;
  $('worst').textContent = n === 1 ? 'Seis casos, seis culpables distintos. Nadie se salvó por mérito propio.' : top[1]?.crimes.length === n ? `Empate en la cima: ${n} cargos cada uno. Lo decidió el azar.` : `Quien encabeza la lista se llevó ${n} de ${ROUNDS} cargos. Mala suerte pura.`;
  $('final').alt = 'Prontuario del grupo: ' + rounds.map(r => 'culpable de ' + r.crime).join('; ');
  const f = await prepare('shareall', () => groupPoster(photo, rounds), inviteAll);
  if (f) { if (finalUrl) URL.revokeObjectURL(finalUrl); $('final').src = finalUrl = URL.createObjectURL(f); }
}

/* compartir: la imagen se arma antes del toque, porque el navegador solo deja compartir en el momento del clic */
let turn = 0, dlUrl;
async function prepare(btn, make, text) {
  const mine = ++turn, b = $(btn); b.disabled = true; let file = null;
  try { file = await make(); } catch (e) { console.error(e); }
  if (mine !== turn) return null; b.disabled = false;
  b.onclick = async () => {
    const data = file ? { files: [file], text } : { text };
    try { if (!navigator.canShare?.(data)) return byHand(b, file, text); await navigator.share(data); } catch (e) { if (e.name !== 'AbortError') { console.warn(e); byHand(b, file, text); } }
  };
  return file;
}
function byHand(b, file, text) {
  const m = b.closest('section').querySelector('.manual'), dl = m.querySelector('.dl'); m.hidden = false; dl.hidden = !file;
  if (file) { if (dlUrl) URL.revokeObjectURL(dlUrl); dl.href = dlUrl = URL.createObjectURL(file); dl.download = file.name; }
  m.querySelector('.wa').href = 'https://wa.me/?text=' + encodeURIComponent(text); m.scrollIntoView({ block: 'nearest' });
}
