// Compara los rasgos medidos con el perfil de cada personaje. Solo geometría de la cara y gesto: nada de género, edad ni origen.
import { CAST } from './characters.js';
import { NORM } from './norm.js';
// centro y desvío de cada medida en 243 fotos de frente (Open Images)
export const STAT = { largo: [1.181, .071], mandibula: [.807, .0276], menton: [.4565, .0295], mentonLargo: [.236, .038], nariz: [.347, .0314], boca: [.397, .063], separados: [.2515, .0191],
  cejasAlt: [.1825, .0269], cejasIncl: [-.051, .0145], sonrisa: [.3, .32], abierta: [.04, .1], asombro: [.08, .11], cenio: [.09, .15] };
export const TAGS = ['anteojos', 'barba', 'bigote', 'pelado', 'pelo largo', 'rulos', 'flequillo', 'pecas'];
const WORDS = { largo: ['cara redondeada', 'cara larga'], mandibula: ['mandíbula fina', 'mandíbula firme'], menton: ['mentón en punta', 'mentón ancho'], mentonLargo: ['mentón corto', 'mentón largo'], nariz: ['nariz corta', 'nariz larga'],
  boca: ['boca chica', 'boca grande'], separados: ['ojos juntos', 'ojos separados'], cejasAlt: ['cejas bajas', 'cejas altas'], cejasIncl: ['cejas caídas', 'cejas en punta'], sonrisa: ['gesto serio', 'sonrisa grande'],
  abierta: ['boca cerrada', 'boca abierta'], asombro: ['mirada tranquila', 'mirada de asombro'], cenio: ['frente relajada', 'ceño fruncido'] };
export const zscores = feats => Object.fromEntries(Object.entries(STAT).map(([k, [m, s]]) => [k, Math.max(-2.2, Math.min(2.2, (feats[k] - m) / s))]));
export const raw = (z, c) => { const ks = Object.keys(c.t); return ks.reduce((a, k) => a + z[k] * c.t[k], 0) / Math.hypot(...ks.map(k => c.t[k])); };

export function rank(feats, tags = []) {
  const z = zscores(feats);
  return CAST.map(c => {
    const [m, s] = NORM[c.id] ?? [0, 1], hits = tags.filter(t => c.tags.includes(t)).length, bonus = 1.1 * hits - .35 * (tags.length - hits);
    const v = (raw(z, c) - m) / s + bonus;
    const why = Object.keys(c.t).filter(k => z[k] * c.t[k] > .12).sort((a, b) => z[b] * c.t[b] - z[a] * c.t[a]).slice(0, 3).map(k => WORDS[k][z[k] > 0 ? 1 : 0]);
    return { c, v, why: [...tags.filter(t => c.tags.includes(t)), ...why].slice(0, 4), score: Math.round(50 + 49 / (1 + Math.exp(-1.25 * (v - .2)))) };
  }).sort((a, b) => b.v - a.v);
}
