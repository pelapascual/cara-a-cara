// Voces del navegador y efectos sintetizados acá mismo: no hay ningún audio grabado.
let ac, out, voz = null; export const sonido = { on: true };
export function despertar() { // tiene que correr dentro del toque del botón
  try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); if (!out) { out = ac.createDynamicsCompressor(); out.connect(ac.destination); } } catch (e) { console.warn(e); }
  try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); elegir(); } catch (e) { console.warn(e); }
}
function elegir() {
  const v = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)), at = r => v.find(x => r.test(x.lang));
  voz = at(/AR/i) ?? at(/UY/i) ?? at(/MX|US|419/i) ?? v[0] ?? null;
}
try { elegir(); speechSynthesis.addEventListener?.('voiceschanged', elegir); } catch {}

export const callar = () => { try { speechSynthesis.cancel(); } catch {} };
export function hablar(text, [pitch, rate]) {
  if (!sonido.on) return; callar();
  if (!voz) return balbucear(text, pitch, rate); // sin voz en español, balbucea
  const u = new SpeechSynthesisUtterance(text); u.voice = voz; u.lang = voz.lang; u.pitch = pitch; u.rate = rate; speechSynthesis.speak(u);
}
function balbucear(text, pitch, rate) {
  let t = 0; for (const w of text.split(/\s+/)) { for (let i = 0; i < Math.ceil(w.length / 3); i++, t += .13 / rate) tono({ tipo: 'sawtooth', f: [170 * (pitch + .4) * (.85 + Math.random() * .4), 130 * (pitch + .4)], dur: .1, vol: .16, filtro: 500 + Math.random() * 1400, at: t }); t += .07; }
}
function tono({ tipo = 'sine', f, dur, vol = .3, filtro, q = 3, paso = 'bandpass', at = 0, vib }) {
  if (!ac || !sonido.on) return; const t = ac.currentTime + .02 + at, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo;
  if (f.length > 8) o.frequency.setValueCurveAtTime(Float32Array.from(f), t, dur); else { o.frequency.setValueAtTime(f[0], t); f.slice(1).forEach((x, i) => o.frequency.exponentialRampToValueAtTime(x, t + dur * (i + 1) / (f.length - 1))); }
  if (vib) { const l = ac.createOscillator(), d = ac.createGain(); l.frequency.value = vib[0]; d.gain.value = vib[1]; l.connect(d).connect(o.frequency); l.start(t); l.stop(t + dur); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, dur / 4)); g.gain.setValueAtTime(vol, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur);
  let n = o; if (filtro) { const b = ac.createBiquadFilter(); b.type = paso; b.frequency.value = filtro; b.Q.value = q; n = o.connect(b); }
  n.connect(g).connect(out); o.start(t); o.stop(t + dur + .02);
}
const temblor = (a, b, n, j) => Array.from({ length: n }, (_, i) => Math.max(28, a + (b - a) * i / n + (Math.random() - .5) * j));
const FX = {
  pedo: () => tono({ tipo: 'sawtooth', f: temblor(105, 65, 40, 50), dur: .55, vol: .7, filtro: 420, paso: 'lowpass' }),
  pedolargo: () => { tono({ tipo: 'sawtooth', f: temblor(80, 130, 110, 60), dur: 1.3, vol: .7, filtro: 480, paso: 'lowpass' }); for (const [i, t] of [1.45, 1.62, 1.9].entries()) tono({ tipo: 'sawtooth', f: temblor(120 + i * 25, 90, 14, 40), dur: .11, vol: .6, filtro: 520, paso: 'lowpass', at: t }); },
  eructo: () => tono({ tipo: 'sawtooth', f: temblor(95, 60, 60, 22), dur: .9, vol: .8, filtro: 700, q: 1.2 }),
  boing: () => tono({ tipo: 'triangle', f: [140, 420, 180, 300, 200], dur: .8, vol: .5, vib: [17, 45] }),
  silbido: () => tono({ f: [380, 1700, 300], dur: 1.1, vol: .25, vib: [7, 14] }),
  trombon: () => [233, 220, 208, 185].forEach((f, i) => tono({ tipo: 'sawtooth', f: [f, f * .98], dur: i > 2 ? 1 : .34, vol: .35, filtro: 900, q: .8, at: i * .37, vib: i > 2 ? [6, 9] : null })),
  pato: () => [0, .24, .42].forEach(t => tono({ tipo: 'sawtooth', f: [330, 210], dur: .16, vol: .8, filtro: 1250, q: 4, at: t })),
  grito: () => { tono({ tipo: 'sawtooth', f: temblor(480, 640, 40, 90), dur: .95, vol: .55, filtro: 1300, q: 1.5 }); tono({ tipo: 'square', f: temblor(485, 630, 40, 90), dur: .95, vol: .14, filtro: 2600, q: 2 }); },
  relincho: () => tono({ tipo: 'sawtooth', f: Array.from({ length: 60 }, (_, i) => 900 - i * 9 + Math.sin(i * 1.5) * 130), dur: 1.2, vol: .5, filtro: 1500, q: 1.3 }),
  risa: () => { for (let i = 0; i < 9; i++) tono({ tipo: 'sawtooth', f: [430 - i * 18, 300 - i * 12], dur: .12, vol: .65, filtro: 950, q: 2, at: i * .17 + (i > 5 ? .1 : 0) }); },
  cumbia: () => { [0, .6, 1.2, 1.8].forEach((t, i) => tono({ tipo: 'triangle', f: [[98, 147, 110, 165][i], 90], dur: .22, vol: .55, at: t })); for (let i = 0; i < 8; i++) tono({ tipo: 'square', f: [i % 2 ? 5200 : 3800, 3000], dur: .04, vol: .1, at: i * .3 }); [659, 784, 659, 587].forEach((f, i) => tono({ tipo: 'square', f: [f, f], dur: .2, vol: .13, at: .3 + i * .45, vib: [6, 8] })); },
  chicharra: () => { tono({ tipo: 'square', f: [130, 120], dur: .8, vol: .35 }); tono({ tipo: 'sawtooth', f: [97, 90], dur: .8, vol: .35 }); },
  tic: () => tono({ tipo: 'square', f: [740, 740], dur: .07, vol: .15 }), ya: () => tono({ tipo: 'square', f: [1100, 1100], dur: .25, vol: .18 }),
  gloria: () => [523, 659, 784, 1047].forEach((f, i) => tono({ tipo: 'sawtooth', f: [f, f], dur: i > 2 ? .9 : .16, vol: .25, filtro: 2200, q: .7, at: i * .16 })),
};
export const efecto = n => { try { FX[n]?.(); } catch (e) { console.warn(e); } };
