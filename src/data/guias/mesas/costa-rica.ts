import { fotosDestino as f } from '../../fotosViajes'
import type { FichaMesa } from './montar'

/* Puntos de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. El nombre, el precio y el texto son los de costaRicaGuideExtras.ts. Sin `en`, no se ha podido situar. */
export const mesasCostaRica: Record<string, FichaMesa> = {
  'Restaurante Catarata del Toro': { en: [10.25324, -84.272585], pide: 'La hamburguesa o el perrito. Lleva efectivo.', texto: 'La opción dentro del recinto: cómoda para no desviar la ruta. En nuestra visita la hamburguesa costaba 8 USD y el perrito 6 USD.', llegar: 'Dentro del recinto de la catarata, a unos 6 km al norte de Bajos del Toro. El punto es la entrada.' },
  'Chubascos': { en: [10.133963, -84.191251], horario: 'Jueves y viernes, de 11:00 a 17:00. Sábado y domingo, de 9:00 a 17:00', llegar: 'En Fraijanes, en la carretera que sube de Alajuela al volcán Poás.' },
  'Soda La Fortuna': { foto: f['plato-casado'], pide: 'El casado. Nosotros pagamos unos 8–10 USD.', texto: 'Nuestra recomendación personal para comer bien sin pagar el precio de los locales más turísticos.' },
  'Soda La Hormiga': { foto: f['plato-pinto'], en: [10.469999, -84.645986], pide: 'Gallo pinto para desayunar, o un casado.', llegar: 'En el centro de La Fortuna. Se va andando.' },
  'Soda Víquez': { en: [10.470718, -84.644527], pide: 'Un casado y un zumo natural.', llegar: 'En el centro de La Fortuna. Se va andando.' },
  'El Chante Verde': { en: [10.457983, -84.64749], llegar: 'Al sur del pueblo, a algo más de un kilómetro del centro.' },
  'Sabor Tico': { en: [10.322355, -84.824371], llegar: 'Al norte del centro de Santa Elena. En el mapa consta otro local con el mismo nombre más cerca del centro.' },
  'Soda La Amistad': { en: [10.315467, -84.82662], pide: 'Un casado.', llegar: 'En Santa Elena, al oeste del centro.' },
  'La Cuchara de la Abuela': { en: [10.306512, -84.811937], llegar: 'En el edificio de CASEM, la cooperativa de artesanas, en la carretera de Santa Elena a la reserva. El punto es la soda de CASEM.' },
  'Soda La Tiquicia': { en: [9.646366, -85.169189], llegar: 'En la carretera principal de Santa Teresa.' },
  'Miguelitos Pizza': { en: [9.431306, -84.163544], pide: 'Pizza. Fue nuestra cena allí.', llegar: 'En el centro de Quepos.' },
  'Soda Sánchez': { en: [9.430101, -84.16249], pide: 'Un casado o el desayuno típico.', llegar: 'En el centro de Quepos.' },
  'El Patio de Café Milagro': { en: [9.405866, -84.157116], pide: 'Café de la casa. Lo tuestan ellos.', llegar: 'En la carretera de Quepos a Manuel Antonio, junto al hotel Divisamar.' },
  'El Lagarto': { en: [9.413151, -84.155914], pide: 'Algo de la parrilla, y mesa para el atardecer.', llegar: 'En la carretera de Quepos a Manuel Antonio, junto al hotel La Colina.' },
  "Soda Lidia's Place": { en: [9.655989, -82.75214], llegar: 'En Puerto Viejo, a dos calles del mar.' },
  'Bread & Chocolate': { en: [9.656418, -82.753841], horario: 'De martes a sábado, de 6:30 a 18:30. Domingo, hasta las 14:30. Lunes, cerrado', llegar: 'En el centro de Puerto Viejo. Se va andando.' },
  'KOKi Beach': { en: [9.657788, -82.752554], llegar: 'En el centro de Puerto Viejo, en la calle del mar.' },
}
