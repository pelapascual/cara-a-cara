// Las frases y los papeles. Para sumar una frase alcanza con agregarla a PHRASES con un id nuevo.
export const PHRASES = {
  sal: 'Pasame la sal.', alfajor: '¿Quién se comió el último alfajor?', wifi: 'Se cortó el wifi.', visto: 'Me clavaste el visto.',
  cargador: '¿Me prestás el cargador?', llegando: 'Estoy a cinco minutos.', basura: 'Hoy te toca sacar la basura.', mail: 'Esa reunión podía ser un mail.',
  yerba: 'No queda más yerba.', bano: 'Se terminó el papel higiénico.', dividir: '¿Dividimos la cuenta?', dieta: 'El lunes empiezo la dieta.',
  control: '¿Dónde está el control remoto?', vuelto: 'No tengo cambio.', platos: 'Yo lavé los platos ayer.', bateria: 'Me queda uno por ciento de batería.',
  empanada: 'La última empanada es mía.', audio: 'Te mandé un audio de siete minutos.', foto: 'Borrá esa foto.', asado: '¿Quién trae el hielo?',
  gato: 'El gato me está mirando.', medias: 'Me falta una media.', turno: '¿Quién es el último de la fila?', postre: 'Yo no pedí postre, pero traeme una cuchara.',
};

