// Dibuja las caras. Todos los valores van de 0 a 1, salvo side, lookX, lookY, roll y yaw (-1 a 1).
// Izquierda y derecha son las de la pantalla, como en un espejo.
const INK = '#241018';

export const NEUTRAL = {
  smile: 0, frown: 0, open: 0, pucker: 0, side: 0, browIn: 0, browL: 0, browR: 0, browDown: 0,
  eyeL: 0, eyeR: 0, wide: 0, lookX: 0, lookY: 0, cross: 0, roll: 0, yaw: 0,
};

const SKINS = {
  beto:   { bg: '#ffc928', skin: '#f3b58a', dark: '#dc8f64', hair: '#5b2a18', cut: 'corto', shirt: '#1f7a8c', extra: 'bigote' },
  lola:   { bg: '#ff8fb1', skin: '#ffd2b0', dark: '#eda783', hair: '#d8401f', cut: 'rulos', shirt: '#fff4e0' },
  tincho: { bg: '#38b6a0', skin: '#c98358', dark: '#a7643d', hair: '#241018', cut: 'cresta', shirt: '#ff5a36' },
  nora:   { bg: '#8ec5ff', skin: '#fbd9c0', dark: '#e3ad90', hair: '#b9b3c4', cut: 'rodete', shirt: '#7a3fa0', extra: 'anteojos' },
  mumi:   { bg: '#ff7a4d', skin: '#8f5638', dark: '#6f3d25', hair: '#1c0f14', cut: 'afro', shirt: '#ffc928' },
  ciro:   { bg: '#c5a3ff', skin: '#ffcfa6', dark: '#eba577', hair: '#f0b429', cut: 'flequillo', shirt: '#241018' },
  pocho:  { bg: '#a8d94a', skin: '#efa984', dark: '#d28059', hair: '#5b2a18', cut: 'pelado', shirt: '#e8323c', extra: 'barba' },
  orlok:  { bg: '#6d8f9c', skin: '#e4e2c9', dark: '#b9b795', hair: '#241018', cut: 'pelado', shirt: '#241018', extra: 'colmillos', ears: 'punta' },
  dracula:{ bg: '#c21f3a', skin: '#f0e4de', dark: '#c9b3b0', hair: '#160a12', cut: 'pico', shirt: '#160a12', extra: 'colmillos', cape: '#7a0f22' },
  charlot:{ bg: '#d9d4c7', skin: '#f7ece0', dark: '#cdbfb0', hair: '#1c1418', cut: 'rulos2', shirt: '#2f2a2e', extra: 'bigotito', hat: 'bombin' },
  frank:  { bg: '#7b5cc4', skin: '#9ccb6b', dark: '#6f9c48', hair: '#161016', cut: 'chato', shirt: '#3c3340', bolts: true },
  lobo:   { bg: '#27406e', skin: '#d9a679', dark: '#6b4022', hair: '#6b4022', cut: 'peludo', shirt: '#b8452f', extra: 'colmillos', ears: 'lobo', moon: true },
  bruja:  { bg: '#ff9f2e', skin: '#a8cf5f', dark: '#7da33b', hair: '#4b2a6b', cut: 'largo', shirt: '#241018', hat: 'bruja', nose: true },
  holmes: { bg: '#9fc7a8', skin: '#f6cfae', dark: '#dba37d', hair: '#6a3d1f', cut: 'corto', shirt: '#8a5a34', hat: 'detective' },
  vaquero:{ bg: '#f6b15a', skin: '#cf8a5b', dark: '#a9683d', hair: '#3a1f14', cut: 'corto', shirt: '#2f6f8f', extra: 'barba', hat: 'vaquero' },
  diva:   { bg: '#f2c6d8', skin: '#fbe3d3', dark: '#e0b5a0', hair: '#160f1a', cut: 'melena', shirt: '#8f1d4f' },
  payaso: { bg: '#4cc3e0', skin: '#fff6ee', dark: '#e3d2c8', hair: '#f0452f', cut: 'payaso', shirt: '#ffc928', clown: true },
  uma:    { bg: '#ffe08a', skin: '#d99a6c', dark: '#b87749', hair: '#2b1a3d', cut: 'largo', shirt: '#ff5a36' },
};

