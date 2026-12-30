// La física: tractor, acoplado y cajones sueltos de verdad (Planck / Box2D). No dibuja nada.
import { World, Vec2, Box, Circle, Polygon, Chain, WheelJoint, RevoluteJoint } from './planck.js';
import { Camino } from './camino.js';

export const TRACTORES = {
  tt4: { nombre: 'TT4', lema: 'Parejito', dato: 'Se banca todo. Ideal para arrancar.', vel: 6.6, fuerza: 620, arranque: 2.4, peso: 1,
    ruedas: [[-1.0, -.42, .78, 1], [1.15, -.7, .5, .35]], largo: 1.55, alto: .42, gancho: -1.75 },
  tk4: { nombre: 'TK4', lema: 'A oruga', dato: 'Lento pero planchado: cuida la uva.', vel: 5.2, fuerza: 900, arranque: 2, peso: 1.5, oruga: true,
    ruedas: [[-1.15, -.72, .4, 1], [-.58, -.8, .32, 1], [0, -.8, .32, 1], [.58, -.8, .32, 1], [1.15, -.72, .4, 1]], largo: 1.5, alto: .42, gancho: -1.75 },
  t7: { nombre: 'T7', lema: 'Una bestia', dato: 'Vuela. Los cajones también.', vel: 8.4, fuerza: 1200, arranque: 4, peso: 1.6,
    ruedas: [[-1.2, -.25, .98, 1], [1.45, -.51, .72, .5]], largo: 1.95, alto: .5, gancho: -2.1 },
};
export const CARGA = 12, YAPA = 6, DT = 1 / 60;
const PISO = 1, MAQ = 2, CAJON = 4;

