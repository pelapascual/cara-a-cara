// Convierte lo que detecta MediaPipe en los mismos valores con que se dibujan las caras, y los compara.
import { NEUTRAL } from './faces.js';

// Cuánto llega a dar cada gesto en una cara real bien exagerada.
const MAX = { smile: .8, frown: .4, open: .65, pucker: .85, side: .45, browIn: .75, browL: .7, browR: .7, browDown: .5,
  eyeL: .55, eyeR: .55, wide: .3, lookX: .6, lookY: .4, cross: .5, roll: 21, yaw: .42 };
const WEIGHT = { smile: 1, frown: .5, open: 1.1, pucker: 1, side: .9, browIn: .5, browL: .4, browR: .4, browDown: .7,
  eyeL: 1, eyeR: 1, wide: .3, lookX: .9, lookY: .7, cross: .9, roll: .9, yaw: .9 };
const SIGNED = new Set(['side', 'lookX', 'lookY', 'roll', 'yaw']);
export const KEYS = Object.keys(MAX);

// Medidas crudas, ya dadas vuelta como en un espejo.
export function measure(result, aspect) {
  const shapes = result.faceBlendshapes?.[0]?.categories, pts = result.faceLandmarks?.[0];
  if (!shapes || !pts) return null;
  const b = {}; for (const c of shapes) b[c.categoryName] = c.score;
  const avg = (x, y) => (b[x] + b[y]) / 2;
  const [r, l, nose, cr, cl] = [33, 263, 1, 234, 454].map(i => pts[i]);
  const mid = (cr.x + cl.x) / 2;
  return {
    smile: avg('mouthSmileLeft', 'mouthSmileRight'),
    frown: avg('mouthFrownLeft', 'mouthFrownRight') + .3 * b.mouthShrugLower,
    open: b.jawOpen, pucker: b.mouthPucker, side: b.mouthRight - b.mouthLeft,
    browIn: b.browInnerUp, browL: b.browOuterUpLeft, browR: b.browOuterUpRight, browDown: avg('browDownLeft', 'browDownRight'),
    eyeL: b.eyeBlinkLeft, eyeR: b.eyeBlinkRight, wide: avg('eyeWideLeft', 'eyeWideRight'),
    lookX: (b.eyeLookOutRight + b.eyeLookInLeft - b.eyeLookOutLeft - b.eyeLookInRight) / 2,
    lookY: avg('eyeLookDownLeft', 'eyeLookDownRight') - avg('eyeLookUpLeft', 'eyeLookUpRight'),
    cross: Math.min(b.eyeLookInLeft, b.eyeLookInRight),
    roll: -Math.atan2(l.y - r.y, (l.x - r.x) * aspect) * 180 / Math.PI,
    yaw: -(nose.x - mid) / Math.max(.01, Math.abs(cl.x - cr.x)),
  };
}

// base: tu cara seria. Así una ceja naturalmente baja no cuenta como enojo.
export function normalize(raw, base) {
  const p = {};
  for (const k of KEYS) {
    const m = MAX[k];
    const lim = SIGNED.has(k) ? .5 * m : .45 * m, z = base ? Math.max(-lim, Math.min(lim, base[k])) : SIGNED.has(k) ? 0 : .1 * m;
    const v = (raw[k] - z) / (m - (SIGNED.has(k) ? 0 : z));
    p[k] = Math.max(SIGNED.has(k) ? -1 : 0, Math.min(1, v));
  }
  if (p.eyeL > .6 && p.eyeR > .6) p.lookX = p.lookY = p.cross = 0;
  return p;
}

export function flip(p) {
  return { ...p, eyeL: p.eyeR, eyeR: p.eyeL, browL: p.browR, browR: p.browL, side: -p.side, lookX: -p.lookX, roll: -p.roll, yaw: -p.yaw };
}

function gaps(t, p) {
  const closed = t.eyeL > .5 || t.eyeR > .5, g = {};
  for (const k of KEYS) {
    const on = Math.abs(t[k]) > .15;
    let e = Math.abs(t[k] - p[k]), w = WEIGHT[k];
    if (!on) { // un gesto de más resta, pero menos, y los chiquitos se perdonan
      w *= .4; e = Math.max(0, e - (/look/.test(k) ? .6 : .25)); // mirar la pantalla no es mirar al costado
      if (t.smile > .5 && k === 'browDown') w *= .3; // al reírse el ceño baja solo
      if (closed && /look|cross|wide|brow/.test(k)) w = 0;
      if (Math.abs(t.lookX) + Math.abs(t.lookY) + t.cross > .3 && /look|cross|eye/.test(k)) w *= .3;
      if (Math.abs(t.yaw) > .3 && /look|side/.test(k)) w = 0;
    } else e = Math.max(0, e - .06);
    g[k] = w * e;
  }
  return g;
}
// Arma el gesto a imitar a partir de una foto con una cara. Da null si está demasiado seria.
export function targetFrom(raw) {
  const p = flip(normalize(raw, null)); // las fotos se muestran como son, no en espejo
  for (const k of KEYS) if (Math.abs(p[k]) < (/look|wide/.test(k) ? .55 : .3)) p[k] = 0;
  return sum(gaps(p, NEUTRAL)) < .45 ? null : p;
}
const sum = g => KEYS.reduce((a, k) => a + g[k], 0);

const HINTS = {
  smile: ['sonreír más', 'sonreír menos'], frown: ['bajar las puntas de la boca', 'aflojar la trompa triste'],
  open: ['abrir más la boca', 'cerrar un poco la boca'], pucker: ['juntar más los labios', 'aflojar los labios'],
  side: ['torcer más la boca', 'enderezar la boca'], browIn: ['levantar más las cejas', 'bajar las cejas'],
  browL: ['levantar más las cejas', 'bajar las cejas'], browR: ['levantar más las cejas', 'bajar las cejas'],
  browDown: ['fruncir más el ceño', 'aflojar el ceño'], eyeL: ['cerrar bien el ojo', 'abrir más los ojos'],
  eyeR: ['cerrar bien el ojo', 'abrir más los ojos'], wide: ['abrir más los ojos', 'relajar los ojos'],
  lookX: ['mirar más al costado', 'mirar al frente'], lookY: ['mirar más arriba', 'mirar al frente'],
  cross: ['ponerte más bizco', 'mirar al frente'], roll: ['inclinar más la cabeza', 'enderezar la cabeza'],
  yaw: ['girar más la cabeza', 'poner la cabeza de frente'],
};

// 0 = cara seria, 100 = igual. Vale también en espejo: guiñar el otro ojo no resta.
export function compare(target, p) {
  const zero = sum(gaps(target, NEUTRAL));
  let best = null;
  for (const t of [target, flip(target)]) {
    const g = gaps(t, p), s = Math.max(0, 1 - sum(g) / zero);
    if (!best || s > best.s) best = { s, g, t };
  }
  const worst = KEYS.reduce((a, k) => best.g[k] > best.g[a] ? k : a, KEYS[0]);
  const t = best.t[worst], v = p[worst], more = Math.abs(t) > .15 && (SIGNED.has(worst) ? v * Math.sign(t) < Math.abs(t) : v < t);
  let hint = HINTS[worst][more ? 0 : 1];
  if (worst === 'eyeL' && more && best.t.eyeR > .5) hint = 'cerrar bien los ojos';
  if (worst === 'eyeR' && more && best.t.eyeL > .5) hint = 'cerrar bien los ojos';
  return { score: Math.round(100 * Math.pow(Math.min(1, Math.max(0, (best.s - .08) / .82)), .8)), hint: best.g[worst] / zero > .04 ? hint : '' };
}
