// Mide la voz: volumen, nota y silencios. Nada se graba ni se manda desde acá.
export const db = buf => { let s = 0; for (const v of buf) s += v * v; return 10 * Math.log10(s / buf.length + 1e-10); };

// Nota por autocorrelación normalizada. Devuelve Hz, o 0 si es ruido o susurro.
export function pitch(buf, rate) {
  const D = Math.max(1, Math.round(rate / 11025)), n = Math.floor(buf.length / D), x = new Float32Array(n), r = rate / D; let m = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < D; j++) s += buf[i * D + j]; x[i] = s / D; m += x[i]; }
  m /= n; for (let i = 0; i < n; i++) x[i] -= m;
  const lo = Math.floor(r / 520), hi = Math.min(Math.ceil(r / 75), n >> 1), c = new Float32Array(hi + 2); let best = 0;
  for (let l = lo; l <= hi; l++) { let a = 0, e = 1e-9; for (let i = 0; i < n - l; i++) { a += x[i] * x[i + l]; e += x[i] * x[i] + x[i + l] * x[i + l]; } c[l] = 2 * a / e; if (c[l] > best) best = c[l]; }
  if (best < .6) return 0;
  for (let l = lo + 1; l < hi; l++) if (c[l] > best * .9 && c[l] >= c[l - 1] && c[l] >= c[l + 1]) {
    const d = c[l - 1] - 2 * c[l] + c[l + 1]; return r / (l + (d ? (c[l - 1] - c[l + 1]) / (2 * d) : 0));
  }
  return 0;
}
const q = (a, k) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(k * s.length))] : 0; };
const mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1), sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };
export const gate = noise => Math.max(-52, Math.min(-30, q(noise, .3) + 9));

// frames: [{t (s), db, hz}]. Devuelve null si casi no hubo voz.
export function voiceStats(frames, floor, syl) {
  const on = frames.filter(f => f.db > floor);
  if (on.length < 6) return null;
  const runs = []; for (const f of on) { const r = runs.at(-1); if (r && f.t - r.b < .16) { r.b = f.t; r.n++; } else runs.push({ a: f.t, b: f.t, n: 1 }); }
  const real = runs.filter(r => r.n > 2); if (!real.length) return null; // sin clics sueltos
  const a = real[0].a, b = real.at(-1).b, len = Math.max(.15, b - a); if (len < .25) return null;
  const inside = on.filter(f => f.t >= a && f.t <= b); let pause = 0; for (let i = 1; i < real.length; i++) pause = Math.max(pause, real[i].a - real[i - 1].b);
  let v = inside.filter(f => f.hz); const mid = q(v.map(f => f.hz), .5), st = f => 12 * Math.log2(f.hz / mid); v = v.filter(f => Math.abs(st(f)) < 15);
  const tail = v.slice(-Math.max(3, Math.ceil(v.length * .2))), rest = v.slice(0, -tail.length);
  return { len, rate: syl / len, pause, loud: q(inside.map(f => f.db), .85), punch: sd(inside.map(f => f.db)), breath: 1 - v.length / inside.length,
    melody: v.length > 5 ? sd(v.map(st)) : null, end: rest.length > 3 ? mean(tail.map(st)) - mean(rest.map(st)) : null };
}

// face: [{t, b: gestos, yaw, pitch, roll}]
export function faceStats(face) {
  if (face.length < 5) return null;
  const top = f => q(face.map(x => f(x.b)), .82), two = (b, k) => ((b[k + 'Left'] ?? 0) + (b[k + 'Right'] ?? 0)) / 2;
  const f = { ceno: b => two(b, 'browDown'), cejas: b => Math.max(b.browInnerUp ?? 0, two(b, 'browOuterUp')), ojos: b => two(b, 'eyeWide'), entre: b => two(b, 'eyeSquint'), sonrisa: b => Math.max(b.mouthSmileLeft ?? 0, b.mouthSmileRight ?? 0), boca: b => b.jawOpen ?? 0 };
  const out = {}; for (const k in f) out[k] = top(f[k]);
  out.gesto = mean(['ceno', 'cejas', 'sonrisa', 'entre'].map(k => sd(face.map(x => f[k](x.b)))));
  let path = 0; for (let i = 1; i < face.length; i++) { const d = Math.hypot(face[i].yaw - face[i - 1].yaw, face[i].pitch - face[i - 1].pitch, face[i].roll - face[i - 1].roll); if (d > .5) path += d; } // menos de medio grado es temblor de la medición
  out.mov = path / Math.max(.3, face.at(-1).t - face[0].t); return out;
}
