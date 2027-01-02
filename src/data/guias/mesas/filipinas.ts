import { fotosDestino as f } from '../../fotosViajes'
import type { FichaMesa } from './montar'

/* Puntos, direcciones y horarios de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. El nombre y el texto son los de cada parada. Sin `en`, no se ha podido situar. */
export const mesasFilipinas: Record<string, FichaMesa> = {
  'Mercado nocturno': { foto: f['plato-pescado-brasa'], pide: 'Pescado a la brasa, con el precio cerrado antes.' },
  'Ver De': { en: [11.18001, 119.389376], direccion: 'Rizal Street', llegar: 'En el pueblo de El Nido.' },
  'Sunmai': { en: [11.312957, 119.422261], llegar: 'En la playa de Nacpan, al norte de El Nido. Hay que ir en moto o furgoneta.', mapa: 'Sunmai, Nacpan Beach, El Nido' },
  'Raquel’s Canteen': { pide: 'El plato del día.' },
  'Kusinero del Barrio': { en: [10.413778, 119.178756], foto: f['plato-kinilaw'], pide: 'Kinilaw o el pescado del día.', direccion: 'Rizal Street', llegar: 'En el pueblo de Port Barton.' },
  'Kainan ni Tita Maris': {},
  'Kawayanan': { en: [12.002947, 120.199189], foto: f['plato-sisig'], pide: 'Sisig.', llegar: 'En el pueblo de Corón, al noroeste del centro.', mapa: 'Kawayanan Grill Station, Coron' },
  'Lolo Nonoy’s': { en: [11.999164, 120.206494], direccion: 'Coron-Busuanga Road', llegar: 'En el pueblo de Corón, sobre la carretera principal.', mapa: 'Lolo Nonoy’s Food Station, Coron' },
  'KT’s Sinugba': { pide: 'Pescado o pinchos a la parrilla.' },
  'Bohol Bee Farm': { en: [9.575952, 123.826671], pide: 'Ensalada con flores y helado.', llegar: 'En Dauis, en la costa sur de la isla de Panglao. El punto es el hotel, que lleva el restaurante.' },
  'Rea’s Kitchenette': { en: [9.144803, 123.509721], llegar: 'En San Juan, en la carretera que da la vuelta a la isla.' },
  'Roadside Diners': {},
  'Fig Cafe': { pide: 'Café.' },
  'Ven’z Kitchen': { en: [9.950037, 123.36804], llegar: 'En Panagsama, la zona de playa de Moalboal.' },
  'Tan-aw': { en: [9.948641, 123.365985], llegar: 'En Panagsama, junto al agua.' },
  'Chili Bar': { en: [9.948638, 123.36582], pide: 'Cerveza y pizza.', llegar: 'En Panagsama, al lado de Tan-aw.' },
  'CEV': { en: [9.803892, 126.160588], foto: f['plato-kinilaw'], pide: 'Kinilaw.', llegar: 'En la carretera turística, entre General Luna y Cloud 9.', mapa: 'CEV Ceviche & Kinilaw Shack, Siargao' },
  'Kermit': { en: [9.787758, 126.160523], pide: 'Pizza.', llegar: 'En General Luna.' },
  'Shaka': { en: [9.811961, 126.164419], pide: 'Un cuenco de fruta.', direccion: 'Tourism Road', llegar: 'En Cloud 9.', mapa: 'Shaka Cafe, Cloud 9, Siargao' },
  'Spotted Pig': { en: [9.801935, 126.159771], llegar: 'En la carretera turística, entre General Luna y Cloud 9.', mapa: 'Spotted Pig Cafe, Siargao' },
}
