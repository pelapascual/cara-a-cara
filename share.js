// Arma la imagen del resultado y la invitación para compartir.
import { drawFace } from './faces.js';

const URL_JUEGO = 'https://pelapascual.github.io/cara-a-cara/';
export const invite = avg => `Saqué ${avg} de 100 imitando caras en Cara a cara. ¿Me ganás? ${URL_JUEGO}?reto=${avg}`;
// Puntaje a superar, si entraste desde la invitación de alguien.
export const challenge = (() => { const v = new URLSearchParams(location.search).get('reto'); return /^\d{1,3}$/.test(v ?? '') && +v <= 100 ? +v : null; })();

async function faceImage(face, size) {
  if (face.img) { const img = new Image(); img.src = face.img; await img.decode(); return img; }
  const svg = drawFace(face.p, face.who).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" `);
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode(); return img;
}

export async function resultImage(rounds, avg, verdict) {
  const title = '"Lilita One", sans-serif', body = 'Rubik, sans-serif';
  await Promise.allSettled([document.fonts.load('80px "Lilita One"'), document.fonts.load('500 40px Rubik'), document.fonts.load('700 28px Rubik')]);
  const W = 1080, S = 208, gap = 12, strip = rounds.length * (S + gap) + 36, H = 604 + strip, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H;
  const text = (t, y, font, color, x = W / 2) => { g.font = font; g.fillStyle = color; g.fillText(t, x, y); };
  g.fillStyle = '#e8323c'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
  text('Cara a cara', 78, `64px ${title}`, '#fff4e0');
  g.font = `136px ${title}`; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#241018'; g.strokeText(`${avg} de 100`, W / 2, 196);
  text(`${avg} de 100`, 196, `136px ${title}`, '#ffc928');
  text(verdict, 308, `52px ${title}`, '#fff4e0');
  const x = 210, y0 = 366;
  g.fillStyle = '#b81d2c'; g.fillRect(x - 24, y0 + 18, 708, strip);
  g.fillStyle = '#fff4e0'; g.fillRect(x - 24, y0, 708, strip);
  for (const [i, r] of rounds.entries()) {
    const y = y0 + 24 + i * (S + gap), p = r.canvas, s = Math.min(p.width, p.height);
    g.drawImage(await faceImage(r.face, S), x, y, S, S);
    g.drawImage(p, (p.width - s) / 2, (p.height - s) / 2, s, s, x + S + gap, y, S, S);
    text(r.score, y + S / 2, `96px ${title}`, '#241018', x + 2 * S + gap + 122);
  }
  text('¿Me ganás?', H - 176, `68px ${title}`, '#ffc928');
  text('pelapascual.github.io/cara-a-cara', H - 108, `500 38px ${body}`, '#fff4e0');
  text('BY PELA PASCUAL', H - 62, `700 28px ${body}`, '#fff4e0');
  if (rounds.some(r => r.face.by)) text('Fotos con licencia CC BY 2.0. Autores en la página del juego.', H - 24, `400 24px ${body}`, '#fff4e0');
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9));
  return new File([blob], 'cara-a-cara.jpg', { type: 'image/jpeg' });
}
