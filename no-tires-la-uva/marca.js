// La marca que aparece en los carteles, el inicio y la imagen. Cuando haya archivo de logo, poner acá su nombre (por ejemplo 'logo.png').
export const NOMBRE = 'Agromaq Virdó', LOGO = null;
let img = null; if (LOGO) { const i = new Image(); i.src = LOGO; i.decode().then(() => { img = i; }, () => {}); }
// Placa blanca con el logo, sin deformarlo ni recolorearlo; sin archivo, el nombre en letra común. Coordenadas en píxeles.
export function placa(g, x, y, w, h) {
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x, y, w, h, h * .12); g.fill(); const m = h * .16;
  if (img) { const e = Math.min((w - 2 * m) / img.naturalWidth, (h - 2 * m) / img.naturalHeight), a = img.naturalWidth * e, b = img.naturalHeight * e; g.drawImage(img, x + (w - a) / 2, y + (h - b) / 2, a, b); return; }
  g.fillStyle = '#2b1524'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 100px Archivo, sans-serif'; const px = Math.min(h * .5, 100 * (w - 2 * m) / g.measureText(NOMBRE).width); g.font = `700 ${px}px Archivo, sans-serif`; g.fillText(NOMBRE, x + w / 2, y + h * .53);
}
