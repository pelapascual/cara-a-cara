// La imagen del resultado y el link del desafío.
import { byId } from './gags.js';
const LINK = 'https://pelapascual.github.io/cara-a-cara/no-te-rias/';
export const seg = s => s.toFixed(1).replace('.', ',');
const q = new URLSearchParams(location.search), n = Number(q.get('reto'));
export const reto = n > 0 && n < 600 ? { s: n, gag: byId(q.get('con')), seed: Number(q.get('s')) >>> 0 } : null;
export const invitar = r => `${r.gano ? `Vi todas las pavadas y no me reí ni una vez (${seg(r.s)} segundos).` : `Aguanté ${seg(r.s)} segundos sin reírme. ${r.como === 'escape' ? 'Tuve que escaparme.' : `Perdí con ${r.gag.name}.`}`} ¿Cuánto aguantás vos? ${LINK}?reto=${r.s.toFixed(1)}&con=${r.gag.id}&s=${r.seed}`;

export async function placa(r, fotos, miniatura) {
  await Promise.allSettled([document.fonts.load('800 80px "Barlow Condensed"'), document.fonts.load('700 40px "Barlow Condensed"')]);
  const W = 1080, H = 1350, o = document.createElement('canvas'), g = o.getContext('2d'); o.width = W; o.height = H;
  g.fillStyle = '#ffcf1a'; g.fillRect(0, 0, W, H); g.fillStyle = '#17130a';
  for (const y of [0, H - 44]) { g.save(); g.beginPath(); g.rect(0, y, W, 44); g.clip(); for (let x = -60; x < W + 60; x += 88) { g.beginPath(); g.moveTo(x, y + 44); g.lineTo(x + 44, y); g.lineTo(x + 88, y); g.lineTo(x + 44, y + 44); g.fill(); } g.restore(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const t = (s, y, px, max = 980, color = '#17130a', w = 800) => { do g.font = `${w} ${px}px "Barlow Condensed", sans-serif`; while (g.measureText(s).width > max && (px -= 2) > 20); g.fillStyle = color; g.fillText(s, W / 2, y); };
  t('NO TE RÍAS', 122, 100); t(r.gano ? 'No me reí nunca' : 'Aguanté', 218, 54); t(`${seg(r.s)} s`, 366, 250, 980, '#d92b1f');
  const caja = (c, x, y, w, giro) => { g.save(); g.translate(x + w / 2, y + w / 2); g.rotate(giro); g.fillStyle = '#17130a'; g.fillRect(-w / 2 - 10, -w / 2 - 10, w + 20, w + 20); const k = Math.min(c.width, c.height); g.drawImage(c, (c.width - k) / 2, (c.height - k) / 2, k, k, -w / 2, -w / 2, w, w); g.restore(); };
  if (fotos?.length) { const w = 300, p = (W - fotos.length * (w + 28) + 28) / 2; fotos.forEach((c, i) => caja(c, p + i * (w + 28), 560, w, [-.04, .02, .05][i])); } else caja(miniatura, 325, 500, 430, -.03);
  t(r.gano ? 'Cara de piedra certificada' : r.como === 'escape' ? 'Tuve que mirar para otro lado' : `Me liquidó ${r.gag.name}`, 1010, 60); t('¿Cuánto aguantás vos?', 1100, 76, 980, '#d92b1f');
  t(LINK.replace('https://', '').replace(/\/$/, ''), 1190, 40, 980, '#17130a', 700); t('BY PELA PASCUAL', 1256, 38);
  const blob = await new Promise(ok => o.toBlob(ok, 'image/jpeg', .9)); return new File([blob], 'no-te-rias.jpg', { type: 'image/jpeg' });
}
