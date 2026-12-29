// Lo que el juego mira de tu cara: sonrisa, ojos cerrados, si estás de frente, y los puntos para deformarla.
export function leer(res) {
  const p = res.faceLandmarks?.[0], sh = res.faceBlendshapes?.[0]?.categories, m = res.facialTransformationMatrixes?.[0]?.data; if (!p || !sh || !m) return null;
  const b = {}; for (const q of sh) b[q.categoryName] = q.score; const yaw = Math.atan2(m[8], m[10]) * 57.3;
  return { p, sonrisa: (b.mouthSmileLeft + b.mouthSmileRight) / 2, ojos: Math.min(b.eyeBlinkLeft, b.eyeBlinkRight), aprieta: (b.mouthPressLeft + b.mouthPressRight) / 2 + b.mouthRollLower, yaw };
}
export const mediana = a => [...a].sort((x, y) => x - y)[a.length >> 1];
// Cuánto falta para reírte: 0 es tu cara seria, 1 es eliminado.
export const riesgo = (c, base) => Math.max(0, (c.sonrisa - base.sonrisa) / .34);
export const dormido = (c, base) => c.ojos > Math.min(.8, base.ojos + .35);
export const RISUENO = .4; // si tu cara "seria" pasa de esto, todavía te estás riendo

// Recorte cuadrado de la cámara, espejado y centrado en tu cara. vw, vh = tamaño del video.
export function cuadro(p, vw, vh) {
  const x = i => p[i].x * vw, y = i => p[i].y * vh, w = Math.hypot(x(454) - x(234), y(454) - y(234));
  const lado = Math.min(w * 2.1, vw, vh), dentro = (v, max) => Math.max(lado / 2, Math.min(max - lado / 2, v));
  return { cx: dentro((x(234) + x(454)) / 2, vw), cy: dentro((y(10) + y(152)) / 2, vh), lado };
}
export function puntos(p, q, vw, vh) {
  const at = i => [.5 - (p[i].x * vw - q.cx) / q.lado, .5 + (p[i].y * vh - q.cy) / q.lado], med = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = at(234), r = at(454);
  return { ancho: Math.hypot(l[0] - r[0], l[1] - r[1]), nariz: at(4), boca: med(at(13), at(14)), menton: at(152), ojoI: med(at(33), at(133)), ojoD: med(at(362), at(263)), centro: med(at(10), at(152)) };
}
export function copiar(video, q, c) {
  const g = c.getContext('2d'), n = c.width; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#17130a'; g.fillRect(0, 0, n, n);
  const k = n / q.lado; g.setTransform(-k, 0, 0, k, n / 2 + q.cx * k, n / 2 - q.cy * k); g.drawImage(video, 0, 0); return c;
}
