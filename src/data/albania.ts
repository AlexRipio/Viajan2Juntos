import { banco } from './fotosGuia'

/*
 * Guía de Albania preparada antes de ir: aquí no hay recuerdos ni opiniones de haber estado. Cada dato lleva su
 * fuente y la fecha en que se consultó; lo que no se ha podido confirmar se dice. Los precios del viaje son los
 * mismos que los del carrusel de TikTok.
 */
export const publicada = '2026-12-23'

const dirk = 'Dirk Pohlers / Adventure Albania Travel Blog'

/* Fotos de Unsplash cuya ficha indica ese lugar exacto (comprobado el 23/12/2026). */
export const fotosAlbania = {
  islotes: banco('albania-islotes', 'an-aerial-view-of-an-island-in-the-ocean-3dqAOHP06ns', 'B (@bleronsalihi)', 'Islotes de Ksamil', 'Los islotes verdes de Ksamil desde el aire, rodeados de agua azul'),
  sombrillas: banco('albania-ksamil-sombrillas', 'a-sandy-beach-with-lounge-chairs-and-straw-umbrellas-VBQp2qt5-Vk', 'Michel Struharova', 'Playa de Ksamil', 'Sombrillas de paja y hamacas de madera en la playa de Ksamil'),
  barca: banco('albania-ksamil-barca', 'red-boat-on-body-of-water-near-brown-wooden-foot-board-s8meKJ9iUT8', 'Polina Rytova', 'Ksamil', 'Una barca roja junto a la orilla de Ksamil, vista desde arriba'),
  aire: banco('albania-ksamil-aire', 'zMFW6fEkElU', 'B (@bleronsalihi)', 'Ksamil', 'Una cala de Ksamil llena de sombrillas, desde el aire'),
  pulebardha: banco('albania-pulebardha', 'beautiful-turquoise-water-with-a-boat-and-greenery-FKGFQ1x3PTw', dirk, 'Playa de Pulëbardha, Ksamil', 'Agua turquesa con una barca en la playa de Pulëbardha'),
  palomas: banco('albania-cueva-palomas', 'a-beautiful-beach-with-crystal-clear-blue-water-Hf6aNLpAdRY', dirk, 'Shpella e Pëllumbave', 'Arena clara y mar azul intenso en Shpella e Pëllumbave'),
  saranda: banco('albania-saranda', 'a-city-next-to-a-body-of-water-JrnMqKyyoHw', 'Karol Chomka', 'Sarandë', 'La bahía de Sarandë desde el aire, con los edificios bajando hasta el mar'),
  sarandaPaseo: banco('albania-saranda-paseo', 'a-palm-tree-lined-street-next-to-the-ocean--6ybIp7lvyk', dirk, 'Paseo de Sarandë', 'Palmeras en el paseo marítimo de Sarandë'),
  sarandaMar: banco('albania-saranda-mar', 'two-men-sitting-on-a-ledge-overlooking-a-city-and-a-body-of-water-R4yN93l_uAU', 'Karol Chomka', 'Sarandë', 'Dos hombres charlan sentados frente al mar en Sarandë'),
  bazar: banco('albania-gjirokaster-bazar', 'hYsQP88bMlo', dirk, 'Bazar de Gjirokastër', 'Alfombras y puestos en las calles empedradas de Gjirokastër'),
  reloj: banco('albania-gjirokaster-reloj', '0r67VZp41vw', 'Drini Teta', 'Castillo de Gjirokastër', 'La torre del reloj del castillo de Gjirokastër con las montañas detrás'),
  castillo: banco('albania-gjirokaster-castillo', 'YVSPgQV7bsI', dirk, 'Castillo de Gjirokastër', 'El castillo de Gjirokastër en lo alto de la colina'),
  calle: banco('albania-gjirokaster-calle', 'GBlDlkqKAZI', dirk, 'Bazar de Gjirokastër', 'Una esquina del bazar de Gjirokastër con balcón de hierro'),
  tejados: banco('albania-gjirokaster-tejados', 'xPSJoNviexI', dirk, 'Gjirokastër', 'Las casas de Gjirokastër con las montañas al fondo'),
  berat: banco('albania-berat', '3q-xGdVLcGA', 'Konpasu.de', 'Berat', 'Las casas blancas de Berat, llenas de ventanas, trepando por la ladera'),
  theth: banco('albania-theth', 'a-church-stands-amidst-mountains-under-a-blue-sky-JVCWo6OQPvE', dirk, 'Iglesia de Theth', 'La iglesia de Theth entre montañas verdes'),
  tirana: banco('albania-tirana', 'people-walk-in-a-city-square-with-a-statue-h8T7LOBJn94', dirk, 'Plaza Skanderbeg, Tirana', 'La plaza Skanderbeg de Tirana con su estatua a caballo'),
  ojoAzul: banco('albania-ojo-azul', 'clear-blue-water-flows-through-a-lush-green-forest-avBAUUIHrNs', 'Samuel Quek', 'Ojo Azul (Syri i Kaltër)', 'El agua transparente del Ojo Azul entre árboles'),
  columnas: banco('albania-butrint-columnas', 'a-number-of-stone-pillars-near-one-another-MLoCMnoOWBY', 'Herolinda Pollozhani', 'Butrint', 'Columnas de piedra entre la vegetación de Butrint'),
  busto: banco('albania-butrint-busto', 'a-statue-of-a-person-ZeNmqyzreXw', 'Renaldo Kodra', 'Butrint', 'Un busto antiguo en Butrint, con la bandera albanesa detrás'),
  ruinas: banco('albania-butrint-ruinas', '7R1LgQXNTas', 'Marie Volkert / Reiseblog Worldonabudget', 'Butrint', 'Muros de piedra de la ciudad antigua de Butrint'),
  llogara: banco('albania-llogara', 'a-car-driving-on-a-road-between-mountains-Gtno2Ua6aW4', 'Ilse (@iml)', 'Paso de Llogara', 'Un coche sube por la carretera de montaña del paso de Llogara'),
}

