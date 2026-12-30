// La imagen del resultado y el desafío. ?reto=41&t=tk4&c=123 repite el mismo camino con el mismo tractor.
import { fondo, suelo, tractorCompleto, acopladoCompleto, C } from './dibujo.js';
import { TRACTORES } from './fisica.js';
import { placa } from './marca.js';
import { Camino } from './camino.js';
const LINK = 'https://pelapascual.github.io/cara-a-cara/no-tires-la-uva/';
const plural = n => n === 1 ? '1 cajón' : `${n} cajones`;
export const enlace = (n, t, c) => `${LINK}?${n > 0 ? `reto=${n}&` : ''}t=${t}&c=${c}`;
export const mensaje = (n, t, c) => `Entregué ${plural(n)} de uva con el ${TRACTORES[t].nombre} en ¡No tires la uva! ¿Me ganás? ${enlace(n, t, c)}`;
export const desafio = (() => { const q = new URLSearchParams(location.search), n = q.get('reto'), c = q.get('c'), t = q.get('t'); return { n: /^\d{1,4}$/.test(n ?? '') && +n > 0 ? +n : null, c: /^\d{1,6}$/.test(c ?? '') ? +c : null, t: Object.hasOwn(TRACTORES, t ?? '') ? t : null }; })();
function texto(g, s, x, y, px, max, color, borde = .16) { g.font = `${px}px Bevan, Georgia, serif`; const e = Math.min(1, max / g.measureText(s).width); g.font = `${px * e}px Bevan, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (borde) { g.lineWidth = px * e * borde; g.strokeStyle = C.tinta; g.strokeText(s, x, y); } g.fillStyle = color; g.fillText(s, x, y); }
export function paisaje(g, W, H, tipo, { piso, esc, x, noche = .3, carga = 12 }) {
  fondo(g, W, H, 24, noche, piso - esc * .7); const c = new Camino(1), t = TRACTORES[tipo]; g.save(); g.translate(x, piso); g.scale(esc, -esc); suelo(g, c, -x / esc - 1, (W - x) / esc + 1, -14, noche * .6);
  const base = Math.max(...t.ruedas.map(r => r[2] - r[1])); g.save(); g.translate(0, base); tractorCompleto(g, tipo, t); g.restore(); g.save(); g.translate(t.gancho - 2.55, 1.02); acopladoCompleto(g, carga); g.restore(); g.restore();
}
export async function imagen(n, titulo, tipo) {
  await Promise.allSettled([document.fonts.load('80px Bevan'), document.fonts.load('700 80px Archivo')]); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1350;
  paisaje(g, 1080, 1350, tipo, { piso: 1040, esc: 110, x: 750, noche: .42, carga: 12 });
  texto(g, '¡No tires la uva!', 540, 92, 84, 980, C.crema); texto(g, String(n), 540, 290, 250, 900, C.oro, .1); texto(g, n === 1 ? 'cajón entregado' : 'cajones entregados', 540, 440, 62, 940, C.crema); texto(g, titulo, 540, 524, 50, 940, C.oro);
  placa(g, 80, 580, 380, 88); texto(g, '¿Me ganás?', 540, 1150, 84, 900, C.oro); texto(g, 'pelapascual.github.io/cara-a-cara/no-tires-la-uva', 540, 1232, 34, 1000, C.crema, 0); texto(g, 'BY PELA PASCUAL', 540, 1300, 30, 900, C.crema, 0);
  const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .9)); return new File([b], 'no-tires-la-uva.jpg', { type: 'image/jpeg' });
}
