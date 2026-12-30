// Todo lo que se ve: cordillera, viñedo, tractores y cajones. Dibujos propios, hechos con código.
import { azar } from './camino.js';
import { placa } from './marca.js';
const C = { tinta: '#2b1524', azul: '#1f5fae', azulOsc: '#163f7a', azulCl: '#4b8ad6', oro: '#f2b632', crema: '#fff1d6', madera: '#b9763f', maderaOsc: '#7e4a26', uva: '#6d2a6b', uva2: '#8d3c86', verde: '#6f8a34', rojo: '#c2452d' };
const mezcla = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), p = h(a), q = h(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join()})`; };
const CIELO = [['#5fb2d8', '#fbe3b0'], ['#e98a4e', '#ffd27d'], ['#5a2a5e', '#e8674a'], ['#1c1838', '#54305f']];
const cielo = (t, i) => { const p = Math.min(2.999, t * 3), k = Math.floor(p); return mezcla(CIELO[k][i], CIELO[k + 1][i], p - k); };
const mod = (a, n) => ((a % n) + n) % n;
const perfil = (sem, n, min, max) => { const r = azar(sem); return Array.from({ length: n }, (_, i) => min + (max - min) * (i % 2 ? r() * .45 : .55 + r() * .45)); };
const NIEVE = perfil(5, 14, .25, 1), CERROS = perfil(11, 16, .3, 1);

export function linea(g, pts, cerrar) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (cerrar) g.closePath(); }
const caja = (g, x, y, w, h, r, color) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const disco = (g, x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

// g ya está en metros con la y hacia arriba.
function rueda(g, r, giro, llanta) {
  disco(g, 0, 0, r, '#251c22'); g.save(); g.rotate(giro); g.fillStyle = '#3f3238';
  const n = Math.round(r * 18); for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * 6.283); g.fillRect(r * .8, -.035, r * .22, .07); g.restore(); }
  disco(g, 0, 0, r * .62, llanta); disco(g, 0, 0, r * .46, '#00000030'); disco(g, 0, 0, r * .4, llanta); g.fillStyle = C.tinta; for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 1.257); g.beginPath(); g.arc(r * .26, 0, r * .05, 0, 7); g.fill(); g.restore(); } disco(g, 0, 0, r * .12, C.tinta); g.restore();
}
function gente(g, x, y, mov, susto) { // quien maneja: gorra, pañuelo y mate
  g.save(); g.translate(x, y); g.rotate(-mov * .06); caja(g, -.2, 0, .4, .55, .14, C.crema); g.strokeStyle = C.crema; g.lineWidth = .13; g.lineCap = 'round'; g.beginPath(); g.moveTo(.08, .42); g.lineTo(.36, .24); g.lineTo(.56, .36); g.stroke();
  g.fillStyle = C.rojo; linea(g, [[-.17, .56], [.17, .56], [-.02, .4]], 1); g.fill(); g.fillStyle = C.rojo; linea(g, [[-.12, .56], [-.5 - Math.abs(mov) * .1, .58 + Math.sin(mov * 9) * .07], [-.38, .44]], 1); g.fill();
  disco(g, 0, .74, .2, '#d99a6c'); disco(g, .2, .73, .05, '#c98658'); disco(g, .1, .79, .028, C.tinta); g.strokeStyle = C.tinta; g.lineWidth = .035; g.beginPath(); if (susto) { g.fillStyle = C.tinta; g.arc(.12, .64, .05, 0, 7); g.fill(); } else { g.arc(.08, .69, .07, -2.2, -.4); g.stroke(); }
  g.fillStyle = '#4c2c22'; g.beginPath(); g.ellipse(-.01, .87, .27, .1, -.06, 0, 7); g.fill(); g.fillRect(.1, .83, .2, .05); g.restore();
}
function cuerpo(g, tipo, mov, susto) {
  const t7 = tipo === 't7', tk = tipo === 'tk4';
  if (t7) {
    g.fillStyle = C.tinta; g.fillRect(-1.5, -.45, 3.5, .35);
    g.fillStyle = '#cfe6ee'; linea(g, [[-1.35, .4], [-1.5, 2.05], [.05, 2.05], [.3, .5]], 1); g.fill(); gente(g, -.75, .62, mov, susto); g.fillStyle = '#ffffff50'; linea(g, [[-.5, .5], [-.2, 2], [.02, 2], [-.1, .5]], 1); g.fill();
    g.strokeStyle = C.tinta; g.lineWidth = .1; linea(g, [[-1.35, .4], [-1.5, 2.05], [.05, 2.05], [.3, .5]], 1); g.stroke(); caja(g, -1.68, 2, 1.95, .22, .1, C.crema);
    g.fillStyle = C.azul; g.beginPath(); g.moveTo(.1, -.2); g.lineTo(.12, .95); g.quadraticCurveTo(1.7, .95, 2.12, .5); g.lineTo(2.2, -.2); g.fill(); g.fillStyle = C.azulCl; g.beginPath(); g.moveTo(.12, .95); g.quadraticCurveTo(1.7, .95, 2.12, .5); g.lineTo(2.1, .42); g.quadraticCurveTo(1.6, .8, .12, .8); g.fill();
    g.fillStyle = C.tinta; for (let i = 0; i < 4; i++) g.fillRect(1.22 + i * .17, .1, .09, .36); caja(g, 1.95, .2, .22, .16, .05, '#ffe9a0'); g.fillStyle = '#5a4a50'; g.fillRect(.42, .85, .13, .95);
    g.strokeStyle = C.azul; g.lineWidth = .16; g.beginPath(); g.arc(-1.2, -.25, 1.14, .5, 2.6); g.stroke(); letra(g, 'T7', .42, .28, .34);
  } else {
    g.fillStyle = C.tinta; g.fillRect(-1.45, -.38, 2.95, .34); caja(g, -1.05, .12, .62, .16, .05, C.tinta); g.fillStyle = C.tinta; g.fillRect(-1.14, .2, .14, .5);
    gente(g, -.72, .26, mov, susto); g.strokeStyle = C.tinta; g.lineWidth = .07; g.beginPath(); g.moveTo(.1, .3); g.lineTo(-.14, .66); g.stroke();
    g.fillStyle = C.azul; g.beginPath(); g.moveTo(.02, -.2); g.lineTo(.02, .6); g.quadraticCurveTo(1.2, .64, 1.6, .4); g.lineTo(1.66, -.2); g.fill(); g.fillStyle = C.azulCl; g.beginPath(); g.moveTo(.02, .6); g.quadraticCurveTo(1.2, .64, 1.6, .4); g.lineTo(1.58, .3); g.quadraticCurveTo(1.15, .5, .02, .47); g.fill();
    g.fillStyle = C.tinta; for (let i = 0; i < 3; i++) g.fillRect(.95 + i * .17, -.04, .08, .3); caja(g, 1.5, .08, .16, .14, .04, '#ffe9a0'); g.fillStyle = '#5a4a50'; g.fillRect(.62, .55, .1, .7); caja(g, .58, .72, .18, .3, .05, '#5a4a50');
    g.strokeStyle = C.tinta; g.lineWidth = .09; linea(g, tk ? [[-1.25, .1], [-1.3, 1.62]] : [[-1.25, .1], [-1.32, 1.7]]); g.stroke(); if (tk) { linea(g, [[.12, .55], [.02, 1.62]]); g.stroke(); } caja(g, tk ? -1.5 : -1.55, tk ? 1.58 : 1.66, tk ? 1.75 : 1.5, .13, .06, C.azul);
    if (!tk) { g.strokeStyle = C.azul; g.lineWidth = .15; g.beginPath(); g.arc(-1, -.42, .93, .45, 2.7); g.stroke(); } letra(g, tipo.toUpperCase(), .3, .12, .27);
  }
}
function letra(g, s, x, y, h) { g.save(); g.translate(x, y); g.scale(h / 20, -h / 20); g.font = '20px Bevan, Georgia, serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = C.crema; g.fillText(s, 0, 0); g.restore(); }
function oruga(g, ruedas) {
  const p = ruedas.map(r => r.p), a = p[0], b = p.at(-1), R = .47; g.save(); g.lineJoin = 'round'; g.strokeStyle = '#251c22'; g.lineWidth = R * 2; g.lineCap = 'round'; linea(g, [[a.x, a.y], ...p.slice(1, -1).map(q => [q.x, q.y + .04]), [b.x, b.y]]); g.stroke();
  g.strokeStyle = '#6a565d'; g.lineWidth = .07; const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), u = [dx / L, dy / L], n = [-u[1], u[0]], giro = mod(-a.a * .4, .26);
  for (let s = giro; s < L; s += .26) { g.beginPath(); g.moveTo(a.x + u[0] * s + n[0] * .39, a.y + u[1] * s + n[1] * .39); g.lineTo(a.x + u[0] * s + n[0] * .5, a.y + u[1] * s + n[1] * .5); const z = L - s; g.moveTo(a.x + u[0] * z - n[0] * .36, a.y + u[1] * z - n[1] * .36); g.lineTo(a.x + u[0] * z - n[0] * .5, a.y + u[1] * z - n[1] * .5); g.stroke(); }
  for (const r of ruedas) { g.save(); g.translate(r.p.x, r.p.y); g.rotate(r.p.a); disco(g, 0, 0, r.r * .85, C.oro); disco(g, 0, 0, r.r * .3, C.tinta); g.fillStyle = C.tinta; g.fillRect(-.03, 0, .06, r.r * .7); g.restore(); } g.restore();
}
function acoplado(g) { caja(g, -1.78, -.1, 3.56, .2, .03, C.madera); g.fillStyle = C.maderaOsc; g.fillRect(-1.72, -.18, 3.44, .09); caja(g, -1.76, .05, .14, .9, .03, C.madera); caja(g, 1.62, .05, .14, 1.05, .03, C.madera); g.strokeStyle = C.tinta; g.lineWidth = .1; g.beginPath(); g.moveTo(1.6, -.1); g.lineTo(2.6, -.08); g.stroke(); }
function cajon(g, color) {
  const u = [C.uva, C.uva2, '#7f9a3c'][color], cl = ['#9a4f97', '#b765ae', '#a9c25c'][color];
  for (const [x, y] of [[-.26, .17], [-.1, .21], [.07, .2], [.24, .17]]) disco(g, x, y, .105, u); for (const [x, y] of [[-.18, .22], [.0, .25], [.16, .22]]) { disco(g, x, y, .08, cl); }
  caja(g, -.37, -.2, .74, .37, .03, C.oro); g.fillStyle = '#c98a1c'; g.fillRect(-.37, -.06, .74, .045); g.fillStyle = '#00000022'; g.fillRect(-.37, -.2, .74, .06); caja(g, -.12, .03, .24, .07, .03, C.tinta);
}
export function tractorCompleto(g, tipo, defs) { // retrato quieto para el menú y la imagen
  const ru = defs.ruedas.map(([x, y, r]) => ({ r, p: { x, y, a: .4 } })); if (tipo === 'tk4') { cuerpo(g, tipo, 0); oruga(g, ru); return; } ru.reverse(); g.save(); cuerpo(g, tipo, 0); for (const { r, p } of ru) { g.save(); g.translate(p.x, p.y); rueda(g, r, p.a, C.oro); g.restore(); } g.restore();
}
export function acopladoCompleto(g, n = 12) { acoplado(g); for (const x of [-.62, .5]) { g.save(); g.translate(x, -.6); rueda(g, .42, .3, C.crema); g.restore(); } for (let i = 0; i < n; i++) { g.save(); g.translate(-1.19 + (i % 4) * .79, .3 + Math.floor(i / 4) * .42); cajon(g, i * 7 % 3); g.restore(); } }

export function fondo(g, W, H, cx, noche, horizonte) {
  const gr = g.createLinearGradient(0, 0, 0, horizonte); gr.addColorStop(0, cielo(noche, 0)); gr.addColorStop(1, cielo(noche, 1)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (noche > .8) { g.fillStyle = `rgba(255,241,214,${(noche - .8) * 4})`; const r = azar(3); for (let i = 0; i < 40; i++) g.fillRect(r() * W, r() * horizonte * .6, 2, 2); }
  const u = Math.min(W * .9, H * .55), sx = W * .7, sy = horizonte - u * .72 + noche * u * .78; disco(g, sx, sy, u * .125, '#fff3c455'); disco(g, sx, sy, u * .09, mezcla('#fff6d0', '#ff6a3c', Math.min(1, noche * 1.3)));
  const capa = (alt, ancho, vel, base, alto, color, nieve) => { const n = alt.length, off = cx * vel / ancho, i0 = Math.floor(off) - 1; const P = []; for (let i = i0; i <= i0 + W / ancho + 3; i++) P.push([(i - off) * ancho, base - alt[mod(i, n)] * alto, i]); g.fillStyle = color; linea(g, [[P[0][0], H], ...P, [P.at(-1)[0], H]], 1); g.fill();
    if (nieve) { g.fillStyle = nieve; P.forEach(([x, y, i], j) => { if (mod(i, 2) || !P[j - 1] || !P[j + 1]) return; const a = P[j - 1], b = P[j + 1], k = .34, m = (p, t) => [x + (p[0] - x) * t, y + (p[1] - y) * t], [ax, ay] = m(a, k), [bx, by] = m(b, k); linea(g, [[x, y], [bx, by], [x + (bx - x) * .45, by - (by - y) * .25], [x + 2, by + 3], [x + (ax - x) * .5, ay - (ay - y) * .22], [ax, ay]], 1); g.fill(); }); } };
  const n2 = Math.min(1, noche * 1.1); capa(NIEVE, u * .2, 1.2, horizonte, u * (H > W ? .78 : .5), mezcla('#7f8fb5', '#2c2348', n2), mezcla('#fdf6ea', '#8a6a92', n2)); capa(CERROS, u * .27, 3, horizonte, u * (H > W ? .3 : .2), mezcla('#a8786a', '#2a1a38', n2));
  // álamos
  const paso = u * .062, off = cx * 7 / paso, i0 = Math.floor(off) - 1; for (let i = i0; i < i0 + W / paso + 3; i++) { const k = mod(i * 37, 17); if (k > 11) continue; const h = u * (.16 + k * .007), x = (i - off) * paso; g.fillStyle = mezcla(k % 3 ? '#d9a02e' : '#b9862a', '#241630', n2); g.beginPath(); g.ellipse(x, horizonte - h * .5, paso * .34, h * .6, 0, 0, 7); g.fill(); }
  g.fillStyle = mezcla('#a9672f', '#241226', n2); g.fillRect(0, horizonte - u * .01, W, H);
}
function vinas(g, camino, a, b, n2) { // hileras de vid detrás del camino
  for (let i = Math.floor(a / 1.5); i * 1.5 < b; i++) { const x = i * 1.5; if (camino.bodegas.some(q => Math.abs(q - x) < 6) || x < 4) continue; const y = camino.altura(x), y2 = camino.altura(x + 1.5), k = mod(i * 29, 11);
    g.strokeStyle = mezcla('#6b4a35', '#1c0f1f', n2); g.lineWidth = .1; g.beginPath(); g.moveTo(x, y - .2); g.lineTo(x, y + 1.9); g.stroke(); g.lineWidth = .03; for (const h of [1, 1.8]) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + 1.5, y2 + h); g.stroke(); }
    const col = [['#8a9a35', '#a3ad48'], ['#c96a2b', '#e08a3c'], ['#a83a2c', '#c8553a']][k % 3]; for (let j = 0; j < 4; j++) { const xx = x + .2 + j * .36, yy = y + (y2 - y) * j / 4 + 1.35 + mod(j * 7 + k, 5) * .07; disco(g, xx, yy, .34, mezcla(col[0], '#22132a', n2)); disco(g, xx + .06, yy + .12, .2, mezcla(col[1], '#2b1a33', n2)); }
    const c = mezcla('#5a2158', '#180c1c', n2); for (const [dx, dy] of [[.5, .85], [.62, .85], [.56, .72], [1.1, .9], [1.2, .9], [1.15, .77]]) disco(g, x + dx, y + dy, .085, c); }
}
function bodega(g, x, y, llego, n2) {
  g.save(); g.translate(x, y); caja(g, .2, 0, 6.2, 3.2, .05, mezcla('#f3dcb4', '#5a3d58', n2)); g.fillStyle = mezcla(C.rojo, '#4a1c34', n2); linea(g, [[-.1, 3.1], [3.3, 4.7], [6.7, 3.1]], 1); g.fill();
  g.fillStyle = C.tinta; g.beginPath(); g.moveTo(3.9, 0); g.lineTo(3.9, 1.4); g.arc(4.9, 1.4, 1, Math.PI, 0, true); g.lineTo(5.9, 0); g.fill(); for (const [a, b] of [[1, .42], [1.9, .42], [1.45, 1.17]]) { disco(g, a, b, .42, C.maderaOsc); disco(g, a, b, .32, C.madera); }
  for (const s of [-.6, 7.2]) { g.fillStyle = C.maderaOsc; g.fillRect(s - .12, 0, .24, 5.3); } caja(g, -1.2, 5, 9, 1, .12, llego ? C.verde : C.tinta); g.save(); g.translate(3.3, 5.48); g.scale(.035, -.035); g.font = '20px Bevan, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = C.crema; g.fillText(llego ? 'ENTREGADO' : 'BODEGA', 0, 0); g.restore(); g.restore();
}
function cartel(g, x, y) { g.save(); g.translate(x, y); g.fillStyle = C.maderaOsc; g.fillRect(-1.9, -.2, .2, 5.2); g.fillRect(1.7, -.2, .2, 5.2); caja(g, -2.7, 3.75, 5.4, 1.5, .12, C.tinta); g.scale(.01, -.01); placa(g, -260, -515, 520, 130); g.restore(); }
export function suelo(g, camino, a, b, abajo, n2) {
  const pts = []; for (let x = a; x <= b + .2; x += .2) pts.push([x, camino.altura(x)]); const capa = (d, c) => { g.fillStyle = c; linea(g, [[a, abajo], ...pts.map(([x, y]) => [x, y - d]), [b, abajo]], 1); g.fill(); };
  capa(0, mezcla('#d99a55', '#4a2a48', n2)); capa(.16, mezcla('#a8623a', '#351a38', n2)); capa(1, mezcla('#8b4a30', '#2a142e', n2)); capa(2.2, mezcla('#6e3728', '#200f25', n2));
  for (let i = Math.floor(a / .9); i * .9 < b; i++) { const k = mod(i * 53, 19), x = i * .9; if (k < 7) { g.fillStyle = mezcla('#c98a5c', '#4a2a48', n2); g.beginPath(); g.ellipse(x, camino.altura(x) - .45 - k * .32, .12 + (k % 3) * .05, .08, 0, 0, 7); g.fill(); } }
}
export function escena(g, m, vista, W, H, noche, extra) {
  const { cx, cy, esc } = vista, n2 = Math.min(.8, noche * .85), A = vista.pose; g.setTransform(vista.dpr, 0, 0, vista.dpr, 0, 0);
  fondo(g, W, H, cx, noche, vista.piso - esc * .6 + Math.max(-1, Math.min(1, cy * .12)) * esc);
  g.save(); g.translate(vista.ancla, vista.piso); g.scale(esc, -esc); g.translate(-cx, -cy); const a = cx - vista.ancla / esc - 1, b = a + W / esc + 2, c = m.camino;
  c.bodegas.forEach((x, i) => { if (x > a - 9 && x < b + 3) bodega(g, x - 3, c.altura(x), i < m.tramo, n2); }); vinas(g, c, a - 2, b, n2); c.tramos.forEach((t, i) => { for (const x of i ? [t.x0 + 30] : [12, t.x0 + 45]) if (x > a - 4 && x < b + 4) cartel(g, x, c.altura(x)); }); suelo(g, c, a, b, cy - 14, n2);
  const en = (body, f) => { const p = A(body); g.save(); g.translate(p.x, p.y); g.rotate(p.a); f(p); g.restore(); };
  for (const k of m.cajones) en(k.b, () => cajon(g, k.color)); en(m.acoplado, () => acoplado(g)); for (const e of m.ejes) en(e.b, p => { g.rotate(-p.a); rueda(g, e.r, p.a, C.crema); });
  en(m.tractor, () => cuerpo(g, m.tipo, extra.mov, extra.susto)); if (m.t.oruga) oruga(g, m.ruedas.map(r => ({ r: r.r, p: A(r.b) }))); else for (const r of [...m.ruedas].reverse()) en(r.b, p => { g.rotate(-p.a); rueda(g, r.r, p.a, C.oro); });
  for (const p of extra.particulas) { g.globalAlpha = Math.min(1, p.v * 2) * (p.alfa ?? 1); disco(g, p.x, p.y, p.r, p.c); } g.globalAlpha = 1; g.restore();
  if (m.viento > 0) { const f = Math.min(1, m.viento, 4.5 - m.viento); g.fillStyle = `rgba(214,150,84,${.3 * f})`; g.fillRect(0, 0, W, H); g.strokeStyle = `rgba(255,236,200,${.55 * f})`; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const y = mod(i * 97, H * .75) + 10, l = 50 + i % 5 * 24, x = W - mod(m.reloj * (700 + i % 4 * 160) + i * 173, W + 200) + 60; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 7, x + l, y); g.stroke(); } }
}
export { C };
