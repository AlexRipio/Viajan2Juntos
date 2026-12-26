import { images, type TripImage } from './images'

/*
 * Fotos de cada parada de Costa Rica. Las de banco son de Unsplash, con licencia de uso comercial, y solo se usan
 * si el autor indica ese lugar en la ficha (comprobado el 22/12/2026). La autoría sale en /creditos.
 */
export const banco = (id: string, pagina: string, author: string, location: string, alt: string): TripImage => ({
  id,
  url: `/fotos/${id}-1600.webp`,
  alt,
  location,
  author,
  license: 'Licencia de Unsplash',
  source: `https://unsplash.com/photos/${pagina}`,
})

/** Lo mismo, de Pexels: licencia de uso comercial gratuita. */
export const bancoPexels = (id: string, pagina: string, author: string, location: string, alt: string): TripImage => ({
  ...banco(id, pagina, author, location, alt),
  license: 'Licencia de Pexels',
  source: `https://www.pexels.com/photo/${pagina}/`,
})

export const fotosBanco = {
  poasCrater: banco('poas-crater', 'volcano-crater-with-steam-rising-under-cloudy-sky-NId0r0JZUoo', 'Mario Spencer', 'Volcán Poás, Alajuela', 'Cráter humeante del volcán Poás entre nubes'),
  laPazCascada: banco('la-paz-cascada', 'a-large-waterfall-in-the-middle-of-a-forest-yAtSYGmdgzk', 'Christian Garcia', 'Catarata de La Paz, Alajuela', 'Catarata de La Paz cayendo entre paredes cubiertas de selva'),
  arenalPrado: banco('arenal-prado', 'a-very-tall-mountain-towering-over-a-lush-green-field-1GEY6GsWEk0', 'Daniel Ingersoll', 'Volcán Arenal, La Fortuna', 'Volcán Arenal sobre un prado verde con nubes alrededor de la cima'),
  arenalAmanecer: banco('arenal-amanecer', 'volcano-shrouded-in-clouds-at-sunrise-_4_HM5Hhc3E', 'Brett Mayson', 'Volcán Arenal desde La Fortuna', 'Volcán Arenal con jirones de nubes al amanecer'),
  arenalTarde: banco('arenal-tarde', 'a-large-mountain-with-a-valley-below--JYF_wR9uJM', 'Tom Podmore', 'Volcán Arenal, La Fortuna', 'Volcán Arenal bajo un cielo rosa al caer la tarde'),
  arenalReflejo: banco('arenal-reflejo', 'a-lake-with-trees-and-a-mountain-in-the-background-EitAJO7TDLk', 'Patricia Palacín', 'Volcán Arenal, La Fortuna', 'Volcán Arenal reflejado en una laguna rodeada de árboles'),
  fortunaCatarata: banco('fortuna-catarata', 'waterfalls-in-the-middle-of-green-trees-Tll9Wx9QZwE', 'J. Amill Santiago', 'Catarata de La Fortuna', 'Catarata de La Fortuna cayendo sobre su poza en mitad de la selva'),
  fortunaPoza: banco('fortuna-poza', 'man-standing-on-rocky-shore-near-waterfalls-during-daytime-kgRq4mXOHEE', 'Alexandra Tran', 'Catarata de La Fortuna', 'Una persona con los brazos en alto al pie de la catarata de La Fortuna'),
  fortunaPuente: banco('fortuna-puente', 'man-in-black-jacket-walking-on-hanging-bridge-ddBcLFDAO4g', 'J. Amill Santiago', 'Puentes colgantes de La Fortuna', 'Una persona de espaldas cruza un puente colgante entre la niebla'),
  fortunaTermas: banco('fortuna-termas', 'water-falls-in-the-middle-of-green-plants-JG8jCMEFhDg', 'Ezgi Kimball', 'Termas de Tabacón, La Fortuna', 'Río termal escalonado entre plantas tropicales en Tabacón'),
  fortunaPerezoso: banco('fortuna-perezoso', 'a-sloth-hangs-from-a-tree-branch-with-green-leaves-l8MLXI0f1DU', 'Max Thake', 'La Fortuna', 'Perezoso trepando por una rama en La Fortuna'),
  fortunaRana: banco('fortuna-rana', 'green-tree-frog-with-bright-orange-eyes-on-leaf-wQ3zE6cQBCc', 'Andrew Laulman', 'La Fortuna', 'Rana de ojos rojos sobre una hoja, de noche'),
  monteverdeSelvatura: banco('monteverde-selvatura', 'gray-wooden-bridge-in-forest-during-daytime-qrNjBApCZBM', 'Leslie Cross', 'Selvatura, Monteverde', 'Puente colgante que se pierde entre los árboles del bosque nuboso'),
  monteverdeAtardecer: banco('monteverde-atardecer', 'an-aerial-view-of-a-mountain-range-at-sunset-BPVMw_V7raw', 'Frames For Your Heart', 'Montañas de Monteverde', 'Montañas de Monteverde desde el aire con la última luz del día'),
  monteverdeMirador: banco('monteverde-mirador', 'green-trees-under-cloudy-sky-during-sunset-0L1NA9DMdrw', 'James Ting', 'Monteverde', 'Rayos de sol entre nubes sobre los montes de Monteverde'),
  monteverdeColibri: banco('monteverde-colibri', 'green-and-brown-humming-bird-RAu54pFo-2c', 'James Ting', 'Reserva Bosque Nuboso de Monteverde', 'Colibrí violeta en vuelo en la reserva de Monteverde'),
  monteverdePuenteRojo: banco('monteverde-puente-rojo', 'a-man-walking-across-a-red-bridge-in-the-middle-of-a-forest-1hOForqtLl4', 'Eleni Koureas', 'Monteverde', 'Puente colgante rojo entre la vegetación de Monteverde'),
  monteverdePuente: banco('monteverde-puente', 'hanging-bridge-tFyNUORYa1U', 'Ben Ostrower', 'Monteverde', 'Puente colgante en penumbra dentro del bosque de Monteverde'),
  monteverdePasarela: banco('monteverde-pasarela', 'a-person-standing-on-a-suspension-bridge-in-the-middle-of-a-forest-zXXls5Vt2Xs', 'César Badilla Miranda', 'Monteverde', 'Una persona en un puente de madera sobre las copas de los árboles'),
  monteverdePuenteVerde: banco('monteverde-puente-verde', 'a-suspension-bridge-in-the-middle-of-a-forest-6W8f3vRk6vk', 'Tom Podmore', 'Puentes colgantes de Monteverde', 'Puente colgante verde a pleno sol en Monteverde'),
  santaTeresaMonte: banco('santa-teresa-monte', 'a-beach-with-waves-and-a-hill-in-the-background-kwdUMLsVkfk', 'Lisa van Vliet', 'Santa Teresa', 'Olas y bruma al atardecer en Santa Teresa'),
  santaTeresaSurf: banco('santa-teresa-surf', 'a-person-walking-on-a-beach-with-a-surfboard-aZTGEJlNjuw', 'Christian Holzinger', 'Playa Santa Teresa', 'Silueta de una surfista con la tabla bajo el brazo en Santa Teresa'),
  santaTeresaColumpio: banco('santa-teresa-columpio', 'silhouette-photo-of-a-man-holding-rope-on-seashore-during-sunset-7b_-Fa2r4TU', 'Luke McKeown', 'Playa Santa Teresa', 'Silueta en un columpio de cuerda con el cielo naranja de Santa Teresa'),
  montezumaCosta: banco('montezuma-costa', 'an-aerial-view-of-a-beach-and-ocean-RBeMzCibAbA', 'Frames For Your Heart', 'Costa de Montezuma', 'Costa de Montezuma desde el aire, con la selva hasta la orilla'),
  montezumaCala: banco('montezuma-cala', 'an-aerial-view-of-the-ocean-with-waves-crashing-on-the-rocks-eBSKJJuPeO8', 'Frames For Your Heart', 'Playa de Montezuma', 'Cala de agua verde en Montezuma vista desde arriba'),
  islaTortugaAire: banco('isla-tortuga-aire', 'trees-near-seashore-4jgWVpKHO_4', 'Atanas Malamov', 'Isla Tortuga', 'Playa blanca y barcas de Isla Tortuga desde el aire'),
  manuelAntonioPunta: banco('manuel-antonio-punta', 'green-trees-beside-blue-sea-xGhaXZtQb1s', 'Atanas Malamov', 'Playas de Manuel Antonio', 'Las dos bahías de Manuel Antonio separadas por la selva'),
  manuelAntonioAire: banco('manuel-antonio-aire', 'aerial-view-of-green-trees-near-body-of-water-during-daytime-rodDBPqBfKA', 'Luiz Cent', 'Parque Nacional Manuel Antonio', 'Istmo de Manuel Antonio desde el aire, con forma de árbol entre dos playas'),
  manuelAntonioPlaya: banco('manuel-antonio-playa', 'an-aerial-view-of-a-beach-and-ocean-vuP4OKgShnw', 'Juan Pablo Mascanfroni', 'Manuel Antonio, Quepos', 'Playa larga de Manuel Antonio con el agua verde y la selva detrás'),
  manuelAntonioBahia: banco('manuel-antonio-bahia', 'green-trees-near-body-of-water-during-daytime-IJ0SB3fu_WI', 'Christina Victoria Craft', 'Manuel Antonio, Quepos', 'Bahía de Manuel Antonio asomando sobre la selva'),
  manuelAntonioOrilla: banco('manuel-antonio-orilla', 'a-group-of-people-on-a-beach-kt_fNMwpXgQ', 'Lisa van Vliet', 'Playa Manuel Antonio', 'Orilla de arena clara y agua tranquila en Manuel Antonio'),
  manuelAntonioRocas: banco('manuel-antonio-rocas', 'green-trees-on-black-rock-formation-near-blue-sea-during-daytime-EZCIoSIzGDU', 'Etienne Delorieux', 'Playa Manuel Antonio', 'Rocas negras y agua azul en la playa de Manuel Antonio'),
  manuelAntonioCapuchino: banco('manuel-antonio-capuchino', 'black-monkey-on-tree-branch-DOWCRd8k6co', 'Joy Ernst', 'Playa Manuel Antonio, Quepos', 'Mono capuchino tumbado en una rama en Manuel Antonio'),
  manuelAntonioVista: banco('manuel-antonio-vista', 'green-trees-near-blue-sea-under-blue-sky-during-daytime-g0zUgpRaAcs', 'Vincent Branciforti', 'Manuel Antonio, Quepos', 'El Pacífico y un islote sobre las copas de los árboles en Manuel Antonio'),
  puertoViejoBarco: banco('puerto-viejo-barco', 'QANFDyYnAhA', 'Berti Benbanaste', 'Barco varado, Puerto Viejo', 'Barcaza varada con un árbol creciendo encima, vista desde el aire'),
  puertoViejoAire: banco('puerto-viejo-aire', 'aerial-photography-of-houses-beside-ocean-Kr8lXu5uvNo', 'Angello Pro', 'Puerto Viejo de Talamanca', 'El pueblo de Puerto Viejo entre la selva y el Caribe'),
  puertoViejoCosta: banco('puerto-viejo-costa', 'onCFv3GqR5c', 'trails', 'Puerto Viejo de Talamanca', 'Arena oscura, olas y selva desde el aire cerca de Puerto Viejo'),
  puertoViejoColumpio: banco('puerto-viejo-columpio', 'JwI3LaWFi70', 'Nelson Aclan', 'Puerto Viejo de Talamanca', 'Una persona en un columpio colgado de una palmera frente al Caribe'),
  manzanilloPlaya: banco('manzanillo-playa', 'green-palm-trees-nearby-seashores-PkpW57QZZus', 'Juliana Barquero', 'Manzanillo, Caribe Sur', 'Palmeras sobre la arena dorada de Manzanillo'),
  manzanilloRefugio: banco('manzanillo-refugio', 'a-person-sitting-on-a-log-on-a-beach-_5DoeELTQBs', 'Christian Hess Araya', 'Refugio Gandoca-Manzanillo', 'Una persona sentada en un tronco frente al mar en Gandoca-Manzanillo'),
  cahuitaPerezoso: banco('cahuita-perezoso', 'a-sloth-hangs-from-a-tree-branch-059CQhZfo1w', 'Filiz Elaerts', 'Parque Nacional Cahuita', 'Perezoso asomado entre hojas en Cahuita'),
  cahuitaTucan: banco('cahuita-tucan', 'toucan-perched-among-lush-green-leaves-AFObnLqv6Ag', 'Aleksandar Popovski', 'Cahuita', 'Tucán pico iris entre las hojas en Cahuita'),
  cahuitaCapuchino: banco('cahuita-capuchino', 'a-monkey-with-a-white-face-walking-on-the-ground-QCKa5t4utAE', 'Julian Schneckenburger', 'Parque Nacional Cahuita', 'Capuchina con su cría a la espalda por la playa de Cahuita'),
  cahuitaMapaches: banco('cahuita-mapaches', 'a-couple-of-raccoons-sitting-on-top-of-a-tree-ddWOBXW9FuM', 'Bernd Dittrich', 'Cahuita', 'Dos mapaches sobre un tronco en Cahuita'),
  rioCeleste: banco('rio-celeste', 'waterfalls-in-the-middle-of-the-forest-during-daytime-qH635B_agHg', 'Marcelo Villalobos', 'Río Celeste', 'Catarata de Río Celeste y su poza de color turquesa'),
  uvitaAtardecer: banco('uvita-atardecer', 'rUTAE5YwkKY', 'Selina Bubendorfer', 'Parque Nacional Marino Ballena, Uvita', 'Atardecer sobre la playa mojada del Parque Nacional Marino Ballena'),
  uvitaBallena: banco('uvita-ballena', 'a-whale-is-swimming-in-the-ocean-water-v5zG_N_qPEo', 'Bernd Dittrich', 'Uvita', 'Lomo de una ballena jorobada en la costa de Uvita'),
  tortugueroPlaya: banco('tortuguero-playa', 'a-tree-branch-sticking-out-of-the-water-w5epnEQ4wak', 'Etienne Delorieux', 'Playa de Tortuguero', 'Un tronco asoma entre las olas en la playa de Tortuguero'),
} satisfies Record<string, TripImage>

