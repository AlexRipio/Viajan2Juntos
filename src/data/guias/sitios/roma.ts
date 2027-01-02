import type { Detalle } from '../tipos'

/* Puntos de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. Horarios y precios, en `fuentes` de la ficha. */
export const sitiosRoma: Record<string, Detalle> = {
  'Coliseo, Foro y Palatino': {
    en: [41.890257, 12.492384], precio: '18 €, los tres juntos', tiempo: 'Media jornada',
    horario: 'De 8:30 a 16:30 en invierno y a 19:15 de finales de marzo a agosto. Se entra hasta una hora antes',
    texto: 'La entrada va con nombre: lleva el DNI. Sale a la venta 30 días antes, a las 9:00, en la web oficial. Ponte una alarma, porque las primeras horas vuelan. El primer domingo de mes es gratis.',
    mira: 'La vista del Foro desde lo alto del Palatino, con el Coliseo al fondo.', llegar: 'Metro B, parada Colosseo. Sales justo enfrente.',
  },
  'Domus Aurea': {
    en: [41.891262, 12.495111], precio: '18 €, con reserva', horario: 'Viernes, sábado y domingo, de 9:00 a 16:30. El primer domingo de mes cierra', tiempo: 'Algo más de 1 h',
    texto: 'El palacio de Nerón, enterrado bajo un parque. Se baja con casco y hace fresco incluso en julio: lleva una chaqueta fina.', llegar: 'En el parque de Colle Oppio, a cinco minutos andando del Coliseo.',
  },
  'Monti sin mapa': {
    en: [41.894897, 12.490882], precio: 'Gratis', tiempo: 'Una tarde tranquila', mira: 'Via dei Serpenti, con el Coliseo al final de la calle.',
    texto: 'El barrio de calles en cuesta que hay detrás del Foro. Pasea por Via dei Serpenti y Via del Boschetto. Al atardecer, la gente compra algo de beber y se sienta en la fuente de la plaza, que es la del punto.', llegar: 'Metro B, parada Cavour.',
  },
  'Panteón': {
    en: [41.898616, 12.476833], precio: '7 €', horario: 'Todos los días de 9:00 a 19:00, y se entra hasta las 18:30. Cierra el 25/12 y el 01/01', tiempo: 'De 30 a 45 min',
    texto: 'Casi dos mil años en pie, y la cúpula sigue sin armadura. Si llueve, entra: el agua cae por el agujero del techo.', mira: 'Los desagües del suelo, que siguen siendo los romanos.', llegar: 'No hay metro al lado. Desde Piazza Navona son cinco minutos a pie.',
  },
  'Fontana di Trevi': {
    en: [41.900977, 12.483284], precio: 'La plaza, gratis. Bajar al borde del agua, 2 €', horario: 'Se cobra de 9:00 a 22:00', tiempo: '20 min',
    texto: 'En la taquilla solo cogen tarjeta y los menores de 5 años no pagan. A partir de las 22:00 no se cobra y ya se cabe.', llegar: 'Metro A, parada Barberini, y unos diez minutos andando.',
  },
  'Tres iglesias con cuadros de museo': {
    en: [41.899587, 12.474542], precio: 'Gratis', tiempo: '1 h larga las tres',
    texto: 'El punto es San Luigi dei Francesi, que tiene tres Caravaggios. Sant’Agostino, a dos calles, tiene otro. Santa Maria del Popolo, junto a la plaza del mismo nombre, dos más. Cierran a mediodía.', mira: 'La vocación de San Mateo, en San Luigi. Lleva monedas para encender la luz.', llegar: 'San Luigi está entre el Panteón y Piazza Navona.',
  },
  'Museos Capitolinos': {
    en: [41.892941, 12.482836], precio: '13 €, o más si hay exposición temporal', horario: 'Todos los días de 9:30 a 19:30, y se entra hasta una hora antes. Cierra el 01/05 y el 25/12', tiempo: '2 h',
    texto: 'La loba, la mano gigante de Constantino y una colina que diseñó Miguel Ángel.', mira: 'La galería subterránea que une los dos palacios, con un ventanal al Foro.', llegar: 'Piazza del Campidoglio, subiendo la escalinata desde Piazza Venezia.',
  },
  'Museos Vaticanos': {
    en: [41.906243, 12.452742], precio: '20 €, o 10 € la reducida, más el recargo por reservar hora', horario: 'De lunes a sábado, de 8:00 a 20:00, y se entra hasta las 18:00. El último domingo de mes, gratis, de 9:00 a 14:00', tiempo: '3 h',
    texto: 'Kilómetros de salas que acaban en la Capilla Sixtina. El domingo gratis trae colas largas: si puedes, paga otro día y entra a primera hora.', mira: 'La galería de los mapas, camino de la Sixtina.', llegar: 'Metro A, parada Ottaviano. La entrada está en Viale Vaticano, a diez o quince minutos de la basílica.',
  },
  'Basílica y cúpula': {
    en: [41.902156, 12.45371], precio: 'La basílica, gratis. La cúpula se paga aparte', tiempo: '1 h, y otra si subes',
    texto: 'La cola es la del control de seguridad. A la cúpula se sube por 551 escalones, los últimos inclinados y estrechos. Hombros y rodillas cubiertos, también ellos.', mira: 'La Piedad de Miguel Ángel, nada más entrar a la derecha.', llegar: 'Metro A, parada Ottaviano, y diez minutos andando.',
  },
  'Castel Sant’Angelo': {
    en: [41.903117, 12.466342], precio: '18 €', horario: 'De martes a domingo, de 9:00 a 19:30, y se entra hasta las 18:30. Lunes cerrado', tiempo: '1 h y media',
    texto: 'Tumba de un emperador, fortaleza de papas y cárcel. Desde la terraza, San Pedro queda justo enfrente a la hora de la puesta.', mira: 'El puente de los ángeles, antes de entrar.', llegar: 'A diez minutos andando de la plaza de San Pedro, junto al río.',
  },
  'Santa Maria in Trastevere': {
    en: [41.889422, 12.469501], precio: 'Gratis', tiempo: '30 min', texto: 'Una de las iglesias más antiguas de Roma. Después, siéntate un rato en la fuente de la plaza, que es donde pasa todo.', mira: 'Los mosaicos dorados del siglo XII, al fondo.', llegar: 'Tranvía 8 desde Piazza Venezia, parada Belli, o andando por Ponte Sisto.',
  },
  'Gianicolo': {
    en: [41.891421, 12.460778], precio: 'Gratis', tiempo: '1 h, con la subida', texto: 'La colina de detrás de Trastevere. Cuesta un cuarto de hora de subida y enseña toda la ciudad.', mira: 'El cañonazo de las 12:00, todos los días.', llegar: 'A pie desde Trastevere, cuesta arriba. El punto es la plaza de Garibaldi.',
  },
  'El Gueto': {
    en: [41.89252, 12.47857], precio: 'Gratis', tiempo: '1 h', texto: 'Al otro lado del río: un pórtico romano en mitad de la calle, pastelerías sin cartel y alcachofas fritas en todas las cartas.', mira: 'La fuente de las tortugas, en Piazza Mattei.', llegar: 'Desde Trastevere, cruzando la isla Tiberina. El punto es el Pórtico de Octavia.',
  },
  'Mercado de Testaccio': {
    en: [41.877601, 12.473579], precio: 'Entrar, gratis', tiempo: '1 h, comiendo', texto: 'Puestos de fruta y puestos que cocinan. Ve a mediodía, entre semana, con hambre y sin plan.', llegar: 'Metro B, parada Piramide, y unos diez minutos andando.',
  },
  'La cerradura del Aventino': {
    en: [41.882849, 12.47855], precio: 'Gratis', tiempo: '10 min, más la cola', texto: 'En la plaza de los Caballeros de Malta, pega el ojo a la cerradura del portón.', mira: 'La cúpula de San Pedro, al final de un túnel de seto.', llegar: 'Cuesta arriba desde Circo Massimo, metro B, unos quince minutos.',
  },
  'Jardín de los naranjos': { en: [41.884925, 12.480451], precio: 'Gratis', tiempo: '30 min', texto: 'Un jardín con mirador sobre el río. Atardecer con músicos y poca gente.', llegar: 'A dos minutos de la cerradura del Aventino.' },
  'Cementerio no católico': { en: [41.876018, 12.479279], precio: 'Se pide un donativo', tiempo: '45 min', texto: 'Gatos, cipreses y una pirámide romana al fondo.', mira: 'La tumba del poeta Keats, que no lleva su nombre.', llegar: 'Metro B, parada Piramide. Está detrás de la pirámide.' },
  'Galería Borghese': {
    en: [41.914113, 12.492105], precio: '16 €, más 2 € de reserva', horario: 'De martes a domingo, en turnos de dos horas', tiempo: '2 h, las del turno',
    texto: 'No se vende en puerta. Las entradas se liberan por tandas, algunas unos diez días antes. Míralo aunque ponga agotado.', mira: 'Apolo y Dafne, de Bernini: los dedos se le están volviendo hojas.', llegar: 'Dentro del parque, en la parte de Via Pinciana. No hay metro cerca: autobús o un paseo.',
  },
  'Terraza del Pincio': { en: [41.91119, 12.478441], precio: 'Gratis', tiempo: '30 min', texto: 'El balcón sobre la Piazza del Popolo, mirando al oeste. Es sitio de atardecer.', llegar: 'Metro A, parada Flaminio, y la rampa desde la plaza.' },
  'Plaza de España': { en: [41.905639, 12.482358], precio: 'Gratis', tiempo: '20 min', texto: 'La escalinata es para mirarla y subirla: sentarse está multado. A primera hora de la mañana está vacía.', llegar: 'Metro A, parada Spagna.' },
}