const f = fotosAlbania

/* Precios del carrusel, vistos el 21/12/2026. */
export const cuentas = { ida: 64, vuelta: 60, dormir: 70, total: 194, vistos: '21/12/2026' }
/** Lek por euro: cambio oficial del Banco de Albania del 22/12/2026. */
export const LEK = 89.49

export const vuelos = [
  { sentido: 'Ida', fecha: 'Mié 5 may 2027', de: 'MAD', a: 'TIA', desde: 'Madrid', hasta: 'Tirana', sale: '07:50', llega: '11:05', precio: cuentas.ida },
  { sentido: 'Vuelta', fecha: 'Mié 12 may 2027', de: 'TIA', a: 'MAD', desde: 'Tirana', hasta: 'Madrid', sale: '12:05', llega: '15:20', precio: cuentas.vuelta },
]

export const dias = [
  { dia: 'Mié 5', titulo: 'Volar y bajar al sur', foto: f.saranda, texto: 'Aterrizas a las 11:05 y queda lo más largo: 250 km hasta Sarandë. Hay autobuses a las 12:00 y a las 14:00, que llegan sobre las 20:00 y las 20:30. De ahí a Ksamil son unos 25 minutos.', dato: 'Bus aeropuerto–Sarandë: 21,50 €, con un transbordo' },
  { dia: 'Jue 6', titulo: 'Islotes de Ksamil', foto: f.aire, texto: 'Día de playa sin reloj. El par de islotes más cercano queda a unos 70–100 metros; para los otros, mejor pedaló o barca.', dato: 'Pedaló o tabla: 500–700 lek la hora' },
  { dia: 'Vie 7', titulo: 'Butrint por la mañana', foto: f.columnas, texto: 'Ciudad griega, romana y bizantina dentro de un bosque, a 4 km de Ksamil. Abre a las 08:30: a primera hora hay menos calor. Calcula dos o tres horas y vuelve a la playa.', dato: 'Entrada: 1.200 lek desde el 01/01/2027' },
  { dia: 'Sáb 8', titulo: 'Ojo Azul y atardecer en Sarandë', foto: f.ojoAzul, texto: 'Un manantial de más de 50 metros de hondo a 22 km de Sarandë. Desde el aparcamiento son 2 km a pie. Para acabar el día, el castillo de Lëkurësi, que mira toda la bahía y es gratis.', dato: 'Entrada al Ojo Azul: 50 lek. Bañarse está prohibido' },
  { dia: 'Dom 9', titulo: 'Gjirokastër, ciudad de piedra', foto: f.bazar, texto: 'A 53 km de Sarandë, entre una hora y hora y media en autobús. Castillo, bazar y casas otomanas. Lleva calzado que agarre: todo son cuestas empedradas.', dato: 'Castillo: 400 lek. Casa Skenduli: 200–300 lek' },
  { dia: 'Lun 10', titulo: 'Un día libre, de verdad', foto: f.pulebardha, texto: 'Repite la cala que más te guste, sal en barco hacia Krorez y Kakome o cruza en ferry a Corfú. O nada de eso.', dato: 'Barco a Krorez y Kakome: 30–50 €' },
  { dia: 'Mar 11', titulo: 'Última mañana y vuelta al norte', foto: f.sombrillas, texto: 'Baño, comida y a deshacer el camino. Hay que salir hoy: el autobús de las 05:00 de mañana llegaría al aeropuerto a las 11:35, media hora antes del vuelo.', dato: 'Abajo tienes las dos formas de hacerlo' },
  { dia: 'Mié 12', titulo: 'A casa', foto: f.tirana, texto: 'El vuelo sale a las 12:05 y a las 15:20 estás en Madrid. Si has dormido cerca de Tirana, te da para un café, pero no para ver la ciudad con calma.', dato: 'Vuelo de vuelta: 60 €' },
]

