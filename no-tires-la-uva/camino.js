// El camino: tramos entre bodegas. Con la misma semilla sale siempre el mismo camino.
export const PASO = 0.4, PLANO = 16;
export function azar(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export class Camino {
  constructor(semilla) { this.semilla = semilla; this.pts = [[-30, 0]]; this.bodegas = []; this.zondas = []; this.tramos = []; this.y = 0; this.x = -30; this.llano(24, 0); }
  curva(w, f) { const n = Math.max(2, Math.round(w / PASO)), x0 = this.x, y0 = this.y; for (let i = 1; i <= n; i++) this.pts.push([x0 + w * i / n, y0 + f(i / n)]); this.x = x0 + w; this.y = y0 + f(1); }
  llano(w, ruido = .03) { const r = this.r, k = r ? r() * 9 : 0; this.curva(w, t => ruido * Math.sin(t * w * 1.3 + k) * Math.sin(Math.PI * t)); }
  loma(w, h) { this.curva(w, t => h * (1 - Math.cos(2 * Math.PI * t)) / 2); }
  cuesta(w, h) { this.curva(w, t => h * (1 - Math.cos(Math.PI * t)) / 2); }
  // Suma un tramo entero (hasta la próxima bodega) y devuelve los puntos nuevos.
  sumar() {
    const k = this.tramos.length, r = this.r = azar(this.semilla * 7919 + k * 104729), d = Math.min(1, k / 5), desde = this.pts.length - 1, x0 = this.x, fin = x0 + 74 + Math.min(k, 6) * 8;
    const entre = (a, b) => a + (b - a) * r();
    this.llano(7);
    let previo = -1;
    while (this.x < fin - 8) {
      let q; do q = Math.floor(r() * (k === 0 ? 3 : 7)); while (q === previo); previo = q;
      if (q === 0) this.loma(entre(9, 13), entre(.7, 1.2) + d * .7);
      if (q === 1) { const s = this.y > 1.2 ? -1 : this.y < -1.2 ? 1 : r() < .5 ? 1 : -1; this.cuesta(entre(9, 13), s * (entre(1.2, 2) + d)); }
      if (q === 2) for (let i = 0, n = 3 + Math.floor(r() * 3); i < n; i++) this.loma(entre(1.9, 2.5), .13 + d * .1);           // serrucho
      if (q === 3) { this.loma(entre(2.4, 3), -(.32 + d * .2)); this.llano(3); }                                                  // acequia
      if (q === 4) this.loma(entre(4.6, 5.6), entre(.55, .7) + d * .3);                                                          // puentecito
      if (q === 5) { const h = 1 + d * .7; this.cuesta(9, h); this.llano(1.6); this.cuesta(3.8 - d * .5, -h); }                     // barranquita
      if (q === 6) { this.loma(5.5, .6 + d * .25); this.loma(5.5, .6 + d * .25); }                                                // lomitas pegadas
      this.llano(entre(3, 6) - d * 1.5);
    }
    const a = this.x; this.llano(PLANO, 0); const bodega = a + PLANO * .6; this.bodegas.push(bodega);
    if (k >= 2) this.zondas.push({ x: x0 + (fin - x0) * entre(.3, .65), usada: false });
    this.tramos.push({ x0, bodega, largo: bodega - (this.bodegas[k - 1] ?? 0) });
    return this.pts.slice(desde);
  }
  altura(x) { const p = this.pts; let a = 0, b = p.length - 1; if (x <= p[0][0]) return p[0][1]; if (x >= p[b][0]) return p[b][1]; while (b - a > 1) { const m = a + b >> 1; p[m][0] <= x ? a = m : b = m; } const t = (x - p[a][0]) / (p[b][0] - p[a][0]); return p[a][1] + (p[b][1] - p[a][1]) * t; }
}
