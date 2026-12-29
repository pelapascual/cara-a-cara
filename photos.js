// Fotos reales para imitar. Todas de Flickr con licencia CC BY 2.0 (vía Open Images), recortadas en cuadrado.
// El gesto está puesto a mano: el detector no lee caras de animales.
import { NEUTRAL } from './faces.js';

export const PHOTOS = [
  { id: 'perrorisa', lvl: 1, name: 'Se acordó del chiste', by: "Angelica", src: 'https://www.flickr.com/photos/brambleberriesphotography/6074126253', p: { smile: 1, open: .8, eyeL: 1, eyeR: 1 } },
  { id: 'pomerania', lvl: 1, name: 'Recién salido de la peluquería', by: "sally9258", src: 'https://www.flickr.com/photos/9258photo/5156940578', p: { smile: 1, open: .6 } },
  { id: 'gatoqueja', lvl: 1, name: 'Gato en plena queja', by: "Anna", src: 'https://www.flickr.com/photos/bcmom/2408106927', p: { open: 1, eyeL: 1, eyeR: 1 } },
  { id: 'leon', lvl: 1, name: 'El rey en el dentista', by: "Man & His Cam", src: 'https://www.flickr.com/photos/robbrown/2121884196', p: { open: 1 } },
  { id: 'gatosiesta', lvl: 1, name: 'Siesta al sol', by: "Sebastian Reinecke", src: 'https://www.flickr.com/photos/rajeanero/4844333178', p: { eyeL: 1, eyeR: 1, smile: .5 } },
  { id: 'buho', lvl: 1, name: 'Vio la cuenta de la luz', by: "Don Becker", src: 'https://www.flickr.com/photos/donbecker/14045970300/', p: { wide: 1, browIn: 1, browL: 1, browR: 1, open: .25 } },
  { id: 'tigre', lvl: 2, name: 'Tigre sin desayunar', by: "Brian Mckay", src: 'https://www.flickr.com/photos/tiger_feet/3235685295', p: { open: .9, browDown: 1 } },
  { id: 'mandril', lvl: 2, name: 'Bostezo de lunes', by: "Kathy & sam", src: 'https://www.flickr.com/photos/39871249@N07/5495737139', p: { open: 1, eyeL: 1, eyeR: 1, roll: .4 } },
  { id: 'gatoserio', lvl: 2, name: 'Nada le viene bien', by: "Weimar Meneses", src: 'https://www.flickr.com/photos/weimar_meneses/13197702403', p: { browDown: 1, frown: .7, roll: -.5 } },
  { id: 'perrodudas', lvl: 2, name: '¿Dijiste paseo?', by: "jesssseeee", src: 'https://www.flickr.com/photos/jesssseeee/5363081930', p: { roll: -1 } },
  { id: 'caballo', lvl: 2, name: 'Selfie de muy cerca', by: "Steve Jurvetson", src: 'https://www.flickr.com/photos/jurvetson/6234937', p: { pucker: 1, browIn: .8, browL: .6, browR: .6 } },
  { id: 'jirafa', lvl: 2, name: 'Mmm, no le creo', by: "Lawrie Skinner", src: 'https://www.flickr.com/photos/100649650@N08/14559294703', p: { side: 1 } },
  { id: 'orangutan', lvl: 2, name: 'Buen día, dormilón', by: "Brian Kelly", src: 'https://www.flickr.com/photos/bjkelly/5673255325', p: { smile: .7, open: .4, eyeL: 1, eyeR: 1 } },
  { id: 'angelito', lvl: 2, name: 'El angelito de Versalles', by: "Eos Clio", src: 'https://www.flickr.com/photos/clioeos/8751447024', p: { pucker: .9 } },
  { id: 'camello', lvl: 3, name: 'Besame, dijo el camello', by: "Ruben", src: 'https://www.flickr.com/photos/surfzone/7180195871', p: { pucker: 1, yaw: .8 } },
  { id: 'gatorelame', lvl: 3, name: 'Estaba riquísimo', by: "Russell Bernice", src: 'https://www.flickr.com/photos/russellbernice/434696560', p: { eyeR: 1, open: .4, side: -.7 } },
  { id: 'mono', lvl: 3, name: 'Que sea viernes', by: "Rob & Dani", src: 'https://www.flickr.com/photos/rob-qld/145553764', p: { lookY: -1, smile: .5, open: .35 } },
  { id: 'lobomarino', lvl: 3, name: 'Felicidad total', by: "Jayel Aheram", src: 'https://www.flickr.com/photos/aheram/248870550', p: { eyeL: 1, eyeR: 1, yaw: -.9, smile: .5 } },
].map(f => ({ ...f, set: 'animales', img: `fotos/${f.id}.jpg`, p: { ...NEUTRAL, ...f.p } }));
