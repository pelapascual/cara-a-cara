// Todo lo que se ve en el video se dibuja acá, en un lienzo vertical de 720 x 1280.
import { PROPS, puppet } from './props.js';
export const W = 720, H = 1280, LINK = 'https://pelapascual.github.io/cara-a-cara/actua-la-frase/', BY = 'BY PELA PASCUAL';
const BIG = '"Dela Gothic One",sans-serif', TYPE = '"Courier Prime",monospace', INK = '#14110f', PAPER = '#fbf7ec';
export const fonts = () => Promise.allSettled([document.fonts.load('60px "Dela Gothic One"', '¿Á'), document.fonts.load('700 30px "Courier Prime"', '¿Á')]);

export function wrap(g, text, max) {
  const out = ['']; for (const w of text.split(' ')) { const t = (out.at(-1) + ' ' + w).trim(); if (out.at(-1) && g.measureText(t).width > max) out.push(w); else out[out.length - 1] = t; } return out;
}
function block(g, text, y, px, max, lines, font, fill, o = {}) { // achica hasta entrar en las líneas pedidas; y es el centro
  let ls; do { g.font = `${o.bold ? '700 ' : ''}${px}px ${font}`; ls = wrap(g, text, max); } while ((ls.length > lines || ls.some(l => g.measureText(l).width > max)) && (px -= 2) > 18);
  const lh = px * 1.2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  ls.forEach((l, i) => { const yy = y + (i - (ls.length - 1) / 2) * lh; if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = px * .2; g.strokeText(l, o.x ?? W / 2, yy); } g.fillStyle = fill; g.fillText(l, o.x ?? W / 2, yy); });
  return ls.length * lh;
}
export const quote = p => `«${p.replace(/\.$/, '')}»`;

/* cara: de los puntos de MediaPipe (0 a 1, sin espejar) a la pantalla espejada */
export function anchor(lm, vw, vh, open) {
  const k = Math.max(W / vw, H / vh), ox = (W - vw * k) / 2, oy = (H - vh * k) / 2, p = i => [W - (lm[i].x * vw * k + ox), lm[i].y * vh * k + oy];
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = mid(p(263), p(362)), R = mid(p(33), p(133)), c = mid(L, R), s = Math.hypot(p(234)[0] - p(454)[0], p(234)[1] - p(454)[1]) / 200;
  const ang = Math.atan2(R[1] - L[1], R[0] - L[0]), dy = i => (Math.cos(ang) * (p(i)[1] - c[1]) - Math.sin(ang) * (p(i)[0] - c[0])) / s;
  return { x: c[0], y: c[1], s, ang, m: (dy(13) + dy(14)) / 2, chin: dy(152), top: dy(10), open };
}
export const DOLL = { x: W / 2, y: 520, s: 1.75, ang: 0, m: 76, chin: 128, top: -84, open: 0 };

function scene(g, S) {
  const { role, a, t } = S, video = S.mode === 'verdict' && S.still || S.video; g.fillStyle = role.bg; g.fillRect(0, 0, W, H);
  if (video) { const k = Math.max(W / video.videoWidth, H / video.videoHeight), w = video.videoWidth * k, h = video.videoHeight * k; g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(video.el ?? video, (W - w) / 2, (H - h) / 2, w, h); g.restore(); }
  else { g.fillStyle = role.tint; g.globalAlpha = .55; g.beginPath(); g.moveTo(W / 2 - 60, -40); g.lineTo(W / 2 + 60, -40); g.lineTo(W + 60, H); g.lineTo(-60, H); g.fill(); g.globalAlpha = 1; }
  if (a) { g.save(); g.translate(a.x, a.y); g.rotate(a.ang); g.scale(a.s, a.s); g.lineCap = g.lineJoin = 'round'; if (!video) puppet(g, a, t); PROPS[role.id](g, a, t); g.restore(); }
  // tratamiento de color de cada género
  g.save(); if (role.id === 'detective') { g.globalCompositeOperation = 'saturation'; g.fillStyle = '#777'; g.fillRect(0, 0, W, H); } else { g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .5; g.fillStyle = role.tint; g.fillRect(0, 0, W, H); } g.restore();
  if (role.id === 'detective') { g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 46; i++) { const x = (i * 97.3) % (W + 80), y = (i * 211 + t * 1300) % (H + 100) - 60; g.moveTo(x, y); g.lineTo(x - 9, y + 46); } g.stroke(); }
  const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, role.bg); v.addColorStop(.17, role.bg + '00'); v.addColorStop(.62, role.bg + '00'); v.addColorStop(.88, role.bg); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
