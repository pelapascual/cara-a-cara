// Música y efectos hechos con osciladores: no hay ningún audio de terceros.
const N = s => 440 * 2 ** ((s - 69) / 12); // nota MIDI a Hz
let noiseBuf;
function noise(ctx) { if (noiseBuf?.sampleRate === ctx.sampleRate) return noiseBuf; const b = noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
function tone(ctx, out, f, t, dur, vol = .1, type = 'triangle', to = f, soft = .01) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + soft); g.gain.setValueAtTime(vol, Math.max(t + soft, t + dur * .4)); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02);
}
function hiss(ctx, out, t, dur, vol, freq, Q = 1, type = 'bandpass') {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise(ctx); s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = Q;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.01, dur / 4)); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur + .02);
}
const every = (step, end, fn) => { for (let i = 0; i * step < end; i++) fn(i * step, i); };
const SCORE = {
  villano: (T, H, L) => { every(.12, L, t => T(N(38), t, .1, .1, 'sawtooth')); every(2, L, (t, i) => { for (const n of [50, 53, 56]) T(N(n - i % 2), t, 1.9, .05, 'sawtooth', undefined, .5); }); },
  galan: (T, H, L) => every(.3, L, (t, i) => { const ch = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]][(i >> 3) % 4]; T(N(ch[[0, 1, 2, 3, 2, 1, 2, 1][i % 8]]), t, .9, .11, 'triangle'); if (i % 8 === 0) T(N(ch[3] + 12), t, 2.2, .035, 'sine', undefined, .6); }),
  relator: (T, H, L) => { H(0, L, .22, 700, .6); H(0, L, .12, 1300, .8); every(.25, L, (t, i) => { if ([0, 2, 4, 5, 6].includes(i % 8)) { H(t, .1, .35, 160, 2); T(95, t, .12, .22, 'sine', 55); } }); },
  fantasma: (T, H, L) => { every(1.6, L, (t, i) => T(N([76, 72, 79, 71][i % 4]), t, 1.6, .06, 'sine', N([72, 79, 71, 76][i % 4]), .3)); every(3, L, t => T(N(40), t, 3, .12, 'triangle', N(39), .8)); H(0, L, .1, 420, 3); },
  politico: (T, H, L) => { every(.25, L, (t, i) => { if (i % 4 !== 3) H(t, .08, .16, 1900, .8); if (i % 4 === 0) T(80, t, .16, .22, 'sine', 50); }); every(.5, L, (t, i) => T(N([60, 60, 67, 67, 72, 67, 64, 67][i % 8]), t, .4, .07, 'square')); },
  diva: (T, H, L) => { every(2, L, (t, i) => { for (const n of [[57, 60, 64], [50, 53, 57], [52, 56, 59], [57, 60, 64]][i % 4]) T(N(n), t, 2, .05, 'sawtooth', undefined, .4); }); every(.5, L, (t, i) => T(N([76, 74, 72, 71, 69, 71, 72, 74][i % 8]), t, .55, .07, 'triangle', undefined, .08)); },
  robot: (T, H, L) => every(.2, L, (t, i) => { T(N([36, 36, 48, 36, 39, 36, 46, 43][i % 8]), t, .14, .09, 'square'); if (i % 5 === 0) T(N(84 + i % 7), t, .06, .04, 'square'); }),
  abuela: (T, H, L) => every(.22, L, (t, i) => { const n = [60, 0, 64, 61, 0, 65, 62, 0, 66, 67, 66, 64, 62, 61, 60, 0][i % 16]; if (n) T(N(n), t, .12, .13, 'triangle'); }),
  detective: (T, H, L) => { every(.45, L, (t, i) => { T(N([38, 41, 43, 44, 45, 44, 43, 41][i % 8]), t, .42, .2, 'triangle'); H(t + (i % 2 ? .3 : 0), .07, .05, 6000, .6); }); every(3.6, L, t => { T(N(69), t + .4, 1.2, .045, 'sawtooth', N(68), .15); T(N(65), t + 1.7, 1.4, .045, 'sawtooth', N(62), .15); }); },
  vendedor: (T, H, L) => every(.17, L, (t, i) => { T(N([48, 60, 55, 60, 53, 60, 55, 59][i % 8]), t, .14, .1, 'square'); if (i % 2) H(t, .04, .1, 7000, .7); if (i % 4 === 0) T(N([72, 76, 79, 84][(i >> 2) % 4]), t, .3, .07, 'triangle'); }),
};
export function music(ctx, id, out, seconds = 12) {
  const g = ctx.createGain(), at = ctx.currentTime + .03; g.gain.value = .24; g.connect(out);
  SCORE[id]((f, t, d, v, ty, to, s) => tone(ctx, g, f, at + t, d, v, ty, to, s), (t, d, v, f, q) => hiss(ctx, g, at + t, d, v, f, q), seconds);
  return () => { const n = ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setValueAtTime(.24, n); g.gain.linearRampToValueAtTime(0, n + .25); setTimeout(() => g.disconnect(), 400); };
}
export function clap(ctx, out) { const t = ctx.currentTime; hiss(ctx, out, t, .06, 1, 1800, .5); tone(ctx, out, 320, t, .05, .4, 'square', 120); }
export function verdict(ctx, out, stars) {
  const t = ctx.currentTime + .02; every(.16, 1.3, x => tone(ctx, out, 90, t + x, .1, .2, 'triangle', 60));
  const e = t + 1.35;
  if (stars >= 3) { for (const n of [60, 64, 67, 72]) tone(ctx, out, N(n), e, 1.1, .07, 'sawtooth', undefined, .02); for (let i = 0; i < stars * 45; i++) hiss(ctx, out, e + .1 + Math.random() ** 1.3 * 2, .02, .12 + Math.random() * .16, 900 + Math.random() * 1500, 1.2); }
  else [[58, 0, .3], [57, .32, .3], [56, .64, .3], [55, .96, 1]].forEach(([n, x, d]) => tone(ctx, out, N(n), e + x, d, .11, 'sawtooth', N(n - (d > .5 ? 1.2 : .2)), .03));
}
