import { FACES, NEUTRAL, drawFace } from './faces.js';
import { challenge, invite, resultImage } from './share.js';
import { PHOTOS } from './photos.js';
import { KEYS, measure, normalize, compare, targetFrom } from './score.js';

const $ = id => document.getElementById(id), show = (id, on = true) => { $(id).hidden = !on; };
const SECONDS = 6, SHOT_WINDOW = 1500; // la foto es el mejor cuadro del último segundo y medio
const bar = $('bar').firstElementChild, video = $('cam');
let busy = false, mine = []; // las fotos que elige cada uno: quedan solo en su dispositivo
let stream, base, rounds, current, live = false, playing = 0;

const ALL = [...FACES, ...PHOTOS];
const picture = (f, label = '') => f.img ? `<img src="${f.img}" alt="${label}">` : drawFace(f.p, f.who, label);
$('credits').innerHTML = PHOTOS.map(f => `<li></li>`).join('');
[...$('credits').children].forEach((li, i) => { const a = document.createElement('a'); a.href = PHOTOS[i].src; a.target = '_blank'; a.rel = 'noopener'; a.textContent = PHOTOS[i].by; li.append(PHOTOS[i].name + ': ', a); });
$('wall').innerHTML = ['dracula', 'guino', 'tigre', 'buho', 'frank', 'beso', 'bruja', 'perrorisa', 'payaso']
  .map(id => ALL.find(f => f.id === id)).map(f => `<div>${picture(f)}</div>`).join('');

if (challenge !== null) { $('dare').textContent = `Te desafiaron: superá ${challenge} de 100`; show('dare'); }

/* ---------- detector: se baja apenas abrís la página ---------- */
const TOTAL = 14.6e6; let got = 0;
async function grab(url) {
  const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status);
  const parts = [], rd = r.body.getReader();
  for (let c; !(c = await rd.read()).done;) { parts.push(c.value); got += c.value.length; $('load').firstElementChild.style.width = Math.min(100, got / TOTAL * 100) + '%'; }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
// MediaPipe espera los archivos del modelo juntos en un zip sin comprimir (.task). Acá se arma con las partes del JSON.
function bundleModel(bytes) {
  const files = JSON.parse(new TextDecoder().decode(bytes)).map(f => ({ ...f, data: Uint8Array.from(atob(f.base64), c => c.charCodeAt(0)), id: new TextEncoder().encode(f.name) }));
  const out = [], dir = []; let at = 0;
  const head = (sig, f, size, extra, more = []) => { // campos comunes de las cabeceras de zip
    const v = new DataView(new ArrayBuffer(size)), o = sig === 0x02014b50 ? 2 : 0; v.setUint32(0, sig, true); if (o) v.setUint16(4, 20, true);
    v.setUint16(4 + o, 20, true); v.setUint16(12 + o, 33, true); v.setUint32(14 + o, f.crc32, true);
    v.setUint32(18 + o, f.data.length, true); v.setUint32(22 + o, f.data.length, true); v.setUint16(26 + o, f.id.length, true); v.setUint16(28 + o, extra, true);
    for (const [pos, val] of more) v.setUint32(pos, val, true); return v;
  };
  for (const f of files) {
    const pad = 4 + (-(at + 34 + f.id.length) & 63), fill = new Uint8Array(pad); // datos alineados a 64 bytes
    new DataView(fill.buffer).setUint32(0, 0xffff | (pad - 4) << 16, true);
    dir.push(head(0x02014b50, f, 46, 0, [[42, at]]), f.id); out.push(head(0x04034b50, f, 30, pad), f.id, fill, f.data); at += 30 + f.id.length + pad + f.data.length;
  }
  const size = dir.reduce((a, d) => a + d.byteLength, 0), end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true);
  return new Blob([...out, ...dir, end]).arrayBuffer().then(b => new Uint8Array(b));
}
async function loadDetector() {
  got = 0;
  const [{ FaceLandmarker }, wasm, model] = await Promise.all([import('./vision/vision_bundle.js'), grab('vision/vision_wasm_internal.wasm'), grab('vision/face_landmarker.json').then(bundleModel)]);
  self.Module = { wasmBinary: wasm };
  const at = f => new URL('vision/' + f, document.baseURI).href;
  return FaceLandmarker.createFromOptions({ wasmLoaderPath: at('vision_wasm_internal.js'), wasmBinaryPath: at('vision_wasm_internal.wasm') },
    { baseOptions: { modelAssetBuffer: model, delegate: 'CPU' }, runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true });
}
let detector = loadDetector(); detector.catch(() => {});
async function ready() {
  show('load');
  try { return await detector; }
  catch (e) { console.error(e); detector = loadDetector(); detector.catch(() => {}); return await detector; }
  finally { show('load', false); }
}

