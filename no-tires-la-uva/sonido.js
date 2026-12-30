// Motor, golpes y campana, sintetizados. Nada de archivos de audio.
let a, sal, osc, osc2, gan, filtro, ruido, mudo = false; try { mudo = localStorage.getItem('uva-mudo') === '1'; } catch {}
export const estaMudo = () => mudo;
export function silenciar(v) { mudo = v; try { localStorage.setItem('uva-mudo', v ? '1' : '0'); } catch {} if (sal) sal.gain.setTargetAtTime(v ? 0 : .5, a.currentTime, .02); }
export function encender() {
  if (!a) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; a = new AC(); sal = a.createGain(); sal.gain.value = mudo ? 0 : .5; sal.connect(a.destination);
    filtro = a.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 300; gan = a.createGain(); gan.gain.value = 0; filtro.connect(gan).connect(sal);
    osc = a.createOscillator(); osc.type = 'sawtooth'; osc2 = a.createOscillator(); osc2.type = 'square'; osc.connect(filtro); osc2.connect(filtro); osc.start(); osc2.start();
    const b = a.createBuffer(1, a.sampleRate, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ruido = b; }
  a.resume();
}
export function motor(vel, gas, on) { if (!a) return; const t = a.currentTime, f = 26 + Math.abs(vel) * 5.5 + Math.max(0, gas) * 12; osc.frequency.setTargetAtTime(f, t, .06); osc2.frequency.setTargetAtTime(f * .503, t, .06); filtro.frequency.setTargetAtTime(220 + Math.max(0, gas) * 380, t, .08); gan.gain.setTargetAtTime(on ? .16 + Math.max(0, gas) * .1 : 0, t, .08); }
function nota(f, t0, dur, vol, tipo = 'triangle', f2) { if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(sal); o.start(t); o.stop(t + dur); }
function soplo(dur, vol, f, f2) { if (!a) return; const s = a.createBufferSource(), g = a.createGain(), q = a.createBiquadFilter(), t = a.currentTime; s.buffer = ruido; s.loop = true; q.type = 'bandpass'; q.Q.value = 1.4; q.frequency.setValueAtTime(f, t); q.frequency.linearRampToValueAtTime(f2, t + dur / 2); q.frequency.linearRampToValueAtTime(f, t + dur); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .2); g.gain.linearRampToValueAtTime(.001, t + dur); s.connect(q).connect(g).connect(sal); s.start(t); s.stop(t + dur); }
export const splash = () => { nota(210, 0, .16, .5, 'sine', 60); soplo(.16, .5, 900, 300); };
export const campana = n => { [523, 659, 784, 1047].slice(0, n > 8 ? 4 : n > 4 ? 3 : 2).forEach((f, i) => nota(f, i * .09, .5, .3)); };
export const zonda = () => soplo(4.4, .55, 350, 900);
export const final = () => [392, 330, 262, 196].forEach((f, i) => nota(f, i * .17, .4, .3));
export const tic = () => nota(880, 0, .07, .2, 'square');
