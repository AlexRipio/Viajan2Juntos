import { fotosDestino as f } from '../fotosViajes'
import { images } from '../images'
import { conMesas } from './mesas/montar'
import { mesasMalaga } from './mesas/malaga'
import { sitiosMalaga } from './sitios/malaga'
import type { Guia } from './tipos'

export const malaga: Guia = conMesas({
  titulo: 'Guía de Málaga: qué ver, dónde comer espetos y dormir',
  descripcion: 'Málaga en 2, 3 o 4 días: museos y horas gratis, espetos en El Palo, tabernas del centro, ventas de los montes, barrios para dormir y trucos de malagueños.',
  revisado: '2027-01-02',
  entradilla: 'Museos por la mañana, barra a mediodía y la tarde con los pies en la arena.',
  intro: [
    'Durante años Málaga fue el aeropuerto de otra gente. Ahora tiene más museos de los que caben en un puente y un centro peatonal lleno, a veces demasiado. La ciudad de siempre sigue ahí, diez minutos más allá: en los merenderos de El Palo, en los mercados de barrio y en las ventas de los montes.',
    'Esta guía mezcla las dos. Te dice qué domingo y a qué hora entras gratis en casi todo, y también dónde comer un espeto por menos de lo que vale un café en Muelle Uno.',
  ],
  lema: { before: 'En Málaga el plan bueno empieza con un museo y acaba', accent: 'oliendo a leña,', after: 'delante de una barca con sardinas.' },
  datos: [['Tiempo ideal', '3 días; 4 con Caminito o Ronda'], ['Mejor época', 'Marzo a junio, septiembre a noviembre'], ['Del aeropuerto', 'Cercanías. 10–15 minutos'], ['Día estrella', 'El domingo por la tarde. Casi todo gratis']],
  sitios: sitiosMalaga,
  paradas: [
    {
      id: 'centro', nombre: 'Centro, Alcazaba y Gibralfaro', tiempo: '1 día', en: [36.7213, -4.4176], buscar: 'Alcazaba de Málaga', foto: f['malaga-catedral'],
      texto: 'Teatro romano, fortaleza árabe y catedral a medio terminar, en quinientos metros. Todo a pie y casi todo en cuesta suave, menos el castillo.',
      ver: [
        { titulo: 'Alcazaba', texto: '7 €, o 10 € con el castillo de Gibralfaro. Gratis los domingos desde las 14:00. En invierno cierra a las 18:00 y de abril a octubre a las 20:00.' },
        { titulo: 'Gibralfaro', texto: 'Sube en autobús o taxi y baja andando: el camino tiene el mirador sobre la plaza de toros y el puerto.' },
        { titulo: 'Catedral', texto: '10 € con audioguía. La llaman la Manquita porque le falta una torre. Las cubiertas son lo mejor de la visita, pero en diciembre de 2026 estaban cerradas por obras.' },
        { titulo: 'Museo Picasso', texto: '13 €. Gratis los domingos en las dos últimas horas. La Casa Natal, en la plaza de la Merced, cuesta 3 €.' },
        { titulo: 'Museo de Málaga', texto: 'En el palacio de la Aduana. Gratis para ciudadanos de la UE, o 1,50 €. Cierra los lunes. Es enorme, está medio vacío y tiene terraza con vistas.' },
      ],
      truco: 'Junto al cine Albéniz, en la calle Alcazabilla, hay una escalera que sube a un paseo pegado a la muralla de la Alcazaba. Es gratis y la mayoría pasa por delante sin verla.',
      llegar: 'Cercanías hasta Centro-Alameda o a pie desde María Zambrano, unos 20 minutos.',
      dormir: [
        ['Hostal u hostel en el centro', '40–60 €; 80–120 € en temporada alta', 'Pide habitación interior si te cuesta dormir.'],
        ['Hotel de 4 estrellas en el centro', '90–140 €; 180 € o más en alta', 'Palacio Solecio o Vincci Larios Diez, por ejemplo.'],
        ['Parador de Gibralfaro', 'gama alta', 'Al lado del castillo, con la ciudad y el mar debajo.'],
      ],
      comer: [
        ['Antigua Casa de Guardia', 'taberna de 1840', 'Vino dulce del barril y la cuenta apuntada con tiza en la barra. Pide un pajarete y unas gambas.'],
        ['Casa Aranda', 'churros', 'Aquí son tejeringos, finos y en rueda. A primera hora o a media tarde.'],
        ['Uvedoble Taberna', 'reserva', 'Fideos negros con calamaritos y tapas de autor en un local pequeño.'],
        ['Cortijo de Pepe', 'plaza de la Merced', 'Tapeo clásico a buen precio.'],
        ['El Pimpi', 'mejor para beber algo', 'Los barriles firmados y el patio valen la visita. Ve al caer la tarde.'],
      ],
      comerMas: 'Los Mellizos para pescado y Casa Lola para vermut y montaditos.',
    },
    {
      id: 'soho-puerto', nombre: 'Soho, puerto y La Malagueta', tiempo: 'Media jornada', en: [36.7183, -4.4133], buscar: 'Muelle Uno, Málaga', foto: f['malaga-plaza-toros'],
      texto: 'Murales de varios pisos, galerías y un paseo junto al agua que acaba en la playa. Buena zona para dormir si quieres centro sin el ruido del centro.',
      ver: [
        { titulo: 'Centre Pompidou', texto: 'El cubo de colores. 7 €, o 9 € con la temporal. Gratis los domingos desde las 16:00. Cierra los martes.' },
        { titulo: 'Murales del Soho', texto: 'Los de Obey y D*Face ocupan fachadas enteras y se ven desde el río. No hace falta mapa ni entrada.' },
        { titulo: 'Atarazanas', texto: 'El mercado, con una puerta nazarí del siglo XIV. De lunes a sábado, de 8:00 a 15:00. Ve por la mañana.' },
      ],
      truco: 'El cementerio inglés, camino de La Malagueta, es un jardín escalonado mirando al mar. Fue el primer cementerio protestante de la España peninsular.',
      llegar: 'A pie desde el centro.',
      dormir: [
        ['Room Mate Valeria', 'Soho', 'Terraza, color y puerto a un paso.'],
        ['Hotel MS Maestranza', 'La Malagueta', 'Junto a la plaza de toros, a dos minutos de la playa.'],
        ['Gran Hotel Miramar', 'lujo', 'Palacio de los años veinte frente al mar.'],
      ],
      comer: [['Barras del mercado', 'a mediodía', 'Fritura y conchas finas dentro de Atarazanas. Llega antes de las 13:30.']],
    },
    {
      id: 'pedregalejo-palo', nombre: 'Pedregalejo y El Palo', tiempo: '1 tarde', en: [36.7197, -4.3614], buscar: 'Playa de El Palo, Málaga', foto: images.malagaMalagueta,
      texto: 'Antiguos barrios de pescadores con casas de una planta sobre la arena. En las playas, barcas llenas de brasas donde se clavan las cañas de sardinas.',
      ver: [
        { titulo: 'El paseo de los merenderos', texto: 'Desde los Baños del Carmen hasta El Palo son unos tres kilómetros llanos junto al agua. Hazlo hacia el este, para llegar con hambre.' },
        { titulo: 'Peñón del Cuervo', texto: 'Unos kilómetros más allá, una playa partida por una roca. Se llega en la línea M160 o en bici. Lleva agua: no hay servicios todo el año.' },
      ],
      truco: 'La sardina está en su punto de mayo a agosto, los meses sin erre. Fuera de temporada pide el espeto de otra cosa: calamar, dorada o lubina.',
      llegar: 'Autobús 11 desde la Alameda.',
      dormir: [['Apartamento en El Palo o Pedregalejo', '60–100 €; más en verano', 'Vida de barrio, playa y mejor aparcamiento. Comprueba que tenga número de registro turístico.']],
      comer: [
        ['Miguelito El Cariñoso', 'espeto 2,50–3 €', 'Sardinas en leña y pescado del día.'],
        ['El Tintero', 'sin carta', 'Los camareros cantan los platos y tú levantas la mano. Al final te cuentan los platos vacíos.'],
        ['Hermanos Muñoz', 'Pedregalejo', 'Merendero con las mesas casi en el agua.'],
      ],
      comerMas: 'El Cachalote en El Palo y Las Acacias en Pedregalejo.',
    },
    {
      id: 'montes', nombre: 'Los montes y La Concepción', tiempo: 'Media jornada', en: [36.7606, -4.4269], buscar: 'Jardín Botánico La Concepción, Málaga', fotoMovil: f['malaga-montes'],
      texto: 'Detrás de la ciudad empieza el monte. En veinte minutos pasas de la playa a un puchero.',
      ver: [
        { titulo: 'Jardín de La Concepción', texto: '5,20 €. Gratis los domingos por la tarde: de 14:00 a 17:30 de octubre a marzo, y de 16:30 a 20:30 de abril a septiembre. La glicinia florece a finales de marzo.' },
        { titulo: 'La carretera de las ventas', texto: 'La A-7000 sube entre curvas y pinos. Cada pocos kilómetros hay una casa con chimenea y coches de malagueños en la puerta.' },
      ],
      truco: 'Pide un plato de los montes para dos. Son lomo en manteca, chorizo, huevo, pimientos y patatas, y no está pensado para seguir haciendo turismo.',
      llegar: 'Al jardín, en autobús. A las ventas, en coche, y que conduzca quien no pruebe el vino.',
      dormir: [],
      comer: [
        ['Los Tres Cincos', 'A-7000', 'Plato de los montes con migas y raciones de otra época.'],
        ['El Boticario', 'carretera de Colmenar', 'Callos, berza y lomo de orza.'],
        ['Puerto del León', 'A-7000, km 14,5', 'Chivo en salsa de almendras y flan de chirimoya.'],
      ],
    },
    {
      id: 'excursiones', aparte: true, nombre: 'Caminito del Rey, Ronda y El Torcal', tiempo: '1 día cada una', en: [36.9153, -4.7728], buscar: 'Caminito del Rey, Málaga', fotoMovil: f['malaga-caminito'],
      texto: 'Si tienes un cuarto día, sal. Las tres se hacen en una jornada y son muy distintas entre sí.',
      ver: [
        { titulo: 'Caminito del Rey', texto: '10 €, o 18 € con guía. Se anda en un solo sentido y la lanzadera de vuelta cuesta 2,50 €. No entran menores de 8 años. Cierra los lunes. Reserva con semanas.' },
        { titulo: 'El Torcal de Antequera', texto: 'Un laberinto de roca caliza. La ruta verde son 1,4 km, unos 45 minutos y gratis.' },
        { titulo: 'Ronda', texto: 'El puente sobre el tajo. Baja al camino de los molinos: la foto buena es desde abajo.' },
      ],
      truco: 'Junta El Torcal con los dólmenes de Antequera, que son gratis para ciudadanos de la UE. Mañana de piedra y mollete para comer.',
      llegar: 'Al Caminito hay tren hasta El Chorro. A Ronda, tren o autobús. Al Torcal, coche.',
      dormir: [], comer: [],
    },
  ],
  rutas: [
    { nombre: '3 días', para: 'Con domingo dentro', dias: [['Viernes', 'Centro, tabernas y Gibralfaro al atardecer.'], ['Sábado', 'Atarazanas, Soho y tarde de espetos en El Palo.'], ['Domingo', 'Paseo por la playa y, desde las 14:00, Alcazaba, Pompidou o Thyssen y Picasso, sin pagar.']] },
    { nombre: '2 días', para: 'Escapada corta', dias: [['Día 1', 'Alcazaba, catedral, Picasso y cena en el centro.'], ['Día 2', 'Mercado, puerto andando y comida en Pedregalejo.']] },
    { nombre: 'El cuarto día', para: 'Con coche o tren', dias: [['Opción A', 'Caminito del Rey.'], ['Opción B', 'Torcal y Antequera.'], ['Opción C', 'La Concepción y venta en los montes.']] },
  ],
  platos: [
    { nombre: 'Espeto de sardinas', texto: 'Seis sardinas en una caña, junto a brasas de leña. Se come con los dedos.', precio: '2,50–4 €' },
    { nombre: 'Concha fina', texto: 'Almeja grande, cruda, con limón y pimienta.' },
    { nombre: 'Fritura malagueña', texto: 'Boquerones, calamaritos, salmonete. Seca y crujiente, o que se la lleven.' },
    { nombre: 'Ensalada malagueña', texto: 'Patata, naranja, aceituna y bacalao.' },
    { nombre: 'Ajoblanco', texto: 'Sopa fría de almendra y ajo, con uvas moscatel.' },
    { nombre: 'Porra antequerana', texto: 'El primo espeso del salmorejo.' },
    { nombre: 'Berenjenas con miel de caña', texto: 'La miel es de Frigiliana, a una hora de aquí.' },
    { nombre: 'Gazpachuelo', texto: 'Caldo de pescado con mayonesa y patata. Suena raro y arregla un día malo.' },
    { nombre: 'Vino dulce', texto: 'Moscatel, Pedro Ximénez o pajarete. Frío y en vaso pequeño.' },
  ],
  trucos: [
    { titulo: 'Aprende a pedir el café', texto: 'En Málaga cada proporción tiene nombre: nube, sombra, corto, mitad, largo. Lo inventaron en el Café Central para no discutir. Un «mitad» es media de café y media de leche.' },
    { titulo: 'El domingo encadenado', texto: 'Alcazaba y Gibralfaro desde las 14:00, Pompidou, Casa Natal y Thyssen desde las 16:00, Picasso las dos últimas horas. Con orden, ves tres sin pagar.' },
    { titulo: 'Los restos romanos del Thyssen', texto: 'Debajo del museo hay una factoría romana de pescado con pinturas. Pregunta en la taquilla por la visita y su suplemento.' },
    { titulo: 'La cripta de la Victoria', texto: 'Esqueletos de escayola sobre fondo negro en el panteón de los condes de Buenavista. Suele abrir de martes a viernes por la mañana: llama antes.' },
    { titulo: 'Mercados sin selfis', texto: 'El del Carmen y el de Huelin, de lunes a sábado, de 9:00 a 14:00. Los lunes no hay pescado.' },
    { titulo: 'Recoge el coche al marcharte', texto: 'En la ciudad no lo necesitas y aparcar cuesta. Resérvalo para el día que sales.' },
    { titulo: 'Flamencos en el Guadalhorce', texto: 'En la desembocadura hay una reserva de aves con lagunas y observatorios, a un rato en bici del centro. Mejor temprano.' },
    { titulo: 'Leña, no plancha', texto: 'Si no ves la barca con brasas, no es un espeto: es sardina a la plancha con palo.' },
  ],
  historias: [
    { titulo: 'La Manquita', texto: 'La torre que falta se quedó sin dinero en el siglo XVIII. La placa de la catedral dice que los fondos fueron a ayudar a la independencia de Estados Unidos.' },
    { titulo: 'La farola, en femenino', texto: 'Málaga no tiene faro, tiene Farola. Es de los pocos de España con nombre de mujer.' },
    { titulo: 'Merdellón, perita y no ni ná', texto: 'El habla de aquí tiene diccionario propio. Un merdellón es un hortera, «perita» quiere decir muy bien y «no ni ná» son tres negaciones que significan que sí.' },
  ],
  moverse: [
    { titulo: 'Aeropuerto', texto: 'El cercanías llega a María Zambrano y al centro en 10–15 minutos.' },
    { titulo: 'Ciudad', texto: 'A pie y en autobús. A la playa del este, línea 11.' },
    { titulo: 'Provincia', texto: 'Tren para El Chorro y Ronda. Coche para el Torcal, los montes y la Axarquía.' },
  ],
  cuando: [
    { titulo: 'Primavera y otoño', texto: 'Terraza, paseo y mar soportable hasta octubre.' },
    { titulo: 'Verano', texto: 'Mucha gente y noches largas. La feria es en agosto. Alcazaba, a primera hora.' },
    { titulo: 'Semana Santa', texto: 'Tronos enormes y calles cortadas. Precios casi al doble y reserva con mucha antelación.' },
    { titulo: 'Invierno', texto: 'Días de 17 °C, luces de Navidad con multitudes y enero muy tranquilo.' },
  ],
  presupuesto: { nota: 'Precios de noviembre y diciembre de 2026.', filas: [['Doble en hostal', '40–60 € en baja'], ['Doble en 4 estrellas', '90–140 € en baja'], ['Alcazaba y Gibralfaro', '10 €'], ['Picasso', '13 €'], ['Comida de espetos', 'unos 20 € por persona'], ['Caminito del Rey', '12,50 € con lanzadera']] },
  preparar: [
    { titulo: 'Reserva esto', texto: 'Caminito del Rey, Picasso en fin de semana y las tabernas pequeñas.' },
    { titulo: 'Qué meter', texto: 'Bañador casi siempre, chaqueta para el viento de levante y zapato plano para los suelos de mármol, que resbalan.' },
    { titulo: 'Con niños', texto: 'El Tintero, las playas del este y el Museo de Málaga funcionan bien. El Caminito, a partir de 8 años.' },
  ],
  evitar: ['Cenar en la calle Larios.', 'Dormir junto al aeropuerto pensando que es Málaga.', 'Subir a Gibralfaro a mediodía en julio.', 'Dejar cosas a la vista en el coche en los miradores.'],
  dudas: [
    { pregunta: '¿Dónde comer buenos espetos?', respuesta: 'En los merenderos de El Palo y Pedregalejo, donde cuestan entre 2,50 y 4 €. Busca la barca con leña. En La Malagueta suelen ser más caros.' },
    { pregunta: '¿Qué es gratis los domingos?', respuesta: 'Alcazaba y Gibralfaro desde las 14:00; Pompidou, Thyssen y Casa Natal desde las 16:00; Museo Picasso, las dos últimas horas. Confírmalo antes, porque cambian con las fiestas.' },
    { pregunta: '¿Dónde dormir?', respuesta: 'Centro para la primera vez, Soho o Malagueta para descansar mejor y Pedregalejo para vivir la playa. Cerca de la estación, si sales temprano en tren.' },
    { pregunta: '¿Hace falta coche?', respuesta: 'Para la ciudad, no. Para los montes y el Torcal, sí.' },
  ],
  fuentes: [
    { nombre: 'Picuco', url: 'https://www.picuco.com/es-es/blog/que-ver-en-malaga-en-1-2-3-y-4-dias', que: 'Horarios de Alcazaba, Gibralfaro, Catedral y Pompidou', fecha: '09/12/2026' },
    { nombre: 'Museo Picasso Málaga', url: 'https://www.museopicassomalaga.org/en', que: 'Horario', fecha: 'Consultado el 02/01/2027', oficial: true },
    { nombre: 'Trip and Atlas', url: 'https://tripandatlas.com/things-to-do-in-malaga/', que: 'Precios, horarios y horas gratis', fecha: '24/12/2026' },
    { nombre: 'Los viajes de Gulliver', url: 'https://losviajesdegulliver.es/donde-alojarse-en-malaga/', que: 'Barrios y precios, por un malagueño', fecha: '01/12/2026' },
    { nombre: 'Tribuna Viajera', url: 'https://tribunaviajera.com/2026/11/14/gastronomia/rutas/donde-comer-en-malaga-centro-6-tabernas-fritura-y-churros-16143/', que: 'Tabernas del centro', fecha: '14/11/2026' },
    { nombre: 'Topland', url: 'https://topland.world/guide-malaga-espetos/', que: 'Espetos y precios', fecha: 'Enero de 2026' },
    { nombre: 'I’m From Málaga', url: 'https://imfrommalaga.com/malaga-hidden-gems/', que: 'Rincones poco conocidos', fecha: '01/11/2026' },
    { nombre: 'Guía Repsol', url: 'https://www.guiarepsol.com/es/comer/nuestros-favoritos/ventas-donde-parar-comer-en-el-parque-natural-montes-de-malaga/', que: 'Ventas de los montes', fecha: '22/01/2021; llama antes de ir' },
    { nombre: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright', que: 'El punto de cada sitio y los horarios de los restaurantes', fecha: 'Consultado el 02/01/2027' },
  ],
}, {
  titulo: 'Restaurantes en Málaga',
  texto: 'Vino del barril en el centro, espetos en la playa y ventas en los montes.',
  nota: 'Los horarios son los que constan en OpenStreetMap y cambian con la temporada: confírmalos antes de ir. Los sitios sin número no los hemos podido situar con seguridad; su botón abre la búsqueda en Google Maps.',
}, mesasMalaga)
