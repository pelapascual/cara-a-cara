import { ROLES, PHRASES, syllables } from './roles.js';
import { db, pitch, gate, voiceStats, faceStats } from './voice.js';
import { judge } from './judge.js';
import { music, clap, verdict } from './sound.js';
import { W, H, LINK, DOLL, anchor, draw, fonts, quote } from './stage.js';
import { detector, progress } from './detector.js';

const $ = id => document.getElementById(id), show = (id, on = true) => { $(id).hidden = !on; };
const page = id => { for (const s of ['home', 'set', 'end']) show(s, s === id); scrollTo(0, 0); };
const PRIVACY = $('info').textContent, MAX = 10, EMBED = /Instagram|FBAN|FBAV|TikTok/i.test(navigator.userAgent);
const pick = (o, not) => { const k = Object.keys(o).filter(x => x !== not); return k[Math.floor(Math.random() * k.length)]; };

/* escena: papel y frase. El link ?e=villano.sal&reto=72 trae la de un amigo */
const qs = new URLSearchParams(location.search), [qr, qp] = (qs.get('e') ?? '').split('.'), own = (o, k) => Object.hasOwn(o, k ?? '');
let roleId = own(ROLES, qr) ? qr : pick(ROLES), phraseId = own(PHRASES, qp) ? qp : pick(PHRASES), take = 1;
const reto = own(ROLES, qr) && own(PHRASES, qp) && /^\d{1,3}$/.test(qs.get('reto') ?? '') && +qs.get('reto') <= 100 ? { e: `${qr}.${qp}`, n: +qs.get('reto') } : null;
const rival = () => reto?.e === `${roleId}.${phraseId}` ? reto.n : null;
function paint() {
  const r = ROLES[roleId]; $('role').textContent = r.name; $('phrase').textContent = quote(PHRASES[phraseId]); $('how').replaceChildren(...r.how.map(h => { const li = document.createElement('li'); li.textContent = h; return li; }));
  $('slate').style.setProperty('--hi', r.hi); S.role = r; S.phrase = PHRASES[phraseId];
  $('dare').textContent = rival() == null ? '' : `Te desafiaron con esta escena. Superá ${rival()} puntos.`; show('dare', rival() != null);
}
const snapSlate = () => { $('stick').getAnimations().forEach(a => a.cancel()); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) $('stick').animate([{ transform: 'rotate(-14deg)' }, { transform: 'rotate(-14deg)', offset: .5 }, { transform: 'rotate(0)' }], { duration: 420, easing: 'ease-in' }); };
$('newrole').onclick = () => { roleId = pick(ROLES, roleId); take = 1; paint(); snapSlate(); };
$('newphrase').onclick = () => { phraseId = pick(PHRASES, phraseId); take = 1; paint(); snapSlate(); };

/* estado de la escena */
const S = { mode: 'off', role: null, phrase: '', video: null, a: null, t: 0, since: 0, take: 1, level: 0, r: null };
const g = $('stage').getContext('2d', { alpha: false }); $('stage').width = W; $('stage').height = H;
let ctx, stream, mic, ana, buf, dest, bus, det, rec, chunks, stopMusic, t0 = 0, noise = [], voice = [], face = [], floor = -45, lastDet = 0, cost = 40, raf = 0, clip = null;
const now = () => performance.now() / 1000;
const setMode = m => { S.mode = m; t0 = now(); S.since = 0; };

progress.fn = k => { $('bar').style.width = k * 100 + '%'; };
detector().catch(() => {}); fonts();

function release() { cancelAnimationFrame(raf); stopMusic?.(); stopMusic = null; if (rec?.state === 'recording') { rec.onstop = null; rec.stop(); } rec = null; stream?.getTracks().forEach(t => t.stop()); stream = null; mic?.disconnect(); mic = null; $('cam').srcObject = null; S.mode = 'off'; }
function home(text = PRIVACY) { release(); page('home'); $('info').textContent = text; }
const lock = on => { for (const i of ['film', 'nocam', 'newrole', 'newphrase']) $(i).disabled = on; };