/* ---------- fotos propias para imitar ---------- */
document.querySelectorAll('[name=set]').forEach(r => r.onchange = () => show('mine', r.value === 'mias'));
async function toCanvas(file, max) {
  const img = new Image(), url = URL.createObjectURL(file);
  try {
    img.src = url; await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = img.naturalWidth * k; c.height = img.naturalHeight * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
  } finally { URL.revokeObjectURL(url); }
}
$('pickmine').onchange = async e => {
  const files = [...e.target.files]; e.target.value = ''; if (!files.length || busy) return;
  busy = true; $('go').disabled = $('photo').disabled = true; $('minemsg').textContent = 'Mirando las fotos…';
  const good = []; let none = 0, flat = 0;
  try {
    const d = await ready(); await d.setOptions({ runningMode: 'IMAGE' });
    for (const file of files) {
      if (good.length === 5) break;
      try {
        const c = await toCanvas(file, 1000), res = d.detect(c), raw = measure(res, c.width / c.height);
        if (!raw) { none++; continue; }
        const p = targetFrom(raw); if (!p) { flat++; continue; }
        const xs = res.faceLandmarks[0].map(q => q.x * c.width), ys = res.faceLandmarks[0].map(q => q.y * c.height), mid = a => (Math.min(...a) + Math.max(...a)) / 2;
        const s = Math.min(c.width, c.height, 1.7 * Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)));
        const at = (m, len) => Math.max(0, Math.min(len - s, m - s / 2)), o = document.createElement('canvas'); o.width = o.height = 640;
        o.getContext('2d').drawImage(c, at(mid(xs), c.width), at(mid(ys), c.height), s, s, 0, 0, 640, 640);
        good.push({ id: 'mia', set: 'mias', name: 'Copiá esta cara', p, img: o.toDataURL('image/jpeg', .85) });
      } catch (err) { console.warn(err); none++; }
    }
    if (good.length) mine = good;
    $('minemsg').textContent = [good.length ? `${good.length === 1 ? 'Lista 1 foto' : `Listas ${good.length} fotos`}. ¡A jugar!` : '', none ? `En ${none} no encontré una cara.` : '', flat ? `En ${flat} la cara está muy seria para imitar.` : ''].filter(Boolean).join(' ');
  } catch (err) { console.error(err); $('minemsg').textContent = 'No pude cargar el juego. Revisá la conexión y probá de nuevo.'; }
  finally { busy = false; $('go').disabled = $('photo').disabled = false; }
};

/* ---------- sonido ---------- */
let audio;
function beep(freq, ms = 90, delay = 0) {
  try {
    audio ??= new AudioContext(); const t = audio.currentTime + delay, o = audio.createOscillator(), g = audio.createGain();
    o.type = 'triangle'; o.frequency.value = freq; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + ms / 1000);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + ms / 1000);
  } catch {}
}

/* ---------- inicio ---------- */
const PHOTO_HELP = location.hostname.endsWith('github.io') ? 'No tengo permiso para usar la cámara. Habilitala para este sitio desde el candado de la barra de direcciones, o jugá sacándote fotos.'
  : 'Acá no puedo usar la cámara en vivo. Si estás en la app de Claude, abrí este link en Chrome. O jugá ahora mismo sacándote fotos.';
function home(text) {
  stopCamera(); playing++; show('home'); show('play', false); show('end', false);
  if (text) $('info').textContent = text;
}
async function start(useCamera) {
  if (busy) return;
  const set = document.querySelector('[name=set]:checked').value;
  if (set === 'mias' && !mine.length) { $('minemsg').textContent = 'Primero elegí al menos una foto con una cara.'; return; }
  busy = true;
  $('go').disabled = $('photo').disabled = $('again').disabled = true;
  const run = ++playing;
  beep(1, 1); live = useCamera; base = null;
  try {
    if (live && !stream) {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw Error('sin cámara');
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } });
        video.srcObject = stream; await video.play();
      } catch (e) {
        console.warn(e); $('photo').className = '';
        return home(e.name === 'NotFoundError' ? 'No encontré ninguna cámara. Podés jugar con fotos.' : e.name === 'NotReadableError' ? 'Otra app está usando la cámara. Cerrala y probá de nuevo.' : PHOTO_HELP);
      }
    }
    $('info').textContent = 'Preparando el juego…';
    let d;
    try { d = await ready(); await d.setOptions({ runningMode: live ? 'VIDEO' : 'IMAGE' }); }
    catch (e) { console.error(e); return home('No pude cargar el juego. Revisá la conexión y probá de nuevo.'); }
    const pick = (lvl, k) => ALL.filter(f => f.lvl === lvl && (set === 'todo' || f.set === set)).sort(() => Math.random() - .5).slice(0, k);
    rounds = (set === 'mias' ? mine : [...pick(1, 2), ...pick(2, 2), ...pick(3, 1)]).map(face => ({ face }));
    current = 0; show('home', false); show('end', false); show('play'); show('live', live);
    if (live && !await calibrate(d, run)) return;
    playRound(d, run);
  } finally { busy = false; $('go').disabled = $('photo').disabled = $('again').disabled = false; }
}
$('go').onclick = () => start(true); $('photo').onclick = () => start(false);

