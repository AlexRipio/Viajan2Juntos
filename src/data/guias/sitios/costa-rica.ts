import type { Detalle } from '../tipos'

/* Puntos de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. Los textos son los de costaRicaGuides.ts y costaRicaExtras.ts. */
export const sitiosCostaRica: Record<string, Detalle> = {
  'Catarata del Toro': { en: [10.25324, -84.27258], llegar: 'Por la ruta 708, a unos 6 km al norte de Bajos del Toro.' },
  'Blue Falls': { en: [10.256757, -84.26503], llegar: 'Muy cerca de la Catarata del Toro, en la misma carretera.' },
  'Ruta 126 por el norte': { en: [10.171393, -84.15716], llegar: 'El punto es Vara Blanca, el pueblo por el que pasa.' },
  'Mirador El Silencio': { en: [10.47986, -84.72532], llegar: 'En la ruta 142, de La Fortuna hacia el lago.' },
  'Puentes colgantes': { en: [10.488049, -84.75377], llegar: 'En la ruta 142, pasado El Silencio, cerca de la presa del lago.' },
  'Termas con presupuesto': { en: [10.482494, -84.68225], llegar: 'En la ruta 142, a la salida de La Fortuna.' },
  'Una reserva bien elegida': { en: [10.303651, -84.78771], llegar: 'El punto es la Reserva Biológica. Está al final de la carretera que sale de Santa Elena.' },
  'Tirolinas': { en: [10.344559, -84.8448], llegar: 'El punto es Extremo Park, al norte de Santa Elena.' },
  'Un mirador al atardecer': { en: [10.316506, -84.82434], llegar: 'El punto es el pueblo de Santa Elena: los miradores quedan alrededor.' },
  'Playa Carmen': { en: [9.625522, -85.15149], llegar: 'En el cruce de Santa Teresa con Mal País.' },
  'Playa Hermosa': { en: [9.66623, -85.19246], llegar: 'Al norte de Santa Teresa, por la carretera de la costa.' },
  'Isla Tortuga y bioluminiscencia': { en: [9.768619, -84.89309], tiempo: 'Un día completo', llegar: 'En lancha. Nuestra excursión salió de Montezuma.' },
  'Parque Nacional': { horario: 'De miércoles a lunes. Martes cerrado', llegar: 'La entrada está al final de la carretera de Quepos a Manuel Antonio.' },
  'Espadilla y Biesanz': { en: [9.400901, -84.16843], llegar: 'El punto es Biesanz. Espadilla es la playa larga que hay junto a la entrada del parque.' },
  'Parque Nacional Cahuita': { en: [9.736472, -82.81659], llegar: 'La entrada de Playa Blanca está en el pueblo de Cahuita.' },
  'Punta Uva': { en: [9.641114, -82.69345], llegar: 'En bici, coche, tuk-tuk o autobús, de Puerto Viejo hacia Manzanillo.' },
  'Cocles y Puerto Viejo': { en: [9.648328, -82.73305], llegar: 'El punto es la playa de Cocles, al este de Puerto Viejo. Se va en bici.' },
  'Corcovado': { en: [8.480478, -83.58918], tiempo: '3 o 4 días extra', llegar: 'Desde Drake Bay o Puerto Jiménez. El punto es la estación Sirena.' },
  'Tortuguero': { en: [10.54203, -83.50276], tiempo: '2 o 3 noches', llegar: 'Solo por agua o por aire.' },
  'Río Celeste': { en: [10.703576, -84.99077], horario: 'El acceso al sendero cierra a las 14:00', tiempo: '1 o 2 noches', llegar: 'Desde Bijagua. El punto es la catarata.' },
  'Uvita': { en: [9.146888, -83.76133], tiempo: '1 o 2 noches', llegar: 'Por la costa, al sur de Manuel Antonio. El punto es la punta de la Cola de Ballena.' },
  'Rincón de la Vieja': { en: [10.760321, -85.35875], horario: 'El sector Las Pailas cierra los lunes', tiempo: '1 o 2 noches', llegar: 'Desde Liberia. El punto es la carretera de Las Pailas.' },
}