export const FACES = [
  { id: 'sonrisa',   who: 'lola',   lvl: 1, name: 'Sonrisa de foto escolar', p: { smile: 1 } },
  { id: 'sorpresa',  who: 'mumi',   lvl: 1, name: '¡No te lo puedo creer!', p: { open: .8, browIn: 1, browL: 1, browR: 1, wide: 1 } },
  { id: 'beso',      who: 'beto',   lvl: 1, name: 'Beso de tío', p: { pucker: 1 } },
  { id: 'grito',     who: 'tincho', lvl: 1, name: '¡Goooool!', p: { open: 1, eyeL: 1, eyeR: 1 } },
  { id: 'carcajada', who: 'pocho',  lvl: 1, name: 'Se tentó', p: { smile: 1, open: .75 } },
  { id: 'enojo',     who: 'nora',   lvl: 1, name: 'Quién rompió el florero', p: { browDown: 1, frown: .5 } },
  { id: 'dormido',   who: 'ciro',   lvl: 2, name: 'Siesta en el bondi', p: { eyeL: 1, eyeR: 1, roll: .9, open: .4 } },
  { id: 'guino',     who: 'uma',    lvl: 2, name: 'Guiño cómplice', p: { eyeL: 1, smile: .85 } },
  { id: 'costado',   who: 'pocho',  lvl: 2, name: 'Mmm, no sé', p: { side: 1, browDown: .4 } },
  { id: 'sospecha',  who: 'beto',   lvl: 2, name: 'Te estoy viendo', p: { lookX: 1, browDown: .7 } },
  { id: 'paciencia', who: 'nora',   lvl: 2, name: 'Paciencia, Señor', p: { lookY: -1, browIn: .8, browL: .6, browR: .6 } },
  { id: 'furia',     who: 'tincho', lvl: 2, name: 'Bocinazo en la esquina', p: { open: .9, browDown: 1 } },
  { id: 'silbido',   who: 'ciro',   lvl: 3, name: 'Yo no fui', p: { yaw: .9, pucker: 1, browIn: .8, browL: .8, browR: .8 } },
  { id: 'bizco',     who: 'mumi',   lvl: 3, name: 'Mirando la mosca', p: { cross: 1, open: .4 } },
  { id: 'besoguino', who: 'lola',   lvl: 3, name: 'Chau, bombón', p: { pucker: 1, eyeR: 1, roll: -.6 } },
  { id: 'tortolo',   who: 'uma',    lvl: 3, name: 'Selfie de perfil torcido', p: { roll: 1, pucker: .9, browIn: .8, browL: .8, browR: .8 } },
  { id: 'pirata',    who: 'beto',   lvl: 3, name: 'Pirata en altamar', p: { eyeR: 1, side: -1, open: .3 } },
  { id: 'puchero',   who: 'ciro',   lvl: 3, name: 'Se cayó el helado', p: { browIn: 1, frown: 1, roll: .5 } },
  // Personajes de cine, en dibujos propios
  { id: 'orlok',   set: 'cine', who: 'orlok',   lvl: 1, name: 'El vampiro del cine mudo', p: { open: .45, browIn: 1, browL: 1, browR: 1, wide: 1 } },
  { id: 'payaso',  set: 'cine', who: 'payaso',  lvl: 1, name: 'El payaso de la función', p: { smile: 1, open: .8, browIn: .8, browL: .9, browR: .9 } },
  { id: 'lobo',    set: 'cine', who: 'lobo',    lvl: 1, name: 'El hombre lobo', p: { open: 1, browDown: 1 } },
  { id: 'diva',    set: 'cine', who: 'diva',    lvl: 1, name: 'El beso final de la diva', p: { pucker: 1, eyeL: 1, eyeR: 1 } },
  { id: 'dracula', set: 'cine', who: 'dracula', lvl: 2, name: 'El conde Drácula', p: { smile: .9, open: .3, browDown: .9 } },
  { id: 'frank',   set: 'cine', who: 'frank',   lvl: 2, name: 'La criatura de Frankenstein', p: { eyeL: 1, eyeR: 1, open: .45, roll: -.8 } },
  { id: 'vaquero', set: 'cine', who: 'vaquero', lvl: 2, name: 'Duelo al mediodía', p: { browDown: 1, side: 1 } },
  { id: 'holmes',  set: 'cine', who: 'holmes',  lvl: 2, name: 'Sherlock tiene una pista', p: { lookX: 1, browIn: .5, browL: 1, browR: 1 } },
  { id: 'bruja',   set: 'cine', who: 'bruja',   lvl: 3, name: 'La bruja del bosque', p: { eyeL: 1, smile: 1, open: .6 } },
  { id: 'charlot', set: 'cine', who: 'charlot', lvl: 3, name: 'El vagabundo del bombín', p: { side: -1, browIn: 1, browL: 1, browR: 1, roll: .7 } },
].map(f => ({ set: 'barrio', ...f, p: { ...NEUTRAL, ...f.p } }));