const AUDIO = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
async function open(cam) {
  lock(true); $('info').textContent = cam ? 'Preparando la cámara y el micrófono…' : 'Preparando el micrófono…';
  ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Error('sin micrófono');
    stream = await navigator.mediaDevices.getUserMedia({ audio: AUDIO, video: cam && { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
    if (cam) { $('cam').srcObject = stream; await $('cam').play(); }
  } catch (e) {
    console.warn(e); lock(false);
    return home(EMBED ? 'Esta app no me deja usar la cámara. Abrí el link en Chrome o Safari.' : e.name === 'NotFoundError' ? (cam ? 'No encontré cámara o micrófono. Probá «Actuar sin cámara».' : 'No encontré ningún micrófono.') : e.name === 'NotReadableError' ? 'Otra app está usando la cámara o el micrófono. Cerrala y probá de nuevo.' : `No tengo permiso para usar ${cam ? 'la cámara y el micrófono' : 'el micrófono'}. Habilitalo desde el candado de la barra de direcciones.`);
  }
  S.video = cam ? $('cam') : null; S.still = null; goal = null; S.a = cam ? null : { ...DOLL }; det = null;
  if (cam) { show('load'); $('info').textContent = 'Preparando el vestuario…'; try { det = await detector(); } catch (e) { console.error(e); } show('load', false); }
  await fonts(); await ctx.resume(); if (!stream) return lock(false);
  mic = ctx.createMediaStreamSource(stream); ana = ctx.createAnalyser(); ana.fftSize = 2048; ana.smoothingTimeConstant = 0; buf = new Float32Array(2048); mic.connect(ana);
  lock(false); $('info').textContent = PRIVACY; ready(cam && !det ? 'No pude cargar el vestuario, pero podés actuar igual.' : 'Probate el vestuario. Cuando estés, dale a ¡Acción!'); page('set'); loop();
}
$('film').onclick = () => open(true); $('nocam').onclick = () => open(false); $('exit').onclick = () => home();
function ready(msg) { setMode('idle'); S.take = take; $('msg').textContent = msg; $('action').textContent = '¡Acción!'; $('action').disabled = false; }

/* cámara: el detector usa como mucho un tercio del tiempo, para que el video salga fluido */
let goal = null;
function look(t) {
  const v = S.video; if (!v || !det || v.readyState < 2) return;
  if (t - lastDet > Math.max(.05, cost * 3 / 1000)) {
    lastDet = t; const a = performance.now(); let res; try { res = det.detectForVideo(v, a); } catch (e) { console.error(e); det = null; return; } cost = cost * .8 + (performance.now() - a) * .2;
    const lm = res.faceLandmarks?.[0], m = res.facialTransformationMatrixes?.[0]?.data;
    if (lm && m) {
      const b = {}; for (const q of res.faceBlendshapes[0].categories) b[q.categoryName] = q.score;
      goal = anchor(lm, v.videoWidth, v.videoHeight, b.jawOpen); goal.seen = t;
      if (S.mode === 'act') face.push({ t, b, yaw: Math.atan2(m[8], m[10]) * 57.3, pitch: Math.asin(Math.max(-1, Math.min(1, -m[9]))) * 57.3, roll: Math.atan2(m[1], m[5]) * 57.3 });
    } else if (goal && t - goal.seen > .6) goal = null;
  }
  if (!goal) S.a = null; else if (!S.a) S.a = { ...goal }; else for (const k of ['x', 'y', 's', 'ang', 'm', 'chin', 'top', 'open']) S.a[k] += (goal[k] - S.a[k]) * .45;
}
let lastHear = 0;
function hear(t) {
  if (t - lastHear < .02) return; lastHear = t; ana.getFloatTimeDomainData(buf); const d = db(buf); S.level = Math.max(0, (d + 60) / 50);
  if (!S.video) S.a.open += (Math.max(0, Math.min(1, (d + 48) / 26)) - S.a.open) * .5;
  if (S.mode === 'count') noise.push(d);
  if (S.mode === 'act') voice.push({ t, db: d, hz: d > floor ? pitch(buf, ctx.sampleRate) : 0 });
}
function loop() {
  raf = requestAnimationFrame(loop); const t = now(); S.t = t; S.since = t - t0;
  if (S.mode !== 'verdict') { hear(t); look(t); }
  if (S.mode === 'count' && S.since > 2.25) startRec();
  else if (S.mode === 'clap' && S.since > .6 && !S.clapped) { S.clapped = true; clap(ctx, bus); clap(ctx, ctx.destination); }
  else if (S.mode === 'clap' && S.since > 1.05) { setMode('act'); voice = []; face = []; S.gain.gain.value = 2.5; stopMusic = music(ctx, roleId, bus, MAX + 1); $('msg').textContent = 'Está grabando. Decí la frase.'; $('action').disabled = false; $('action').textContent = '¡Corte!'; }
  else if (S.mode === 'act') { const on = voice.filter(f => f.db > floor); if (S.since > MAX || on.length > 8 && t - on.at(-1).t > 1.9) cut(); }
  else if (S.mode === 'verdict' && S.since > 4.6 && !S.ended) { S.ended = true; finish(); }
  draw(g, S);
}
$('action').onclick = () => {
  if (S.mode === 'act') return cut();
  if (S.mode !== 'idle') return;
  ctx.resume(); noise = []; S.clapped = S.ended = false; S.still = null; setMode('count'); $('action').disabled = true; $('msg').textContent = 'Silencio en el set…';
};

/* grabación: el lienzo más la voz y la música. La música no suena en el parlante para no ensuciar el micrófono */
const TYPES = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']; // el mp4 a secas va último: en algunos Chrome trae VP9, que WhatsApp no reproduce
function startRec() {
  floor = gate(noise); dest = ctx.createMediaStreamDestination(); S.gain = ctx.createGain(); S.gain.gain.value = 0; bus = ctx.createDynamicsCompressor(); bus.threshold.value = -20; bus.ratio.value = 10; bus.attack.value = .003;
  mic.connect(S.gain).connect(bus); const trim = ctx.createGain(); trim.gain.value = .7; bus.connect(trim).connect(dest); chunks = []; rec = null;
  try {
    const type = TYPES.find(t => MediaRecorder.isTypeSupported(t)), out = $('stage').captureStream(30); dest.stream.getAudioTracks().forEach(t => out.addTrack(t));
    rec = new MediaRecorder(out, { mimeType: type, videoBitsPerSecond: 2.8e6, audioBitsPerSecond: 128e3 }); rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); }; rec.start(1000);
  } catch (e) { console.warn('sin video', e); rec = null; }
  setMode('clap');
}
function endTake() { stopMusic?.(); stopMusic = null; if (S.gain) S.gain.gain.value = 0; }
function cut() {
  endTake(); const v = voiceStats(voice, floor, syllables(S.phrase));
  if (!v) { if (rec) { rec.onstop = null; if (rec.state === 'recording') rec.stop(); rec = null; } return ready('No te escuché. Hablá más cerca del micrófono y probá otra vez.'); }
  S.r = judge(S.role, v, S.video ? faceStats(face) : null); S.r.face = !!S.video;
  if (S.video) { const c = document.createElement('canvas'); c.width = S.video.videoWidth; c.height = S.video.videoHeight; c.getContext('2d').drawImage(S.video, 0, 0); S.still = { el: c, videoWidth: c.width, videoHeight: c.height }; }
  setMode('verdict'); $('action').disabled = true; $('action').textContent = 'El jurado delibera'; $('msg').textContent = ''; verdict(ctx, bus, S.r.stars); verdict(ctx, ctx.destination, S.r.stars);
}
async function finish() {
  const r = S.r, poster = await new Promise(ok => $('stage').toBlob(ok, 'image/jpeg', .9)); let video = null;
  if (rec) { const mr = rec; video = await new Promise(ok => { S.h264 = /mp4/.test(mr.mimeType) && !/vp0?9|av01|opus/.test(mr.mimeType); mr.onstop = () => ok(new Blob(chunks, { type: (mr.mimeType || 'video/webm').split(';')[0] })); mr.stop(); setTimeout(() => ok(null), 4000); }); }
  if (S.mode !== 'verdict') return; release(); results(r, video?.size ? video : null, poster);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && ['count', 'clap', 'act', 'verdict'].includes(S.mode)) home('Se cortó la escena porque saliste de la página. Probá otra vez.'); });