function stopCamera() { stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; show('live', false); }

/* ---------- cámara en vivo ---------- */
let stamp = 0;
// Llama a fn por cada cuadro nuevo hasta que devuelva true. Da false si el juego se cortó.
function frames(d, run, fn) {
  return new Promise(done => {
    let last = -1, before = performance.now();
    const tick = () => {
      if (run !== playing) return done(false);
      const now = performance.now();
      if (video.readyState >= 2 && video.currentTime !== last) {
        last = video.currentTime; stamp = Math.max(stamp + 1, now);
        let raw = null; try { raw = measure(d.detectForVideo(video, stamp), video.videoWidth / video.videoHeight); } catch (e) { console.error(e); }
        const dt = Math.min(250, now - before); before = now; // en pausa o en segundo plano el reloj no corre
        if (fn(raw, dt)) return done(true);
      }
      requestAnimationFrame(tick);
    };
    tick();
  });
}
const say = t => { $('msg').textContent = t; show('msg', !!t); };

async function calibrate(d, run) {
  $('name').textContent = 'Primero, cara seria'; $('round').textContent = '';
  $('target').innerHTML = drawFace(NEUTRAL, 'beto', 'Cara seria'); show('still', false); show('shot', false); show('res', false); show('meter'); bar.style.transform = 'scaleX(0)';
  say('Mirá a la cámara sin hacer gestos'); const seen = [];
  const ok = await frames(d, run, raw => {
    if (!raw) { say('No te veo la cara. Acercate y buscá luz'); return false; }
    say('Mirá a la cámara sin hacer gestos'); seen.push({ raw, t: performance.now() });
    const spent = seen.at(-1).t - seen[0].t; bar.style.transform = `scaleX(${Math.min(1, spent / 1800)})`;
    return spent > 1800 && seen.length > 8;
  });
  if (!ok) return false;
  base = {}; const use = seen.slice(seen.length >> 2);
  for (const k of KEYS) base[k] = use.map(s => s.raw[k]).sort((a, b) => a - b)[use.length >> 1];
  say(''); beep(660); return true;
}

function snap(source, w, h) {
  const s = Math.min(w, h * 1.4), c = current_.canvas ??= document.createElement('canvas'), k = Math.min(1, 640 / s);
  c.width = s * k; c.height = h * k; const g = c.getContext('2d');
  g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(source, (w - s) / 2, 0, s, h, 0, 0, c.width, c.height);
}
let current_;

async function playRound(d, run) {
  current_ = rounds[current]; const f = current_.face;
  $('name').textContent = f.name; $('round').textContent = `Ronda ${current + 1} de ${rounds.length}`;
  $('target').innerHTML = picture(f, f.by || !f.img ? f.name : 'Tu foto');
  if (f.by) { const c = document.createElement('small'); c.textContent = `Foto: ${f.by}, CC BY 2.0`; $('target').append(c); }
  bar.style.transform = 'scaleX(0)'; $('count').textContent = ''; say('');
  show('still', false); show('res', false); show('meter', live); show('shot', !live);
  if (!live) { $('shotmsg').textContent = 'Copiá la cara y sacate la foto'; return; }
  let left = SECONDS * 1000, shown = 0, smooth = 0; current_.score = -1;
  const ok = await frames(d, run, (raw, dt) => {
    if (!raw) { say('No te veo la cara'); return false; }
    say(''); left -= dt;
    const p = normalize(raw, base), r = compare(f.p, p);
    smooth += (r.score - smooth) * .35; bar.style.transform = `scaleX(${smooth / 100})`;
    if (left < SHOT_WINDOW && r.score > current_.score) { Object.assign(current_, r); snap(video, video.videoWidth, video.videoHeight); }
    const s = Math.ceil(left / 1000);
    if (s !== shown && s > 0) { shown = s; $('count').textContent = s <= 3 ? s : ''; if (s <= 3) beep(520); }
    return left <= 0;
  });
  if (ok) reveal(run);
}