export class Mundo {
  constructor(tipo, semilla) {
    this.t = TRACTORES[tipo]; this.tipo = tipo; this.camino = new Camino(semilla); this.eventos = [];
    this.w = new World(new Vec2(0, -10)); this.pisos = []; this.cajones = []; this.pedal = 0; this.gas = 0;
    this.entregados = 0; this.perdidos = 0; this.tramo = 0; this.reloj = 0; this.viento = 0; this.fin = null; this.volcado = 0; this.vacio = 0;
    this.piso(this.camino.pts); this.crecer(); this.crecer();
    this.limite = this.resto = this.plazo(0) + 6; this.armar(); this.cargar();
    this.w.on('begin-contact', c => { const a = c.getFixtureA(), b = c.getFixtureB(), p = a.getUserData(), q = b.getUserData(); if (p === 'piso' && q?.cajon) this.tocar(q); if (q === 'piso' && p?.cajon) this.tocar(p); });
  }
  plazo(k) { return this.camino.tramos[k].largo / Math.min(6.6, 4.5 + k * .34); }
  piso(pts) { const b = this.w.createBody(); b.createFixture(new Chain(pts.map(p => new Vec2(p[0], p[1])), false), { friction: .95, filterCategoryBits: PISO, userData: 'piso' }); this.pisos.push({ b, x: pts.at(-1)[0] }); }
  crecer() { this.piso(this.camino.sumar()); }
  armar() {
    const t = this.t, y = 1.35, w = this.w, maq = { filterCategoryBits: MAQ, filterMaskBits: PISO | CAJON };
    const ch = this.tractor = w.createBody({ type: 'dynamic', position: new Vec2(0, y), angularDamping: .8 });
    const m = t.peso; ch.createFixture(new Box(t.largo, t.alto / 2, new Vec2(0, -.1), 0), { density: 55 * m, friction: .4, ...maq });
    ch.createFixture(new Box(t.largo * .8, .1, new Vec2(.1, -.5), 0), { density: 190 * m, friction: .4, ...maq });
    ch.createFixture(new Box(.45, .55, new Vec2(-.55, .75), 0), { density: 6, friction: .4, ...maq });
    this.ruedas = t.ruedas.map(([x, ry, r, motor]) => { const b = w.createBody({ type: 'dynamic', position: new Vec2(x, y + ry), angularDamping: .3 }); b.createFixture(new Circle(r), { density: 38, friction: 1.5, ...maq });
      const j = w.createJoint(new WheelJoint({ enableMotor: true, motorSpeed: 0, maxMotorTorque: 0, frequencyHz: t.oruga ? 5 : 4.5, dampingRatio: .85 }, ch, b, b.getPosition(), new Vec2(0, 1))); return { b, j, r, motor }; });
    // Acoplado: piso a la altura del enganche, barandas en las puntas y dos ejes.
    const gx = t.gancho, cx = gx - 2.55, a = this.acoplado = w.createBody({ type: 'dynamic', position: new Vec2(cx, 1.02), angularDamping: 1 });
    const madera = { density: 26, friction: .75, ...maq };
    a.createFixture(new Box(1.72, .08), madera); a.createFixture(new Box(.05, .42, new Vec2(-1.67, .5), 0), madera); a.createFixture(new Box(.05, .5, new Vec2(1.67, .58), 0), madera);
    a.createFixture(new Box(1.3, .08, new Vec2(0, -.3), 0), { density: 170, friction: .5, ...maq });
    this.ejes = [-.62, .5].map(x => { const b = w.createBody({ type: 'dynamic', position: new Vec2(cx + x, .42) }); b.createFixture(new Circle(.42), { density: 26, friction: .9, ...maq });
      const j = w.createJoint(new WheelJoint({ enableMotor: true, motorSpeed: 0, maxMotorTorque: 3, frequencyHz: 4.6, dampingRatio: .8 }, a, b, b.getPosition(), new Vec2(0, 1))); return { b, j, r: .42 }; });
    w.createJoint(new RevoluteJoint({}, ch, a, new Vec2(gx, .95)));
  }
  cargar() {
    for (const c of this.cajones) if (!c.perdido) { this.w.destroyBody(c.b); c.b = null; } this.cajones = this.cajones.filter(c => c.b);
    const a = this.acoplado, v = a.getLinearVelocity();
    for (let i = 0; i < CARGA; i++) { const l = new Vec2(-1.19 + (i % 4) * .79, .3 + Math.floor(i / 4) * .425), b = this.w.createBody({ type: 'dynamic', position: a.getWorldPoint(l), angle: a.getAngle(), linearVelocity: new Vec2(v.x, v.y), angularVelocity: a.getAngularVelocity() });
      const c = { cajon: true, b, perdido: 0, color: i * 7 % 3 }; b.createFixture(new Box(.37, .205), { density: 22, friction: .52, restitution: .08, filterCategoryBits: CAJON, filterMaskBits: PISO | MAQ | CAJON, userData: c }); this.cajones.push(c); }
  }
  get aBordo() { let n = 0; for (const c of this.cajones) if (!c.perdido) n++; return n; }
  get x() { return this.tractor.getPosition().x; }
  get vel() { return this.tractor.getLinearVelocity().x; }
  tocar(c) { if (c.perdido || this.fin) return; c.perdido = this.reloj || .001; this.perdidos++; const p = c.b.getPosition(); this.eventos.push({ tipo: 'uva', x: p.x, y: p.y }); }
  paso() {
    const t = this.t, v = this.vel, vivo = !this.fin; this.reloj += DT;
    const p = vivo ? this.pedal : -1; this.gas += (p - this.gas) * Math.min(1, DT * (p > 0 ? t.arranque : 7));
    for (const { j, r, motor } of this.ruedas) {
      if (p > 0) { j.setMotorSpeed(-t.vel / r); j.setMaxMotorTorque(t.fuerza * motor * r * Math.max(0, this.gas)); }
      else if (p < 0) { const atras = vivo && v < .5; j.setMotorSpeed(atras ? 2.2 / r : 0); j.setMaxMotorTorque(t.fuerza * r * (atras ? .5 : .62) * motor); }
      else { j.setMotorSpeed(0); j.setMaxMotorTorque(95 * t.peso * r * motor); }
    }
    for (const { j } of this.ejes) j.setMaxMotorTorque(p < 0 && v > .5 ? 60 : 3);
    // Zonda: ráfagas que empujan los cajones hacia atrás.
    const z = this.camino.zondas.find(z => !z.usada && this.x > z.x); if (z) { z.usada = true; this.viento = 4.5; this.eventos.push({ tipo: 'zonda' }); }
    if (this.viento > 0) { this.viento = Math.max(0, this.viento - DT); const f = this.fuerzaViento; for (const c of this.cajones) if (!c.perdido) c.b.applyForceToCenter(new Vec2(-c.b.getMass() * f, 0), true); }
    this.w.step(DT, 8, 4);
    for (const c of this.cajones) if (c.perdido && this.reloj - c.perdido > 5) { this.w.destroyBody(c.b); c.b = null; } this.cajones = this.cajones.filter(c => c.b);
    if (!vivo) return;
    this.resto -= DT;
    if (this.x > this.camino.bodegas[this.tramo]) {
      const n = this.aBordo, yapa = n === CARGA ? YAPA : 0; this.entregados += n + yapa; this.tramo++; this.crecer(); const extra = this.plazo(this.tramo); this.resto = Math.min(this.resto, 5) + extra + n * .35; this.limite = this.resto;
      this.eventos.push({ tipo: 'bodega', n, yapa, x: this.x }); this.cargar(); while (this.pisos.length > 5) this.w.destroyBody(this.pisos.shift().b);
    }
    this.volcado = Math.cos(this.tractor.getAngle()) < .15 ? this.volcado + DT : 0; this.vacio = this.aBordo ? 0 : this.vacio + DT;
    if (this.volcado > 1.1) this.terminar('vuelco'); else if (this.vacio > .9) this.terminar('vacio'); else if (this.resto <= 0) { this.resto = 0; this.terminar('noche'); }
  }
  get fuerzaViento() { return this.viento > 0 ? 2.6 * Math.sin(Math.PI * Math.min(1, (4.5 - this.viento) / 4.5)) ** .5 * (.75 + .25 * Math.sin(this.reloj * 9)) : 0; }
  terminar(por) { this.fin = por; this.eventos.push({ tipo: 'fin', por }); }
}