export type FotosGuia = {
  /** Foto a pantalla completa que abre la guía. */
  portada: TripImage
  /** Franja a todo el ancho entre secciones. */
  franja: TripImage
  /** Dos fotos verticales a sangre, una junto a otra. */
  doble: [TripImage, TripImage]
  /** Una por cada motivo para parar; `null` si no tenemos ninguna que sea de ese sitio exacto. */
  motivos: [TripImage | null, TripImage | null, TripImage | null]
  /** Última franja, antes de las dudas. */
  cierre: TripImage
  /** Galería que se amplía al tocar; las nuestras van primero. */
  galeria: TripImage[]
}

const f = fotosBanco

export const fotosGuia: Record<string, FotosGuia> = {
  'alajuela-bajos-del-toro': {
    portada: f.poasCrater,
    franja: images.poasPanoramica,
    doble: [f.laPazCascada, images.poasNubes],
    motivos: [null, null, null],
    cierre: images.poasNubes,
    galeria: [],
  },
  'la-fortuna-arenal': {
    portada: f.arenalPrado,
    franja: f.arenalAmanecer,
    doble: [f.fortunaPoza, f.arenalReflejo],
    motivos: [f.arenalTarde, f.fortunaPuente, f.fortunaTermas],
    cierre: f.fortunaCatarata,
    galeria: [f.fortunaPerezoso, f.fortunaPoza, f.fortunaRana, f.arenalReflejo, f.fortunaPuente, f.arenalTarde, f.fortunaTermas, images.fortuna],
  },
  monteverde: {
    portada: f.monteverdeSelvatura,
    franja: f.monteverdeAtardecer,
    doble: [images.personalSenderismoMonteverde, f.monteverdePuenteRojo],
    motivos: [f.monteverdeColibri, images.personalExtremoPark, f.monteverdeMirador],
    cierre: f.monteverdePuente,
    galeria: [images.personalExtremoPark, images.personalSenderismoMonteverde, f.monteverdePasarela, f.monteverdeColibri, images.monteverde, f.monteverdePuenteVerde, f.monteverdePuenteRojo, f.monteverdeMirador],
  },
  'santa-teresa': {
    portada: images.santaTeresa,
    franja: f.montezumaCosta,
    doble: [images.personalAtardecerSantaTeresa, f.santaTeresaMonte],
    motivos: [f.santaTeresaSurf, f.santaTeresaColumpio, images.personalIslaTortuga],
    cierre: f.islaTortugaAire,
    galeria: [images.personalAtardecerSantaTeresa, images.personalSantaTeresaBeach, images.personalIslaTortuga, f.santaTeresaSurf, f.montezumaCala, f.santaTeresaMonte, f.santaTeresaColumpio, f.montezumaCosta],
  },
  'manuel-antonio': {
    portada: f.manuelAntonioPunta,
    franja: f.manuelAntonioAire,
    doble: [f.manuelAntonioOrilla, f.manuelAntonioRocas],
    motivos: [f.manuelAntonioBahia, f.manuelAntonioCapuchino, f.manuelAntonioPlaya],
    cierre: f.manuelAntonioVista,
    galeria: [images.personalMonkeyManuelAntonio, images.personalManuelAntonioSunset, images.personalMariposaPool, f.manuelAntonioRocas, f.manuelAntonioPlaya, f.manuelAntonioCapuchino, images.manuelAntonio, f.manuelAntonioOrilla],
  },
  'puerto-viejo': {
    portada: images.cahuita,
    franja: f.puertoViejoBarco,
    doble: [f.manzanilloPlaya, f.puertoViejoColumpio],
    motivos: [f.cahuitaCapuchino, images.puntaUva, f.puertoViejoAire],
    cierre: f.manzanilloRefugio,
    galeria: [f.cahuitaPerezoso, f.puertoViejoCosta, f.cahuitaTucan, f.manzanilloPlaya, f.cahuitaMapaches, f.puertoViejoColumpio, images.cahuita, f.cahuitaCapuchino],
  },
}
