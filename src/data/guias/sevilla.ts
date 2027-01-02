import { fotosDestino as f } from '../fotosViajes'
import { conMesas } from './mesas/montar'
import { mesasSevilla } from './mesas/sevilla'
import { sitiosSevilla } from './sitios/sevilla'
import type { Guia } from './tipos'

export const sevilla: Guia = conMesas({
  titulo: 'Guía de Sevilla: qué ver, tapas, barrios y trucos',
  descripcion: 'Sevilla en 2 o 3 días: precios del Alcázar y la Catedral, turnos gratis, bares de tapas por barrio, dónde dormir, conventos que venden dulces y trucos locales.',
  revisado: '2027-01-02',
  entradilla: 'Aquí manda la sombra. Aprende a buscarla y la ciudad se pone de tu parte.',
  intro: [
    'El Alcázar, la Catedral y la plaza de España caben en un día si te organizas. El segundo es para los barrios: Triana al otro lado del río, la Alameda por la noche y la calle Feria un jueves por la mañana.',
    'Sevilla se come de pie, a trozos y cambiando de bar. Más que un restaurante perfecto, busca tres barras a diez minutos andando y reparte. Te contamos cuáles y qué pedir en cada una.',
  ],
  lema: { before: 'Sevilla se entiende de bar en bar, cruzando de una', accent: 'sombra a otra', after: 'sin mirar mucho la hora.' },
  datos: [['Tiempo ideal', '3 días'], ['Mejor época', 'Febrero a mayo y octubre a noviembre'], ['Reserva sí o sí', 'Alcázar y Catedral'], ['Cómo moverse', 'A pie, y tranvía en el centro']],
  sitios: sitiosSevilla,
  paradas: [
    {
      id: 'alcazar-santa-cruz', nombre: 'Alcázar, Catedral y Santa Cruz', tiempo: '1 día', en: [37.3831, -5.9903], buscar: 'Real Alcázar de Sevilla', foto: f['sevilla-giralda'],
      texto: 'Los tres grandes y el laberinto de la antigua judería. Precioso a las 8:30 y a las 23:00. A mediodía, una procesión de paraguas con números.',
      ver: [
        { titulo: 'Real Alcázar', texto: '15,50 € la general y 8 € la reducida, con 5,50 € aparte para el Cuarto Real Alto. De octubre a marzo se entra de 9:30 a 17:00, y de abril a septiembre hasta las 19:00. Compra solo en la web oficial y ve al primer turno, directo a los jardines.' },
        { titulo: 'Catedral y Giralda', texto: '13 € por internet, 14 € en taquilla. A la Giralda se sube por rampas, no por escaleras: el almuédano lo hacía a caballo.' },
        { titulo: 'El Salvador', texto: 'La segunda iglesia de la ciudad, con un retablo que sube hasta el techo y mucha menos cola. Algunas entradas la combinan con la Catedral.' },
        { titulo: 'Archivo de Indias', texto: 'Gratis, media hora y aire fresco. Lunes cerrado.' },
      ],
      truco: 'En la plaza del Cabildo, frente a la Catedral, hay un pasaje que casi nadie cruza: un patio en curva con frescos en el techo. Los domingos por la mañana se llena de coleccionistas de sellos y monedas.',
      llegar: 'Tranvía, parada Archivo de Indias.',
      dormir: [
        ['Las Casas de la Judería', 'gama alta', 'Casas antiguas unidas por patios y pasadizos. Te pierdes yendo a desayunar.'],
        ['El Rey Moro', 'gama media', 'Casa del siglo XVI alrededor de un patio con fuente.'],
        ['Fontecruz Sevilla Seises', 'gama alta', 'Palacio con restos romanos y azotea frente a la Giralda.'],
      ],
      comer: [
        ['Bodega Santa Cruz, Las Columnas', 'barra', 'Montadito de pringá de pie en la calle, con la cuenta escrita en la barra.'],
        ['Casa Morales', 'bodega del XIX', 'Vino entre tinajas enormes. Queda cerca de la Catedral y no lo parece.'],
        ['Bar Santa Teresa', 'tapas 3–6 €', 'Papas con jamón y sitio pequeño en pleno barrio.'],
      ],
    },
    {
      id: 'triana', nombre: 'Triana', tiempo: 'Media jornada', en: [37.3847, -6.0036], buscar: 'Triana, Sevilla', foto: f['sevilla-torre-oro'], fotoMovil: f['sevilla-triana'],
      texto: 'Barrio de alfareros, marineros y flamencos. Cruza el puente por la mañana para el mercado y vuelve al atardecer, que la ciudad se mira desde este lado.',
      ver: [
        { titulo: 'Mercado y castillo de San Jorge', texto: 'De lunes a sábado, hasta las 15:00. Debajo están las ruinas de la sede de la Inquisición, que llevan un tiempo cerradas por obras: pregunta.' },
        { titulo: 'Los corrales de vecinos', texto: 'En la calle Castilla y alrededores quedan patios con macetas donde vivían varias familias. Muchos siguen habitados: se mira desde la puerta y se saluda.' },
        { titulo: 'Centro de la cerámica', texto: 'Poco más de 2 € para ver los hornos antiguos. Entre las 14:00 y las 17:00 cierran muchos talleres.' },
      ],
      truco: 'La estatua de Juan Belmonte, en el Altozano, tiene un agujero en el pecho. Agáchate y verás la Giralda enmarcada.',
      llegar: 'A pie por el puente de Isabel II.',
      dormir: [['Zenit Sevilla', 'Triana', 'Con piscina en la azotea, a unos 20 minutos a pie de la Catedral.'], ['Ribera de Triana', 'Triana', 'Frente al río, con vistas al centro.']],
      comer: [
        ['Las Golondrinas', 'tapas 1,80–2,80 €', 'Punta de solomillo y champiñones a la plancha. Azulejo hasta el techo.'],
        ['Casa Cuesta', 'desde 1880', 'Menudo, croquetas y cerveza. Se puede reservar mesa.'],
        ['Puestos del mercado', 'por la mañana', 'Pescado frito y ostras entre fruterías.'],
      ],
    },
    {
      id: 'centro-alameda', nombre: 'Centro, Alameda y Macarena', tiempo: '1 día', en: [37.3991, -5.9943], buscar: 'Alameda de Hércules, Sevilla', foto: f['sevilla-setas-aire'],
      texto: 'Del comercio de la calle Sierpes a las terrazas de la Alameda y, más arriba, un barrio de conventos, mercados y murallas donde aún se oye al afilador.',
      ver: [
        { titulo: 'Palacio de las Dueñas', texto: '12 €, casa de los Alba. Aquí nació Antonio Machado, y el patio del limonero es el de sus versos.' },
        { titulo: 'Casa de Pilatos', texto: '12 € la planta baja, algo más la completa. Azulejos para una tarde entera.' },
        { titulo: 'Las Setas', texto: '15 o 16 € por subir. Caras para lo que son; de noche ganan. La plaza de debajo es gratis.' },
        { titulo: 'El Jueves, en la calle Feria', texto: 'Mercadillo de los jueves por la mañana, con siglos a la espalda. Al lado está el mercado de abastos de Feria.' },
      ],
      truco: 'Compra dulces a las monjas. En San Leandro venden yemas por un torno: tocas, hablas con alguien a quien no ves y la caja sale girando. De lunes a sábado, de 10:00 a 13:00 y de 16:30 a 19:00, solo en efectivo, unos 10–12 €.',
      llegar: 'Todo a pie. Desde la Catedral a la Alameda, veinte minutos.',
      dormir: [
        ['The Corner House', 'Alameda, gama media', 'Con azotea. Barrio con ambiente: ruido el fin de semana.'],
        ['La Banda Rooftop Hostel', 'Arenal, económico', 'Cenas en la azotea y vistas a la Catedral.'],
        ['Hotel Gravina 51', 'Centro', 'Casa-palacio en una calle tranquila.'],
      ],
      comer: [
        ['El Rinconcillo', '20–25 € por persona', 'Abierto desde 1670, dicen. Espinacas con garbanzos y pavía de bacalao; la cuenta, a tiza.'],
        ['Eslava', 'cola desde las 13:30', 'Huevo sobre bizcocho de setas y el cigarro para Bécquer, relleno de choco.'],
        ['La Brunilda', 'Arenal, cola desde las 13:00', 'Tapas de cocina actual sin ponerse solemne.'],
        ['Bodega Dos de Mayo', 'plaza de la Gavidia', 'Bar de barrio con frituras.'],
        ['Casa Manolo León', 'San Lorenzo, menú 14–16 €', 'Casa con patio para sentarse con calma.'],
        ['Antigua Abacería de San Lorenzo', 'viernes', 'Ultramarinos convertido en taberna.'],
      ],
    },
    {
      id: 'plaza-espana', nombre: 'Plaza de España y María Luisa', tiempo: 'Medio día', en: [37.3772, -5.9869], buscar: 'Plaza de España, Sevilla', foto: f['sevilla-plaza-espana'],
      texto: 'Azulejo, agua y árboles centenarios. Gratis, enorme y mejor cuanto más temprano.',
      ver: [
        { titulo: 'La plaza', texto: 'A las 8:00 la tienes casi para ti. La barca del canal ronda los 6 € la media hora.' },
        { titulo: 'El parque', texto: 'Busca la glorieta de Bécquer y la isleta de los Patos. Es el mejor sitio de la ciudad entre las 14:00 y las 17:00.' },
        { titulo: 'Museo de Bellas Artes', texto: 'Al otro lado del centro. Gratis para la UE, con Murillo y Zurbarán en un convento. Lunes cerrado.' },
      ],
      truco: 'En los bancos de la plaza hay un hueco de azulejo a cada lado de la provincia: eran pequeñas estanterías para dejar y coger libros.',
      llegar: 'Andando desde el Alcázar, 15 minutos por los jardines de Murillo.',
      dormir: [], comer: [],
    },
  ],
  rutas: [
    { nombre: '3 días', para: 'La medida justa', dias: [['Día 1', 'Plaza de España temprano, Alcázar, siesta. Catedral y tapas por el Arenal.'], ['Día 2', 'Triana: mercado, cerámica y comida. Atardecer en la calle Betis.'], ['Día 3', 'Dueñas, calle Feria, dulces de convento y noche en la Alameda.']] },
    { nombre: '2 días', para: 'Fin de semana', dias: [['Día 1', 'Alcázar al abrir, Catedral, Santa Cruz y El Rinconcillo.'], ['Día 2', 'Plaza de España, Triana y tren.']] },
    { nombre: 'Un cuarto día', para: 'Para salir', dias: [['Itálica', 'Anfiteatro romano a unos 20 minutos en autobús.'], ['Córdoba o Cádiz', 'Menos de dos horas en tren. Cualquiera de las dos da para un día entero.']] },
  ],
  platos: [
    { nombre: 'Espinacas con garbanzos', texto: 'Con comino y pan frito. La tapa más sevillana.', precio: '2–3,50 €' },
    { nombre: 'Montadito de pringá', texto: 'La carne del puchero, deshecha y a la plancha dentro de un panecillo.' },
    { nombre: 'Pavía de bacalao', texto: 'Tira de bacalao rebozada, crujiente.' },
    { nombre: 'Solomillo al whisky', texto: 'Salsa de ajo y limón para mojar pan.' },
    { nombre: 'Caracoles', texto: 'Solo en mayo y junio. Busca el cartel escrito a mano: «Hay caracoles».' },
    { nombre: 'Cola de toro', texto: 'Guisada hasta que se suelta del hueso.' },
    { nombre: 'Salmorejo', texto: 'Con huevo y jamón. En agosto cuenta como comida.' },
    { nombre: 'Serranito', texto: 'Bocadillo de lomo, jamón, pimiento frito y tomate.' },
    { nombre: 'Torrija y pestiño', texto: 'De Cuaresma, aunque hay pastelerías que los tienen siempre.' },
  ],
  trucos: [
    { titulo: 'Los turnos gratis existen y se agotan', texto: 'El Alcázar abre gratis la última hora de los lunes: 16:00 a 17:00 de octubre a marzo y 18:00 a 19:00 de abril a septiembre. La Catedral tiene otro turno, de 16:30 a 18:00, pero las guías no coinciden en si es el lunes o el domingo. Los dos se reservan en la web oficial.' },
    { titulo: 'Pide «una cervecita» y poco a poco', texto: 'Primero bebida, luego dos tapas. Se sigue pidiendo sobre la marcha. En barra cuesta menos: en terraza puedes pagar entre un 20 y un 30 % más.' },
    { titulo: 'La hora del sevillano', texto: 'Llega a la barra antes de las 13:00 o a las 20:30. Entre medias, cola. La mayoría no reserva.' },
    { titulo: 'La Carbonería', texto: 'Antigua carbonera con patio y flamenco hacia las 21:00 sin pagar entrada, solo la bebida. Ve a las 20:30, con efectivo.' },
    { titulo: 'El Garlochí', texto: 'Un bar decorado como un paso de Semana Santa, con incienso incluido, en la Alfalfa. Aquí se bebe «Sangre de Cristo». Hay que verlo para creerlo.' },
    { titulo: 'Las manitas escondidas', texto: 'En el monumento a Aníbal González, el arquitecto, frente a la plaza de España, hay tres manos de bebé disimuladas en el bronce. Búscalas antes de entrar.' },
    { titulo: 'La Giralda desde el Patio de Banderas', texto: 'Entra por el arco junto a la plaza del Triunfo y ponte en la esquina del fondo. Sale limpia, con naranjos, y es gratis.' },
    { titulo: 'Tinto de verano, no sangría', texto: 'Es lo que bebe la gente de aquí, y cuesta entre 2,50 y 4 €.' },
  ],
  historias: [
    { titulo: 'NO8DO', texto: 'Está en tapas, farolas y autobuses. El 8 es una madeja: «no madeja do», no me ha dejado. Lo dijo Alfonso X de la ciudad que le fue fiel. O eso cuentan.' },
    { titulo: 'El hombre de piedra', texto: 'Un torso romano metido en una pared del barrio de San Lorenzo. La leyenda dice que era un blasfemo que no quiso arrodillarse al paso del Santísimo.' },
    { titulo: 'La cabeza del rey', texto: 'En la calle Cabeza del Rey Don Pedro hay un busto en una hornacina. El rey mató a un hombre de noche y prometió exponer la cabeza del culpable. Cumplió, en mármol.' },
  ],
  moverse: [
    { titulo: 'A pie', texto: 'Casi todo queda a menos de media hora. Ve por las calles estrechas: hace varios grados menos.' },
    { titulo: 'Bici', texto: 'La ciudad es llana y tiene muchos kilómetros de carril.' },
    { titulo: 'Coche', texto: 'En el casco antiguo sobra. Los aparcamientos cuestan 25–30 € al día.' },
  ],
  cuando: [
    { titulo: 'Febrero a mayo', texto: 'Azahar a mediados de marzo. En Semana Santa y Feria, los hoteles triplican precio y se llenan con meses.' },
    { titulo: 'Junio a septiembre', texto: 'Más de 40 °C muchos días. Se puede, si madrugas, duermes la siesta y cenas a las 22:30.' },
    { titulo: 'Octubre y noviembre', texto: 'Terrazas, luz bonita y bastante menos gente.' },
    { titulo: 'Diciembre y enero', texto: 'Mañanas frías, tardes de abrigo ligero y belenes en cada iglesia.' },
  ],
  presupuesto: { nota: 'Precios de 2026. El del Alcázar es oficial.', filas: [['Alcázar', '15,50 €'], ['Catedral y Giralda', '13 € por internet'], ['Dueñas o Pilatos', '12 € cada una'], ['Tapa en barra', '1,80–3,50 €'], ['Comer de tapas', '15–25 €'], ['Menú del día', '10–14 €'], ['Tablao', '25–45 €'], ['Baños árabes', 'desde unos 38 €']] },
  preparar: [
    { titulo: 'Reserva esto', texto: 'Alcázar, con semanas en primavera. Tablao pequeño y baños, con unos días.' },
    { titulo: 'Aire acondicionado', texto: 'De mayo a octubre, busca opiniones recientes que hablen de él. No basta con que ponga que lo tiene.' },
    { titulo: 'Qué meter', texto: 'Abanico, botella y calzado plano. Efectivo para tornos y bares antiguos.' },
  ],
  evitar: ['La ramita de romero. No es un regalo.', 'Paella en Mateos Gago.', 'El espectáculo flamenco con sangría por 15 €.', 'Visitar en agosto sin piscina ni plan B.', 'Dejar el coche en la calle con maletas dentro.'],
  dudas: [
    { pregunta: '¿Cuánto cuesta el Alcázar?', respuesta: '15,50 € la entrada general y 8 € la reducida para mayores de 65 y estudiantes de 14 a 30 años. Los menores de 13 entran gratis con un adulto. El Cuarto Real Alto son 5,50 € más.' },
    { pregunta: '¿Dónde dormir en Sevilla?', respuesta: 'Santa Cruz para la primera vez, Triana para vida de barrio, Alameda para salir y Arenal si quieres comodidad. Si te molesta el ruido, pide interior en cualquiera.' },
    { pregunta: '¿Se paga por entrar en la plaza de España?', respuesta: 'No. A diciembre de 2026 el acceso es libre.' },
    { pregunta: '¿Dos o tres días?', respuesta: 'Tres. Con dos ves los monumentos; con tres, también la ciudad.' },
  ],
  fuentes: [
    { nombre: 'Catedral de Sevilla', url: 'https://www.catedraldesevilla.es/en/cultural-visit/schedules-and-rates/', que: 'Precios y horarios de Catedral, Giralda y El Salvador', fecha: 'Consultado el 02/01/2027', oficial: true },
    { nombre: 'Visita Sevilla', url: 'https://visitasevilla.es/wp-content/uploads/2025/06/Monumentos-ES-27062025.pdf', que: 'Horarios de los demás monumentos', fecha: '27/06/2025', oficial: true },
    { nombre: 'Real Alcázar de Sevilla', url: 'https://alcazarsevilla.org/prepara-la-visita/', que: 'Precios, horarios y gratuidades', fecha: 'Actualizado el 26/03/2026', oficial: true },
    { nombre: 'Destino.es', url: 'https://destino.es/que-ver-en-sevilla/', que: 'Precios de monumentos y turnos gratis', fecha: '29/11/2026' },
    { nombre: 'SevillaWeb', url: 'https://sevillaweb.info/spain/andalusia/sevilla/que-ver/', que: 'Orden de visita y horarios', fecha: '23/08/2026' },
    { nombre: 'Seville Trip', url: 'https://www.seville-trip.com/es/guias/donde-comer-en-sevilla/', que: 'Bares por barrio y precios', fecha: '10/07/2026' },
    { nombre: 'Topland', url: 'https://topland.world/guide-sevilla-alojamiento', que: 'Barrios y hoteles', fecha: 'Enero de 2026' },
    { nombre: 'Yondli', url: 'https://yondli.com/spain/seville/hidden-gems-in-seville', que: 'Conventos, palacios y rincones', fecha: '08/06/2026' },
    { nombre: 'Time Out Sevilla', url: 'https://www.timeout.com/es/sevilla/que-hacer/que-ver-lugares-secretos-sevilla', que: 'Lugares poco conocidos', fecha: 'Consultado el 25/12/2026' },
    { nombre: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright', que: 'El punto de cada sitio y los horarios de los restaurantes', fecha: 'Consultado el 02/01/2027' },
  ],
}, {
  titulo: 'Dónde comer en Sevilla',
  texto: 'Doce barras y mesas, barrio a barrio, con lo que se pide en cada una.',
  nota: 'Los horarios son los que constan en OpenStreetMap y cambian con la temporada: confírmalos antes de ir. Los sitios sin número no los hemos podido situar con seguridad; su botón abre la búsqueda en Google Maps.',
}, mesasSevilla)
