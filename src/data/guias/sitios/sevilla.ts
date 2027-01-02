import type { Detalle } from '../tipos'

/* Puntos de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. Horarios y precios, en `fuentes` de la ficha. */
export const sitiosSevilla: Record<string, Detalle> = {
  'Real Alcázar': {
    en: [37.38321, -5.990183], precio: '15,50 €, o 8 € la reducida. El Cuarto Real Alto, 5,50 € más', horario: 'De octubre a marzo, de 9:30 a 17:00. De abril a septiembre, hasta las 19:00', tiempo: 'De 2 a 3 h',
    texto: 'Un palacio que sigue en uso, hecho a trozos por reyes de varias épocas. Compra solo en la web oficial y ve al primer turno, directo a los jardines.', mira: 'El patio de las Doncellas y los baños de doña María de Padilla.', llegar: 'Tranvía T1, parada Archivo de Indias.',
  },
  'Catedral y Giralda': {
    en: [37.385915, -5.99314], precio: '13 € por internet, 14 € en taquilla. Incluye El Salvador', horario: 'De lunes a sábado, de 10:45 a 18:00. Domingos, de 14:30 a 19:00. La taquilla cierra una hora antes', tiempo: '1 h y cuarto',
    texto: 'A la Giralda se sube por rampas, no por escaleras: el almuédano lo hacía a caballo.', mira: 'El patio de los Naranjos, lo que queda de la mezquita.', llegar: 'Con entrada de internet, por la puerta del Lagarto. Sin ella, por la del Príncipe. Tranvía T1, Archivo de Indias.',
  },
  'El Salvador': {
    en: [37.390067, -5.992686], precio: '7 € por internet, 8 € en taquilla. Con la entrada de la Catedral, incluido', horario: 'De lunes a jueves, de 10:15 a 18:00. Viernes y sábado, hasta las 17:00. Domingo, de 14:30 a 19:30', tiempo: '45 min',
    texto: 'La segunda iglesia de la ciudad, con mucha menos cola.', mira: 'El retablo mayor, que sube hasta el techo.', llegar: 'Diez minutos andando desde la Catedral. La plaza de delante se llena de gente con caña.',
  },
  'Archivo de Indias': {
    en: [37.384712, -5.993042], precio: 'Gratis', horario: 'De martes a sábado, de 9:30 a 17:00. Domingos y festivos, de 10:00 a 14:00. Lunes cerrado', tiempo: '30 min',
    texto: 'Los papeles de cuatro siglos de América, en un edificio con aire fresco.', llegar: 'Entre la Catedral y el Alcázar.',
  },
  'Mercado y castillo de San Jorge': {
    en: [37.385749, -6.00355], precio: 'Gratis', horario: 'El mercado, de lunes a sábado, hasta las 15:00', tiempo: '45 min',
    texto: 'Puestos de toda la vida y barras para tomar algo de pie. Debajo están las ruinas de la sede de la Inquisición: el Ayuntamiento las daba por cerradas por obras en su último folleto, de junio de 2025. Pregunta antes de contar con ellas.', llegar: 'Nada más cruzar el puente de Triana, a la derecha.',
  },
  'Los corrales de vecinos': { en: [37.387501, -6.005868], precio: 'Gratis', tiempo: '30 min', texto: 'En la calle Castilla y alrededores quedan patios con macetas donde vivían varias familias. Muchos siguen habitados: se mira desde la puerta y se saluda.', llegar: 'La calle Castilla sale al lado del mercado.' },
  'Centro de la cerámica': { en: [37.385547, -6.004646], precio: '2,10 €', tiempo: '45 min', texto: 'Los hornos antiguos donde se cocían los azulejos del barrio. Entre las 14:00 y las 17:00 cierran muchos de los talleres de alrededor.', llegar: 'Cinco minutos andando desde el puente de Triana.' },
  'Palacio de las Dueñas': {
    en: [37.395381, -5.989412], precio: '12 €', horario: 'De octubre a marzo, de 10:00 a 18:00. De abril a septiembre, hasta las 20:00. Se entra hasta 45 minutos antes', tiempo: '1 h',
    texto: 'La casa sevillana de los Alba. Aquí nació Antonio Machado.', mira: 'El patio del limonero, que es el de sus versos.', llegar: 'Unos diez minutos andando desde las Setas.',
  },
  'Casa de Pilatos': {
    en: [37.390239, -5.987249], precio: '12 € la planta baja, algo más la completa', horario: 'De 9:00 a 18:00. Los lunes, hasta las 14:00', tiempo: '1 h',
    texto: 'Mitad mudéjar y mitad italiana, con mucha menos gente que el Alcázar.', mira: 'Los azulejos del patio: hay unos 150 dibujos distintos.', llegar: 'Diez minutos andando desde la Catedral, por el barrio de la Alfalfa.',
  },
  'Las Setas': {
    en: [37.393119, -5.991853], precio: '15 o 16 € por subir, según la fuente. La plaza, gratis', horario: 'De 9:30 a 00:30', tiempo: '1 h',
    texto: 'Una pasarela ondulada por encima de los tejados. Cara para lo que es; de noche gana, con las luces.', llegar: 'Plaza de la Encarnación, diez minutos andando desde la Catedral.',
  },
  'El Jueves, en la calle Feria': { en: [37.397281, -5.99132], precio: 'Gratis', horario: 'Jueves por la mañana', tiempo: '1 h', texto: 'Un mercadillo con siglos a la espalda: libros, hierros, fotos de desconocidos. Al lado está el mercado de abastos de Feria.', llegar: 'Calle Feria, cinco minutos desde la Alameda.' },
  'La plaza': { en: [37.376974, -5.986939], precio: 'Gratis. La barca, unos 6 € la media hora', tiempo: '1 h', texto: 'A las 8:00 la tienes casi para ti.', mira: 'Los bancos de azulejo, uno por provincia. Busca la tuya.', llegar: 'Tranvía T1 o metro, parada Prado de San Sebastián, y cinco minutos andando.', mapa: 'Plaza de España, Sevilla' },
  'El parque': { en: [37.374771, -5.988794], precio: 'Gratis', tiempo: '1 h, más si hace calor', texto: 'El mejor sitio de la ciudad entre las 14:00 y las 17:00, a la sombra.', mira: 'La glorieta de Bécquer y la isleta de los Patos.', llegar: 'Pegado a la Plaza de España.', mapa: 'Parque de María Luisa, Sevilla' },
  'Museo de Bellas Artes': {
    en: [37.392416, -6.000013], precio: 'Gratis para la UE. Los demás, 1,50 €', horario: 'De martes a sábado, de 9:00 a 21:00. Domingos y festivos, hasta las 15:00. Lunes cerrado', tiempo: '1 h y media',
    texto: 'Un convento lleno de cuadros, al otro lado del centro. En agosto cierra todos los días a las 15:00.', mira: 'La sala de Murillo, en la antigua iglesia.', llegar: 'Plaza del Museo, quince minutos andando desde la Catedral.',
  },
}