/* ---------- con fotos ---------- */
$('file').onchange = async e => {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  const run = playing; $('shotmsg').textContent = 'Mirando la foto…';
  try {
    const c = await toCanvas(file, 960);
    const raw = measure((await detector).detect(c), c.width / c.height); if (run !== playing) return;
    if (!raw) { $('shotmsg').textContent = 'No encontré tu cara en la foto. Probá más cerca y con luz de frente'; return; }
    Object.assign(current_, compare(current_.face.p, normalize(raw, null))); snap(c, c.width, c.height); show('shot', false); reveal(run);
  } catch (err) { console.error(err); $('shotmsg').textContent = 'No pude abrir esa foto. Probá con otra'; }
};

/* ---------- puntaje ---------- */
const VERDICTS = [[90, 'Sos un espejo'], [75, 'Casi idénticos'], [55, 'Se parece bastante'], [35, 'Más o menos'], [0, 'Ni cerca']];
const verdict = s => VERDICTS.find(v => s >= v[0])[1];
function reveal(run) {
  const r = current_, still = $('still'); $('count').textContent = '';
  still.width = r.canvas.width; still.height = r.canvas.height; still.getContext('2d').drawImage(r.canvas, 0, 0); show('still');
  $('flash').classList.remove('go'); void $('flash').offsetWidth; $('flash').classList.add('go');
  show('meter', false); show('res'); $('verdict').textContent = '¡Foto!'; $('hint').textContent = '';
  $('next').textContent = current + 1 < rounds.length ? 'Seguir' : 'Ver tira'; $('next').style.visibility = 'hidden';
  const t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 900;
  const step = () => {
    if (run !== playing) return;
    const k = Math.min(1, (performance.now() - t0) / dur); $('pts').textContent = Math.round(r.score * (1 - (1 - k) ** 3));
    if (k < 1) return requestAnimationFrame(step);
    $('verdict').textContent = verdict(r.score); $('hint').textContent = r.hint ? `Para clavarla: ${r.hint}.` : '¡La clavaste!'; $('next').style.visibility = '';
    (r.score >= 75 ? [523, 659, 784] : r.score >= 45 ? [523, 659] : [330, 262]).forEach((f, i) => beep(f, 160, i * .11));
  };
  step();
}
$('next').onclick = async () => { if (++current < rounds.length) playRound(await detector, playing); else finish(); };

function finish() {
  stopCamera(); show('play', false); show('end');
  const avg = Math.round(rounds.reduce((a, r) => a + r.score, 0) / rounds.length);
  $('strip').innerHTML = rounds.map(r => `<div class="row"><div>${picture(r.face)}</div><div></div><b>${r.score}</b></div>`).join('');
  [...$('strip').children].forEach((row, i) => row.children[1].append(rounds[i].canvas));
  $('total').textContent = `${avg} de 100. ${verdict(avg)}`;
  let best = 0; try { best = +localStorage.getItem('caraacara-record') || 0; if (avg > best) localStorage.setItem('caraacara-record', avg); } catch {}
  $('record').textContent = avg > best ? (best ? `¡Récord nuevo! El anterior era ${best}.` : 'Ese es tu récord para superar.') : `Tu récord es ${best}.`;
  if (challenge !== null) $('record').textContent = (avg > challenge ? `¡Ganaste el desafío! Era ${challenge}. ` : avg === challenge ? '¡Empataron el desafío! ' : `El desafío era ${challenge}. Te ganaron por ${challenge - avg}. `) + $('record').textContent;
  prepareShare(avg); scrollTo(0, 0);
}

/* ---------- compartir ---------- */
let shot, shotUrl; // la imagen se arma antes del toque: el navegador solo deja compartir en el momento del clic
async function prepareShare(avg) {
  const mine = rounds; shot = null; show('manual', false); $('share').disabled = true;
  $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(invite(avg));
  let file = null; try { file = await resultImage(mine, avg, verdict(avg)); } catch (e) { console.error(e); }
  if (rounds !== mine) return;
  shot = { file, text: invite(avg) }; $('share').disabled = false;
}
function shareByHand() {
  if (shotUrl) URL.revokeObjectURL(shotUrl);
  $('shotimg').hidden = $('manualmsg').hidden = !shot.file;
  if (shot.file) $('shotimg').src = shotUrl = URL.createObjectURL(shot.file);
  show('manual'); $('manual').scrollIntoView({ block: 'nearest' });
}
$('share').onclick = async () => {
  const data = shot.file ? { files: [shot.file], text: shot.text } : { text: shot.text };
  try {
    if (!navigator.canShare?.(data)) return shareByHand();
    await navigator.share(data);
  } catch (e) { if (e.name !== 'AbortError') { console.warn(e); shareByHand(); } }
};
$('again').onclick = () => start(live);
$('quit').onclick = () => home('Tu cara no se guarda ni se manda a ningún lado: se analiza acá, en tu dispositivo.');
