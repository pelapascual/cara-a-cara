// Dibuja a la persona convertida en un personaje: la cara sale de sus propios puntos, el resto del personaje.
import { MEAN } from './mean.js';
import { CAST, p } from './characters.js';
export { CAST, MEAN };
const INK = '#1a1423', f = n => Math.round(n * 10) / 10;
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const JAW = [454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234];
const EYES = [[33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7], [362, 398, 384, 385, 386, 387, 388, 466, 263, 249, 390, 373, 374, 380, 381, 382]];
const BROWS = [[70, 63, 105, 66, 107, 55, 65, 52, 53, 46], [336, 296, 334, 293, 300, 276, 283, 282, 295, 285]];
const LIPS = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146], MOUTH = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
function curve(q, closed = true) {
  const n = q.length, at = i => closed ? q[(i + n) % n] : q[Math.max(0, Math.min(n - 1, i))]; let d = `M${f(q[0][0])} ${f(q[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(f).join(' ')}`; }
  return d + (closed ? 'Z' : '');
}
const ln = (d, w, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const avg = q => [0, 1].map(i => q.reduce((s, a) => s + a[i], 0) / q.length);
let uid = 0;

export function portrait(points, who, { skin = '#e3ad86', label = '', bare = false } = {}) {
  const c = typeof who === 'string' ? CAST.find(x => x.id === who) : who, id = 'r' + uid++;
  // caricatura: lo que se aparta de la cara promedio se exagera
  const P = MEAN.map((m, i) => m.map((v, j) => v + 1.3 * (points[i][j] - v)));
  const tone = c.skin ?? (c.pale ? mix(skin, '#f4eee6', c.pale) : skin), dark = mix(tone, '#5a1f3a', .28), hair = c.hair ?? '#2a1d1a';
  const top = P[10], chin = P[152], cx = (P[234][0] + P[454][0]) / 2, sy = (chin[1] - top[1]) / 274, wide = Math.abs(P[454][0] - P[234][0]) / 235;
  const head = s => `<g transform="matrix(${f(wide * 100) / 100} 0 0 ${(sy).toFixed(3)} ${f(cx - 300 * (f(wide * 100) / 100))} ${f(top[1] - 263 * sy)})">${s}</g>`;
  const drop = s => `<g transform="translate(${f((chin[0] - 300) * .4)} ${f(Math.max(-30, Math.min(40, chin[1] - 537)) - 42)})">${s}</g>`;
  // cabeza: el óvalo con la frente estirada hasta el cráneo
  const line = avg([P[105], P[334]])[1], skull = OVAL.map(i => { const [x, y] = P[i]; return y < line ? [x, line - (line - y) * 1.62] : [x, y]; }), face = curve(skull);
  const mouthW = Math.hypot(P[291][0] - P[61][0], P[291][1] - P[61][1]), under = P[2], lipTop = P[0], lipLow = P[17];
  const eye = i => { const mid = avg(EYES[i].map(k => P[k])), z = c.bug ? 1.62 : 1.32; return { mid, ring: EYES[i].map(k => [mid[0] + (P[k][0] - mid[0]) * z, mid[1] + (P[k][1] - mid[1]) * z * (c.bug ? 1.7 : 1.12)]), open: Math.hypot(P[EYES[i][12]][0] - P[EYES[i][4]][0], P[EYES[i][12]][1] - P[EYES[i][4]][1]) }; };
  const E = [eye(0), eye(1)], irises = [P[468], P[473]];

  const q = { // piezas que se apoyan en la cara de cada uno
    at: (x, y, s) => head(`<g transform="translate(${x} ${y})">${s}</g>`),
    glasses: (kind, fill) => { const r = 47, [a, b] = E.map(e => e.mid), one = m => kind === 'round' ? `<circle cx="${f(m[0])}" cy="${f(m[1])}" r="${r}" fill="${fill}" stroke-width="8"/>` : p(`M${f(m[0] - 50)} ${f(m[1] - 28)}h100l-8 48q-4 14 -18 14h-48q-14 0 -18 -14Z`, fill, 'stroke-width="7"');
      const e = kind === 'round' ? r : 49; return one(a) + one(b) + ln(`M${f(a[0] + e)} ${f(a[1] - 6)}Q${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2 - 20)} ${f(b[0] - e)} ${f(b[1] - 6)}M${f(a[0] - e)} ${f(a[1] - 6)}L${f(P[234][0] - 2)} ${f(P[234][1] - 24)}M${f(b[0] + e)} ${f(b[1] - 6)}L${f(P[454][0] + 2)} ${f(P[454][1] - 24)}`, 7) + (fill === 'none' ? '' : ln(`M${f(a[0] - 26)} ${f(a[1] + 14)}l22 -30M${f(b[0] - 26)} ${f(b[1] + 14)}l22 -30`, 5, '#8d86a0')); },
    moustache: kind => { const [x] = under, y = (under[1] + lipTop[1]) / 2 + 1, w = mouthW / 2, [l, r] = [P[61], P[291]];
      if (kind === 'thin') return p(`M${f(x)} ${f(y - 5)}Q${f(x - w * .7)} ${f(y - 8)} ${f(l[0] - 12)} ${f(l[1] + 22)}Q${f(x - w * .5)} ${f(y + 12)} ${f(x)} ${f(y + 7)}Q${f(x + w * .5)} ${f(y + 12)} ${f(r[0] + 12)} ${f(r[1] + 22)}Q${f(x + w * .7)} ${f(y - 8)} ${f(x)} ${f(y - 5)}Z`, hair);
      if (kind === 'curl') return ln(`M${f(x)} ${f(y)}C${f(x - w * .6)} ${f(y - 8)} ${f(l[0] - 20)} ${f(l[1] + 16)} ${f(l[0] - 46)} ${f(l[1] - 26)}M${f(x)} ${f(y)}C${f(x + w * .6)} ${f(y - 8)} ${f(r[0] + 20)} ${f(r[1] + 16)} ${f(r[0] + 46)} ${f(r[1] - 26)}`, 18) + ln(`M${f(x)} ${f(y)}C${f(x - w * .6)} ${f(y - 8)} ${f(l[0] - 20)} ${f(l[1] + 16)} ${f(l[0] - 46)} ${f(l[1] - 26)}M${f(x)} ${f(y)}C${f(x + w * .6)} ${f(y - 8)} ${f(r[0] + 20)} ${f(r[1] + 16)} ${f(r[0] + 46)} ${f(r[1] - 26)}`, 9, hair);
      if (kind === 'wizard') return p(`M${f(x)} ${f(y - 9)}C${f(x - w)} ${f(y - 22)} ${f(l[0] - 34)} ${f(l[1] + 14)} ${f(l[0] - 42)} ${f(l[1] + 86)}C${f(l[0] + 4)} ${f(l[1] + 40)} ${f(x - 22)} ${f(y + 26)} ${f(x)} ${f(y + 11)}C${f(x + 22)} ${f(y + 26)} ${f(r[0] - 4)} ${f(r[1] + 40)} ${f(r[0] + 42)} ${f(r[1] + 86)}C${f(r[0] + 34)} ${f(r[1] + 14)} ${f(x + w)} ${f(y - 22)} ${f(x)} ${f(y - 9)}Z`, mix(hair, '#ffffff', .45));
      return p(`M${f(x)} ${f(y - 9)}C${f(x - w)} ${f(y - 16)} ${f(l[0] - 16)} ${f(l[1] - 4)} ${f(l[0] - 20)} ${f(l[1] + 14)}C${f(x - w * .7)} ${f(y + 12)} ${f(x - 14)} ${f(y + 16)} ${f(x)} ${f(y + 9)}C${f(x + 14)} ${f(y + 16)} ${f(x + w * .7)} ${f(y + 12)} ${f(r[0] + 20)} ${f(r[1] + 14)}C${f(r[0] + 16)} ${f(r[1] - 4)} ${f(x + w)} ${f(y - 16)} ${f(x)} ${f(y - 9)}Z`, hair); },
    goatee: kind => { const [x, y] = chin, t = lipLow[1] + 10;
      const len = kind === 'long' ? 92 : 26, w = kind === 'long' ? 24 : 34;
      return p(`M${f(x - w)} ${f(t + 8)}Q${f(x)} ${f(t - 6)} ${f(x + w)} ${f(t + 8)}Q${f(x + w + 4)} ${f(y)} ${f(x)} ${f(y + len)}Q${f(x - w - 4)} ${f(y)} ${f(x - w)} ${f(t + 8)}Z`, hair); },
    beard: len => { const j = JAW.map(k => P[k]), l = P[61], r = P[291], y = chin[1] + len; return p(curve(j.slice(1, 6), false) + `C${f(r[0] + 70)} ${f(y - 100)} ${f(chin[0] + 40)} ${f(y - 30)} ${f(chin[0])} ${f(y)}C${f(chin[0] - 40)} ${f(y - 30)} ${f(l[0] - 70)} ${f(y - 100)} ${f(j[15][0])} ${f(j[15][1])}` + curve(j.slice(15, 20), false).replace(/^M[^C]+/, '') + `C${f(l[0] - 40)} ${f(l[1] - 6)} ${f(l[0] - 20)} ${f(l[1] + 6)} ${f(l[0] - 6)} ${f(l[1] + 4)}Q${f(lipLow[0])} ${f(lipLow[1] + 30)} ${f(r[0] + 6)} ${f(r[1] + 4)}C${f(r[0] + 20)} ${f(r[1] + 6)} ${f(r[0] + 40)} ${f(r[1] - 6)} ${f(j[1][0])} ${f(j[1][1])}Z`, hair) + ln(`M${f(chin[0] - 30)} ${f(chin[1] + 10)}q6 60 18 110M${f(chin[0] + 30)} ${f(chin[1] + 10)}q-6 60 -18 110M${f(chin[0])} ${f(chin[1])}v130`, 4, mix(hair, INK, .4)); },
    stubble: () => `<clipPath id="${id}s"><path d="${face}"/></clipPath><path clip-path="url(#${id}s)" stroke="none" fill="${mix(tone, '#2a2030', .3)}" fill-rule="evenodd" d="${curve([P[361], ...JAW.slice(3, 18).map(k => [P[k][0], P[k][1] + 12]), P[132], [P[61][0] - 26, P[61][1] - 8], [under[0], under[1] + 4], [P[291][0] + 26, P[291][1] - 8]])}${curve(LIPS.map(k => P[k]))}"/>`,
    patch: () => { const m = E[1].mid; return ln(`M${f(P[21][0] - 10)} ${f(P[21][1] - 6)}L${f(m[0])} ${f(m[1] - 14)}L${f(P[454][0])} ${f(P[454][1] - 6)}`, 8) + p(`M${f(m[0] - 44)} ${f(m[1] - 30)}Q${f(m[0])} ${f(m[1] - 44)} ${f(m[0] + 42)} ${f(m[1] - 26)}Q${f(m[0] + 40)} ${f(m[1] + 38)} ${f(m[0] - 4)} ${f(m[1] + 38)}Q${f(m[0] - 44)} ${f(m[1] + 30)} ${f(m[0] - 44)} ${f(m[1] - 30)}Z`, '#26202e'); },
    mask: () => { const hole = E.map(e => curve(e.ring.map(([x, y]) => [e.mid[0] + (x - e.mid[0]) * 1.3, e.mid[1] + (y - e.mid[1]) * 1.8]))).join(''), [l, r] = [P[127], P[356]], n = P[5], t = line - 34;
      return `<path fill="#3f2a6b" fill-rule="evenodd" d="M${f(l[0] - 4)} ${f(t + 10)}Q${f(n[0] - 50)} ${f(t - 34)} ${f(n[0])} ${f(t + 6)}Q${f(n[0] + 50)} ${f(t - 34)} ${f(r[0] + 4)} ${f(t + 10)}L${f(r[0])} ${f(P[425][1] - 34)}Q${f(n[0] + 54)} ${f(P[425][1] + 14)} ${f(n[0])} ${f(n[1])}Q${f(n[0] - 54)} ${f(P[205][1] + 14)} ${f(l[0])} ${f(P[205][1] - 34)}Z${hole}"/>` + ln(`M${f(n[0] - 16)} ${f(t + 26)}q16 14 32 0M${f(n[0])} ${f(t + 34)}v20`, 5, '#d9b04a'); },
    fur: () => { const j = JAW.map(k => P[k]).slice(1, 20), m = avg(j), d = j.map(([x, y], i) => `${f(m[0] + (x - m[0]) * (i % 2 ? 1.16 : .98))} ${f(m[1] + (y - m[1]) * (i % 2 ? 1.16 : .98))}`).join('L'), l = P[61], r = P[291]; return p(`M${d}L${f(l[0] - 34)} ${f(l[1] - 26)}L${f(l[0] - 26)} ${f(l[1] + 2)}L${f(l[0] - 6)} ${f(lipLow[1] + 12)}L${f(lipLow[0])} ${f(lipLow[1] + 20)}L${f(r[0] + 6)} ${f(lipLow[1] + 12)}L${f(r[0] + 26)} ${f(r[1] + 2)}L${f(r[0] + 34)} ${f(r[1] - 26)}Z`, hair); },
    wraps: () => { const e = E.map(o => o.mid), y = (e[0][1] + e[1][1]) / 2, l = P[234][0] - 14, r = P[454][0] + 14, band = (a, b, h) => p(`M${f(l)} ${f(a)}Q300 ${f((a + b) / 2 + 10)} ${f(r)} ${f(b)}L${f(r)} ${f(b + h)}Q300 ${f((a + b) / 2 + h + 10)} ${f(l)} ${f(a + h)}Z`, '#eadfc0', 'stroke-width="5"'), m = avg(MOUTH.map(k => P[k])), lo = Math.max(lipLow[1] + 4, m[1] + 14);
      return `<clipPath id="${id}w"><path d="${face}"/></clipPath><g clip-path="url(#${id}w)">` + band(y - 200, y - 170, 60) + band(y - 118, y - 150, 60) + band(y - 92, y - 82, 48) + band(under[1] - 32, under[1] - 46, 44) + band(lo + 30, lo + 50, 60) + band(lo + 10, lo - 4, 40) + `</g><path d="${face}" fill="none"/>` + p(`M${f(P[454][0] - 14)} ${f(y - 66)}l64 26l-10 34l-58 -26Z`, '#eadfc0'); },
    fangs: () => [-1, 1].map(s => { const k = s < 0 ? 81 : 311, [x, y] = P[k]; return p(`M${f(x - 7)} ${f(y - 1)}h14l-7 22Z`, '#fff', 'stroke-width="3.5"'); }).join(''),
  };
  function lips() {
    const gap = P[14][1] - P[13][1], inner = curve(MOUTH.map(k => P[k])), lc = c.lips ?? mix(tone, '#b23a4a', c.skin ? .25 : .42);
    return p(curve(LIPS.map(k => P[k])), lc, 'stroke-width="4"') + (gap > 5 ? `<clipPath id="${id}m"><path d="${inner}"/></clipPath><path d="${inner}" fill="#5b1422" stroke="none"/><g clip-path="url(#${id}m)" stroke="none"><path d="${curve([[P[78][0], P[78][1] - 14], [P[13][0], P[13][1] - 14], [P[308][0], P[308][1] - 14], [P[308][0], P[308][1] + 5], [P[13][0], P[13][1] + Math.min(22, gap * .62)], [P[78][0], P[78][1] + 5]])}" fill="#fff"/>${gap > 26 ? `<ellipse cx="${f(P[14][0])}" cy="${f(P[14][1] + 4)}" rx="${f(mouthW * .26)}" ry="${f(gap * .3)}" fill="#e2606c"/>` : ''}</g><path d="${inner}" fill="none" stroke-width="4"/>` : ln(curve([78, 81, 13, 311, 308].map((k, i) => avg([P[k], P[[78, 178, 14, 402, 308][i]]])), false), 5));
  }
  const eyes = E.map((e, i) => {
    const closed = e.open < 5, out = i ? 1 : -1, corner = e.ring[i ? 8 : 0], up = e.ring.slice(0, 9);
    const lash = c.lash ? ln(`M${f(corner[0])} ${f(corner[1])}l${out * 15} -11M${f(e.ring[i ? 6 : 2][0])} ${f(e.ring[i ? 6 : 2][1])}l${out * 9} -13`, 5) : '';
    const smoke = c.liner ? `<path d="${curve(e.ring.map(([x, y]) => [e.mid[0] + (x - e.mid[0]) * 1.28, e.mid[1] + (y - e.mid[1]) * (c.liner > 1 ? 2.1 : 1.7)]))}" fill="${INK}" opacity="${c.liner > 1 ? .85 : .55}" stroke="none"/>` : '';
    if (closed) return smoke + ln(curve(up, false), 6) + lash;
    return smoke + `<clipPath id="${id}e${i}"><path d="${curve(e.ring)}"/></clipPath><path d="${curve(e.ring)}" fill="#fff" stroke-width="3"/><g clip-path="url(#${id}e${i})" stroke="none"><circle cx="${f(irises[i][0])}" cy="${f(irises[i][1])}" r="${c.bug ? 19 : 14.5}" fill="${c.bug ? '#ff8f3a' : '#4a2f22'}"/><circle cx="${f(irises[i][0])}" cy="${f(irises[i][1])}" r="7" fill="${INK}"/><circle cx="${f(irises[i][0] - 5)}" cy="${f(irises[i][1] - 5)}" r="4" fill="#fff"/></g>` + ln(curve(up, false), 6.5) + lash;
  }).join('');
  const brows = c.brows === 'none' ? '' : BROWS.map((b, i) => {
    const up = b.slice(0, 5).map(k => P[k]), low = b.slice(5).reverse().map(k => P[k]), mid = up.map((u, j) => avg([u, low[j]]));
    const m = mid.map(([x, y], j) => [x, y - (c.angled ? (i ? j : 4 - j) * 7 - 6 : 0)]);
    const color = c.hair ? mix(hair, INK, .22) : INK;
    return ln(curve(m, false), c.thick ? 18 : 12, color);
  }).join('');
  const nose = `<path d="${curve([P[168], P[6], P[197], P[1], P[2], [P[294][0], P[294][1]], P[279], P[420], P[399] ?? P[197]])}" fill="${dark}" opacity=".5" stroke="none"/>` + ln(curve([129, 64, 98, 97, 2, 326, 327, 294, 358].map(k => P[k]), false), 5) + `<ellipse cx="${f(P[4][0] - 6)}" cy="${f(P[4][1] - 6)}" rx="8" ry="6" fill="#fff" opacity=".5" stroke="none"/>`;
  const ears = c.ears === 'none' ? '' : [[234, -1], [454, 1]].map(([k, s]) => p(`M${f(P[k][0] - s * 8)} ${f(P[k][1] - 26)}c${s * 40} -26 ${s * 44} 50 ${s * 4} 62Z`, tone) + ln(`M${f(P[k][0] + s * 6)} ${f(P[k][1] - 12)}q${s * 14} 4 ${s * 4} 24`, 4, dark)).join('');
  const freckles = c.freckles ? [205, 425].map(k => [[-16, -8], [0, -14], [15, -7], [-8, 5], [9, 6]].map(([x, y]) => `<circle cx="${f(P[k][0] + x)}" cy="${f(P[k][1] - 14 + y)}" r="3.6" fill="${mix(tone, '#7a2f14', .6)}" stroke="none"/>`).join('')).join('') : '';
  const cheeks = [205, 425].map(k => `<ellipse cx="${f(P[k][0] + (k === 205 ? -10 : 10))}" cy="${f(P[k][1] - 8)}" rx="27" ry="19" fill="${c.skin || c.pale ? dark : '#e0523f'}" opacity=".26" stroke="none"/>`).join('');
  const rays = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, b = a + Math.PI / 12, r = 700; return `M300 400L${f(300 + r * Math.cos(a))} ${f(400 + r * Math.sin(a))}L${f(300 + r * Math.cos(b))} ${f(400 + r * Math.sin(b))}Z`; }).join('');
  const neck = drop(`<path d="M244 ${470}L240 640Q300 690 360 640L356 470Z" fill="${tone}"/><path d="M246 540Q300 590 354 540L355 566Q300 626 245 566Z" fill="${dark}" stroke="none"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 760" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${bare ? '' : `<rect width="600" height="760" fill="${c.bg}"/><path d="${rays}" fill="#fff" opacity=".13"/>`}<g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${head(c.back?.(hair, tone) ?? '')}${neck}${drop(c.body?.(tone) ?? '')}${drop(c.over?.() ?? '')}${ears}<path d="${face}" fill="${tone}"/><clipPath id="${id}f"><path d="${face}"/></clipPath><g clip-path="url(#${id}f)" stroke="none"><path d="${face}" fill="${dark}" opacity=".55"/><path d="${face}" fill="${tone}" transform="translate(-24 -8)"/>${cheeks}</g>${lips()}${freckles}${eyes}${nose}${brows}${c.face?.(q) ?? ''}${head(c.front?.(hair) ?? '')}</g></svg>`;
}