// Cada criterio: k = qué se mide, lo/hi = zona ideal, w = peso, t = a qué barra suma, si = elogio, no = consejo.
const c = (k, lo, hi, w, t, si, no) => ({ k, lo, hi, w, t, si, no });
export const ROLES = {
  villano: { name: 'Villano de película', how: ['Lento, como quien tiene un plan', 'Una pausa larga en el medio', 'Ceño fruncido y sonrisa torcida'],
    bg: '#2a1245', tint: '#5a1f8a', hi: '#d7ff4f',
    alto: 'Alguien revise si la capital sigue en pie.', bajo: 'Un villano que pide permiso para entrar.',
    c: [c('rate', 1, 3.3, 3, 'ritmo', 'ese ritmo de amenaza', 'decila mucho más lento'), c('pause', .5, 3, 2, 'ritmo', 'la pausa que heló la sala', 'meté una pausa larga antes del final'), c('end', -20, -2, 2, 'voz', 'el final bien grave', 'terminá con la voz más grave'), c('ceno', .35, 1, 2, 'cara', 'ese ceño', 'fruncí el ceño'), c('sonrisa', .3, 1, 1.5, 'cara', 'la sonrisa torcida', 'sonreí con maldad')] },
  galan: { name: 'Galán de novela', how: ['Susurrada, casi al oído', 'Lento, con una pausa para suspirar', 'Ojos entrecerrados, cejas que sufren'],
    bg: '#5a0f2e', tint: '#ff5d8f', hi: '#ffc2d4',
    alto: 'Tres tías ya preguntaron si estás soltero.', bajo: 'Te dejaron hablando solo en el altar.',
    c: [c('breath', .42, .95, 2.5, 'voz', 'ese susurro', 'bajá la voz hasta el susurro'), c('rate', 1, 3.6, 2.5, 'ritmo', 'el tempo de telenovela', 'estirá más las palabras'), c('pause', .4, 3, 1.5, 'ritmo', 'el suspiro en el medio', 'hacé una pausa y suspirá'), c('entre', .42, 1, 2, 'cara', 'la mirada entrecerrada', 'entrecerrá los ojos'), c('cejas', .3, 1, 1.5, 'cara', 'las cejas de sufrir por amor', 'levantá las cejas como si doliera')] },
  relator: { name: 'Relator de fútbol', how: ['Rapidísimo y sin respirar', 'A los gritos, que se entere el barrio', 'Boca bien abierta, cejas arriba'],
    bg: '#06351f', tint: '#1aa35a', hi: '#ffe14a',
    alto: 'Se escuchó hasta en la tribuna visitante.', bajo: 'Relato de partido suspendido por lluvia.',
    c: [c('rate', 6.5, 14, 3, 'ritmo', 'la velocidad', 'hablá mucho más rápido'), c('loud', -19, 0, 2.5, 'voz', 'ese grito de gol', 'gritala como un gol'), c('melody', 3.2, 12, 1.5, 'voz', 'cómo sube la voz', 'subí la voz a medida que avanza'), c('boca', .4, 1, 2, 'cara', 'la boca de gol', 'abrí mucho más la boca'), c('cejas', .3, 1, 1, 'cara', 'las cejas en el travesaño', 'levantá las cejas')] },
  fantasma: { name: 'Fantasma en pena', how: ['Estirá las vocales: saaaaal', 'La voz sube y baja como el viento', 'Ojos enormes, boca de susto'],
    bg: '#0c2436', tint: '#7fd4e8', hi: '#c9f6ff',
    alto: 'Se apagó sola la luz del pasillo.', bajo: 'Un fantasma que toca timbre antes de asustar.',
    c: [c('rate', .4, 2.4, 3, 'ritmo', 'las vocales eternas', 'estirá muchísimo más las vocales'), c('melody', 3.8, 14, 3, 'voz', 'la voz que sube y baja', 'hacé subir y bajar la voz'), c('ojos', .16, 1, 2, 'cara', 'los ojos de otro mundo', 'abrí más los ojos'), c('boca', .35, 1, 1.5, 'cara', 'la boca de susto', 'abrí la boca como un túnel')] },
  politico: { name: 'Político en campaña', how: ['Pausa después de cada idea', 'Una palabra fuerte, otra bajita', 'Asentí mucho con la cabeza'],
    bg: '#12305c', tint: '#4aa3ff', hi: '#ffd75e',
    alto: 'Ganaste en primera vuelta y nadie sabe qué prometiste.', bajo: 'Votaron en blanco hasta tus primos.',
    c: [c('pause', .45, 3, 2.5, 'ritmo', 'la pausa para el aplauso', 'dejá una pausa para el aplauso'), c('rate', 1.5, 4.2, 1.5, 'ritmo', 'el ritmo de balcón', 'hablá más pausado'), c('punch', 7.5, 25, 2, 'voz', 'las palabras subrayadas', 'golpeá una palabra y bajá en la otra'), c('loud', -21, 0, 1, 'voz', 'la voz de acto', 'hablá para la última fila'), c('mov', 9, 90, 2.5, 'cara', 'cómo asentís', 'asentí con la cabeza todo el tiempo')] },
  diva: { name: 'Diva despechada', how: ['Quebrá la voz de aguda a grave', 'Arrancá bajito y explotá', 'Cejas de tragedia, boca temblando'],
    bg: '#4a0a4d', tint: '#e04ad0', hi: '#ffd1f6',
    alto: 'Rodó una lágrima y tenía contrato.', bajo: 'Despecho de trámite, sacá número.',
    c: [c('melody', 4, 14, 2.5, 'voz', 'los quiebres de voz', 'quebrá más la voz'), c('punch', 7.5, 25, 2, 'voz', 'la explosión', 'empezá bajito y terminá a los gritos'), c('rate', 1, 4, 1.5, 'ritmo', 'cómo la estiraste', 'estirá el sufrimiento'), c('cejas', .45, 1, 2, 'cara', 'las cejas de tragedia', 'subí las cejas como si te dejaran'), c('boca', .35, 1, 1.5, 'cara', 'la boca del drama', 'abrí más la boca al sufrir')] },
  robot: { name: 'Robot sin emociones', how: ['Todo en la misma nota', 'Pa-la-bra por pa-la-bra', 'Cara de piedra, ni pestañees'],
    bg: '#22303a', tint: '#8fa9b8', hi: '#5dffcf',
    alto: 'Pasaste la prueba: no sos humano.', bajo: 'Error 404: tenés sentimientos.',
    c: [c('melody', 0, 1.1, 3, 'voz', 'la nota única', 'no cambies de nota'), c('punch', 0, 5, 1.5, 'voz', 'el volumen parejo', 'todo al mismo volumen'), c('rate', 1.5, 4, 2, 'ritmo', 'las sílabas separadas', 'separá las sílabas'), c('gesto', 0, .045, 2, 'cara', 'la cara de piedra', 'no muevas ni una ceja'), c('mov', 0, 5, 1.5, 'cara', 'la cabeza atornillada', 'dejá la cabeza quieta')] },
  abuela: { name: 'Vecina chusma', how: ['Bajito, que no escuche nadie', 'Rápido, antes de que vuelva', 'Mirá para los costados, cejas arriba'],
    bg: '#5b3208', tint: '#ffae57', hi: '#ffe9c4',
    alto: 'A esta hora ya lo sabe toda la cuadra.', bajo: 'Guardaste el secreto. Qué decepción.',
    c: [c('breath', .42, .95, 2.5, 'voz', 'el secreteo', 'decila como un secreto'), c('rate', 5.5, 12, 2, 'ritmo', 'el apuro por contarlo', 'contala más rápido'), c('mov', 10, 90, 2, 'cara', 'las miradas a los costados', 'mirá si viene alguien'), c('cejas', .4, 1, 2, 'cara', 'las cejas de «te cuento»', 'levantá más las cejas')] },
  detective: { name: 'Detective de cine negro', how: ['Voz pareja, de vuelta de todo', 'Lento, con una pausa para pensar', 'Ojos entrecerrados, nunca sonrías'],
    bg: '#15161a', tint: '#888888', hi: '#f1ead6',
    alto: 'Llovía afuera. Y también adentro.', bajo: 'El caso se resolvió solo, por vergüenza.',
    c: [c('melody', 0, 1.9, 2, 'voz', 'la voz de vuelta de todo', 'hablá más monótono'), c('rate', 1, 3.8, 2.5, 'ritmo', 'la calma', 'bajá la velocidad'), c('pause', .4, 3, 1.5, 'ritmo', 'la pausa para pensar', 'parate a pensar en el medio'), c('entre', .45, 1, 2, 'cara', 'la mirada de sospecha', 'entrecerrá los ojos'), c('sonrisa', 0, .15, 1, 'cara', 'que no sonreíste', 'no sonrías')] },
  vendedor: { name: 'Vendedor de la tele', how: ['¡Rápido! ¡Últimas unidades!', 'Fuerte, y cada palabra más alta', 'Sonrisa con todos los dientes'],
    bg: '#8a1500', tint: '#ff7a1a', hi: '#fff04a',
    alto: 'Compré tres. No sé qué vendés.', bajo: 'Te devolvieron hasta la garantía.',
    c: [c('rate', 6, 14, 2.5, 'ritmo', 'el apuro de oferta', 'hablá más rápido'), c('loud', -20, 0, 1.5, 'voz', 'el volumen de liquidación', 'más fuerte'), c('melody', 3.2, 12, 1.5, 'voz', 'el cantito de vendedor', 'ponele más cantito'), c('sonrisa', .6, 1, 3, 'cara', 'esa sonrisa', 'sonreí con todos los dientes'), c('cejas', .3, 1, 1, 'cara', 'las cejas de ofertón', 'subí las cejas')] },
};
for (const [id, r] of Object.entries(ROLES)) r.id = id;

// Sílabas aproximadas: alcanza para medir la velocidad.
export function syllables(t) {
  let n = 0;
  for (const g of t.toLowerCase().replace(/qu|gu(?=[eiéí])/g, 'q').match(/[aeiouyáéíóúü]+(?![a-zñ]*\d)/g) ?? []) {
    n++; for (let i = 1; i < g.length; i++) if (/[íú]/.test(g[i - 1] + g[i]) || /[aeoáéó]{2}/.test(g[i - 1] + g[i])) n++;
  }
  return Math.max(1, n);
}
