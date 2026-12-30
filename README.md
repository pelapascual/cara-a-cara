# Cara a cara

Juego web: aparece una cara, la imitás con la cámara y te da un puntaje de 0 a 100.

Se juega en https://pelapascual.github.io/cara-a-cara/

- `index.html` y `game.js`: pantallas, cámara y rondas.
- `faces.js`: los personajes y sus gestos. Para sumar uno, agregalo en `SKINS` y en `FACES`.
- `photos.js` y `fotos/`: fotos reales de animales, de Flickr con licencia CC BY 2.0, recortadas. Autor y enlace de cada una en `photos.js`.
- `score.js`: cómo se mide el parecido.
- `share.js`: la imagen del resultado y la invitación. El link `?reto=72` muestra el puntaje a superar.
- `vision/`: MediaPipe Face Landmarker (Google, licencia Apache 2.0).

La cara se analiza en el dispositivo; no se envía a ningún servidor. No hace falta compilar nada. Para probarlo en tu compu: `python3 -m http.server`.

## Doble de cine

Otro juego, en `doble-de-cine/`: te sacás una foto y te convierte en el personaje que más se te parece. Se juega en https://pelapascual.github.io/cara-a-cara/doble-de-cine/

- `characters.js`: los personajes (dominio público y papeles inventados, con dibujos propios) y los rasgos de cada uno. Al sumar o cambiar uno hay que darle también su media y desvío en `norm.js`.
- `draw.js`: arma el dibujo con los puntos de la cara. `match.js`: mide el parecido. `share.js`: el afiche para compartir.
- `detector.js`: usa los mismos archivos de `vision/` que Cara a cara.

## ¿Quién es más…?

Juego para juntadas, en `quien-es-mas/`: sacan una foto grupal, aparece una pregunta y una ruleta elige al culpable. Se juega en https://pelapascual.github.io/cara-a-cara/quien-es-mas/

- `cards.js`: las preguntas, las condenas y el sorteo. El azar es parejo; la cara solo se usa para saber dónde está cada persona. Las preguntas completan «¿Quién es más de…?».
- `find.js`: busca todas las caras de la foto. `detector.js` usa los mismos archivos de `vision/`.
- `share.js`: la imagen de cada culpable y el prontuario final. `lineup.js`: el dibujo de la portada.

## No te rías

En `no-te-rias/`: aparecen pavadas y la cámara te elimina si sonreís. Se juega en https://pelapascual.github.io/cara-a-cara/no-te-rias/

- `gags.js`: las pavadas (fotos de `fotos/` animadas, dibujos propios y tu cara deformada). Para sumar una, agregala ahí.
- `cara.js`: cómo se decide que te reíste (se compara con tu cara seria del comienzo). `deforma.js`: animación de fotos y cara. `sonido.js`: voces del navegador y efectos sintetizados.
- `compartir.js`: la imagen y el desafío. El link `?reto=23.4&con=camello&s=77` muestra los segundos a superar y repite el mismo orden.

## Actuá la frase

En `actua-la-frase/`: te toca decir algo común con el estilo de un personaje y el jurado puntúa voz, ritmo y cara. Al final queda un video para compartir. Se juega en https://pelapascual.github.io/cara-a-cara/actua-la-frase/

- `roles.js`: las frases, los papeles y qué se le pide a cada uno. `judge.js`: el puntaje. `voice.js`: cómo se mide la voz.
- `props.js`: el vestuario. `stage.js`: lo que se ve en el video. `sound.js`: música y efectos, hechos con código.
- El link `?e=villano.sal&reto=72` abre la misma escena con un puntaje a superar. No se verifica que la persona diga la frase exacta.

## ¡No tires la uva!

En `no-tires-la-uva/`: llevás cajones de uva en tractor hasta la bodega antes de que se haga de noche. Sin cámara. Se juega en https://pelapascual.github.io/cara-a-cara/no-tires-la-uva/

- `fisica.js`: los tres tractores (velocidad, fuerza, peso), el acoplado, los cajones, el tiempo y el puntaje. `camino.js`: lomas, acequias y bodegas; con la misma semilla sale el mismo camino.
- `dibujo.js`: paisaje y tractores, dibujos propios. `sonido.js`: motor y efectos hechos con código. `juego.js`: pantallas y pedales.
- `compartir.js`: la imagen y el desafío. El link `?reto=41&t=tk4&c=123` repite tractor y camino.
- `marca.js`: el nombre o logo de la empresa en los carteles.
- `planck.js`: motor de física Planck.js, licencia MIT.
