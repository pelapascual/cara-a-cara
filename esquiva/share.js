// La imagen del resultado y la invitación. El link ?reto=230 muestra el puntaje a superar.
import { text } from './world.js';
const LINK = 'https://pelapascual.github.io/cara-a-cara/esquiva/';
export const invite = n => `Hice ${n} puntos en Esquivá con la cara. ¿Me ganás? ${LINK}?reto=${n}`;
export const challenge = (() => { const v = new URLSearchParams(location.search).get('reto'); return /^\d{1,5}$/.test(v ?? '') && +v > 0 ? +v : null; })();
export async function resultImage(score, title, eaten, dodged, shots) {
  await Promise.allSettled([document.fonts.load('80px Chango')]);
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1350;
  g.fillStyle = '#2c74a8'; g.fillRect(0, 0, 1080, 1350); for (let x = 0; x < 1080; x += 36) { g.fillStyle = '#ffffff12'; g.fillRect(x, 0, 11, 1350); g.fillStyle = '#00000014'; g.fillRect(x + 20, 0, 11, 1350); }
  const fit = (t, y, px, color, line) => { g.font = `${px}px Chango, "Arial Black", sans-serif`; text(g, t, 540, y, px * Math.min(1, 980 / g.measureText(t).width), color, line); };
  fit('Esquivá con la cara', 78, 62, '#fff'); fit(`${score} puntos`, 200, 142, '#ffd23f', .18); fit(title, 322, 56, '#8ff0b0');
  const spots = shots.length === 1 ? [[540, 675, 560, -.04]] : shots.length === 2 ? [[290, 640, 460, -.07], [785, 720, 460, .06]] : [[275, 580, 400, -.06], [805, 580, 400, .06], [540, 930, 330, -.02]];
  shots.slice(-3).forEach((s, i) => { const [x, y, z, a] = spots[i]; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#00000040'; g.fillRect(-z / 2 - 6, -z / 2 + 2, z + 28, z + 28); g.fillStyle = '#fff'; g.fillRect(-z / 2 - 16, -z / 2 - 16, z + 32, z + 32); g.drawImage(s, -z / 2, -z / 2, z, z); g.restore(); });
  if (!shots.length) { fit(`${eaten} empanadas`, 600, 96, '#fff'); fit(`${dodged} esquivadas`, 760, 96, '#fff'); }
  fit('¿Me ganás?', 1158, 76, '#ffd23f'); fit('pelapascual.github.io/cara-a-cara/esquiva', 1236, 34, '#fff', 0); fit('BY PELA PASCUAL', 1300, 32, '#fff', 0);
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)); return new File([blob], 'esquiva-con-la-cara.jpg', { type: 'image/jpeg' });
}
