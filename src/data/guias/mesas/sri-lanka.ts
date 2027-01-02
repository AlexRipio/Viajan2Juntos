import { fotosDestino as f } from '../../fotosViajes'
import type { FichaMesa } from './montar'

/* Puntos, direcciones y horarios de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. El nombre y el texto son los de cada parada. Sin `en`, no se ha podido situar. */
export const mesasSriLanka: Record<string, FichaMesa> = {
  'Rithu Restaurant': { foto: f['plato-curris'], pide: 'Arroz con curry.' },
  'Ahinsa': { en: [7.951482, 80.75428], pide: 'Los curris de verduras.', direccion: 'Sigiriya Road', horario: 'Todos los días, de 8:00 a 22:00', llegar: 'En la calle principal de Sigiriya.' },
  'Moms Kitchen': {},
  'Shenadi': { en: [7.951512, 80.754384], direccion: 'Sigiriya Road', llegar: 'En la calle principal de Sigiriya, al lado de Ahinsa.' },
  'Balaji Dosai': { en: [7.293791, 80.638258], pide: 'Un dosai.', direccion: 'D. S. Senanayake Veediya', llegar: 'En el centro de Kandy, cerca del Templo del Diente.' },
  'Slightly Chilled': { en: [7.290705, 80.645464], direccion: 'Anagarika Dharmapala Mawatha', llegar: 'Al este del lago de Kandy.' },
  'Hela Bojun Hala': { en: [6.970242, 80.767301], foto: f['plato-vadai'], pide: 'Lo que esté saliendo de la plancha.', direccion: 'Badulla Road, Nuwara Eliya', horario: 'Todos los días, de 7:00 a 19:00', llegar: 'El punto es el de Nuwara Eliya.' },
  'Grand Hotel': { en: [6.968419, 80.764654], pide: 'El té de la tarde.', direccion: 'Grand Hotel Road', llegar: 'En el centro de Nuwara Eliya.' },
  'Matey Hut': { en: [6.873756, 81.046375], llegar: 'En la calle principal de Ella.' },
  'Cafe Chill': { en: [6.874239, 81.04871], foto: f['plato-lamprais'], pide: 'Lamprais.', llegar: 'En la calle principal de Ella.' },
  'The Barn by Starbeans': { en: [6.874451, 81.048501], pide: 'Café de la isla.', llegar: 'En la calle principal de Ella, al lado de Cafe Chill.' },
  'Dewmini Roti Shop': { en: [5.947205, 80.461781], foto: f['plato-kottu'], pide: 'Roti relleno o kottu.', llegar: 'En Mirissa, hacia el interior, a pocos minutos andando de la playa.', mapa: 'Dewmini Roti Shop, Mirissa' },
  'Maggie’s Roti Shop': { en: [5.943209, 80.463221], pide: 'Roti.', llegar: 'En el lado este de Mirissa.', mapa: 'Maggie’s Rotti Shop, Mirissa' },
  'Ceylon Sliders': { mapa: 'Ceylon Sliders, Weligama' },
  'Lucky Fort': { en: [6.026383, 80.216019], foto: f['plato-curris'], pide: 'El arroz con diez curris, para compartir.', direccion: 'Parawa Street 7', horario: 'Todos los días, de 12:00 a 21:00', llegar: 'Dentro del fuerte.' },
  'Hoppa': { en: [6.026296, 80.21882], foto: f['plato-hoppers'], pide: 'Un hopper con huevo.', llegar: 'Dentro del fuerte.' },
  'Isle of Gelato': { en: [6.026182, 80.217678], pide: 'Un helado de fruta local.', direccion: 'Pedlar Street', llegar: 'Dentro del fuerte.' },
  'Church Street Social': { en: [6.02684, 80.217604], direccion: 'Church Street 28', llegar: 'Es el restaurante del hotel Fort Bazaar, dentro del fuerte.' },
  'Mama Mia': { mapa: 'Mama Mia, Nilaveli, Sri Lanka' },
}
