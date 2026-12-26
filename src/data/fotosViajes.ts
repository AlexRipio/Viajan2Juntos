import { banco } from './fotosGuia'
import { images, type TripImage } from './images'

/*
 * Fotos del lugar para los viajes que aún no tienen carrete propio. Son de Unsplash, con licencia de uso comercial,
 * y enseñan el destino: no se presentan como fotos de Andrea y Alejandro. La autoría sale en /creditos.
 */
export const fotosDestino = {
  'roma-vaticano': banco('roma-vaticano', 'saint-peters-square-in-rome-0Bs3et8FYyg', 'Caleb Miller', 'Plaza de San Pedro, Roma', 'La plaza de San Pedro y los tejados de Roma vistos desde la cúpula'),
  'roma-tiber': banco('roma-tiber', 'st-peters-basilica-and-bridge-in-rome-7ybKmhDTcz0', 'Chris Czermak', 'Puente de Sant’Angelo, Roma', 'El puente de Sant’Angelo sobre el Tíber, con la cúpula de San Pedro al fondo'),
  'roma-coliseo-aire': banco('roma-coliseo-aire', 'aerial-view-of-colosseum-at-rome-italy-ckotRXopwRM', 'Spencer Davis', 'Coliseo, Roma', 'El Coliseo desde el aire, rodeado de pinos'),
  'roma-trevi-dia': banco('roma-trevi-dia', 'trevi-fountain-in-rome-gZKzBhsO6KY', 'Chris Czermak', 'Fontana di Trevi, Roma', 'La Fontana di Trevi a pleno sol entre edificios ocres'),
  'roma-trevi-noche': banco('roma-trevi-noche', 'the-trevi-fountain-in-rome-at-dusk-Eh8fAucoGRc', 'Marco Grosso', 'Fontana di Trevi, Roma', 'La Fontana di Trevi iluminada al anochecer'),
  'roma-plaza-espana': banco('roma-plaza-espana', 'spanish-steps-and-fountain-in-rome-wBxAhQu8tCk', 'Anjith Paul', 'Plaza de España, Roma', 'La escalinata de la plaza de España llena de gente'),
  'roma-foro': banco('roma-foro', 'temple-of-saturn-in-roman-forum-Fhcgt6yduFA', 'Václav Pechar', 'Foro Romano, Roma', 'Columnas del templo de Saturno en el Foro Romano'),
  'roma-conciliazione': banco('roma-conciliazione', 'people-walking-beside-white-and-brown-dome-building-during-daytime-HI5c2A-LOqs', 'Claudio Hirschberger', 'Via della Conciliazione, Roma', 'La Via della Conciliazione, con la basílica de San Pedro al fondo'),
  'roma-trevi-lado': banco('roma-trevi-lado', 'the-trevi-fountain-with-a-building-in-the-background-GD_wN2j2-Fs', 'Diego Machiaveli', 'Fontana di Trevi, Roma', 'La Fontana di Trevi vista de lado'),
  'roma-coliseo-noche': banco('roma-coliseo-noche', 'colosseum-arena-photography-VFRTXGw1VjU', 'David Köhler', 'Coliseo, Roma', 'El Coliseo iluminado al caer la noche'),
  'venecia-gran-canal': banco('venecia-gran-canal', 'venice-grand-canal-italy-1naE8177_bI', 'Dan Novac', 'Gran Canal, Venecia', 'Barcos en el Gran Canal frente a la basílica de la Salute'),
  'venecia-canal': banco('venecia-canal', 'venice-canal-t2yh3mlISdQ', 'Ricardo Gomez Angel', 'Venecia', 'Góndolas amarradas en un canal estrecho de Venecia'),
  'venecia-atardecer': banco('venecia-atardecer', 'gondolas-on-grand-canal-in-venice-zunQwMy5B6M', 'Rebe Adelaida', 'Gran Canal, Venecia', 'El Gran Canal bajo un cielo rosado'),
  'venecia-rialto': banco('venecia-rialto', 'rialto-bridge-venice-italy-hFXZ5cNfkOk', 'Damiano Baschiera', 'Puente de Rialto, Venecia', 'Una góndola delante del puente de Rialto'),
  'verona-puente': banco('verona-puente', 'brown-concrete-bridge-over-water-a0pv66dZPeA', 'Patrick Pahlke', 'Ponte Pietra, Verona', 'El Ponte Pietra sobre el río Adigio'),
  'verona-tejados': banco('verona-tejados', 'an-aerial-view-of-a-city-with-tall-buildings-cg3Sj8G8FyA', 'Fabio Tura', 'Piazza delle Erbe, Verona', 'Los tejados de Verona y la Piazza delle Erbe desde la torre'),
  'verona-arena': banco('verona-arena', 'arena-di-verona-stone-arches-AsGYGlMQOSQ', 'Domenico Adornato', 'Arena de Verona', 'Los arcos de piedra de la Arena de Verona'),
  'verona-arcos': banco('verona-arcos', 'people-walking-on-brown-concrete-building-during-daytime-NQhj8-fEO5A', 'Duminda Perera', 'Arena de Verona', 'La Arena de Verona vista desde abajo'),
  'bergamo-alta': banco('bergamo-alta', 'a-view-of-a-city-from-across-the-river-EY6V1ji2j4c', 'Isaac Maffeis', 'Città Alta, Bérgamo', 'La ciudad alta de Bérgamo con sus torres y cúpulas'),
  'bergamo-colina': banco('bergamo-colina', 'brown-and-white-concrete-building-CFVFdiZntnY', 'Mattia Bericchia', 'Città Alta, Bérgamo', 'Torres de la ciudad alta de Bérgamo sobre la colina'),
  'bergamo-puerta': banco('bergamo-puerta', 'a-stone-bridge-with-a-building-in-the-background-tREpONwtECk', 'Isaac Maffeis', 'Porta San Giacomo, Bérgamo', 'La Porta San Giacomo y su puente de piedra'),
  'marrakech-plaza': banco('marrakech-plaza', 'people-walking-on-street-during-daytime-7a_PHX91su8', 'CALIN STAN', 'Plaza Jemaa el-Fna, Marrakech', 'La plaza Jemaa el-Fna al atardecer'),
  'marrakech-atlas': banco('marrakech-atlas', 'koutoubia-mosque-minaret-in-marrakesh-CFKksjYRSQ8', 'Paul Macallan', 'Mezquita Kutubía, Marrakech', 'El minarete de la Kutubía con el Atlas nevado detrás'),
  'marrakech-lamparas': banco('marrakech-lamparas', 'ornate-lanterns-illuminate-a-bustling-moroccan-marketplace-at-night-FHaZJFdoK2o', 'quentin touvard', 'Zoco de Marrakech', 'Lámparas encendidas en un puesto del zoco'),
  'marrakech-especias': banco('marrakech-especias', 'spices-and-dried-flowers-in-market-Dql2_LN5sRg', 'zakariae daoui', 'Medina de Marrakech', 'Cestas de especias y flores secas en la medina'),
  'marrakech-azulejos': banco('marrakech-azulejos', 'intricate-moroccan-architecture-with-tile-and-carved-stone-K_LmTcOgG6M', 'Bernd Dittrich', 'Kasbah de Marrakech', 'Arco tallado y azulejos en la kasbah'),
  'marrakech-calle': banco('marrakech-calle', 'assorted-item-display-at-daytime-UIwwV5GlyqY', 'Jean Carlo Emer', 'Marrakech', 'Puestos de artesanía en una calle de Marrakech'),
  'merzouga-camellos': banco('merzouga-camellos', 'camels-in-a-desert-kiYzznir-uo', 'Carlos Leret', 'Dunas de Merzouga', 'Dromedarios entre las dunas de Merzouga a primera hora'),
  'merzouga-caravana': banco('merzouga-caravana', 'people-riding-camels-on-desert-during-daytime-Lz8x6EC4pY0', 'Tienko Dima', 'Dunas de Merzouga', 'Una caravana cruza las dunas de Merzouga'),
  'merzouga-descanso': banco('merzouga-descanso', 'man-in-yellow-robe-sitting-on-brown-sand-during-daytime-VP2mjtJqWvY', 'Tatiana Zanon', 'Dunas de Merzouga', 'Dos personas descansan junto a sus dromedarios en las dunas'),
  'sigiriya-aire': banco('sigiriya-aire', 'sigiriya-rock-fortress-in-sri-lanka-smUAKwMT8XA', 'Dylan Shaw', 'Sigiriya', 'La roca de Sigiriya desde el aire, sobre la selva'),
  'sigiriya-camino': banco('sigiriya-camino', 'sigiriya-rock-fortress-in-sri-lanka-KYBc1eq0dJo', 'Shashank Hudkar', 'Sigiriya', 'El camino de los jardines que lleva a la roca de Sigiriya'),
  'sigiriya-cima': banco('sigiriya-cima', 'an-aerial-view-of-a-building-in-the-middle-of-a-forest-2vNC1J_TafQ', 'sander traa', 'Sigiriya', 'Las ruinas en lo alto de Sigiriya con luz de amanecer'),
  'sigiriya-ladera': banco('sigiriya-ladera', 'a-view-of-a-cliff-with-a-building-on-top-of-it-PPEP9eGTsnI', 'sander traa', 'Sigiriya', 'La pared de Sigiriya y las ruinas de la cima'),
  'ella-puente': banco('ella-puente', 'blue-train-on-nine-arches-bridge-jpTT_SAU034', 'Hendrik Cornelissen', 'Puente de los Nueve Arcos, Ella', 'Un tren azul cruza el puente de los Nueve Arcos'),
  'ella-curva': banco('ella-curva', 'blue-train-on-focus-photography-3R50kTNBKiE', 'Yves Alarie', 'Puente de los Nueve Arcos, Ella', 'El tren toma la curva del puente entre la selva'),
  'ella-ventanilla': banco('ella-ventanilla', 'green-grasses-OkeHq_eD4Z4', 'Yves Alarie', 'Tren a Ella', 'Una mujer se asoma al tren azul camino de Ella'),
  'polonnaruwa-ruinas': banco('polonnaruwa-ruinas', 'a-large-stone-structure-with-a-statue-on-top-of-it-NjELNF_q4UY', 'Birendra Padmaperuma', 'Polonnaruwa', 'Escalinata y columnas de piedra entre las ruinas de Polonnaruwa'),
  'kandy-templo': banco('kandy-templo', 'a-white-building-with-a-gold-roof-with-temple-of-the-tooth-in-the-background-40uQmE9Zq8g', 'Chathura Anuradha Subasinghe', 'Templo del Diente, Kandy', 'El Templo del Diente, blanco y con tejado octogonal, bajo un cielo gris'),
  'udawalawe-elefantes': banco('udawalawe-elefantes', 'a-herd-of-elephants-walking-across-a-river-nDrkDvdC9kU', 'Shyaman Prasad', 'Parque Nacional de Udawalawe', 'Cuatro elefantes cruzan una charca en Udawalawe'),
  'mirissa-palmeras': banco('mirissa-palmeras', 'vo0mwCg5FJc', 'Farhath Firous', 'Mirissa', 'Una persona de espaldas entre las palmeras de una colina roja, con el mar detrás'),
  'galle-faro': banco('galle-faro', 'white-lighthouse-svZvPZ54uBI', 'Hendrik Cornelissen', 'Galle', 'El faro de Galle y el camino de la muralla al atardecer'),
  'trincomalee-rocas': banco('trincomalee-rocas', 'a-person-standing-on-a-rock-near-the-ocean-_dU0DzRT4_Q', 'Tharukshaan Kumaravel', 'Trincomalee', 'Rocas y olas en la costa de Trincomalee'),
  'sri-lanka-arroz': banco('sri-lanka-arroz', 'a-sri-lankan-meal-is-presented-on-a-leaf-3gvwRZ_Omgw', 'Zoshua Colah', 'Colombo', 'Arroz con curris y verduras servido sobre una hoja'),
  'sri-lanka-cascada': banco('sri-lanka-cascada', 'waterfall-cascading-down-lush-mountain-cliff-Wak57_M4JKM', 'Thushal Madhushankha', 'Cascada Gerandi Ella', 'La cascada Gerandi Ella cae por una pared verde'),
  'el-nido-bahia': banco('el-nido-bahia', 'el-nido-coastal-town-aerial-view-3T9dDY0WqDI', 'Eibner Saliba', 'El Nido, Palawan', 'La bahía y el pueblo de El Nido desde el aire'),
  'el-nido-laguna': banco('el-nido-laguna', 'a-group-of-people-in-a-body-of-water-surrounded-by-large-rocks-wrHnE3kMplg', 'Rommel Paras', 'El Nido, Palawan', 'Kayaks en una laguna turquesa entre paredes de roca'),
  'el-nido-islotes': banco('el-nido-islotes', 'aerial-photo-of-body-of-water-between-mountains-9ZXHUr5aCwM', 'Cris Tagupa', 'El Nido, Palawan', 'Una playa pequeña entre islotes de roca'),
  'el-nido-lagoon': banco('el-nido-lagoon', 'aerial-view-of-green-lake-surrounded-by-green-trees-during-daytime-y-qboGWK7aA', 'Jules Bassoleil', 'Big Lagoon, El Nido', 'La Big Lagoon de El Nido vista desde arriba'),
  'el-nido-barca': banco('el-nido-barca', 'a-boat-in-the-middle-of-a-body-of-water-CQGuK_JAuUI', 'Jarno Colijn', 'El Nido, Palawan', 'Una bangka fondeada frente a una playa con palmeras'),
  'el-nido-helicopter': banco('el-nido-helicopter', 'birds-eye-photography-of-boats-on-body-of-water-near-islet-WHDuMggGxoY', 'Cris Tagupa', 'Helicopter Island, El Nido', 'Barcas junto a la arena de Helicopter Island'),
  'el-nido-kayak': banco('el-nido-kayak', 'kayaking-through-turquoise-water-surrounded-by-mountains-Tx6hqbZuHPo', 'Roman Lezhnin', 'El Nido, Palawan', 'La proa de un kayak rojo entre acantilados'),
  'malaga-atardecer': banco('malaga-atardecer', 'top-view-photography-of-city-during-daytime-7vKP5BAm8wg', 'Willian Justen de Vasconcellos', 'Málaga', 'El puerto y la ciudad de Málaga al atardecer'),
  'malaga-catedral': banco('malaga-catedral', 'brown-building-V1csuPkI_UQ', 'Jonas Denil', 'Catedral de Málaga', 'La catedral asoma sobre los tejados de Málaga'),
  'malaga-tejados': banco('malaga-tejados', 'a-view-of-a-city-with-tall-buildings-and-a-clock-tower-Nx0C3cDKRLw', 'Yuliya Matuzava', 'Málaga', 'El centro de Málaga y la torre de la catedral'),
  'malaga-plaza-toros': banco('malaga-plaza-toros', 'bullring-surrounded-by-buildings-with-the-ocean-behind-RpPOIyQf0ow', 'Aliaksei Lepik', 'La Malagueta, Málaga', 'La plaza de toros de La Malagueta con el mar detrás'),
  'malaga-noche': banco('malaga-noche', 'areal-view-of-city-during-nighttime-h1y4jJOW-l0', 'David Becker', 'Puerto de Málaga', 'El puerto y la ciudad iluminados de noche'),
  'malaga-calle': banco('malaga-calle', 'empty-seats-and-tables-in-between-buildings-during-daytime-p0R8R5IS6aA', 'Jonas Hoss', 'Calle Niño de Guevara, Málaga', 'Terrazas en una calle estrecha del centro'),
  'sevilla-plaza-espana': banco('sevilla-plaza-espana', 'brown-concrete-structure-PWrNP4bQHB4', 'Joan Oger', 'Plaza de España, Sevilla', 'La plaza de España casi vacía bajo un cielo limpio'),
  'sevilla-giralda': banco('sevilla-giralda', 'seville-cathedral-and-giralda-in-seville-62QRdDoe44M', 'Henrique Ferreira', 'Giralda y catedral, Sevilla', 'La Giralda y la catedral con luz de tarde'),
  'sevilla-setas': banco('sevilla-setas', 'people-around-brown-building-ZK_v7Uc7sqQ', 'Joan Oger', 'Setas de Sevilla', 'La estructura de madera de las Setas'),
  'sevilla-setas-aire': banco('sevilla-setas-aire', 'aerial-photography-of-concrete-buildings-xErQKx_EmhQ', 'Andrea Leopardi', 'Setas de Sevilla', 'Las Setas desde el aire entre los tejados'),
  'sevilla-torre-oro': banco('sevilla-torre-oro', 'brown-concrete-building-oBpjseQ11w0', 'JP Files', 'Torre del Oro, Sevilla', 'La Torre del Oro junto al paseo del río'),
  'sevilla-calle': banco('sevilla-calle', 'a-narrow-city-street-lined-with-tall-buildings-n4z9z2EJlvw', 'Tom Podmore', 'Sevilla', 'Una calle estrecha de fachadas blancas y rojas'),
  'sevilla-barcas': banco('sevilla-barcas', 'a-group-of-people-in-a-boat-in-a-river-in-front-of-a-large-building-i1SjoO4C_PY', 'Cristian iordan', 'Plaza de España, Sevilla', 'Barcas en el canal de la plaza de España'),
  'sevilla-puente': banco('sevilla-puente', 'brown-concrete-building-UeSZNsV7GZE', 'Shai Pal', 'Plaza de España, Sevilla', 'El edificio central de la plaza de España desde el canal'),
  'asturias-silencio': banco('asturias-silencio', 'clear-blue-sea-beside-mountain-hKug0W1tnVU', 'Inés Álvarez Fdez', 'Playa del Silencio, Asturias', 'La playa del Silencio, al pie de los acantilados'),
  'asturias-cudillero': banco('asturias-cudillero', 'charming-coastal-town-with-colorful-houses-by-the-sea--Qq2NULIglI', 'Angelo Casto', 'Cudillero, Asturias', 'Los tejados de Cudillero bajando hacia el mar'),
  'asturias-casas': banco('asturias-casas', 'multicolored-houses-on-a-hillside-overlooking-a-calm-harbor-_M-mWJAP26s', 'Angelo Casto', 'Cudillero, Asturias', 'Casas de colores junto al puerto de Cudillero'),
  'asturias-covadonga': banco('asturias-covadonga', 'a-large-body-of-water-surrounded-by-mountains-ztB6fFAjCJo', 'manuel cabezas', 'Lagos de Covadonga, Asturias', 'Un lago de Covadonga entre praderas y montañas'),
  'asturias-arco': banco('asturias-arco', 'a-rock-formation-on-a-beach-near-the-ocean-TZK8cvnkcpg', 'Jordi Jimenez', 'Costa de Asturias', 'Un arco de roca en una playa de Asturias'),
  'asturias-costa': banco('asturias-costa', 'green-coastal-cliffs-overlook-ocean-waves-and-rocky-islands-v1bTCT-H6u8', 'Alberto Domingo Carreiro', 'Costa de Asturias', 'Prados verdes sobre el mar Cantábrico'),
  'asturias-puerto': banco('asturias-puerto', 'aerial-view-of-houses-facing-ocean-GcjyaK_F_pY', 'Miguel Ángel Sanz', 'Cudillero, Asturias', 'Cudillero visto desde lo alto'),
  'calpe-vista': banco('calpe-vista', 'aerial-view-of-city-near-body-of-water-during-daytime-rUjcpI2o2jk', 'Eduardo Kenji Amorim', 'Bahía de Calpe', 'La bahía de Calpe con el Peñón de Ifach al fondo'),
  'calpe-playa': banco('calpe-playa', 'city-buildings-near-sea-under-blue-sky-during-daytime-4nbwQa6A680', 'Zhifei Zhou', 'Calpe', 'La playa y el Peñón de Ifach'),
  'calpe-arena': banco('calpe-arena', 'a-sandy-beach-with-a-mountain-in-the-background-dsmXE0V3icU', 'Fran Couto', 'Calpe', 'La arena recién peinada y el Peñón bajo las nubes'),
  'calpe-amanecer': banco('calpe-amanecer', 'aerial-photo-of-island-during-daytime-U2l26VG2ugE', 'Brandon DesJarlais', 'Peñón de Ifach, Calpe', 'El Peñón de Ifach a contraluz desde el aire'),
  'calpe-muralla-roja': banco('calpe-muralla-roja', 'a-red-building-with-a-plant-in-the-middle-of-it-SDJgdyNKDnI', 'Lena Polishko', 'La Muralla Roja, Calpe', 'Los muros rojos de La Muralla Roja sobre el mar'),
  'calpe-penon': banco('calpe-penon', 'brown-mountain-beside-blue-sea-under-blue-sky-during-daytime-OJ8l6jNt_yo', 'Eduardo Kenji Amorim', 'Peñón de Ifach, Calpe', 'El Peñón de Ifach entre dos azules'),
  'calpe-gaviota': banco('calpe-gaviota', 'a-bird-flying-over-a-city-6XEBegsYKhY', 'Simon Fevery', 'Calpe desde el Peñón', 'Una gaviota sobrevuela Calpe'),
  'calpe-luna': banco('calpe-luna', 'brown-rock-formation-on-sea-during-daytime-jqluM4rYQQU', 'Daniele Colucci', 'Peñón de Ifach, Calpe', 'El Peñón de Ifach con la luna'),
  'calpe-ladera': banco('calpe-ladera', 'a-large-body-of-water-next-to-a-lush-green-hillside-AWbsxCVpqLs', 'Fran Couto', 'Peñón de Ifach, Calpe', 'La bahía desde la ladera del Peñón'),
  'calpe-puerto': banco('calpe-puerto', 'an-aerial-view-of-a-city-and-a-harbor-ZXSP7GFgWAk', 'Damian Ochrymowicz', 'Puerto de Calpe', 'El puerto y las salinas de Calpe desde lo alto'),
} satisfies Record<string, TripImage>

