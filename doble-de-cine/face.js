// De los 478 puntos de MediaPipe a dos cosas: la cara centrada en un cuadro fijo (para dibujar) y sus rasgos (para comparar).
export const W = 600, H = 760, FACE = 236, CX = 300, CY = 400; // cuadro del retrato
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mean = (...p) => p[0].map((_, i) => p.reduce((s, q) => s + q[i], 0) / p.length);

export function analyze(res, w, h) {
  const raw = res.faceLandmarks?.[0], shapes = res.faceBlendshapes?.[0]?.categories, m = res.facialTransformationMatrixes?.[0]?.data;
  if (!raw || !shapes || !m) return null;
  const p = raw.map(q => [q.x * w, q.y * h, q.z * w]);
  // cuadro: se endereza la cabeza, el ancho de cara queda fijo y el centro va siempre al mismo lugar
  const l = p[234], r = p[454], ang = Math.atan2(r[1] - l[1], r[0] - l[0]), k = FACE / Math.max(1, dist(l, r)), c = Math.cos(ang), s = Math.sin(ang);
  const mid = mean(p[10], p[152]), to = ([x, y]) => { const dx = x - mid[0], dy = y - mid[1]; return [CX + k * (c * dx + s * dy), CY + k * (c * dy - s * dx)]; };
  const pts = p.map(to);
  // rasgos: se deshace el giro de la cabeza para medir como si estuviera de frente
  const u = p.map(([x, y, z]) => { const v = [x, -y, -z]; return [0, 1, 2].map(i => (m[i * 4] * v[0] + m[i * 4 + 1] * v[1] + m[i * 4 + 2] * v[2]) * (i === 1 ? -1 : 1)); });
  const F = dist(u[234], u[454]), d = (a, b) => dist(u[a], u[b]) / F, b = {}; for (const q of shapes) b[q.categoryName] = q.score;
  const eye = (u[33][1] + u[133][1] + u[362][1] + u[263][1]) / 4;
  const feats = {
    largo: d(10, 152), mandibula: d(172, 397), menton: d(149, 378), mentonLargo: d(17, 152), nariz: d(168, 2), boca: d(61, 291), separados: d(133, 362),
    cejasAlt: (eye - (u[105][1] + u[334][1]) / 2) / F, cejasIncl: ((u[107][1] - u[70][1]) + (u[336][1] - u[300][1])) / 2 / F,
    sonrisa: (b.mouthSmileLeft + b.mouthSmileRight) / 2, abierta: b.jawOpen, asombro: (b.eyeWideLeft + b.eyeWideRight) / 2 + b.browInnerUp / 2, cenio: (b.browDownLeft + b.browDownRight) / 2,
  };
  const yaw = Math.atan2(m[8], m[10]) * 57.3, pitch = Math.asin(Math.max(-1, Math.min(1, -m[9]))) * 57.3;
  return { pts, feats, yaw, pitch, frame: { mid, k, ang }, big: dist(l, r) / Math.min(w, h) };
}
// Copia la foto al cuadro, enderezada.
export function crop(src, frame, scale = 1.5) {
  const c = document.createElement('canvas'); c.width = W * scale; c.height = H * scale;
  const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#0b3b3a'; g.fillRect(0, 0, c.width, c.height);
  g.scale(scale, scale); g.translate(CX, CY); g.scale(frame.k, frame.k); g.rotate(-frame.ang); g.translate(-frame.mid[0], -frame.mid[1]); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0); return c;
}