export const vueltas = [
  {
    titulo: 'Bus nocturno',
    lema: 'Apuras Ksamil hasta el final',
    pasos: [['22:00', 'Sale de Sarandë'], ['04:35', 'Llega al aeropuerto'], ['12:05', 'Despega tu vuelo']],
    bueno: 'Tienes todo el martes de playa y no pagas otro alojamiento.',
    malo: 'Pagas la séptima noche en Ksamil y la pasas en un asiento. Luego quedan siete horas de aeropuerto.',
  },
  {
    titulo: 'Dormir cerca de Tirana',
    lema: 'La más descansada',
    pasos: [['14:00', 'Sale de Sarandë'], ['20:35', 'Llega al aeropuerto'], ['12:05', 'Vuelas al día siguiente']],
    bueno: 'Duermes en una cama y te levantas a un paso del avión.',
    malo: 'Pierdes la tarde del martes y pagas una noche más. Su precio está NO VERIFICADO y no entra en los 194 €.',
  },
]

export type Punto = { id: string; nombre: string; corto: string; en: [number, number]; texto: string; extra?: true; foto: (typeof f)[keyof typeof f] }

export const puntos: Punto[] = [
  { id: 'tirana', nombre: 'Aeropuerto de Tirana', corto: 'Llegada', en: [41.4147, 19.7206], texto: 'Aquí empieza y acaba el viaje. Hasta Ksamil hay 262 km por carretera.', foto: f.tirana },
  { id: 'saranda', nombre: 'Sarandë', corto: 'Buses y ferris', en: [39.8753, 20.005], texto: 'El nudo del sur: de aquí salen los autobuses a Ksamil, Gjirokastër y el aeropuerto, y los ferris a Corfú.', foto: f.sarandaPaseo },
  { id: 'ksamil', nombre: 'Ksamil', corto: 'Dormir aquí', en: [39.7689, 20], texto: 'La base de la semana, entre Sarandë y Butrint.', foto: f.islotes },
  { id: 'butrint', nombre: 'Butrint', corto: 'Media mañana', en: [39.7456, 20.0206], texto: 'A 4 km de Ksamil, unos 10 minutos.', foto: f.busto },
  { id: 'ojo-azul', nombre: 'Ojo Azul', corto: 'Medio día', en: [39.9237, 20.1925], texto: 'A 22 km de Sarandë. El autobús no llega a la entrada.', foto: f.ojoAzul },
  { id: 'gjirokaster', nombre: 'Gjirokastër', corto: 'Un día', en: [40.0739, 20.1389], texto: 'A 53 km de Sarandë, entre una hora y hora y media en autobús.', foto: f.castillo },
  { id: 'berat', nombre: 'Berat', corto: 'Extra', en: [40.7058, 19.9522], texto: 'En el centro del país. Encaja mejor como parada de camino que como excursión desde Ksamil.', foto: f.berat, extra: true },
  { id: 'theth', nombre: 'Theth', corto: 'Otro viaje', en: [42.395, 19.774], texto: 'En los Alpes albaneses, en la otra punta. No lo mezclaríamos con Ksamil en una semana.', foto: f.theth, extra: true },
]

