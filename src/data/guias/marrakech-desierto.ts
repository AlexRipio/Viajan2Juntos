import { fotosDestino as f } from '../fotosViajes'
import { conMesas } from './mesas/montar'
import { mesasMarrakech } from './mesas/marrakech'
import { sitiosMarrakech } from './sitios/marrakech'
import type { Guia } from './tipos'

/* Cambio usado: 1 € ≈ 10,80 dírhams (Exteriores, diciembre de 2026). */
export const marrakech: Guia = conMesas({
  titulo: 'Marrakech y desierto: guía con riads, comida y Merzouga',
  descripcion: 'Marrakech y el desierto por libre: Merzouga, Zagora o Agafay, riads por precio, dónde comer tanjia, entradas, timos habituales y trucos de otros viajeros.',
  revisado: '2027-01-02',
  entradilla: 'Una ciudad que no baja la voz y, a nueve horas de coche, un sitio donde no se oye nada.',
  intro: [
    'Marrakech abruma el primer día y engancha el segundo. Ayuda mucho tener el riad localizado, saber cuánto cuesta un taxi y asumir que te vas a perder. Los callejones no se memorizan.',
    'El desierto pide otra decisión. Las dunas grandes, las de Merzouga, están a 9 o 10 horas por carretera y necesitan tres días. Si no los tienes, Agafay es un plan bonito, pero es un desierto de piedra. Mejor saberlo antes de pagar.',
  ],
  lema: { before: 'Se va a Marrakech por el ruido y se vuelve hablando', accent: 'del silencio', after: 'de las dunas.' },
  datos: [['Tiempo ideal', '3 días de ciudad y 3 de desierto'], ['Mejor época', 'Octubre a abril'], ['Moneda', 'Dírham. 1 € son unos 10,80'], ['Papeles', 'Pasaporte. El DNI no sirve']],
  sitios: sitiosMarrakech,
  paradas: [
    {
      id: 'medina', nombre: 'La medina y Jemaa el-Fna', tiempo: '2 días', en: [31.6258, -7.9891], buscar: 'Jemaa el-Fna, Marrakech', foto: f['marrakech-plaza'],
      texto: 'Murallas rojas, motos por callejones de dos metros y puertas anodinas que esconden patios con naranjos. La plaza cambia cada tres horas: zumos por la mañana, música por la tarde y humo de parrilla por la noche.',
      ver: [
        { titulo: 'Madraza Ben Youssef', texto: '50 dírhams (4,60 €) por el edificio más bonito de la ciudad: cedro, estuco y azulejo hasta el techo. Ve al abrir.' },
        { titulo: 'Palacio de la Bahía y El Badi', texto: '100 dírhams cada uno (9,30 €). La Bahía es puro techo pintado y se llena de grupos; El Badi es una ruina enorme con cigüeñas.' },
        { titulo: 'Tumbas saadíes', texto: '100 dírhams. La cola es para asomarse a una sala: a las 9:00 dura cinco minutos y a las 11:00, una hora.' },
        { titulo: 'Dar El Bacha', texto: '60 dírhams, cerrado los lunes. Dentro está Bacha Coffee, con cola casi siempre: ponte antes de las 9:30.' },
        { titulo: 'Le Jardin Secret', texto: '100 dírhams. Un jardín de riego antiguo en mitad del zoco. Para sentarse media hora sin que nadie te venda nada.' },
      ],
      truco: 'Entra al zoco por Bab Doukkala y no por la plaza. Es donde compran los vecinos: verduras, carne, pan recién salido y tanjias de 40 a 60 dírhams.',
      llegar: 'Autobús 19 desde el aeropuerto, 30 dírhams (2,80 €). En taxi hasta la medina, 100–150: acuérdalo antes de subir.',
      dormir: [
        ['Equity Point', 'cama desde unos 10 €', 'Hostel en un riad con piscina, en el centro de la medina.'],
        ['Riad Rockech', 'Kasbah, unos 40 €', 'Económico, en la zona tranquila del sur.'],
        ['Riad Nelia', 'Mellah, unos 70 €', 'Azotea y piscina cerca del palacio de la Bahía.'],
        ['Riad BE', 'Mouassine, unos 110 €', 'El de los azulejos que has visto en fotos.'],
        ['Riad Yasmine', 'Bab Doukkala, unos 130 €', 'Pequeño, con la piscina verde más fotografiada de la ciudad.'],
        ['El Fenn', 'Mouassine, unos 350 €', 'Terraza, colores y precio de celebración.'],
      ],
      dormirMas: 'Entre 45 y 65 €: Riad Di Siena, Riad Matham, Riad el Youssoufi y Riad Porte Royale. En torno a 85–100 €: Riad Botanica, Riad Papillon y Riad Le Pèlerin.',
      comer: [
        ['Chez Lamine', 'cordero, 100 dírhams el medio kilo', 'Junto a la plaza. Cordero asado en horno enterrado; se pide al peso y se come con sal y comino.'],
        ['Best Tanjia', '30–80 dírhams', 'El guiso de Marrakech por antonomasia, sin mantel.'],
        ['Tanjia Secrets', '120–150 dírhams', 'La misma idea en un sitio más tranquilo.'],
        ['Al Fassia', 'reserva', 'Lo llevan mujeres. Cocina marroquí de casa grande.'],
        ['Desayuno en Riad Zitoun', '10–25 dírhams', 'Tortas calientes con miel, aceitunas y té en los puestos de la calle.'],
      ],
    },
    {
      id: 'gueliz', nombre: 'Majorelle y la ciudad nueva', tiempo: 'Media jornada', en: [31.6416, -8.0031], buscar: 'Jardin Majorelle, Marrakech', fotoMovil: f['marrakech-majorelle'],
      texto: 'Avenidas, cafés y galerías. Un buen descanso de la medina a media estancia.',
      ver: [
        { titulo: 'Jardín Majorelle', texto: 'Desde 170 dírhams (15,70 €), solo con entrada comprada en internet para una hora concreta. Primera o última franja.' },
        { titulo: 'Sidi Ghanem', texto: 'Polígono industrial lleno de talleres de cerámica, lámparas y tejidos. Precios marcados y nadie tirándote de la manga.' },
        { titulo: 'Jardines de la Menara', texto: 'Un estanque, olivos y familias merendando, con el Atlas detrás. Gratis.' },
      ],
      truco: 'Si te quedas sin entradas para Majorelle, el jardín Le Jardin Secret y el palacio Dar El Bacha llenan de sobra el hueco sin salir de la medina.',
      llegar: 'Petit taxi, 20–40 dírhams con taxímetro. Pide que lo ponga.',
      dormir: [], comer: [['Amal', 'cocina solidaria', 'Un centro que forma a mujeres en cocina. Los viernes, cuscús: reserva.']],
    },
    {
      id: 'merzouga', nombre: 'Merzouga y Erg Chebbi', tiempo: '3 días, ida y vuelta', en: [31.0802, -4.0133], buscar: 'Merzouga, Marruecos', foto: f['merzouga-camellos'],
      texto: 'Aquí están las dunas altas, naranjas y sin fin. El viaje de ida cruza el Atlas y pasa por Aït Ben Haddou y las gargantas del Todra, así que el camino también cuenta.',
      ver: [
        { titulo: 'Noche en el campamento', texto: 'Hay desde jaima con baño compartido hasta tienda con ducha propia. Pregunta por el baño, por las mantas y por cuánto se tarda en llegar a la duna.' },
        { titulo: 'El amanecer', texto: 'Sube a la cresta media hora antes. Descalzo si hace buen tiempo; en invierno, con calcetines, porque la arena está helada.' },
        { titulo: 'Khamlia', texto: 'Aldea de músicos gnawa a pocos kilómetros. Se paga la voluntad por escucharlos.' },
      ],
      truco: 'En autobús sale mucho más barato y vas a tu aire. Supratours sale hacia Merzouga a las 8:30 y llega sobre las 20:30, por 260–280 dírhams (unos 25 €). Compra con 48 horas y pide al campamento que te recoja.',
      llegar: 'De 9 a 10 h por carretera. Excursión de tres días desde unos 120 € por persona, con comidas de mediodía aparte (80–120 dírhams).',
      dormir: [
        ['Kasbah Panorama', 'hotel junto a la arena', 'Para quien prefiere pared y mirador en vez de jaima.'],
        ['Tuareg Luxury Camp', 'campamento', 'Tiendas grandes con baño privado.'],
        ['Bereber Palace', 'campamento', 'Otra de las opciones que más se repiten.'],
      ],
      comer: [['Madfouna', 'pídela antes', 'La llaman pizza bereber: pan relleno de carne, cebolla y especias, hecho en la brasa.']],
    },
    {
      id: 'agafay-zagora', aparte: true, nombre: 'Agafay o Zagora, si no hay tiempo', tiempo: '1 tarde o 2 días', en: [31.4333, -8.1667], buscar: 'Agafay Desert, Marrakech', fotoMovil: f['marrakech-agafay'],
      texto: 'Dos atajos, y ninguno sustituye a Merzouga. Agafay son colinas de piedra a 45 minutos de la ciudad, con el Atlas nevado de fondo. Zagora tiene arena, pero dunas bajas, y está a siete horas.',
      ver: [
        { titulo: 'Atardecer y cena en Agafay', texto: 'Desde unos 18 € con transporte y cena. Funciona muy bien para la última noche.' },
        { titulo: 'Zagora en dos días', texto: 'Mucho coche para poca duna. Solo si te atrae el valle del Draa, con sus palmerales y kasbahs.' },
      ],
      truco: 'Desconfía del anuncio que pone «desierto del Sáhara» y dura una tarde. Es Agafay con una foto de Merzouga.',
      llegar: 'Agafay, 45 min. Zagora, 7 h.',
      dormir: [], comer: [],
    },
  ],
  rutas: [
    { nombre: '6 días, ciudad y dunas', para: 'La combinación completa', dias: [
      ['Día 1', 'Llegada, riad y la plaza desde una azotea.'], ['Día 2', 'Ben Youssef a primera hora, zocos, Jardin Secret y hammam.'], ['Día 3', 'Atlas, Aït Ben Haddou y noche en el valle del Dades.'], ['Día 4', 'Gargantas del Todra y llegada a las dunas al atardecer.'], ['Día 5', 'Amanecer en la duna y carretera de vuelta. Día largo.'], ['Día 6', 'Tumbas saadíes, Majorelle y vuelo.'],
    ] },
    { nombre: '3 días', para: 'Fin de semana largo', dias: [['Día 1', 'Medina y plaza.'], ['Día 2', 'Palacios por la mañana, Agafay al atardecer.'], ['Día 3', 'Majorelle, compras en Sidi Ghanem y vuelo.']] },
  ],
  platos: [
    { nombre: 'Tanjia', texto: 'El plato de Marrakech. Carne, limón encurtido y comino en un cántaro que se deja horas en las brasas del hammam.', precio: '40–180 dírhams' },
    { nombre: 'Tajín', texto: 'De pollo con limón, de cordero con ciruelas o de kefta con huevo.' },
    { nombre: 'Cuscús', texto: 'Se come los viernes, en familia. Ese día lo encontrarás recién hecho.' },
    { nombre: 'Pastilla', texto: 'Hojaldre de ave con almendra, canela y azúcar. Salado y dulce a la vez.' },
    { nombre: 'Harira', texto: 'Sopa de tomate, garbanzo y lenteja. Con ella se rompe el ayuno en Ramadán.' },
    { nombre: 'Msemen', texto: 'Torta hojaldrada a la plancha, con miel y queso.' },
    { nombre: 'Caracoles', texto: 'En los puestos de la plaza, con un caldo de especias que se bebe al final.' },
    { nombre: 'Té con menta', texto: 'Muy dulce y servido desde alto. Decir que no al primero está feo.' },
  ],
  trucos: [
    { titulo: 'La tanjia se come a mediodía', texto: 'En los sitios buenos se acaba. Llega antes de las 14:00.' },
    { titulo: '«Está cerrado, ven por aquí»', texto: 'La frase más repetida de la medina. Casi nunca es verdad. Da las gracias y sigue hasta la puerta que buscabas.' },
    { titulo: 'Hammam de barrio', texto: 'Entre 15 y 20 dírhams, con horario separado para hombres y mujeres. Lleva toalla, chanclas y jabón negro. Los del riad son otra cosa: más caros y más suaves.' },
    { titulo: 'Baja el precio del día en los zocos de atrás', texto: 'En las calles que dan a la plaza el regateo empieza por las nubes. En los talleres del norte, cerca de Ben Youssef, ves cómo se hace y pagas menos.' },
    { titulo: 'La sinagoga Lazama, por la mañana', texto: 'En la antigua judería, el Mellah, tiene un patio azul y blanco con muy poca gente.' },
    { titulo: 'Pide al riad que te esperen', texto: 'La primera noche, que alguien te recoja donde se queda el taxi. Buscar una puerta sin número a las 23:00, con maleta, no tiene gracia.' },
    { titulo: 'Los viernes van a medio gas', texto: 'A mediodía cierran muchos talleres. Buen momento para un jardín y un cuscús.' },
    { titulo: 'Gasta los dírhams', texto: 'Solo puedes sacar del país 2.000. Cambia poco y varias veces.' },
  ],
  historias: [
    { titulo: 'La puerta pequeña', texto: 'Las casas de la medina no enseñan nada por fuera. Presumir de fachada estaba mal visto: la riqueza se guardaba para el patio.' },
    { titulo: 'Los cuentacuentos', texto: 'La plaza es patrimonio inmaterial de la humanidad por ellos. Quedan pocos y casi todos hablan en árabe, pero párate igual en el corro.' },
    { titulo: 'Tres tés', texto: 'Con los nómadas se toman tres vasos de la misma tetera. Dicen que el primero es amargo como la vida, el segundo fuerte como el amor y el tercero suave como la muerte.' },
  ],
  moverse: [
    { titulo: 'En la ciudad', texto: 'A pie por la medina y en petit taxi para lo demás. Exige taxímetro o cierra el precio antes.' },
    { titulo: 'Hasta el desierto', texto: 'Excursión organizada, coche con conductor o autobús. Pregunta cuántas personas van y si el tercer día termina en Marrakech.' },
    { titulo: 'Coche propio', texto: 'Buenas carreteras, muchas curvas y controles de velocidad. Exteriores recomienda no conducir de noche y desaconseja las provincias de Al Haouz y Taroudant: lee el detalle del aviso antes de cruzar el Atlas.' },
  ],
  cuando: [
    { titulo: 'Octubre a abril', texto: 'Días suaves. En invierno la noche del desierto ronda los 0 °C: gorro, forro y calcetines gordos.' },
    { titulo: 'Mayo y septiembre', texto: 'Calor serio en Merzouga, llevadero en Marrakech.' },
    { titulo: 'Junio a agosto', texto: 'Más de 40 °C. Vida de seis a diez de la mañana y vuelta a la calle al anochecer.' },
    { titulo: 'Ramadán', texto: 'Cambia de fechas cada año. De día cierran muchos sitios; al ponerse el sol la ciudad entera sale a cenar.' },
  ],
  presupuesto: { nota: 'Precios de octubre a diciembre de 2026.', filas: [
    ['Riad sencillo para dos', '40–70 €'], ['Riad medio para dos', '85–150 €'], ['Comer en un puesto', '2–6 €'], ['Tanjia sentado', '11–17 €'], ['Entradas de un día (Ben Youssef, Bahía, saadíes)', '250 dírhams, 23 €'], ['Excursión de 3 días a Merzouga', 'desde unos 120 €'], ['Autobús a Merzouga', 'unos 25 € por trayecto'], ['Tarde en Agafay con cena', 'desde unos 18 €'],
  ] },
  preparar: [
    { titulo: 'Pasaporte', texto: 'Con más de seis meses de validez. El DNI no vale. Sin visado para estancias de hasta 90 días.' },
    { titulo: 'Dinero', texto: 'Se paga casi todo en efectivo. No se puede sacar del país más de 2.000 dírhams.' },
    { titulo: 'Salud', texto: 'Agua embotellada, también para lavarse los dientes. Medicinas en su caja y con receta. Un seguro de viaje evita disgustos en la zona del desierto.' },
    { titulo: 'Ropa', texto: 'Hombros y rodillas cubiertos y un pañuelo grande, que en las dunas sirve para la arena.' },
    { titulo: 'Drones', texto: 'Prohibidos. Los retienen en la aduana, así que déjalo en casa.' },
  ],
  evitar: ['La henna que te ponen sin pedirla.', 'Seguir a un «estudiante» a las curtidurías. Acaba en una tienda.', 'Hacer fotos a encantadores de serpientes o monos. Pagas por maltrato.', 'Fotografiar policías o edificios oficiales.', 'El hachís. Hay cárcel, también para turistas.', 'Merzouga en dos días. Son casi veinte horas de coche.'],
  dudas: [
    { pregunta: '¿Merzouga, Zagora o Agafay?', respuesta: 'Merzouga si tienes tres días y quieres dunas de verdad. Agafay si solo hay una tarde. Zagora queda en medio y convence menos: siete horas de coche para dunas pequeñas.' },
    { pregunta: '¿Se puede entrar en Marruecos con DNI?', respuesta: 'No. Los españoles necesitan pasaporte con más de seis meses de validez.' },
    { pregunta: '¿Es seguro?', respuesta: 'La mayoría de problemas son pequeños timos y vendedores insistentes. Exteriores desaconseja conducir de noche y mantiene avisos para algunas zonas. Las relaciones homosexuales están penadas por ley.' },
    { pregunta: '¿Hay que reservar Majorelle?', respuesta: 'Sí. Se vende por internet para una hora concreta y las mejores franjas se agotan.' },
  ],
  fuentes: [
    { nombre: 'Médersa Ben Youssef', url: 'https://www.medersabenyoussef.ma/en/horaires-et-tarifs', que: 'Precio y horario', fecha: 'Consultado el 02/01/2027', oficial: true },
    { nombre: 'Nomado Travel', url: 'https://www.nomadotravel.app/en/guides/marrakech-palaces-guide', que: 'Horarios de la Bahía, El Badi y las tumbas', fecha: '2026' },
    { nombre: 'City Voyager Hub', url: 'https://cityvoyagerhub.com/fr/culture-locale/le-jardin-secret-marrakech-guide-visite/', que: 'Jardin Secret', fecha: '22/12/2026' },
    { nombre: 'Avygeo', url: 'https://www.avygeo.com/es/guia/actividades/21572-jardin-majorelle', que: 'Horario del Majorelle', fecha: '26/02/2026' },
    { nombre: 'Ministerio de Asuntos Exteriores', url: 'https://www.exteriores.gob.es/es/ServiciosAlCiudadano/Paginas/Detalle-recomendaciones-de-viaje.aspx?trc=Marruecos', que: 'Papeles, moneda y seguridad', fecha: 'Actualizado el 03/12/2026', oficial: true },
    { nombre: 'Tickets Marrakech', url: 'https://tickets-marrakech.com', que: 'Precio de las entradas', fecha: 'Noviembre de 2026' },
    { nombre: 'Marrakech Tourism', url: 'https://marrakechtourism.com', que: 'Transporte y timos', fecha: '03/12/2026' },
    { nombre: 'Marrakech.me', url: 'https://marrakech.me/best-riads-by-budget/', que: 'Riads por precio', fecha: '19/11/2026' },
    { nombre: 'Marrakist', url: 'https://marrakist.com', que: 'Comparativa de desiertos', fecha: '21/10/2026' },
    { nombre: 'Moroccan Travel Trips', url: 'https://moroccantraveltrips.com', que: 'Dónde comer tanjia', fecha: 'Consultado el 25/12/2026' },
    { nombre: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright', que: 'El punto de cada sitio y los horarios de los restaurantes', fecha: 'Consultado el 02/01/2027' },
  ],
}, {
  titulo: 'Restaurantes en Marrakech',
  texto: 'Cordero al peso, tanjia y dos cocinas llevadas por mujeres. Toca un número del mapa y vas a su ficha.',
  nota: 'Los horarios son los que constan en OpenStreetMap y cambian con la temporada: confírmalos antes de ir. Los sitios sin número no los hemos podido situar con seguridad; su botón abre la búsqueda en Google Maps.',
}, mesasMarrakech)