type FotosViaje = {
  /** Franja a todo el ancho tras la presentación. */
  franja: TripImage
  /** Dos fotos a sangre, una junto a otra. */
  doble: [TripImage, TripImage]
  /** Galería que se amplía al tocar. */
  galeria: TripImage[]
  /** Última franja, antes del cierre. */
  cierre: TripImage
}

const f = fotosDestino

export const fotosViajes: Record<string, FotosViaje> = {
  'roma-2026': {
    franja: f['roma-tiber'],
    doble: [f['roma-trevi-lado'], f['roma-foro']],
    galeria: [f['roma-vaticano'], f['roma-plaza-espana'], f['roma-coliseo-aire'], f['roma-trevi-noche'], f['roma-conciliazione'], f['roma-foro'], f['roma-trevi-lado'], f['roma-coliseo-noche']],
    cierre: f['roma-trevi-dia'],
  },
  'italia-2025': {
    franja: f['venecia-gran-canal'],
    doble: [f['venecia-rialto'], f['verona-arcos']],
    galeria: [f['venecia-canal'], f['venecia-rialto'], f['verona-arcos'], f['verona-tejados'], f['verona-arena'], f['bergamo-puerta'], f['venecia-atardecer'], f['verona-puente']],
    cierre: f['bergamo-alta'],
  },
  'sri-lanka-2025': {
    franja: f['ella-puente'],
    doble: [f['sri-lanka-cascada'], f['sigiriya-ladera']],
    galeria: [f['sigiriya-aire'], images.sriLankaTea, f['sigiriya-ladera'], f['sigiriya-camino'], f['ella-curva'], f['sri-lanka-cascada'], images.sigiriya, f['sigiriya-cima']],
    cierre: f['ella-ventanilla'],
  },
  'filipinas-2024': {
    franja: f['el-nido-bahia'],
    doble: [f['el-nido-laguna'], f['el-nido-kayak']],
    galeria: [images.palawanLagoon, f['el-nido-kayak'], f['el-nido-barca'], f['el-nido-lagoon'], f['el-nido-helicopter'], f['el-nido-laguna'], images.palawanBay, f['el-nido-bahia']],
    cierre: f['el-nido-islotes'],
  },
  'marrakech-desierto': {
    franja: f['marrakech-plaza'],
    doble: [f['marrakech-lamparas'], f['marrakech-azulejos']],
    galeria: [f['marrakech-atlas'], f['marrakech-especias'], f['marrakech-calle'], f['merzouga-descanso'], f['merzouga-camellos'], f['marrakech-lamparas'], f['marrakech-azulejos'], f['marrakech-plaza']],
    cierre: f['merzouga-caravana'],
  },
  'malaga': {
    franja: f['malaga-noche'],
    doble: [f['malaga-calle'], f['malaga-plaza-toros']],
    galeria: [f['malaga-catedral'], f['malaga-plaza-toros'], f['malaga-calle'], images.malagaMalagueta],
    cierre: f['malaga-tejados'],
  },
  'sevilla': {
    franja: f['sevilla-giralda'],
    doble: [f['sevilla-torre-oro'], f['sevilla-calle']],
    galeria: [f['sevilla-plaza-espana'], f['sevilla-setas-aire'], f['sevilla-calle'], f['sevilla-setas'], f['sevilla-puente'], f['sevilla-torre-oro'], f['sevilla-giralda'], f['sevilla-barcas']],
    cierre: f['sevilla-barcas'],
  },
  'asturias-luarca': {
    franja: f['asturias-cudillero'],
    doble: [f['asturias-casas'], f['asturias-arco']],
    galeria: [f['asturias-puerto'], f['asturias-casas'], f['asturias-arco'], f['asturias-costa']],
    cierre: f['asturias-covadonga'],
  },
  'calpe': {
    franja: f['calpe-vista'],
    doble: [f['calpe-luna'], f['calpe-muralla-roja']],
    galeria: [f['calpe-playa'], f['calpe-muralla-roja'], f['calpe-luna'], f['calpe-gaviota'], f['calpe-amanecer'], f['calpe-puerto'], f['calpe-arena'], f['calpe-ladera']],
    cierre: f['calpe-penon'],
  },
}
