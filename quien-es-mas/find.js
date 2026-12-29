// Busca todas las caras de una foto grupal. El detector solo ve bien caras grandes, así que además de la foto entera mira pedazos.
import { detector } from './detector.js';
export async function findFaces(photo, step) {
  const det = await detector(), W = photo.width, H = photo.height, S = Math.min(W, H), out = [];
  const tiles = [[0, 0, W, H]];
  for (const size of [S, S * .6, S * .38]) {
    const nx = Math.ceil((W - size) / (size * .7)) + 1, ny = Math.ceil((H - size) / (size * .7)) + 1;
    if (size === S && nx * ny === 1) continue;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) tiles.push([nx > 1 ? (W - size) * i / (nx - 1) : 0, ny > 1 ? (H - size) * j / (ny - 1) : 0, size, size]);
  }
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  for (const [n, [x, y, w, h]] of tiles.entries()) {
    const k = Math.min(1.5, 640 / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k);
    g.drawImage(photo, x, y, w, h, 0, 0, c.width, c.height);
    for (const pts of det.detect(c).faceLandmarks) {
      const xs = pts.map(p => p.x), ys = pts.map(p => p.y), a = Math.min(...xs), b = Math.max(...xs), t = Math.min(...ys), d = Math.max(...ys);
      // una cara cortada por el borde del pedazo la encuentra entera el pedazo de al lado
      if ((a < .01 && x > 1) || (b > .99 && x + w < W - 1) || (t < .01 && y > 1) || (d > .99 && y + h < H - 1)) continue;
      const f = { x: x + (a + b) / 2 * w, y: y + (t + d) / 2 * h, r: Math.max((b - a) * w, (d - t) * h) * .62 };
      if (f.r > 9 && !out.some(o => Math.hypot(o.x - f.x, o.y - f.y) < Math.max(o.r, f.r) * .7)) out.push(f);
    }
    step?.((n + 1) / tiles.length); await new Promise(r => setTimeout(r)); // deja respirar a la pantalla
  }
  return out;
}