/* resultado */
function results(r, video, poster) {
  clip?.urls.forEach(u => URL.revokeObjectURL(u)); const mp4 = !!video && S.h264, ext = video?.type === 'video/mp4' ? 'mp4' : 'webm';
  clip = { cam: r.face, video: video && new File([video], `actua-la-frase.${ext}`, { type: video.type }), poster: poster && new File([poster], 'actua-la-frase.jpg', { type: 'image/jpeg' }), urls: [], text: `Me dieron ${r.score}/100 diciendo ${quote(S.phrase)} como ${S.role.name}. ¿Lo hacés mejor? ${LINK}?e=${roleId}.${phraseId}&reto=${r.score}` };
  const url = f => { const u = URL.createObjectURL(f); clip.urls.push(u); return u; };
  show('clip', !!video); show('still', !video); if (video) { $('clip').src = url(clip.video); $('clip').play().catch(() => {}); } else if (poster) $('still').src = url(clip.poster);
  clip.send = mp4 ? clip.video : clip.poster; // si el video no es H.264, WhatsApp no lo reproduce: se manda la imagen
  $('share').textContent = mp4 ? 'Compartir mi video' : 'Compartir mi resultado';
  show('save', !!video); if (video) { $('save').href = url(clip.video); $('save').download = clip.video.name; }
  const n = rival(); $('score').textContent = `${r.score}/100`; $('title').textContent = n == null ? r.title : r.score > n ? `¡Ganaste! Había que superar ${n}` : r.score === n ? `Empate en ${n}` : `Te ganó por ${n - r.score}`;
  $('line').textContent = r.line; $('notes').textContent = [r.good, r.tip].filter(Boolean).join(' ');
  $('bars').replaceChildren(...Object.entries(r.bars).map(([k, v]) => { const d = document.createElement('div'), n = document.createElement('span'), m = document.createElement('meter'), x = document.createElement('b'); n.textContent = k[0].toUpperCase() + k.slice(1); m.max = 100; m.value = v; m.setAttribute('aria-label', n.textContent); x.textContent = v; d.append(n, m, x); return d; }));
  show('manual', false); $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(clip.text); page('end');
}
const leave = () => { $('clip').pause(); $('clip').removeAttribute('src'); };
$('retake').onclick = () => { leave(); take++; open(clip.cam); page('home'); };
$('next').onclick = () => { leave(); take = 1; roleId = pick(ROLES, roleId); phraseId = pick(PHRASES, phraseId); paint(); page('home'); snapSlate(); };
function byHand() { show('manual'); $('manual').scrollIntoView({ block: 'nearest' }); }
$('share').onclick = async () => {
  const data = clip.send ? { files: [clip.send], text: clip.text } : { text: clip.text };
  try { if (!navigator.canShare?.(data)) return byHand(); await navigator.share(data); } catch (e) { if (e.name !== 'AbortError') { console.warn(e); byHand(); } }
};
paint(); snapSlate();
