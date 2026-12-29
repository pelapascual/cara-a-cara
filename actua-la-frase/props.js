// Vestuario dibujado a mano. Origen entre los ojos; la cara mide 200 de ancho. a.m = boca, a.chin = mentón, a.top = frente.
const P = (g, fill, d, stroke, w = 6) => { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(p); } };
const O = (g, x, y, rx, ry, fill, stroke, w = 6) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(); } };
const INK = '#17121c', at = (g, x, y, fn) => { g.save(); g.translate(x, y); fn(); g.restore(); };
const mirror = (g, fn) => { fn(); g.save(); g.scale(-1, 1); fn(); g.restore(); };

export const PROPS = {
  villano(g, a, t) {
    at(g, 0, a.top, () => { P(g, INK, 'M-92 -12L-104 -190Q0 -214 104 -190L92 -12Z'); P(g, '#c3152f', 'M-94 -14L-98 -56Q0 -74 98 -56L94 -14Z'); P(g, INK, 'M-160 -4Q0 -52 160 -4Q168 10 150 16Q0 -22 -150 16Q-168 10 -160 -4Z'); P(g, null, 'M-78 -178L-70 -84', '#4b4058', 9); });
    at(g, 0, a.m - 24, () => mirror(g, () => P(g, INK, 'M0 -4C22 -20 48 -10 66 8C82 22 104 18 104 -4C104 -16 90 -18 88 -8C108 -44 128 14 92 28C62 40 30 14 0 12Z')));
    O(g, 46, 2, 36, 36, 'rgba(215,255,79,.14)', '#e8c24a', 7); P(g, null, 'M80 14Q112 90 96 190', '#e8c24a', 3);
    at(g, 0, a.chin + 30, () => mirror(g, () => P(g, '#c3152f', 'M20 60L70 -34L190 -70L330 1200L60 1200Z', INK, 8)));
  },
  galan(g, a) {
    at(g, 0, a.top, () => { P(g, '#2b1710', 'M-106 70C-138 -10 -112 -92 -40 -104C10 -132 96 -110 116 -50C128 -8 120 40 106 72C104 30 92 4 70 -6C40 14 -10 10 -46 -14C-70 6 -98 26 -106 70Z'); P(g, null, 'M-74 -34C-30 -84 30 -84 82 -46M-54 -58C-14 -98 44 -96 84 -70', '#6d3a22', 6); });
    at(g, 0, a.m, () => { P(g, null, 'M-92 16Q0 2 78 8', '#2f7d3b', 8); P(g, '#2f7d3b', 'M-40 10Q-56 -18 -28 -20Q-22 0 -40 10Z'); O(g, 98, 4, 33, 31, '#d3143f'); P(g, null, 'M82 2Q98 -20 114 2Q104 22 90 12Q90 0 100 2', '#7f0523', 5); });
    at(g, 0, a.chin + 20, () => mirror(g, () => P(g, '#fff', 'M4 90L50 -20L150 20L230 1200L4 1200Z', '#e2c9d2', 5)));
  },
  relator(g, a) {
    P(g, null, `M-112 10C-120 ${a.top - 80} 120 ${a.top - 80} 112 10`, INK, 20); P(g, null, `M-112 10C-120 ${a.top - 80} 120 ${a.top - 80} 112 10`, '#3d4650', 8);
    mirror(g, () => { O(g, 116, 18, 28, 44, INK); O(g, 122, 18, 17, 30, '#ffe14a'); });
    P(g, null, `M-112 50Q-116 ${a.m + 30} -52 ${a.m + 28}`, INK, 9); O(g, -44, a.m + 26, 22, 17, INK); O(g, -48, a.m + 22, 9, 6, '#59636e');
    at(g, 0, a.chin + 40, () => { g.save(); g.clip(new Path2D('M-210 20Q0 -44 210 20L300 1200L-300 1200Z')); g.fillStyle = '#6fb7f0'; g.fillRect(-300, -60, 600, 1300); for (const x of [-250, -150, -50, 50, 150, 250]) P(g, '#fff', `M${x - 24} -10H${x + 24}V1200H${x - 24}Z`); g.restore(); P(g, null, 'M-210 20Q0 -44 210 20', INK, 7); });
  },
  fantasma(g, a, t) {
    const s = Math.sin(t * 2) * 10; g.fillStyle = 'rgba(238,250,255,.95)';
    g.beginPath(); g.moveTo(-300, 1300); g.bezierCurveTo(-230 + s, 160, -180, a.top - 130, 0, a.top - 120); g.bezierCurveTo(180, a.top - 130, 230 + s, 160, 300, 1300); g.closePath(); g.ellipse(0, (a.top + a.chin) / 2 + 6, 96, (a.chin - a.top) / 2 + 4, 0, 0, Math.PI * 2, true); g.fill();
    P(g, null, `M-140 ${a.top}Q-176 160 -150 460M150 ${a.top + 20}Q186 200 150 470M-70 ${a.chin + 60}Q-90 300 -60 480M64 ${a.chin + 60}Q90 300 70 480`, '#a9cbd8', 6);
    g.globalAlpha = .3; O(g, 0, (a.top + a.chin) / 2 + 6, 96, (a.chin - a.top) / 2 + 4, '#8fe3f5'); g.globalAlpha = .35; O(g, -46, 4, 38, 30, '#1c3a52'); O(g, 46, 4, 38, 30, '#1c3a52'); g.globalAlpha = 1;
    at(g, 0, a.chin + 150, () => { g.strokeStyle = '#5d6b75'; g.lineWidth = 13; for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(i * 50, i * i * -6 + 40, 30, 17, i * -.25, 0, 7); g.stroke(); } });
  },
  politico(g, a) {
    at(g, 0, a.top, () => { P(g, '#5d5148', 'M-106 66C-122 -10 -100 -66 -26 -76C50 -90 112 -56 108 66C98 26 86 6 66 -8C24 -20 -30 -14 -60 0C-84 14 -98 34 -106 66Z'); P(g, null, 'M-60 -8C-20 -58 50 -60 90 -28M-52 -24C-14 -66 44 -70 80 -48', '#8b7c70', 5); });
    at(g, 0, a.chin + 30, () => {
      P(g, '#1b2b48', 'M-230 40Q-80 -30 0 10Q80 -30 230 40L330 1200H-330Z'); P(g, '#fff', 'M-46 -14L0 70L46 -14Z'); P(g, '#4a7fd0', 'M-13 10H13L20 130L0 150L-20 130Z');
      P(g, '#6fb7f0', 'M-170 6L-116 -18L560 1200H470Z'); P(g, '#fff', 'M-152 -2L-134 -10L530 1200H500Z');
      for (const [x, y, c] of [[-110, 70, '#c3152f'], [-40, 96, '#e8b72a'], [36, 90, '#2a8f55'], [108, 66, '#333']]) { P(g, null, `M${x} ${y}L${x * .5} 280`, '#111', 14); O(g, x, y - 8, 25, 32, INK); P(g, c, `M${x - 27} ${y + 4}H${x + 27}V${y + 34}H${x - 27}Z`); }
    });
  },
  diva(g, a) {
    at(g, 0, a.top, () => P(g, '#7b1436', 'M-104 60C-120 150 -112 200 -150 260C-210 200 -190 120 -176 70C-240 0 -190 -110 -100 -104C-70 -170 50 -176 84 -112C176 -130 238 -20 180 60C196 120 206 200 150 260C112 200 120 150 104 60C94 10 50 -20 6 -16C-46 -20 -92 10 -104 60Z'));
    at(g, 0, a.top, () => P(g, null, 'M-150 40C-176 -30 -130 -70 -90 -64M-60 -84C-20 -140 40 -130 60 -90M100 -76C160 -80 176 -10 150 40M-160 120Q-178 170 -156 220M160 120Q178 170 156 220', '#c93a68', 7));
    mirror(g, () => { P(g, null, 'M30 20Q26 50 36 74M54 22Q60 60 52 104', 'rgba(20,10,24,.75)', 7); O(g, 114, a.m - 6, 9, 9, '#ffe07a'); P(g, '#ffe07a', `M114 ${a.m + 4}L132 ${a.m + 44}L114 ${a.m + 84}L96 ${a.m + 44}Z`, '#b8860b', 4); });
    at(g, 0, a.chin + 34, () => { P(g, '#e04ad0', 'M-200 70Q-120 10 -60 40Q0 90 60 40Q120 10 200 70L320 1200H-320Z'); for (let i = -4; i <= 4; i++) O(g, i * 21, 14 - i * i * 2.4, 11, 11, '#fff', '#d6b9cc', 3); });
  },
  robot(g, a, t) {
    P(g, null, `M0 ${a.top - 40}V${a.top - 120}`, '#4f626e', 11); O(g, 0, a.top - 130, 20, 20, Math.sin(t * 7) > 0 ? '#ff4a4a' : '#7a1c1c', INK, 5);
    g.fillStyle = '#a9bcc7'; g.beginPath(); g.roundRect(-150, a.top - 44, 300, a.chin - a.top + 84, 34); g.roundRect(-98, a.top + 10, 196, a.chin - a.top - 14, 50); g.fill('evenodd'); g.strokeStyle = '#4f626e'; g.lineWidth = 8; g.beginPath(); g.roundRect(-150, a.top - 44, 300, a.chin - a.top + 84, 34); g.stroke(); g.beginPath(); g.roundRect(-98, a.top + 10, 196, a.chin - a.top - 14, 50); g.stroke();
    for (const x of [-126, 126]) for (const y of [a.top - 18, a.chin + 16]) O(g, x, y, 9, 9, '#4f626e');
    mirror(g, () => { P(g, '#7d929e', 'M150 -20H180V60H150Z', '#4f626e', 6); });
    g.fillStyle = 'rgba(93,255,207,.28)'; g.fillRect(-98, -28, 196, 54); g.fillStyle = '#5dffcf'; g.fillRect(-94 + (Math.sin(t * 2.5) + 1) * 90, -28, 9, 54);
    at(g, 0, a.chin + 60, () => { P(g, '#8199a6', 'M-190 10H190V1200H-190Z', '#4f626e', 8); for (let i = 0; i < 4; i++) O(g, -90 + i * 60, 70, 18, 18, ['#ff4a4a', '#ffe14a', '#5dffcf', '#fff'][(i + Math.floor(t * 3)) % 4], '#4f626e', 5); });
  },
  abuela(g, a) {
    at(g, 0, a.top, () => { O(g, 0, -92, 58, 46, '#e9e6ea', '#aaa3b0', 5); P(g, '#e9e6ea', 'M-108 76C-140 0 -110 -72 0 -78C110 -72 140 0 108 76C98 20 60 -6 0 -8C-60 -6 -98 20 -108 76Z', '#aaa3b0', 5); for (const [x, y, r] of [[-84, -26, -.7], [-34, -52, -.25], [34, -52, .25], [84, -26, .7]]) { g.save(); g.translate(x, y); g.rotate(r); P(g, '#ff8fb8', 'M-24 -15H24V15H-24Z', '#b74a78', 4); P(g, null, 'M-24 -5H24M-24 5H24', '#b74a78', 3); g.restore(); } });
    mirror(g, () => { O(g, 47, 4, 40, 36, 'rgba(255,255,255,.18)', '#b3262e', 8); P(g, null, 'M86 -4L112 -10', '#b3262e', 8); }); P(g, null, 'M-9 0Q0 -8 9 0', '#b3262e', 8);
    at(g, 0, a.chin + 34, () => { P(g, '#8a4fa3', 'M-210 90Q-110 0 0 60Q110 0 210 90L330 1200H-330Z', '#5a2b70', 7); P(g, null, 'M-150 60L-90 200M-90 44L-30 190M150 60L90 200M90 44L30 190', '#d6a8e8', 6); O(g, 0, 66, 18, 18, '#ffe07a', '#b8860b', 5); });
  },
  detective(g, a) {
    at(g, 0, a.top, () => { P(g, '#4b4a50', 'M-100 0C-112 -90 -76 -140 -30 -122Q0 -104 30 -122C76 -140 112 -90 100 0Z'); P(g, INK, 'M-101 -2L-104 -40Q0 -62 104 -40L101 -2Z'); P(g, '#4b4a50', 'M-176 22Q-110 -34 0 -30Q110 -34 176 22Q110 4 0 8Q-110 4 -176 22Z', INK, 5); });
    g.globalAlpha = .4; P(g, '#000', `M-98 ${a.top + 6}H98V-20Q0 8 -98 -20Z`); g.globalAlpha = 1;
    at(g, 0, a.chin + 10, () => { mirror(g, () => P(g, '#8f8468', 'M10 120L60 0L128 -70L200 40L330 1200H10Z', INK, 7)); P(g, '#e9e5da', 'M-34 60L0 120L34 60L0 40Z'); P(g, INK, 'M-10 84H10L16 220H-16Z'); });
  },
  vendedor(g, a, t) {
    at(g, 0, a.top, () => { P(g, '#e8b02a', 'M-108 74C-128 -20 -96 -96 0 -102C96 -96 128 -20 108 74C100 24 70 0 40 -10C-10 10 -70 0 -92 22Z'); P(g, null, 'M-70 -18C-40 -70 40 -76 78 -30', '#fff0a8', 8); });
    at(g, 0, a.chin + 34, () => { P(g, '#fff', 'M-210 60Q0 -20 210 60L330 1200H-330Z'); P(g, '#c9262c', 'M-210 60L-60 6L-10 1200H-330ZM210 60L60 6L10 1200H330Z'); mirror(g, () => P(g, '#1f6fe0', 'M0 34L84 -14V86Z', INK, 6)); O(g, 0, 36, 17, 20, '#1f6fe0', INK, 6); for (const x of [-52, -40, 44, 58]) O(g, x, 36 + (x % 3) * 6, 6, 6, '#fff04a'); });
    at(g, 176, a.top - 50, () => { g.rotate(Math.sin(t * 6) * .12); g.beginPath(); for (let i = 0; i < 28; i++) { const r = i % 2 ? 62 : 84; g.lineTo(Math.cos(i * Math.PI / 14) * r, Math.sin(i * Math.PI / 14) * r); } g.closePath(); g.fillStyle = '#fff04a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fillStyle = '#c9262c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '34px "Dela Gothic One",sans-serif'; g.fillText('¡YA!', 0, 3); });
  },
};

// Muñeco para actuar sin cámara: la boca sigue el volumen de la voz.
export function puppet(g, a, t) {
  P(g, '#c9763a', 'M-60 90H60V200H-60Z'); P(g, '#3c5a78', `M-200 1200V${a.chin + 90}Q-120 ${a.chin + 30} 0 ${a.chin + 40}Q120 ${a.chin + 30} 200 ${a.chin + 90}V1200Z`);
  mirror(g, () => O(g, 104, 16, 18, 26, '#dd8a48')); O(g, 0, 15, 104, 124, '#eb9a55');
  const blink = t % 3.1 < .12; mirror(g, () => { if (blink) P(g, null, 'M26 4H66', INK, 7); else { O(g, 46, 0, 23, 25, '#fff'); O(g, 43, 3, 11, 12, INK); } P(g, null, `M22 ${-36 - a.open * 16}Q46 ${-50 - a.open * 20} 70 ${-34 - a.open * 14}`, '#5a2c12', 9); });
  O(g, 0, 40, 17, 13, '#d97d3c'); const h = 5 + a.open * 34; O(g, 0, a.m + 4, 36, h, '#5c1020'); if (a.open > .25) { g.save(); g.beginPath(); g.ellipse(0, a.m + 4, 36, h, 0, 0, 7); g.clip(); O(g, 0, a.m + 6 + h, 24, 15, '#e8596b'); g.restore(); }
}
