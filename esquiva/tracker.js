// Lee la cámara: dónde está la cara, si la boca está abierta y el recorte para dibujarla.
import { detector } from './detector.js';
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const frame = document.createElement('canvas'), g = frame.getContext('2d', { willReadFrequently: true });
let stream, det, lastFrame = -1, cost = 0, free = 0, base = null, open = false;
export const video = document.createElement('video'); video.playsInline = true; video.muted = true;
export let face = null, seen = 0;

export async function startCamera() {
  if (stream?.getVideoTracks()[0].readyState === 'live') { await video.play(); return; }
  if (!navigator.mediaDevices?.getUserMedia) throw Error('sin cámara');
  stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } } });
  video.srcObject = stream; await video.play();
}
export async function startDetector() { det = await detector(); }
export function stopCamera() { stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; face = null; base = null; lastFrame = -1; }
export const center = () => { if (face) base = { x: face.nx, y: face.ny }; };

// Mira el cuadro nuevo, si hay. Devuelve si encontró algo para actualizar.
export function look(now) {
  if (!det || !video.videoWidth || video.currentTime === lastFrame || now < free) return false;
  lastFrame = video.currentTime;
  const k = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight)), w = Math.round(video.videoWidth * k), h = Math.round(video.videoHeight * k);
  if (frame.width !== w || frame.height !== h) { frame.width = w; frame.height = h; base = null; }
  g.drawImage(video, 0, 0, w, h);
  const t0 = performance.now(), res = det.detectForVideo(frame, t0); cost += (performance.now() - t0 - cost) * .2; free = performance.now() + cost * .4; // deja aire para dibujar
  const m = res.faceLandmarks[0]; if (!m) return false;
  const p = i => [m[i].x * w, m[i].y * h], dist = (a, b) => Math.hypot(p(a)[0] - p(b)[0], p(a)[1] - p(b)[1]);
  const pts = OVAL.map(p), xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), tall = dist(10, 152);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, fw = Math.max(dist(234, 454), tall * .72);
  const gap = dist(13, 14) / tall; open = gap > (open ? .07 : .085);
  const [nx, ny] = p(1), [ax, ay] = p(13), [bx, by] = p(14);
  face = { frame, cx, cy, fw, tall, nx, ny, open, gap, pts, mx: (ax + bx) / 2, my: (ay + by) / 2 };
  seen = now; base ??= { x: nx, y: ny }; return true;
}
// Cuánto se movió la cabeza desde el centro, de -1 a 1. Se mide en anchos de cara: da igual estar cerca o lejos.
export function lean() {
  if (!face || !base) return { x: 0, y: 0 }; const c = v => Math.max(-1, Math.min(1, v));
  return { x: c(-(face.nx - base.x) / face.fw / .6), y: c((face.ny - base.y) / face.fw / .5) };
}