const n = v => Math.round(v * 10) / 10;
let uid = 0;

function hairBack(s) {
  const h = s.hair, blob = (r, a) => a.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${h}"/>`).join('');
  if (s.cut === 'payaso') return blob(29, [[42, 84], [30, 112], [46, 134], [198, 84], [210, 112], [194, 134]]);
  if (s.cut === 'rulos2') return blob(17, [[52, 88], [48, 108], [188, 88], [192, 108]]);
  if (s.cut === 'melena') return `<path d="M38 164C30 70 66 32 120 32s90 38 82 132q-22 14-44 0H82q-22 14-44 0Z" fill="${h}"/>`;
  if (s.cut === 'peludo') return `<path d="M120 26 98 38 76 36 66 56 46 64 50 86 34 104 46 122 34 144 52 156 48 180 70 184 78 206 98 200 120 214l22-14 20 6 8-22 22-4-4-24 18-12-12-22 12-18-16-18 4-22-20-8-10-20-22 2Z" fill="${h}"/>`;
  if (s.cut === 'afro') return `<circle cx="120" cy="86" r="88" fill="${h}"/>`;
  if (s.cut === 'rulos') return [[52, 92], [44, 128], [50, 162], [188, 92], [196, 128], [190, 162], [76, 58], [120, 42], [164, 58]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30" fill="${h}"/>`).join('');
  if (s.cut === 'largo') return `<path d="M42 210V112C42 60 76 30 120 30s78 30 78 82v98q-20 10-40 0H82q-20 10-40 0Z" fill="${h}"/>`;
  if (s.cut === 'rodete') return `<circle cx="120" cy="28" r="25" fill="${h}"/><ellipse cx="120" cy="92" rx="77" ry="62" fill="${h}"/>`;
  if (s.cut === 'cresta') return `<path d="M88 62 82 18l18 18 6-30 16 24L138 4l4 32 20-16-10 44Z" fill="${h}"/>`;
  return '';
}
function hairFront(s, yaw) {
  const h = s.hair, x = n(yaw * 9);
  const d = {
    corto: 'M50 112C46 62 80 38 122 38s74 26 68 74c-8-10-10-22-14-32-28 6-70 6-104-6-8 12-12 24-22 38Z',
    rulos: 'M56 96C56 60 88 46 120 46s64 14 64 50c-14-4-24-12-30-22-10 12-24 14-36 6-14 14-40 12-62 16Z',
    flequillo: 'M48 104C44 56 82 36 120 36s76 20 72 68q-10-6-14-14l-10 8-12-12-12 14-13-14-12 14-13-14-12 13-12-11q-6 10-34 12Z',
    rodete: 'M50 108c0-44 34-62 70-62s70 18 70 62c-16-28-42-40-70-42-28 2-54 14-70 42Z',
    largo: 'M50 124c0-56 30-80 72-80s68 26 68 80c-10-26-42-32-62-58-16 28-56 26-78 58Z',
    pico: 'M50 112C44 60 80 36 120 36s76 24 70 76c-6-18-14-32-34-38-16-2-26 6-36 22-10-16-20-24-36-22-20 6-28 20-34 38Z',
    chato: 'M48 92V34h144v58l-12-16-12 12-12-14-12 14-12-14-12 14-12-14-12 14-12-14-12 14-12-12Z',
    melena: 'M50 118C46 60 80 38 120 38s74 22 70 80c-6-14-8-24-10-30H60c-2 8-6 18-10 30Z',
    peludo: 'M52 104C52 62 84 42 120 42s68 20 68 62l-14-20-10 10-12-14-14 12-18-14-18 14-14-12-12 14-10-10Z',
    rulos2: 'M54 92C58 60 90 46 120 46s62 14 66 46c-20-12-44-16-66-16s-46 4-66 16Z',
    afro: 'M52 104c6-36 36-50 68-50s62 14 68 50c-18-24-44-30-68-30s-50 6-68 30Z',
  }[s.cut];
  return d ? `<path d="${d}" fill="${h}" stroke="${h}" stroke-width="6" stroke-linejoin="round" transform="translate(${x} ${s.cut === 'afro' ? -16 : -5})"/>`
    : s.cut === 'pelado' ? `<path d="M92 58q18-10 40-6" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".5"/>` : '';
}

const HATS = {
  bombin: `<path d="M66 62C62 16 90 0 120 0s58 16 54 62Z" fill="#241018"/><path d="M65 50h110v13H65Z" fill="#6a5f66"/><path d="M36 58q84 22 168 0 6 18-20 20-64 10-128 0-26-2-20-20Z" fill="#241018"/>`,
  bruja: `<path d="M68 62 104-6q14-20 34-6l-12 12 46 62Z" fill="#241018"/><path d="M72 46h92l10 18H66Z" fill="#7a3fa0"/><path d="M22 66q98-26 196 0-4 16-98 16T22 66Z" fill="#241018"/>`,
  detective: `<path d="M50 74C50 26 84 10 120 10s70 16 70 64Z" fill="#b98a55"/><path d="M120 10v60M84 20q-10 24-10 52M156 20q10 24 10 52M54 48q66-12 132 0" stroke="#7b5227" stroke-width="4" fill="none"/><path d="M56 70q64-26 128 0 4 18-64 14-68 4-64-14Z" fill="#8f6233"/><circle cx="120" cy="10" r="8" fill="#7b5227"/>`,
  vaquero: `<path d="M66 64C66 14 84 0 100 6q20 10 40 0c16-6 34 8 34 58Z" fill="#8a4b25"/><path d="M66 48h108v15H66Z" fill="#241018"/><path d="M8 48q18 14 58 14h108q40 0 58-14 0 34-56 34H64Q8 82 8 48Z" fill="#a35c30"/>`,
};

function eye(x, y, shut, p, inward, id, s) {
  if (shut > .72) {
    const up = p.smile > .5 ? -9 : 9;
    return `<path d="M${x - 17} ${y + 3}q17 ${up * 1.5} 34 0" class="l" stroke-width="6"/>`;
  }
  const rx = 17 + 2 * p.wide, ry = (18 + 6 * p.wide) * (1 - shut * .75) * (1 - .22 * Math.max(0, p.smile)) * (1 - .22 * p.browDown);
  const px = x + p.lookX * 9 + inward * p.cross * 10, py = y + p.lookY * 9;
  return `<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath>
<ellipse cx="${x}" cy="${y}" rx="${n(rx)}" ry="${n(ry)}" fill="#fff" stroke="${INK}" stroke-width="4"/>
<g clip-path="url(#${id})"><circle cx="${n(px)}" cy="${n(py)}" r="9" fill="${INK}"/><circle cx="${n(px + 3)}" cy="${n(py - 3)}" r="3" fill="#fff"/></g>`;
}

function mouth(p, fangs) {
  const pk = p.pucker, cx = 120 + p.side * 20;
  if (pk > .45 && p.open < .45) {
    const r = 1.15 - pk * .25;
    return `<g transform="translate(${n(cx)} 170) scale(${n(r)})"><path d="M-17 0q4-15 12-13 5 1 5 4 0-3 5-4 8-2 12 13-4 16-17 16T-17 0Z" fill="#d92f45" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-7 1q7 4 14 0" class="l" stroke-width="4"/></g>
<path d="M${n(cx + 32)} 158q6 8 0 17M${n(cx - 32)} 158q-6 8 0 17" class="l" stroke-width="3.5" opacity=".55"/>`;
  }
  const w = 27 + 15 * p.smile - 12 * pk - 5 * p.open - 5 * Math.abs(p.side), c = -13 * p.smile + 9 * p.frown;
  const tilt = -p.side * 13, my = 166 - 4 * p.open;
  if (p.open < .14) {
    const q = 17 * p.smile - 17 * p.frown;
    return `<g transform="translate(${n(cx)} ${n(my)}) rotate(${n(tilt)})"><path d="M${n(-w)} ${n(c)}Q0 ${n(q * 1.5 + 2)} ${n(w)} ${n(c)}" class="l" stroke-width="6.5"/>
${p.smile > .5 ? `<path d="M${n(-w - 5)} ${n(c + 3)}q0-7 6-8M${n(w + 5)} ${n(c + 3)}q0-7-6-8" class="l" stroke-width="4"/>` : ''}</g>`;
  }
  const h = 50 * p.open, up = 7 * p.smile - 10 * p.frown - h * .5 * (1 - p.smile), id = 'm' + (++uid);
  const d = `M${n(-w)} ${n(c)}Q0 ${n(up)} ${n(w)} ${n(c)}C${n(w * 1.05)} ${n(h * 1.15)} ${n(-w * 1.05)} ${n(h * 1.15)} ${n(-w)} ${n(c)}Z`;
  return `<g transform="translate(${n(cx)} ${n(my)}) rotate(${n(tilt)})"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#5a0f22"/>
<g clip-path="url(#${id})"><ellipse cx="0" cy="${n(h * .9)}" rx="${n(w * .7)}" ry="${n(h * .35)}" fill="#f0616d"/><path d="M${n(-w)} ${n(c - 14)}H${n(w)}V${n(Math.min(c, up) * .5 + 4 + h * .1)}Q0 ${n(up * .5 + 10 + h * .1)} ${n(-w)} ${n(Math.min(c, up) * .5 + 4 + h * .1)}Z" fill="#fff"/>${fangs ? `<path d="M${n(-w * .6)} ${n(up * .4)}h${n(w * .32)}l${n(-w * .16)} ${n(20 + h * .25)}ZM${n(w * .28)} ${n(up * .4)}h${n(w * .32)}l${n(-w * .16)} ${n(20 + h * .25)}Z" fill="#fff" stroke="${INK}" stroke-width="2"/>` : ''}</g>
<path d="${d}" class="l" stroke-width="5.5" stroke-linejoin="round"/></g>`;
}

export function drawFace(p, who, label = '') {
  const s = SKINS[who], id = 'e' + (++uid), fx = p.yaw * 24, jaw = p.open * 20;
  const by = 82, bt = 14 * p.browDown;
  const brow = (x, dir, outer) => { // dir: 1 = la punta de adentro está a la derecha
    const inY = by - 15 * p.browIn + bt, outY = by + 2 - 15 * outer - bt * .25 + (p.browIn > outer + .3 ? 5 : 0);
    const a = dir > 0 ? outY : inY, b = dir > 0 ? inY : outY, close = p.browDown * 5 * dir;
    const d = `M${n(x - 19 + close)} ${n(a)}Q${n(x + close)} ${n((a + b) / 2 - 7 + 5 * p.browDown)} ${n(x + 19 + close)} ${n(b)}`;
    return `<path d="${d}" stroke="${s.skin}" stroke-width="14" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${s.cut === 'rodete' ? '#7d7690' : s.hair === '#f0b429' ? '#b57a10' : INK}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  };
  const ears = s.ears === 'punta' ? `<path d="M58 146C34 130 26 96 22 62q26 14 40 44ZM182 146c24-16 32-50 36-84q-26 14-40 44Z" fill="${s.dark}"/>`
    : s.ears === 'lobo' ? `<path d="M56 78 44 14l46 34ZM184 78l12-64-46 34Z" fill="${s.hair}"/><path d="M62 62 55 32l24 19ZM178 62l7-30-24 19Z" fill="#e79a8a"/>` : `<ellipse cx="${n(50 - p.yaw * 8)}" cy="126" rx="13" ry="18" fill="${s.dark}"/><ellipse cx="${n(190 - p.yaw * 8)}" cy="126" rx="13" ry="18" fill="${s.dark}"/>`;
  const headPath = s.bolts ? `M50 66q0-22 22-22h96q22 0 22 22v${n(90 + jaw * .6)}q-8 ${n(44 + jaw * .4)}-46 ${n(50 + jaw * .4)}h-48q-38-6-46-50Z` : `M50 108C50 62 80 44 120 44s70 18 70 64c0 ${n(52 + jaw * .5)}-26 ${n(98 + jaw)}-70 ${n(98 + jaw)}S50 ${n(160 + jaw * .5)} 50 108Z`;
  const beard = s.extra === 'barba' ? `<path d="M51 122c4 20 14 26 26 24 14-4 28-6 43-6s29 2 43 6c12 2 22-4 26-24 0 ${n(48 + jaw)}-26 ${n(92 + jaw)}-69 ${n(92 + jaw)}S51 ${n(170 + jaw)} 51 122Z" fill="${s.hair}"/><ellipse cx="${n(120 + fx + p.side * 16)}" cy="${n(170 + jaw * .5)}" rx="${n(36 + 8 * p.smile)}" ry="${n(18 + jaw * .8)}" fill="${s.skin}"/>` : '';
  const cheeks = p.smile > .4 || p.pucker > .5 ? `<circle cx="72" cy="146" r="12" fill="#ff5a5a" opacity=".35"/><circle cx="168" cy="146" r="12" fill="#ff5a5a" opacity=".35"/>` : '';
  const stache = s.extra === 'bigote' ? `<path d="M120 148c-10-9-30-6-38 8 14 5 30 3 38-3 8 6 24 8 38 3-8-14-28-17-38-8Z" fill="${s.hair}" transform="translate(${n(p.side * 12)} ${n(-3 * p.open)})"/>` : '';
  const small = s.extra === 'bigotito' ? `<path d="M107 146h26l3 12h-32Z" fill="${s.hair}" transform="translate(${n(p.side * 12)})"/>` : '';
  const clown = s.clown ? `<ellipse cx="91" cy="108" rx="25" ry="36" fill="#7ed0e6"/><ellipse cx="149" cy="108" rx="25" ry="36" fill="#7ed0e6"/><ellipse cx="${n(120 + p.side * 18)}" cy="${n(174 + jaw * .4)}" rx="${n(48 + 6 * p.smile)}" ry="${n(22 + jaw * .9)}" fill="#f0452f"/>` : '';
  const nose = s.clown ? '<circle cx="120" cy="136" r="15" fill="#e8323c"/><circle cx="125" cy="131" r="4" fill="#fff"/>'
    : s.nose ? `<path d="M112 112q-14 34-6 42 14 8 24-6-6-6-8-36Z" fill="${s.dark}"/><circle cx="108" cy="146" r="4" fill="${INK}"/>`
    : `<path d="M${n(116 + p.yaw * 5)} 122q${n(-9 + p.yaw * 18)} 20 ${n(5 + p.yaw * 2)} 20" class="l" stroke-width="5" style="stroke:${s.dark}"/>`;
  const bolts = s.bolts ? '<path d="M28 150h30v18H28ZM182 150h30v18h-30Z" fill="#b9b3c4"/><path d="M20 144h12v30H20ZM208 144h12v30h-12Z" fill="#8c8597"/><path d="M138 64l22 18m-14-18-6 9m14-2-6 9" stroke="#4d7030" stroke-width="4" fill="none"/>' : '';
  const specs = s.extra === 'anteojos' ? `<g fill="none" stroke="#e8323c" stroke-width="5"><circle cx="91" cy="112" r="27"/><circle cx="149" cy="112" r="27"/><path d="M118 110h4"/></g>` : '';
  return `<svg viewBox="0 0 240 240" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} preserveAspectRatio="xMidYMid slice"><style>.l{fill:none;stroke:${INK};stroke-linecap:round}</style>
<rect x="-240" width="720" height="240" fill="${s.bg}"/><circle cx="120" cy="120" r="112" fill="${s.moon ? '#ffe9a8' : '#fff'}" opacity="${s.moon ? 1 : .22}"/>${s.cape ? `<path d="M8 240 20 132q40 26 58 62h84q18-36 58-62l12 108Z" fill="${s.cape}"/>` : ''}
<path d="M18 240c4-34 40-44 74-46h56c34 2 70 12 74 46Z" fill="${s.shirt}"/><path d="M94 180h52v18q-26 24-52 0Z" fill="${s.dark}"/>
<g transform="rotate(${n(p.roll * 21)} 120 196)">${hairBack(s)}${bolts}${ears}<path d="${headPath}" fill="${s.skin}"/>
${beard}<clipPath id="${id}h"><path d="${headPath}"/></clipPath><g clip-path="url(#${id}h)"><g transform="translate(${n(fx)})">${cheeks}</g></g><g transform="translate(${n(fx)})">${clown}${nose}
${eye(91, 112, p.eyeL, p, 1, id + 'a', s)}${eye(149, 112, p.eyeR, p, -1, id + 'b', s)}${specs}${mouth(p, s.extra === 'colmillos')}${stache}${small}</g>${hairFront(s, p.yaw)}${s.hat ? `<g transform="translate(0 -11)">${HATS[s.hat]}</g>` : ''}<g transform="translate(${n(fx)})">${brow(91, 1, p.browL)}${brow(149, -1, p.browR)}</g></g></svg>`;
}