function captions(g, S) {
  block(g, S.role.name, 74, 46, W - 80, 1, BIG, S.role.hi);
  block(g, S.phrase, 1064, 62, W - 70, 3, BIG, '#fff', { stroke: INK });
  g.font = `700 25px ${TYPE}`; g.fillStyle = S.role.hi; g.fillText(BY, W / 2, 1226);
}
function stripes(g, x, y, w, h) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = PAPER; g.fillRect(x, y, w, h); g.fillStyle = INK; for (let i = -1; i < 9; i++) { const q = x + i * 100; g.beginPath(); g.moveTo(q, y + h); g.lineTo(q + 50, y + h); g.lineTo(q + 100, y); g.lineTo(q + 50, y); g.fill(); } g.restore(); }
function slate(g, S, k) { // claqueta; k va de 0 (abierta) a 1 (cerrada)
  const x = 60, y = 400, w = 600; g.save(); g.translate(x, y - 8); g.rotate(-.42 * (1 - k)); stripes(g, 0, -76, w, 76); g.restore();
  stripes(g, x, y, w, 70); g.fillStyle = INK; g.fillRect(x, y + 70, w, 400); g.strokeStyle = PAPER; g.lineWidth = 3; g.strokeRect(x + 20, y + 90, w - 40, 360);
  g.beginPath(); g.moveTo(x + 20, y + 360); g.lineTo(x + w - 20, y + 360); g.stroke();
  block(g, S.role.name, y + 160, 44, w - 90, 2, BIG, S.role.hi); block(g, quote(S.phrase), y + 285, 36, w - 100, 3, TYPE, PAPER, { bold: 1 }); block(g, `Toma ${S.take}`, y + 408, 38, w - 90, 1, TYPE, PAPER, { bold: 1 });
}
function star(g, x, y, r, fill) { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = fill; g.fill(); }
function result(g, S, sec) { // sec: segundos desde el corte
  const { role, r } = S, k = Math.min(1, sec / 1.35), n = Math.round(r.score * (1 - (1 - k) ** 2)), done = sec > 1.35;
  g.fillStyle = role.bg; g.globalAlpha = Math.min(.8, sec * 2.4); g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  block(g, role.name, 150, 54, W - 90, 2, BIG, role.hi); block(g, quote(S.phrase), 280, 38, W - 110, 3, TYPE, '#fff', { bold: 1 });
  const pop = done ? 1 + .22 * Math.max(0, 1 - (sec - 1.35) * 4) : 1; g.save(); g.translate(W / 2, 520); g.scale(pop, pop); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `250px ${BIG}`; g.fillStyle = '#fff'; g.fillText(n, 0, 0); g.restore();
  for (let i = 0; i < 5; i++) star(g, W / 2 + (i - 2) * 96, 715, 44, done && i < r.stars && sec > 1.35 + i * .1 ? role.hi : 'rgba(255,255,255,.2)');
  if (done) { block(g, r.title, 830, 50, W - 80, 1, BIG, role.hi); block(g, r.line, 925, 36, W - 100, 3, TYPE, '#fff', { bold: 1 }); }
  block(g, '¿Lo hacés mejor?', 1060, 48, W - 80, 1, BIG, '#fff'); block(g, LINK.replace('https://', '').replace(/\/$/, ''), 1130, 26, W - 40, 1, TYPE, '#fff', { bold: 1 });
  block(g, BY, 1212, 32, W - 80, 1, TYPE, role.hi, { bold: 1 });
}
export function draw(g, S) {
  scene(g, S);
  if (S.mode === 'verdict') return result(g, S, S.since);
  captions(g, S);
  if (S.mode === 'count') { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, H); block(g, String(Math.max(1, 3 - Math.floor(S.since / .75))), 560, 330, W, 1, BIG, '#fff', { stroke: INK }); }
  if (S.mode === 'clap') slate(g, S, Math.max(0, Math.min(1, (S.since - .55) / .09)));
  if (S.mode === 'act') { g.fillStyle = Math.floor(S.since * 2.5) % 2 ? '#ff2e2e' : '#7a1010'; g.beginPath(); g.arc(46, 140, 14, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, H - 12, W, 12); g.fillStyle = S.role.hi; g.fillRect(0, H - 12, W * Math.min(1, S.level), 12); }
}
