// Las imágenes para mandar por WhatsApp: el culpable de una ronda y el prontuario del grupo.
const LINK = 'https://pelapascual.github.io/cara-a-cara/quien-es-mas/', SHORT = LINK.replace('https://', '').replace(/\/$/, '');
export const inviteOne = crime => `Culpable de ${crime}. Lo eligió el azar, sin una sola prueba. Jueguen con su foto: ${LINK}`;
export const inviteAll = `Salió el prontuario del grupo. Lo decidió el azar, no se aceptan quejas. Armen el suyo: ${LINK}`;
const BLUE = '#1f35d6', RED = '#ff2e3e', INK = '#11152e', T = 'Anton, Impact, sans-serif', B = 'Archivo, sans-serif', W = 1080;

// Recorte cuadrado alrededor de una cara, sin salirse de la foto.
export function mug(photo, f, size = 420) {
  const s = Math.min(f.r * 3.3, photo.width, photo.height), c = document.createElement('canvas'); c.width = c.height = size;
  const x = Math.max(0, Math.min(photo.width - s, f.x - s / 2)), y = Math.max(0, Math.min(photo.height - s, f.y - s / 2));
  c.getContext('2d').drawImage(photo, x, y, s, s, 0, 0, size, size); return c;
}
function wrap(g, text, max) {
  const lines = ['']; for (const w of text.split(/\s+/)) { const t = (lines.at(-1) + ' ' + w).trim(); if (g.measureText(t).width <= max || !lines.at(-1)) lines[lines.length - 1] = t; else lines.push(w); } return lines;
}
function fit(g, text, max, most, px, font) { let l; do { g.font = `${px}px ${font}`; l = wrap(g, text, max); } while ((l.length > most || l.some(t => g.measureText(t).width > max)) && (px -= 3) > 24); return { l, px }; }
async function start(H) {
  await Promise.allSettled([`80px Anton`, `500 40px Archivo`, `800 40px Archivo`].map(f => document.fonts.load(f)));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = BLUE; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; return [c, g];
}
const put = (g, t, x, y, font, color) => { g.font = font; g.fillStyle = color; g.fillText(t, x, y); };
function foot(g, H) {
  put(g, 'Lo eligió el azar. Pruebas: ninguna.', W / 2, H - 158, `500 34px ${B}`, '#fff');
  put(g, SHORT, W / 2, H - 106, `800 36px ${B}`, '#fff');
  put(g, 'BY PELA PASCUAL', W / 2, H - 48, `34px ${T}`, '#fff');
}
async function file(c, name) { const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)); return new File([b], name, { type: 'image/jpeg' }); }

export async function onePoster(photo, r) {
  const H = 1500, [c, g] = await start(H);
  put(g, '¿Quién es más…?', W / 2, 70, `64px ${T}`, '#fff');
  g.fillStyle = '#dfe6f5'; g.fillRect(0, 130, W, 760); g.fillStyle = '#9fb0d8'; for (let i = 0; i < 7; i++) g.fillRect(0, 170 + i * 110, W, i % 2 ? 4 : 9);
  g.fillStyle = '#fff'; g.fillRect(200, 170, 680, 690); g.drawImage(mug(photo, r.face, 640), 220, 190, 640, 640);
  g.fillStyle = INK; g.fillRect(90, 850, 900, 420); g.fillStyle = '#fff'; g.fillRect(100, 860, 880, 400);
  const { l, px } = fit(g, 'Culpable de ' + r.crime, 800, 3, 84, T), lh = px * 1.24, y0 = 1025 - (l.length - 1) * lh / 2;
  l.forEach((t, i) => put(g, t, W / 2, y0 + i * lh, `${px}px ${T}`, INK));
  const p = fit(g, 'Condena: ' + r.penalties.join(' '), 800, 2, 36, '500 1px'.replace('500 1px', B));
  p.l.forEach((t, i) => put(g, t, W / 2, 1200 + (i - (p.l.length - 1) / 2) * 42, `${p.px}px ${B}`, INK));
  stamp(g, 780, 260, 'CULPABLE', 104); foot(g, H); return file(c, 'culpable.jpg');
}
function stamp(g, x, y, t, px) {
  g.save(); g.translate(x, y); g.rotate(-.16); g.font = `${px}px ${T}`; const w = g.measureText(t).width + 56;
  g.fillStyle = RED; g.fillRect(-w / 2, -px * .72, w, px * 1.44); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(-w / 2 + 11, -px * .72 + 11, w - 22, px * 1.44 - 22); g.fillStyle = '#fff'; g.fillText(t, 0, 4); g.restore();
}
// Agrupa los cargos por persona, primero quien más tiene.
export function records(rounds) { const m = new Map(); for (const r of rounds) m.set(r.face, [...(m.get(r.face) ?? []), r.crime]); return [...m].map(([face, crimes]) => ({ face, crimes })).sort((a, b) => b.crimes.length - a.crimes.length); }

export async function groupPoster(photo, rounds) {
  const people = records(rounds), g0 = document.createElement('canvas').getContext('2d');
  await Promise.allSettled([document.fonts.load('80px Anton'), document.fonts.load('500 38px Archivo')]);
  g0.font = `500 38px ${B}`; const S = 220, gap = 22;
  for (const p of people) { p.lines = p.crimes.flatMap(t => { const l = wrap(g0, t[0].toUpperCase() + t.slice(1) + '.', 680); return l.map((s, i) => ({ s, first: !i })); }); p.h = Math.max(S + 40, 116 + p.lines.reduce((a, q) => a + (q.first ? 54 : 46), 0)); }
  const k = Math.min(1000 / photo.width, 640 / photo.height), pw = photo.width * k, ph = photo.height * k, top = 236;
  const H = Math.round(top + ph + 50 + people.reduce((a, p) => a + p.h + gap, 0) + 210), [c, g] = await start(H);
  put(g, '¿Quién es más…?', W / 2, 62, `50px ${T}`, '#fff'); put(g, 'Prontuario del grupo', W / 2, 156, `100px ${T}`, '#fff');
  g.fillStyle = '#fff'; g.fillRect((W - pw) / 2 - 12, top - 12, pw + 24, ph + 24); g.drawImage(photo, (W - pw) / 2, top, pw, ph);
  let y = top + ph + 50;
  for (const p of people) {
    g.fillStyle = '#fff'; g.fillRect(40, y, 1000, p.h); g.drawImage(mug(photo, p.face, S), 60, y + 20, S, S);
    g.textAlign = 'left'; const n = p.crimes.length; put(g, n > 1 ? `Culpable de ${n} cargos` : 'Culpable de un cargo', 312, y + 54, `48px ${T}`, '#d3122a');
    let ty = y + 74; for (const q of p.lines) { ty += q.first ? 54 : 46; put(g, q.s, 312, ty - 10, `500 38px ${B}`, INK); }
    g.textAlign = 'center'; y += p.h + gap;
  }
  foot(g, H); return file(c, 'prontuario.jpg');
}
