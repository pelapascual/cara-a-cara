// El jurado: compara lo medido con lo que pide el papel.
const SOFT = { rate: 1.1, pause: .2, end: 1.4, melody: .9, punch: 1.5, breath: .1, loud: 4, ceno: .15, cejas: .15, ojos: .07, entre: .15, sonrisa: .2, boca: .17, gesto: .03, mov: 4 };
const fit = (v, c) => { const d = v < c.lo ? c.lo - v : v > c.hi ? v - c.hi : 0; return Math.exp(-((d / SOFT[c.k]) ** 2) / 2); };
const TIERS = [[88, 5, 'Estatuilla para vos'], [72, 4, 'Ovación de pie'], [54, 3, 'Aplausos sinceros'], [36, 2, 'Actor de reparto'], [0, 1, 'Extra sin texto']];

export function judge(role, voice, face) {
  const f = { ...voice, ...face }, got = [];
  for (const c of role.c) {
    if (c.t === 'cara' && !face) continue;
    let v = f[c.k]; if (v == null) v = c.k === 'melody' ? (c.hi < 3 ? 6 : 0) : 0; // sin nota medible (susurro): no suma melodía
    got.push({ ...c, v, s: fit(v, c) });
  }
  const avg = a => { const w = a.reduce((s, c) => s + c.w, 0); return w ? a.reduce((s, c) => s + c.w * c.s, 0) / w : null; };
  const pts = k => Math.round(6 + 94 * k ** 1.15), score = Math.min(100, pts(avg(got))), bars = {};
  for (const t of ['voz', 'ritmo', 'cara']) { const k = avg(got.filter(c => c.t === t)); if (k != null) bars[t] = pts(k); }
  const by = [...got].sort((a, b) => b.s * b.w - a.s * a.w), best = by.find(c => c.s > .6), worst = [...got].sort((a, b) => (1 - b.s) * b.w - (1 - a.s) * a.w)[0];
  const [, stars, title] = TIERS.find(t => score >= t[0]);
  return { score, stars, title, bars, line: score >= 54 ? role.alto : role.bajo, good: best && `Lo mejor: ${best.si}.`, tip: worst.s < .85 ? `Para la próxima: ${worst.no}.` : null };
}
