// El mundo del juego: qué cae, los choques y el dibujo. El ancho siempre mide 1000; el alto depende de la pantalla.
import { KINDS, stickers } from './things.js';
export const W = 1000, FONT = 'Chango, "Arial Black", sans-serif', HEAD = 270;
const INK = '#22162b', TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

export function text(g, t, x, y, px, color = '#fff', line = .2, align = 'center') {
  g.font = `${px}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (line) { g.lineWidth = px * line; g.strokeStyle = INK; g.strokeText(t, x, y); } g.fillStyle = color; g.fillText(t, x, y);
}

/* pared de chapa pintada, como los conventillos de La Boca. Se repite hacia arriba. */
const TILE = 1500; let wall;
function paintWall() {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 500; c.height = TILE / 2; g.scale(.5, .5);
  const panel = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); for (let i = x; i < x + w; i += 25) { g.fillStyle = '#ffffff12'; g.fillRect(i, y, 8, h); g.fillStyle = '#00000014'; g.fillRect(i + 14, y, 8, h); } };
  panel(0, 0, 575, 750, '#2c74a8'); panel(575, 0, 425, 750, '#2a8f8a'); panel(0, 750, 400, 750, '#d58a2f'); panel(400, 750, 600, 750, '#3a66a0');
  g.fillStyle = '#1d4a70'; g.fillRect(0, 735, W, 30); g.fillRect(0, 0, W, 15); g.fillRect(0, 1485, W, 15);
  const win = (x, y, shut, lit) => {
    g.fillStyle = '#00000030'; g.fillRect(x - 100, y - 118, 216, 262);
    g.fillStyle = '#f3e6cc'; g.fillRect(x - 62, y - 130, 124, 260); g.fillStyle = lit; g.fillRect(x - 50, y - 118, 100, 236);
    g.fillStyle = '#f3e6cc'; g.fillRect(x - 5, y - 118, 10, 236); g.fillRect(x - 50, y - 30, 100, 9);
    for (const s of [-1, 1]) { g.fillStyle = shut; g.fillRect(x + (s < 0 ? -112 : 54), y - 130, 58, 260); g.fillStyle = '#00000022'; for (let i = 0; i < 9; i++) g.fillRect(x + (s < 0 ? -104 : 62), y - 116 + i * 27, 42, 10); }
  };
  win(235, 350, '#c9483c', '#17384f'); win(790, 390, '#e0b13c', '#ffdf94'); win(200, 1110, '#2f8a5b', '#ffdf94'); win(720, 1120, '#c9483c', '#17384f');
  // soga con ropa
  g.strokeStyle = '#f3e6cc'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 640); g.quadraticCurveTo(500, 710, W, 630); g.stroke();
  const cloth = (x, y, w, h, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w + 6, y + h); g.lineTo(x - 6, y + h); g.fill(); };
  cloth(400, 668, 75, 92, '#e8d9bb'); cloth(500, 672, 50, 60, '#c9483c'); cloth(565, 671, 50, 60, '#c9483c');
  wall = c;
}

export class World {
  constructor(on = () => {}) { this.on = on; this.H = 1800; this.reset(); }
  reset(tutorial = false) {
    Object.assign(this, { t: 0, score: 0, lives: 3, streak: 0, eaten: 0, dodged: 0, items: [], bits: [], pops: [], inv: 0, fire: 0, shake: 0, flash: 0, marks: 0, scroll: 0, next: tutorial ? 4.8 : .6, tutorial: tutorial ? 0 : 9, told: {}, over: false, munch: 0 });
    this.p = { x: W / 2, y: this.H * .64, tx: W / 2, ty: this.H * .64, vx: 0, open: false };
  }
  get mult() { return Math.min(5, 1 + Math.floor(this.streak / 5)); }
  steer(x, y) { this.p.tx = W / 2 + x * (W / 2 - 120); this.p.ty = this.H * (.64 + y * .2); }
  mouth() { const { x, y } = this.p, f = this.face; if (!f) return { x, y: y + 72 }; const s = HEAD / f.fw; return { x: x - (f.mx - f.cx) * s, y: y + (f.my - f.cy) * s }; }
  pop(t, x, y, color = '#ffd23f', px = 58, life = 1.1) { this.pops.push({ t, x: clamp(x, 220, 780), y, color, px, life, max: life }); }
  burst(x, y, colors, n = 14, v = 520) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), q = rnd(.3, 1) * v; this.bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 160, r: rnd(7, 17), c: colors[i % colors.length], life: rnd(.4, .85) }); } }
  once(id, t, y) { if (this.told[id] || this.demo) return; this.told[id] = 1; this.pop(t, W / 2, this.H * (y ?? .36), '#fff', 62, 2.3); }

  spawn(id, x) {
    const k = KINDS[id], hard = 1 - Math.exp(-this.t / 60), fall = (2.7 - 1.5 * hard) * (k.fast ?? 1), dir = Math.random() < .5 ? 1 : -1;
    const it = { id, k, a: rnd(-.3, .3), wait: k.wait ?? 0, age: 0, dir, x: clamp(x ?? rnd(90, W - 90), 90, W - 90), y: -110, vy: (this.H + 220) / fall, vx: (k.vx ?? 0) * dir };
    if (k.side) { it.x = dir > 0 ? -110 : W + 110; it.y0 = it.y = clamp(this.p.y + rnd(-160, 160), this.H * .36, this.H * .84); it.vy = 0; it.vx = dir * (W + 220) / fall; it.a = 0; }
    if (k.sway) it.x0 = it.x = clamp(it.x, 280, 720);
    this.items.push(it); return it;
  }
  choose() {
    const t = this.t, r = Math.random(), px = this.p.x;
    if (this.lives < 3 && t > 20 && t - (this.lastMate ?? 0) > 22 && r < .3) { this.lastMate = t; this.once('mate', 'El mate te cura'); return this.spawn('mate'); }
    if (r < .46) return this.spawn('empanada');
    if (t > 14 && r < .58) { this.once('aji', '¡Picante! Boca cerrada'); return this.spawn('aji', Math.random() < .6 ? px : undefined); }
    const pool = ['ojota', 'ojota', 'pelota']; if (t > 8) pool.push('boleta', 'maceta'); if (t > 18) pool.push('paloma', 'maceta', 'paloma');
    this.spawn(pool[Math.floor(Math.random() * pool.length)], Math.random() < .55 ? px + rnd(-110, 110) : undefined);
  }
  hurt(it) {
    this.lives--; this.streak = 0; this.inv = 1.5; this.shake = .45; this.flash = 1; this.marks++; this.last = null;
    const m = it.k.hot ? this.mouth() : { x: (it.x + this.p.x) / 2, y: (it.y + this.p.y) / 2 };
    this.burst(m.x, m.y, it.k.hot ? ['#ff8a1f', '#ffd23f', '#e5202e'] : ['#fff', '#ffd23f'], 18, 700);
    if (it.k.hot) this.fire = 1.5;
    const say = { ojota: '¡Ojotazo!', pelota: '¡Pelotazo!', maceta: '¡Macetazo!', paloma: '¡Palomazo!', boleta: '¡Vencida!', aji: '¡Pica, pica!' }[it.id];
    this.last = say; this.pop(say, this.p.x, this.p.y - 300, '#ff5470', 84, 1.2); this.on(it.k.hot ? 'burn' : 'hit', it.id);
    if (this.lives <= 0) { this.over = true; this.on('over'); }
  }
  step(dt) {
    const p = this.p, H = this.H; this.t += dt;
    const hard = 1 - Math.exp(-this.t / 60), ox = p.x, ease = 1 - Math.exp(-dt * 24);
    p.x += (p.tx - p.x) * ease; p.y += (p.ty - p.y) * ease; p.vx += ((p.x - ox) / Math.max(dt, .001) - p.vx) * Math.min(1, dt * 10);
    this.scroll += dt * (90 + 260 * hard);
    for (const k of ['inv', 'fire', 'shake', 'munch']) this[k] = Math.max(0, this[k] - dt); this.flash = Math.max(0, this.flash - dt * 3);
    if (!this.over && !this.idle) {
      if (this.tutorial === 0 && this.t > .3) { this.tutorial = 1; this.spawn('empanada', p.x); this.once('eat', 'Abrí la boca y comela', .3); }
      if (this.tutorial === 1 && this.t > 3) { this.tutorial = 2; this.spawn('ojota', p.x); this.once('dodge', '¡Esquivala!', .3); }
      if ((this.next -= dt) <= 0) { this.choose(); this.next = (.92 - .5 * hard) * rnd(.8, 1.2); }
    }
    const m = this.mouth();
    for (const it of this.items) {
      if (it.wait > 0) { it.wait -= dt; continue; }
      it.age += dt; it.x += it.vx * dt; it.y += it.vy * dt; it.a += (it.k.spin ?? 0) * it.dir * dt * (it.gone ? 2 : 1);
      if (it.gone) { it.vy += 2600 * dt; }
      else if (it.id === 'pelota' && (it.x < 75 || it.x > W - 75)) { it.x = clamp(it.x, 75, W - 75); it.vx *= -1; }
      else if (it.k.sway) { it.x = it.x0 + Math.sin(it.age * 2.6 * it.dir) * it.k.sway; it.a = Math.cos(it.age * 2.6 * it.dir) * .5; }
      else if (it.k.side) it.y = it.y0 + Math.sin(it.age * 6) * 45;
      if (it.k.side ? Math.abs(it.x - W / 2) > W / 2 + 130 : it.y > H + 130 || it.y < -400) { it.dead = true; if (!it.gone && !it.k.food && !this.over) { this.dodged++; this.score += 5; } continue; }
      if (it.gone || this.over) continue;
      const near = Math.hypot(it.x - m.x, it.y - m.y);
      if (it.k.food) {
        if (p.open && near < 135) {
          it.dead = true; this.munch = .28;
          if (it.id === 'mate') { if (this.lives < 3) { this.lives++; this.marks = Math.max(0, this.marks - 1); } else this.score += 30; this.pop('¡Riquísimo!', m.x, m.y - 330, '#8ff0b0', 66); this.burst(m.x, m.y, ['#8ff0b0', '#ff5470'], 14); this.on('heal'); }
          else { const was = this.mult; this.streak++; this.eaten++; this.score += 10 * this.mult; this.pop('+' + 10 * this.mult, m.x + 170, m.y - 60); this.burst(m.x, m.y, ['#e9a23b', '#f6c566', '#a65b1e'], 9, 380);
            if (this.mult > was) this.pop(`¡Todo vale x${this.mult}!`, W / 2, H * .3, '#8ff0b0', 74, 1.4); this.on('eat', this.mult); }
        } else if (!p.open && near < 80 && !this.demo && this.t - (this.nag ?? -9) > 4) { this.nag = this.t; this.pop('¡Abrí la boca!', p.x, p.y - 290, '#fff', 56); }
      } else if (it.k.hot) { if (p.open && near < 100 && !this.inv) { it.dead = true; this.hurt(it); } }
      else if (!this.inv && ((it.x - p.x) / (92 + it.k.r)) ** 2 + ((it.y - p.y) / (128 + it.k.r)) ** 2 < 1) {
        this.hurt(it); it.gone = true; const s = Math.sign(it.x - p.x) || it.dir; it.vx = s * rnd(350, 620); it.vy = -rnd(700, 950); it.dir = s; if (!it.k.spin) it.k = { ...it.k, spin: 6, side: false, sway: 0 };
      }
    }
    if (this.fire > 0 && Math.random() < dt * 70) this.bits.push({ x: m.x + rnd(-25, 25), y: m.y, vx: rnd(-160, 160), vy: rnd(200, 520), r: rnd(16, 34), c: ['#ff8a1f', '#ffd23f', '#e5202e'][Math.floor(rnd(0, 3))], life: .45 });
    for (const b of this.bits) { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt; }
    for (const q of this.pops) { q.life -= dt; q.y -= 45 * dt; }
    this.items = this.items.filter(i => !i.dead); this.bits = this.bits.filter(b => b.life > 0); this.pops = this.pops.filter(q => q.life > 0);
  }

  /* dibujo */
  draw(g, hud = true, words = true) {
    const H = this.H; wall ?? paintWall(); g.save();
    if (this.shake && !calm) g.translate(rnd(-1, 1) * 40 * this.shake, rnd(-1, 1) * 40 * this.shake);
    for (let y = this.scroll % TILE - TILE; y < H; y += TILE) g.drawImage(wall, 0, y, W, TILE + 2);
    const dusk = clamp((this.t - 25) / 15, 0, 1), night = clamp((this.t - 60) / 20, 0, 1); // atardece y se hace de noche
    if (!this.demo && dusk) { g.fillStyle = `rgba(${200 - 185 * night},${70 - 50 * night},${60 + 10 * night},${.22 * dusk + .34 * night})`; g.fillRect(-50, -50, W + 100, H + 100); }
    this.body(g); this.head(g);
    for (const it of this.items) {
      if (it.wait > 0) { if (Math.floor(it.wait * 8) % 2 === 0) { const x = it.k.side ? (it.dir > 0 ? 75 : W - 75) : it.x, y = it.k.side ? it.y0 : 260; g.fillStyle = '#ff5470'; g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(x, y, 50, 0, TAU); g.fill(); g.stroke(); text(g, '!', x, y + 4, 66, '#fff', 0); } continue; }
      const s = it.k.size * 1.06; g.save(); g.translate(it.x, it.y); if (it.k.side && it.dir < 0) g.scale(-1, 1); g.rotate(it.a); if (stickers[it.id]) g.drawImage(stickers[it.id], -s / 2, -s / 2, s, s); g.restore();
    }
    for (const b of this.bits) { g.globalAlpha = Math.min(1, b.life * 4); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fill(); } g.globalAlpha = 1;
    if (words) for (const q of this.pops) { const k = q.max - q.life, z = calm ? 1 : k < .12 ? .5 + k * 5 : 1.1 - Math.min(.1, k - .12); g.globalAlpha = Math.min(1, q.life * 4); let px = q.px; g.font = `${px}px ${FONT}`; px *= Math.min(1, 900 / g.measureText(q.t).width); const half = Math.min(470, g.measureText(q.t).width / 2 + 20); text(g, q.t, clamp(q.x, half, W - half), q.y, px * z, q.color); } g.globalAlpha = 1;
    if (this.flash && !calm) { g.fillStyle = `rgba(255,60,80,${this.flash * .35})`; g.fillRect(-50, -50, W + 100, H + 100); }
    g.restore(); if (hud) this.hud(g);
  }
  hud(g) {
    text(g, this.score, 44, 84, 104, '#ffd23f', .18, 'left'); if (this.mult > 1) text(g, 'x' + this.mult, 48, 178, 60, '#8ff0b0', .2, 'left');
    for (let i = 0; i < 3; i++) { g.save(); g.translate(W - 80 - i * 104, 76); g.scale(1.55, 1.55); g.beginPath(); g.moveTo(0, 28); g.bezierCurveTo(-52, -6, -24, -42, 0, -17); g.bezierCurveTo(24, -42, 52, -6, 0, 28); g.fillStyle = i < this.lives ? '#ff5470' : '#22162b88'; g.strokeStyle = '#fff'; g.lineWidth = 5; g.fill(); g.stroke(); g.restore(); }
  }
  // Cuerpito que cuelga de la cabeza y se hamaca con el movimiento.
  body(g) {
    const p = this.p, f = this.face, chin = f ? (Math.max(...f.pts.map(q => q[1])) - f.cy) * HEAD / f.fw : 165, sw = clamp(-p.vx / 2600, -.55, .55), w = Math.sin(this.t * 9) * .13;
    g.save(); g.translate(p.x, p.y + chin - 18); g.rotate(sw); g.lineCap = 'round';
    const limb = (pts, color, width) => { for (const [c, l] of [['#fff', width + 24], [INK, width + 12], [color, width]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(...pts[0]); g.quadraticCurveTo(...pts[1], ...pts[2]); g.stroke(); } };
    limb([[-22, 120], [-30, 160], [-34 + sw * 60 - w * 90, 205]], '#2d3f73', 28); limb([[22, 120], [30, 160], [34 + sw * 60 + w * 90, 205]], '#2d3f73', 28);
    limb([[-40, 40], [-90, 50 - w * 120], [-112, 5 - w * 180]], '#fff2d8', 20); limb([[40, 40], [90, 50 + w * 120], [112, 5 + w * 180]], '#fff2d8', 20);
    const torso = () => { g.beginPath(); g.moveTo(-46, 8); g.lineTo(46, 8); g.quadraticCurveTo(58, 80, 44, 138); g.lineTo(-44, 138); g.quadraticCurveTo(-58, 80, -46, 8); g.closePath(); };
    torso(); g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 24; g.stroke(); g.strokeStyle = INK; g.lineWidth = 12; g.stroke(); g.fillStyle = '#ffd23f'; g.fill();
    g.save(); torso(); g.clip(); g.fillStyle = '#e5533d'; for (let y = 30; y < 140; y += 42) g.fillRect(-70, y, 140, 19); g.restore(); g.restore();
  }
  head(g) {
    const p = this.p, f = this.face; g.save(); g.translate(p.x, p.y);
    if (this.munch) g.scale(1 + .1 * Math.sin(this.munch * 45), 1 - .08 * Math.sin(this.munch * 45));
    if (this.inv && this.inv < 1.1 && !this.over && Math.floor(this.inv * 12) % 2) g.globalAlpha = .55;
    if (f) {
      const s = HEAD / f.fw, q = f.pts.map(([x, y]) => { const dx = -(x - f.cx) * s, dy = (y - f.cy) * s; return [dx * 1.07, dy * (dy < 0 ? 1.2 : 1.04)]; });
      const path = () => { g.beginPath(); const n = q.length, mid = i => [(q[i % n][0] + q[(i + 1) % n][0]) / 2, (q[i % n][1] + q[(i + 1) % n][1]) / 2]; g.moveTo(...mid(0)); for (let i = 1; i <= n; i++) g.quadraticCurveTo(...q[i % n], ...mid(i)); g.closePath(); };
      path(); g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 26; g.stroke(); g.fillStyle = INK; g.fill();
      g.save(); path(); g.clip(); g.scale(-s, s); g.drawImage(f.frame, -f.cx, -f.cy); g.restore();
    } else this.cartoon(g);
    g.globalAlpha = 1;
    // una curita por cada golpe
    for (let i = 0; i < Math.min(3, this.marks); i++) { g.save(); g.translate([-62, 70, 5][i], [-105, -70, -150][i]); g.rotate([-.5, .6, .1][i]); g.fillStyle = '#f2b98a'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-42, -15, 84, 30, 15); g.fill(); g.stroke(); g.fillStyle = '#fbe0c6'; g.fillRect(-15, -12, 30, 24); g.restore(); }
    g.restore();
  }
  cartoon(g) {
    const o = this.p.open, dead = this.inv > .7 || this.over; g.lineJoin = g.lineCap = 'round';
    const skull = () => { g.beginPath(); g.ellipse(0, 0, 132, 168, 0, 0, TAU); }; skull(); g.strokeStyle = '#fff'; g.lineWidth = 32; g.stroke(); g.strokeStyle = INK; g.lineWidth = 16; g.stroke(); g.fillStyle = '#f0b58a'; g.fill();
    g.fillStyle = '#4a2a1c'; g.save(); skull(); g.clip(); g.beginPath(); g.moveTo(-150, -50); g.quadraticCurveTo(-110, -120, -30, -105); g.quadraticCurveTo(70, -90, 150, -45); g.lineTo(150, -200); g.lineTo(-150, -200); g.fill(); g.restore();
    g.strokeStyle = INK; g.lineWidth = 11;
    for (const x of [-50, 50]) { if (dead) { g.beginPath(); g.moveTo(x - 18, -36); g.lineTo(x + 18, 0); g.moveTo(x + 18, -36); g.lineTo(x - 18, 0); g.stroke(); } else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, -18, 27, 32, 0, 0, TAU); g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x, -25, 12, 0, TAU); g.fill(); } }
    g.lineWidth = 9; g.beginPath(); g.moveTo(-6, 12); g.quadraticCurveTo(24, 34, -8, 40); g.stroke();
    if (o) { g.fillStyle = '#6d1525'; g.beginPath(); g.ellipse(0, 92, 48, 42, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ff7a8c'; g.beginPath(); g.ellipse(0, 116, 26, 14, 0, 0, TAU); g.fill(); }
    else { g.beginPath(); g.moveTo(-38, 86); g.quadraticCurveTo(0, 108, 38, 86); g.stroke(); }
  }
}
