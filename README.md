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
