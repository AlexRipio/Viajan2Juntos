import { fotosDestino as f } from '../fotosViajes'
import { conMesas } from './mesas/montar'
import { mesasItalia } from './mesas/italia'
import { sitiosItalia } from './sitios/italia'
import type { Guia } from './tipos'

export const italia: Guia = conMesas({
  titulo: 'Venecia, Verona y Bérgamo: ruta en tren de 5 a 7 días',
  descripcion: 'Ruta por el norte de Italia en tren: Venecia sin arruinarse, Verona y Bérgamo, con precios, dónde dormir y comer, tasa de acceso de 2027 y trucos locales.',
  revisado: '2027-01-02',
  entradilla: 'Tres ciudades en la misma línea de tren, y cada una pide un ritmo distinto.',
  intro: [
    'Muchos vuelos baratos a «Milán» aterrizan en realidad en Bérgamo. En lugar de salir corriendo del aeropuerto, puedes dormir allí, coger el tren hacia el este y bajar en Verona y en Venecia. No hace falta coche ni pasar por Milán más que para cambiar de vía.',
    'Venecia tiene fama de cara y de agobiante. Las dos cosas son verdad entre las 10 y las 17. Antes y después es otra ciudad, y casi todo lo bueno de esta guía va de quedarse a esa otra.',
  ],
  lema: { before: 'Tres ciudades, un solo tren y', accent: 'una razón distinta', after: 'para volver a cada una.' },
  datos: [['Tiempo ideal', '6 o 7 días'], ['Mejor época', 'Abril, mayo, septiembre y octubre'], ['Cómo moverse', 'En tren. El coche estorba'], ['Aeropuertos', 'Bérgamo para llegar, Venecia para volver']],
  sitios: sitiosItalia,
  paradas: [
    {
      id: 'bergamo', nombre: 'Bérgamo', tiempo: '1 o 2 noches', en: [45.7043, 9.6627], buscar: 'Città Alta, Bergamo', foto: f['bergamo-alta'],
      texto: 'Dos ciudades en una. Abajo, avenidas y comercios. Arriba, una ciudad amurallada con torres, plazas y olor a pastelería. Se sube en funicular y se baja andando.',
      ver: [
        { titulo: 'Piazza Vecchia y Santa Maria Maggiore', texto: 'La plaza es la mejor sala de estar de la ciudad. Detrás está la basílica, sobria por fuera y desatada por dentro, y la capilla Colleoni.' },
        { titulo: 'El Campanone', texto: '9 € por subir a la torre, con el Palazzo del Podestà incluido. A las 22:00 toca cien campanadas, recuerdo de cuando cerraban las puertas de la muralla.' },
        { titulo: 'Las murallas', texto: 'Seis kilómetros de paseo, gratis, levantados por los venecianos. Porta San Giacomo es la entrada con mejores vistas.' },
        { titulo: 'San Vigilio', texto: 'Hay un segundo funicular, más arriba todavía, que casi nadie coge. Suele ir de 10:00 a 20:00.' },
      ],
      truco: 'Baja por las escalinatas en vez de repetir funicular. La de San Giacomo y la Scorlazzone pasan entre huertos y muros de piedra en unos 25 minutos.',
      llegar: 'El aeropuerto está al lado, con autobús directo. El funicular cuesta 1,70 € y entra en el billete urbano: valídalo. Tren a Milán, unos 6 €.',
      dormir: [
        ['Zona Città Alta', '130–300 €', 'GombitHotel, Hotel Piazza Vecchia o Il Sole. La ciudad se queda en silencio cuando baja el último grupo.'],
        ['Zona Città Bassa', '100–175 €', 'Hotel Excelsior San Marco, Arli o Antico Ducato. Más cómodo con maletas.'],
        ['Borgo Santa Caterina', '95–155 €', 'The Key Of Bergamo o Residenza del Borgo. Barrio con bares de vecinos.'],
        ['Junto al aeropuerto', '95–165 €', 'NH Orio al Serio, si el vuelo sale al amanecer.'],
      ],
      comer: [
        ['Il Circolino', 'casoncelli 11 €, menú 18 €', 'En una antigua cárcel, con patio. Mesas largas y cocina de la zona.'],
        ['La Marianna', 'helado 3,50 €', 'Aquí se inventó la stracciatella. Se toma en la puerta, mirando la muralla.'],
        ['Caffè del Tasso', 'Piazza Vecchia', 'Café con siglos de historia. En barra sale a precio normal.'],
      ],
    },
    {
      id: 'verona', nombre: 'Verona', tiempo: '1 o 2 noches', en: [45.4384, 10.9917], buscar: 'Verona, Italia', foto: f['verona-tejados'],
      texto: 'Elegante, compacta y rodeada por un río en forma de ese. Vive de Julieta, que no existió, y tiene un anfiteatro romano en el que todavía se canta ópera.',
      ver: [
        { titulo: 'La Arena', texto: 'Entre 10 y 12 € según la época. Si vienes de junio a septiembre, una noche de ópera en la grada de piedra se recuerda siempre. Lleva cojín.' },
        { titulo: 'Casa de Julieta', texto: 'Desde abril de 2026 el patio se paga: 5 €, o 12 € con la casa, solo por internet y con hora. El balcón se añadió en el siglo XX. Sáltatelo sin culpa.' },
        { titulo: 'Castel San Pietro', texto: 'Cruza el Ponte Pietra al atardecer y sube la escalera. La ciudad entera a tus pies.' },
        { titulo: 'Castelvecchio y su puente', texto: 'Museo, 9 €. Al puente fortificado se entra gratis, a cualquier hora.' },
        { titulo: 'Torre dei Lamberti', texto: 'De 5 a 8 €. La vista de Piazza delle Erbe que sale en las postales.' },
      ],
      truco: 'Haz la cuenta de la Verona Card, 25 € las 24 horas: con Arena, torre, Castelvecchio y casa de Julieta ya la has pagado. No la estrenes un lunes, que varios sitios abren tarde.',
      llegar: 'A mitad de camino en la línea de Milán a Venecia. De la estación de Porta Nuova a la Arena, veinte minutos a pie.',
      dormir: [
        ['Città Antica', 'primera visita', 'NH Collection Palazzo Verona o Relais Balcone di Giulietta. Todo a un paso.'],
        ['Veronetta', 'más económico', 'Al otro lado del río, con universitarios y bares. B&B Verona Centro o The Hostello.'],
        ['San Zeno', 'tranquilo', 'Barrio de vecinos con la mejor iglesia de la ciudad. Arena Suite o La Nuova Corte.'],
        ['Cittadella', 'presupuesto corto', 'StraVagante Hostel, cerca de la Arena y la estación.'],
      ],
      comer: [
        ['Osteria al Duca', 'menú de 26 €', 'Pastissada de caballo o bigoli con ragú de asno. Cocina de aquí, sin adornos.'],
        ['Osteria del Bugiardo', '25–35 €', 'Vinos de Valpolicella y tablas en la barra.'],
        ['Osteria Ponte Pietra', '40–60 €', 'Mesa con vistas al río. Reserva.'],
        ['Antica Bottega del Vino', '50–70 €', 'Risotto al Amarone y una carta de vinos que parece una guía telefónica.'],
      ],
    },
    {
      id: 'venecia', nombre: 'Venecia', tiempo: '2 o 3 noches', en: [45.4343, 12.3388], buscar: 'Venezia, Italia', foto: f['venecia-gran-canal'],
      texto: 'Duerme dentro al menos una noche. Cuando se va el último tren de excursionistas, quedan los pasos, el agua contra la piedra y los bares de barrio.',
      ver: [
        { titulo: 'San Marcos, a deshora', texto: 'Ve a las 7:00 o después de cenar. Dentro de la basílica, reserva el turno. Desde San Giorgio Maggiore, la isla de enfrente, la ves entera y con poca cola para subir al campanario.' },
        { titulo: 'Cannaregio', texto: 'El Gueto más antiguo de Europa y dos canales largos con bares y barcas de vecinos. El mejor barrio para cenar.' },
        { titulo: 'Dorsoduro y Castello', texto: 'En el primero, estudiantes y arte. En el segundo, ropa tendida, astilleros y niños jugando al balón contra una iglesia.' },
        { titulo: 'Burano, Torcello y Murano', texto: 'En vaporetto. Empieza por la más lejana, Torcello, y vuelve. Todo el mundo lo hace al revés.' },
      ],
      truco: 'Cruza el Gran Canal en traghetto por 2 €. Es una góndola compartida, sin música, que usan los venecianos donde no hay puente. La privada cuesta 80 € la media hora de día.',
      llegar: 'La estación buena es Santa Lucia, ya en la isla. Mestre es la de tierra firme: el tren entre las dos vale 2,70 €. Del aeropuerto, autobús por 8–10 € o barco Alilaguna por 9–15 €.',
      dormir: [
        ['Hotel L’Orologio', 'San Polo, gama alta', 'Junto a Rialto y al Gran Canal.'],
        ['Hotel Pausania', 'Dorsoduro, 120–260 €', 'Palacio tranquilo cerca de los bares de estudiantes.'],
        ['Hotel Nani Mocenigo', 'Dorsoduro', 'Otro palacio, con jardín.'],
        ['Hotel Bologna o Leonardo', 'Mestre, 80–190 €', 'Frente a la estación. Ahorras en cama y pierdes la noche veneciana.'],
      ],
      comer: [
        ['All’Arco', 'cicchetti, solo a mediodía', 'Junto al mercado de Rialto. Montaditos hechos con lo que ha entrado esa mañana.'],
        ['Al Mercà', 'spritz y bocadillito', 'Un mostrador en una plaza. Se come de pie, fuera.'],
        ['Cantinone Già Schiavi', 'Dorsoduro', 'Vino y cicchetti junto al canal, frente a un taller de góndolas.'],
        ['Cantina Do Spade', 'cicchetti desde 2–3 €', 'Frituras calientes en un callejón de Rialto. También tiene mesas.'],
        ['Bacareto da Lele', 'ombra 1–1,50 €', 'El más barato. Copa de vino y panecillo camino de la estación.'],
      ],
      comerMas: 'Osteria al Squero, Banco Giro, Da Filo, Cantina Vecia Carbonera y Da Fred e Luca. Una ronda de bacari sale por 8–15 € por persona.',
    },
  ],
  rutas: [
    { nombre: '7 días', para: 'Ida a Bérgamo y vuelta desde Venecia', dias: [
      ['Día 1', 'Llegada a Bérgamo y tarde en la ciudad alta.'], ['Día 2', 'Murallas, San Vigilio y tren a Verona por la tarde.'], ['Día 3', 'Verona entera, con atardecer en Castel San Pietro.'], ['Día 4', 'Mañana en San Zeno y tren a Venecia.'], ['Día 5', 'Venecia: Rialto temprano, Dorsoduro y bacari.'], ['Día 6', 'Torcello, Burano y Murano.'], ['Día 7', 'San Marcos al amanecer y vuelo.'],
    ] },
    { nombre: '4 días', para: 'Un puente', dias: [['Día 1', 'Bérgamo.'], ['Día 2', 'Tren a Verona, tarde allí y noche.'], ['Días 3–4', 'Venecia, durmiendo dentro.']] },
  ],
  platos: [
    { nombre: 'Cicchetti', texto: 'Las tapas venecianas: pan con bacalao batido, albóndigas, sardinas en escabeche.', precio: '2–4 € la pieza' },
    { nombre: 'Sarde in saor', texto: 'Sardinas con cebolla, vinagre, pasas y piñones. Comida de marineros.' },
    { nombre: 'Bigoli', texto: 'Espagueti gordo y áspero, con pato o con anchoa.' },
    { nombre: 'Risotto al Amarone', texto: 'Arroz oscuro y goloso cocido con el gran tinto de Verona.' },
    { nombre: 'Pastissada de caval', texto: 'Carne de caballo guisada horas con vino, servida con polenta.' },
    { nombre: 'Casoncelli', texto: 'Pasta rellena de carne, amaretti y pasas, con mantequilla, salvia y panceta. De Bérgamo.', precio: 'unos 11 €' },
    { nombre: 'Polenta taragna', texto: 'Polenta con trigo sarraceno y mucho queso de montaña.' },
    { nombre: 'Pandoro', texto: 'El dulce de Navidad de Verona. Aquí se compra en pastelería, no en caja.' },
  ],
  trucos: [
    { titulo: 'La tasa de entrada a Venecia tiene calendario', texto: 'Ahora mismo no se cobra. En 2027 está prevista en 72 días entre el 26/03 y el 15/08, de 8:30 a 16:30. Si duermes en el municipio estás exento, pero tienes que registrarte y sacar el código. En 2026 costaba 5 € pagada con antelación y 10 € a última hora.' },
    { titulo: 'El abono de vaporetto no siempre compensa', texto: 'Un viaje suelto son 9,50 €; 24 horas, 25 €; 48 horas, 35 €; 72 horas, 45 €. Junta las islas y el Gran Canal en el mismo día y anda el resto.' },
    { titulo: 'La línea 1 al caer la noche', texto: 'Recorre el Gran Canal parando en todas partes. Sube en Piazzale Roma, siéntate delante y tienes tu paseo en barco con los palacios encendidos.' },
    { titulo: 'Una ombra es un vino', texto: 'Así se pide el vaso pequeño de vino en Venecia. Dicen que los vendedores movían el puesto siguiendo la sombra del campanario.' },
    { titulo: 'La gente de Rialto compra antes de las nueve', texto: 'El mercado de pescado funciona por la mañana y descansa domingo y lunes. A las 12:00 ya baldean.' },
    { titulo: 'Valida el billete regional en papel', texto: 'En las máquinas del andén, antes de subir. Los digitales también piden un check-in. La multa duele más que el precio.' },
    { titulo: 'Los regionales tardan poco más', texto: 'Entre Verona y Venecia hay trenes regionales con precio fijo. No hace falta comprarlos con semanas, al contrario que los de alta velocidad.' },
    { titulo: 'Maleta pequeña o puente', texto: 'En Venecia cada puente son escaleras. Una mochila cambia el humor del primer día.' },
  ],
  historias: [
    { titulo: 'Las cartas a Julieta', texto: 'Llegan miles al año a Verona, muchas sin más dirección que su nombre. Un grupo de voluntarias, el Club di Giulietta, las contesta.' },
    { titulo: 'Las cien campanadas de Bérgamo', texto: 'La campana avisaba del cierre de las puertas. Ya no hay nada que cerrar y sigue sonando a las diez.' },
    { titulo: 'Los pozos de Venecia', texto: 'Los brocales de piedra de las plazas no son decoración. Recogían la lluvia y la filtraban con arena: una ciudad rodeada de agua sin nada que beber.' },
  ],
  moverse: [
    { titulo: 'Tren', texto: 'Verona y Venecia están en la misma línea. Desde Bérgamo suele haber un transbordo, en Brescia o Milán.' },
    { titulo: 'En Verona y Bérgamo', texto: 'A pie. Los dos centros tienen zona restringida con cámaras; si vas en coche, aparca fuera.' },
    { titulo: 'En Venecia', texto: 'A pie y en vaporetto. El mapa del móvil se pierde entre los callejones: sigue los carteles amarillos de Rialto, San Marco y Ferrovia.' },
  ],
  cuando: [
    { titulo: 'Primavera y otoño', texto: 'Lo más agradecido. En octubre y noviembre puede subir la marea en Venecia: el hotel te dice por dónde ir y las pasarelas funcionan.' },
    { titulo: 'Verano', texto: 'Ópera en Verona y calor húmedo en Venecia. Reserva con meses las noches de función.' },
    { titulo: 'Invierno', texto: 'Niebla, precios más bajos y poca gente, salvo en Carnaval. A Venecia le sienta bien.' },
  ],
  presupuesto: { nota: 'Precios de 2026 según las fuentes del final.', filas: [
    ['Doble en Bérgamo', '90–300 €'], ['Doble en Dorsoduro', '120–260 €'], ['Doble en Mestre', '80–190 €'], ['Ronda de cicchetti', '8–15 €'], ['Comer en una osteria de Verona', '15–35 €'], ['Vaporetto 48 h', '35 €'], ['Verona Card 24 h', '25 €'], ['Góndola privada', '80 € por barca, media hora'],
  ] },
  preparar: [
    { titulo: 'Documentos', texto: 'DNI en vigor y tarjeta sanitaria europea.' },
    { titulo: 'Tasas de alojamiento', texto: 'Cada ciudad cobra la suya, por persona y noche. No suele venir en el precio de la reserva.' },
    { titulo: 'Reservas', texto: 'La Arena en verano, la basílica de San Marcos y la cena con vistas en Verona. Lo demás se improvisa.' },
    { titulo: 'Qué meter', texto: 'Zapatos que ya hayas usado y, de octubre a marzo, algo impermeable en los pies.' },
  ],
  evitar: ['Sentarte a comer en San Marcos sin mirar el suplemento de la música.', 'Dar de comer a las palomas o sentarte en los escalones de la plaza. Hay multa.', 'Ver Venecia en una excursión de cinco horas en agosto.', 'Comprar «cristal de Murano» a precio de imán.', 'Conducir hasta el centro de Verona sin permiso para la zona restringida.'],
  dudas: [
    { pregunta: '¿Hay que pagar para entrar en Venecia?', respuesta: 'Solo en los días marcados. A diciembre de 2026 no se cobra, y para 2027 hay 72 días previstos entre el 26/03 y el 15/08. Quien duerme en el municipio no paga, aunque debe registrarse.' },
    { pregunta: '¿Dormir en Venecia o en Mestre?', respuesta: 'En Venecia si puedes, aunque sea una noche. Mestre cuesta menos y tiene tren constante, pero te pierdes la ciudad vacía.' },
    { pregunta: '¿Merece la pena Bérgamo?', respuesta: 'Sí, y más si aterrizas allí. Con una tarde y una mañana ves la ciudad alta sin prisas.' },
    { pregunta: '¿Cuánto tarda el tren de Verona a Venecia?', respuesta: 'Algo más de una hora en los rápidos y alrededor de hora y media en los regionales.' },
  ],
  fuentes: [
    { nombre: 'Visit Verona: casa de Julieta', url: 'https://www.visitverona.it/it/luoghi/casa-museo-di-giulietta', que: 'Precio, horario y entrada desde el 01/04/2026', fecha: 'Consultado el 02/01/2027', oficial: true },
    { nombre: 'Torre dei Lamberti', url: 'https://torredeilamberti.it/en/biglietteria', que: 'Precio y horario', fecha: 'Consultado el 02/01/2027', oficial: true },
    { nombre: 'Museo delle storie di Bergamo', url: 'https://www.museodellestorie.bergamo.it/en/luogo/campanone/', que: 'Precio y horario del Campanone', fecha: 'Consultado el 02/01/2027', oficial: true },
    { nombre: 'Visit Bergamo', url: 'https://visitbergamo.net/wp-content/uploads/2025/04/Musei-orari-APRILE-2025.pdf', que: 'Basílica, capilla Colleoni y San Vigilio', fecha: 'Abril de 2025', oficial: true },
    { nombre: 'Ministerio de Cultura de Italia', url: 'https://cultura.gov.it/luogo/anfiteatro-arena', que: 'Horarios de la Arena y de Castelvecchio', fecha: 'Ficha de 2022, consultada el 02/01/2027', oficial: true },
    { nombre: 'Contributo di Accesso, Ayuntamiento de Venecia', url: 'https://cda.ve.it', que: 'Tasa de acceso', fecha: 'Consultado el 25/12/2026', oficial: true },
    { nombre: 'Tour Leader Venice', url: 'https://www.tourleadervenice.com', que: 'Calendario de la tasa en 2027', fecha: '01/11/2026' },
    { nombre: '2viajeros', url: 'https://2viajeros.es', que: 'Hoteles y precios en Venecia y Mestre', fecha: '21/05/2026' },
    { nombre: 'Mochileando por el Mundo', url: 'https://www.mochileandoporelmundo.com/los-mejores-bacari-tapas-bar-venecia/', que: 'Ruta de bacari', fecha: '08/12/2025' },
    { nombre: 'Yondli', url: 'https://yondli.com/italy/verona/verona-local-food-guide', que: 'Dónde comer en Verona', fecha: '13/08/2026' },
    { nombre: 'Travel Lemming', url: 'https://travellemming.com/where-to-stay-in-verona/', que: 'Barrios para dormir en Verona', fecha: 'Sin fecha; consultado el 25/12/2026' },
    { nombre: 'Destination Well Known', url: 'https://destinationwellknown.com/where-to-stay-bergamo/', que: 'Zonas y precios en Bérgamo', fecha: '03/12/2026' },
    { nombre: 'OpenStreetMap', url: 'https://www.openstreetmap.org/copyright', que: 'El punto de cada sitio y los horarios de los restaurantes', fecha: 'Consultado el 02/01/2027' },
  ],
}, {
  titulo: 'Restaurantes en Bérgamo, Verona y Venecia',
  texto: 'Del casoncelli en una antigua cárcel a la ronda de bacari. Doce sitios, ciudad a ciudad.',
  nota: 'Los horarios son los que constan en OpenStreetMap y cambian con la temporada: confírmalos antes de ir.',
}, mesasItalia)
