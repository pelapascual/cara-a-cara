// El afiche para compartir y la invitación.
import { CAST } from './characters.js';
import { portrait } from './draw.js';
const LINK = 'https://pelapascual.github.io/cara-a-cara/doble-de-cine/';
export const invite = c => `Me saqué una foto y me convirtió en ${c.name}. ¿Vos quién sos? ${LINK}?salio=${c.id}`;
export const friend = CAST.find(c => c.id === new URLSearchParams(location.search).get('salio')) ?? null;

export async function poster(pts, c, skin, photo) {
  await Promise.allSettled([document.fonts.load('80px "Bowlby One"'), document.fonts.load('700 40px Figtree')]);
  const W = 1080, H = 1620, o = document.createElement('canvas'), g = o.getContext('2d'); o.width = W; o.height = H;
  g.fillStyle = '#0b5d5b'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ff6a4d'; g.fillRect(90, 130, 900, 1140);
  g.fillStyle = '#ffe08a'; const bulb = (x, y) => { g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); };
  for (let i = 0; i <= 20; i++) { bulb(110 + i * 43, 150); bulb(110 + i * 43, 1250); } for (let i = 1; i < 25; i++) { bulb(110, 150 + i * 44); bulb(970, 150 + i * 44); }
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(portrait(pts, c, { skin }).replace('<svg ', '<svg width="820" height="1039" ')); await img.decode();
  g.drawImage(img, 130, 170, 820, 1060);
  if (photo) { g.save(); g.translate(840, 1060); g.rotate(.07); g.fillStyle = '#fff2d8'; g.fillRect(-140, -165, 280, 330); g.drawImage(photo, photo.width * .1, photo.height * .2, photo.width * .8, photo.width * .8, -122, -147, 244, 244); g.restore(); }
  const fit = (t, y, px, max, font, color) => { do g.font = `${px}px ${font}`; while (g.measureText(t).width > max && (px -= 2) > 20); g.fillStyle = color; g.fillText(t, W / 2, y); };
  fit('Doble de cine', 68, 46, 900, '"Bowlby One", sans-serif', '#fff2d8');
  fit(c.name, 1358, 88, 960, '"Bowlby One", sans-serif', '#ffe08a');
  fit('¿Y vos quién sos?', 1458, 46, 900, '"Bowlby One", sans-serif', '#fff2d8');
  fit(LINK.replace('https://', '').replace(/\/$/, ''), 1526, 36, 980, 'Figtree, sans-serif', '#fff2d8');
  fit('BY PELA PASCUAL', 1582, 28, 900, '"Bowlby One", sans-serif', '#ffe08a');
  const blob = await new Promise(ok => o.toBlob(ok, 'image/jpeg', .9));
  return new File([blob], 'doble-de-cine.jpg', { type: 'image/jpeg' });
}