export type Parada = { id: string; nombre: string; foto: (typeof f)[keyof typeof f]; zona: string; texto: string; datos: [string, string][]; aviso: string; fuente: string; mapa: string }

const enMapa = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`

export const paradas: Parada[] = [
  {
    id: 'ksamil', nombre: 'Ksamil', foto: f.barca, zona: 'Tu base · 3 días',
    texto: 'Arena clara, agua turquesa y cuatro islotes delante. A los dos más cercanos hay unos 70–100 metros; los otros quedan a 200–400 y se va en barca.',
    datos: [['5–7 €', 'taxi acuático, ida y vuelta'], ['25 min', 'en bus desde Sarandë']],
    aviso: 'En la orilla mandan las hamacas de pago. Lo que cuestan en mayo está NO VERIFICADO: pregunta antes de sentarte.',
    fuente: 'https://himara.net/blog/ksamil-islands-guide', mapa: enMapa('Ksamil, Albania'),
  },
  {
    id: 'butrint', nombre: 'Butrint', foto: f.ruinas, zona: 'A 4 km de Ksamil · 2–3 horas',
    texto: 'Fue colonia griega, ciudad romana y sede de un obispado, y quedó abandonada a finales de la Edad Media. Es Patrimonio Mundial desde 1992.',
    datos: [['1.200 lek', 'unos 13,40 €, tarifa de 2027'], ['08:30–20:00', 'de abril a octubre']],
    aviso: 'La última entrada es a las 18:00. Los menores de 12 años no pagan.',
    fuente: 'https://himara.net/blog/butrint-national-park-guide', mapa: enMapa('Butrint National Park, Albania'),
  },
  {
    id: 'gjirokaster', nombre: 'Gjirokastër', foto: f.reloj, zona: 'Montaña · 1 día',
    texto: 'La ciudad de piedra: casas otomanas, un bazar en cuesta y un castillo encima de todo. Comparte título de la UNESCO con Berat desde 2005.',
    datos: [['400 lek', 'castillo, unos 4,50 €'], ['1–1½ h', 'en bus desde Sarandë']],
    aviso: 'De mayo a septiembre el castillo abre de 09:00 a 19:00. El precio del autobús está NO VERIFICADO.',
    fuente: 'https://himara.net/blog/gjirokaster-castle', mapa: enMapa('Gjirokastër Castle, Albania'),
  },
  {
    id: 'ojo-azul', nombre: 'Ojo Azul', foto: f.ojoAzul, zona: 'Syri i Kaltër · medio día',
    texto: 'Un manantial que brota de más de 50 metros de profundidad. El centro es azul oscuro, los bordes turquesa y el agua ronda los 10 °C.',
    datos: [['50 lek', 'entrada, unos 0,60 €'], ['20 min', 'a pie desde el aparcamiento']],
    aviso: 'El baño está prohibido. Ningún autobús para en la entrada: ve en coche, en taxi o en excursión.',
    fuente: 'https://himara.net/blog/blue-eye-albania-guide', mapa: enMapa('Blue Eye Syri i Kalter, Albania'),
  },
  {
    id: 'saranda', nombre: 'Sarandë', foto: f.sarandaPaseo, zona: 'Ciudad y puerto · una tarde',
    texto: 'Paseo con palmeras, supermercados, autobuses y ferris. Arriba, el castillo de Lëkurësi, de 1537, tiene la vista completa de la bahía.',
    datos: [['Gratis', 'castillo de Lëkurësi'], ['30–40 min', 'subiendo a pie']],
    aviso: 'En coche se sube en 10 minutos. Al atardecer es cuando merece la cuesta.',
    fuente: 'https://himara.net/landmarks/lekuresi-castle', mapa: enMapa('Lëkurësi Castle, Sarandë, Albania'),
  },
]

export const extras = [
  { nombre: 'Berat', foto: f.berat, ideal: '1 noche', encaje: 'De camino al norte', texto: 'La ciudad de las mil ventanas. Dentro de su castillo hay iglesias bizantinas y restos de mezquitas otomanas. Si alquilas coche, es la mejor manera de partir la vuelta en dos.', fuente: 'https://whc.unesco.org/en/list/569/' },
  { nombre: 'Riviera y Llogara', foto: f.llogara, ideal: '1–2 días', encaje: 'Solo con coche', texto: 'La carretera de la costa sube al paso de Llogara y baja entre calas. En mayo los días son largos, pero es carretera de curvas: hazla de día.', fuente: 'https://himara.net/blog/tirana-airport-to-saranda' },
  { nombre: 'Theth', foto: f.theth, ideal: '2–3 días', encaje: 'Mejor en otro viaje', texto: 'Los Alpes albaneses. La carretera desde Shkodër cierra en invierno y suele reabrir hacia mayo, así que en estas fechas no hay garantías. Está en la otra punta del país.', fuente: 'https://www.chasingthedonkey.com/how-get-from-shkoder-to-theth-to-shkoder-albania/' },
]

/** Sarandë: máxima media en °C, temperatura del mar en °C y lluvia en mm. */
export const clima: [string, number, number, number][] = [
  ['Enero', 10, 15, 201], ['Febrero', 12, 14, 185], ['Marzo', 14, 14, 137], ['Abril', 18, 16, 96], ['Mayo', 23, 19, 64], ['Junio', 27, 22, 30],
  ['Julio', 31, 24, 18], ['Agosto', 31, 25, 29], ['Septiembre', 27, 24, 78], ['Octubre', 21, 22, 167], ['Noviembre', 16, 19, 255], ['Diciembre', 12, 17, 268],
]

/** Lo que se puede sumar a los 194 €, en euros por persona. */
export const sumables = [
  { id: 'bus', nombre: 'Bus aeropuerto–Sarandë, ida y vuelta', euros: 43, nota: '21,50 € por trayecto; la vuelta, supuesta igual', de: true },
  { id: 'butrint', nombre: 'Butrint', euros: 1200 / LEK, nota: '1.200 lek', de: true },
  { id: 'castillo', nombre: 'Castillo de Gjirokastër', euros: 400 / LEK, nota: '400 lek', de: true },
  { id: 'ojo', nombre: 'Ojo Azul', euros: 50 / LEK, nota: '50 lek, sin contar cómo llegar', de: true },
  { id: 'barco', nombre: 'Barco a Krorez y Kakome', euros: 40, nota: 'entre 30 y 50 €', de: false },
]

export const platos = [
  { nombre: 'Byrek', texto: 'Hojaldre relleno de queso, espinacas o carne. El desayuno y el salvavidas de cualquier trayecto.', precio: '1–1,50 €' },
  { nombre: 'Tavë kosi', texto: 'Cordero al horno cubierto de yogur y huevo.', precio: 'Principal: 600–1.200 lek' },
  { nombre: 'Qifqi', texto: 'Bolitas de arroz con hierbas, típicas de Gjirokastër. No llevan carne.', precio: 'Pídelas allí' },
  { nombre: 'Pescado a la parrilla', texto: 'En la costa, casi siempre al peso. Pide que te digan el precio antes de que vaya a la brasa.', precio: '15–25 €' },
  { nombre: 'Fërgesë', texto: 'Pimientos, tomate y queso en cazuela, para mojar pan.', precio: 'Principal: 600–1.200 lek' },
  { nombre: 'Sufllaqe', texto: 'Carne, patatas y salsa enrolladas en pan de pita. Barato y a cualquier hora.', precio: '2,50–5 €' },
]

export const frases = [
  ['Përshëndetje', 'Hola'], ['Faleminderit', 'Gracias'], ['Ju lutem', 'Por favor'], ['Sa kushton?', '¿Cuánto cuesta?'],
  ['Po / Jo', 'Sí / No'], ['Ujë', 'Agua'], ['Gëzuar!', '¡Salud!'], ['Mirupafshim', 'Adiós'],
]

export const dudas = [
  { pregunta: '¿Cuánto cuesta una semana en Albania?', respuesta: 'Con los precios que vimos el 21/12/2026, 194 € por persona: 124 € de vuelos directos desde Madrid y 70 € por siete noches en Ksamil compartiendo habitación. Falta sumar comida, autobuses y entradas.' },
  { pregunta: '¿Hace falta pasaporte para ir a Albania desde España?', respuesta: 'No es obligatorio: se puede entrar con el DNI si le quedan al menos tres meses de validez, y no hace falta visado para estancias de menos de tres meses. Exteriores recomienda llevar también el pasaporte.' },
  { pregunta: '¿Cómo se llega a Ksamil desde el aeropuerto de Tirana?', respuesta: 'Son 262 km. En autobús hay que ir hasta Sarandë, entre 6 y 8 horas y unos 21,50 €, y allí tomar otro a Ksamil de unos 25 minutos. En coche son entre 4 horas y 4 horas y media.' },
  { pregunta: '¿Se puede uno bañar en mayo?', respuesta: 'Sí, pero el agua está fresca: en Sarandë el mar ronda los 19 °C en mayo y el aire llega a 23 °C de máxima media. De julio a septiembre el mar está a 24 o 25 °C.' },
  { pregunta: '¿Qué moneda se usa en Albania?', respuesta: 'El lek. El 22/12/2026 el cambio oficial era de 89,49 lek por euro. Exteriores aconseja cambiar en casas autorizadas y avisa de que los cajeros cobran comisión.' },
  { pregunta: '¿Funciona el móvil como en casa?', respuesta: 'No. Albania no estaba en el roaming gratuito de la Unión Europea a 25/02/2026. Mira la tarifa de tu operador o lleva una eSIM.' },
  { pregunta: '¿Es un país seguro?', respuesta: 'Exteriores lo describe como un país seguro en líneas generales, con hurtos en zonas turísticas. Desde octubre de 2026 hay protestas en Tirana, así que mira el aviso oficial antes de salir.' },
  { pregunta: '¿Hace falta alquilar coche?', respuesta: 'Para Ksamil, Butrint, Sarandë y Gjirokastër, no. Ayuda para el Ojo Azul, la Riviera y Berat. Para conducir piden el permiso internacional además del español, y la tasa de alcohol permitida es cero.' },
]

export const fuentes = [
  { nombre: 'Ministerio de Asuntos Exteriores: Albania', url: 'https://www.exteriores.gob.es/es/ServiciosAlCiudadano/Paginas/Detalle-recomendaciones-de-viaje.aspx?trc=Albania', que: 'Documentos, salud, seguridad y conducir', fecha: 'Actualizado el 01/12/2026', oficial: true },
  { nombre: 'Banco de Albania', url: 'https://bankofalbania.org/Markets/Official_exchange_rate', que: 'Cambio del lek', fecha: '22/12/2026', oficial: true },
  { nombre: 'UNESCO: Butrint', url: 'https://whc.unesco.org/en/list/570/', que: 'Historia y declaración', fecha: 'Consultado el 23/12/2026', oficial: true },
  { nombre: 'UNESCO: Berat y Gjirokastër', url: 'https://whc.unesco.org/en/list/569/', que: 'Historia y declaración', fecha: 'Consultado el 23/12/2026', oficial: true },
  { nombre: 'Gjirafa Travel', url: 'https://travel.gjirafa.com/en/bus/tirana-airport-to-saranda', que: 'Horarios y precio del autobús', fecha: 'Consultado el 23/12/2026, para viajar al día siguiente' },
  { nombre: 'Himara.net', url: 'https://himara.net/blog/tirana-airport-to-saranda', que: 'Transporte, entradas, islotes y comida', fecha: 'Actualizado en octubre de 2026' },
  { nombre: 'Weather2Travel', url: 'https://www.weather2travel.com/albania/sarande/climate', que: 'Clima de Sarandë', fecha: 'Actualizado el 22/10/2026' },
  { nombre: 'Albania Spirit', url: 'https://albania-spirit.com/es/guides/presupuesto-viaje-albania/', que: 'Precios de comer', fecha: 'Precios de 2025 y 2026' },
  { nombre: 'Chasing the Donkey', url: 'https://www.chasingthedonkey.com/how-get-from-shkoder-to-theth-to-shkoder-albania/', que: 'Carretera de Theth', fecha: 'Actualizado el 01/10/2024' },
  { nombre: 'Ferryhopper', url: 'https://www.ferryhopper.com/', que: 'Ferry de Sarandë a Corfú', fecha: 'Consultado el 23/12/2026' },
]
