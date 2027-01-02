import type { Detalle } from '../tipos'

/* Puntos de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. Horarios y precios, en `fuentes` de la ficha. */
export const sitiosMalaga: Record<string, Detalle> = {
  'Alcazaba': {
    en: [36.721008, -4.415918], precio: '7 €, o 10 € con Gibralfaro. Domingos desde las 14:00, gratis', horario: 'De abril a octubre, de 9:00 a 20:00. De noviembre a marzo, hasta las 18:00. Se entra hasta una hora antes', tiempo: '1 h y media',
    texto: 'La fortaleza de los gobernadores musulmanes, con murallas en zigzag, patios y agua.', mira: 'El teatro romano, abajo. Se ve gratis desde la calle.', llegar: 'Calle Alcazabilla, a cinco minutos de la Catedral.',
  },
  'Gibralfaro': {
    en: [36.72339, -4.41182], precio: '7 €, o 10 € con la Alcazaba. Domingos desde las 14:00, gratis', horario: 'El mismo que la Alcazaba', tiempo: '1 h',
    texto: 'El castillo de arriba. Sube en autobús o taxi y baja andando.', mira: 'El mirador del camino, sobre la plaza de toros y el puerto.', llegar: 'Autobús 35 desde el centro. Andando desde la Alcazaba es una cuesta seria.',
  },
  'Catedral': {
    en: [36.720178, -4.419405], precio: '10 €, con audioguía', horario: 'De lunes a viernes, de 10:30 a 18:30, y en verano hasta las 20:00. Sábados, hasta las 18:00. Domingos, de 14:00 a 18:00', tiempo: '1 h',
    texto: 'La llaman la Manquita porque le falta una torre. La visita a las cubiertas estaba suspendida por obras en el tejado en diciembre de 2026: pregunta si ha vuelto, porque es lo mejor.', llegar: 'Calle Molina Lario, en pleno centro.',
  },
  'Museo Picasso': {
    en: [36.72155, -4.418282], precio: '13 €. Domingos, gratis las dos últimas horas', horario: 'De noviembre a febrero, todos los días de 10:00 a 18:00', tiempo: '1 h y media',
    texto: 'El museo está en un palacio del siglo XVI. La Casa Natal, en la plaza de la Merced, es otra visita y cuesta 3 €.', mira: 'El sótano, con restos fenicios y romanos.', llegar: 'Calle San Agustín, 8, detrás de la Catedral.',
  },
  'Museo de Málaga': { en: [36.719972, -4.417157], precio: 'Gratis para la UE. Los demás, 1,50 €', horario: 'Lunes cerrado', tiempo: '2 h', texto: 'En el palacio de la Aduana. Es enorme y está medio vacío.', mira: 'La terraza, con vistas a la Alcazaba.', llegar: 'Plaza de la Aduana, al pie de la Alcazaba.' },
  'Centre Pompidou': { en: [36.719038, -4.413261], precio: '7 €, o 9 € con la temporal. Domingos desde las 16:00, gratis', horario: 'De 9:30 a 20:00. Martes cerrado', tiempo: '1 h y media', texto: 'El cubo de colores del puerto. Por fuera se ve gratis, y de noche se ilumina.', llegar: 'En el Muelle Uno, quince minutos andando desde la Catedral.' },
  'Murales del Soho': { en: [36.715818, -4.424286], precio: 'Gratis', tiempo: '1 h', texto: 'Los de Obey y D*Face ocupan fachadas enteras y se ven desde el río. El punto es la calle Casas de Campos, en medio del barrio: desde ahí, pasea.', llegar: 'Al otro lado de la Alameda Principal, entre el centro y el puerto.' },
  'Atarazanas': { en: [36.718408, -4.42406], precio: 'Entrar, gratis', horario: 'De lunes a sábado, de 8:00 a 15:00', tiempo: '45 min', texto: 'El mercado. Ve por la mañana y tómate algo en las barras de dentro.', mira: 'La puerta nazarí del siglo XIV y la vidriera del fondo.', llegar: 'Calle Atarazanas, 10, a dos minutos de la Alameda.' },
  'El paseo de los merenderos': { en: [36.720033, -4.368721], precio: 'Gratis', tiempo: '1 h andando', texto: 'Desde los Baños del Carmen hasta El Palo son unos tres kilómetros llanos junto al agua. Hazlo hacia el este, para llegar con hambre.', mira: 'Las barcas llenas de arena donde se asan los espetos.', llegar: 'Autobús 11 desde la Alameda. El punto es el paseo del Pedregal.' },
  'Peñón del Cuervo': { en: [36.71281, -4.335608], precio: 'Gratis', tiempo: 'Una mañana', texto: 'Una playa partida por una roca, pasado El Palo. Lleva agua: no hay servicios todo el año.', llegar: 'Autobús M160 o en bici por la costa.' },
  'Jardín de La Concepción': { en: [36.762462, -4.426552], precio: '5,20 €. Domingos por la tarde, gratis', horario: 'Gratis los domingos de 14:00 a 17:30, de octubre a marzo, y de 16:30 a 20:30, de abril a septiembre', tiempo: '2 h', texto: 'Una finca de 1855 convertida en selva: palmeras, cascadas y un mirador.', mira: 'La glicinia, que florece a finales de marzo.', llegar: 'Al norte de la ciudad, junto a la autovía. Lo más cómodo es coche o taxi.' },
  'La carretera de las ventas': { en: [36.780868, -4.435347], precio: 'Lo que comas', tiempo: 'Una comida larga', texto: 'La A-7000 sube entre curvas y pinos. Cada pocos kilómetros hay una casa con chimenea y coches de malagueños en la puerta. El punto es la Venta El Túnel, una de las primeras.', llegar: 'En coche. El que conduce no bebe.' },
  'Caminito del Rey': { en: [36.928802, -4.783916], precio: '10 €, o 18 € con guía. La lanzadera de vuelta, 2,50 €', horario: 'Lunes cerrado', tiempo: 'Medio día, con el viaje', texto: 'Una pasarela pegada a la pared de un desfiladero. Se anda en un solo sentido. No entran menores de 8 años. Reserva con semanas.', llegar: 'A unos 60 km de Málaga. En tren, hasta El Chorro; en coche, aparca y usa la lanzadera.' },
  'El Torcal de Antequera': { en: [36.962211, -4.546988], precio: 'Gratis', tiempo: '45 min la ruta verde, de 1,4 km', texto: 'Un laberinto de roca caliza que parece apilada a mano. Con niebla es fácil perderse: no salgas de las marcas.', llegar: 'En coche, a unos 50 km de Málaga y cerca de Antequera.' },
  'Ronda': { en: [36.740714, -5.165876], precio: 'Pasear, gratis', tiempo: 'Un día', texto: 'Un pueblo partido en dos por un tajo de unos cien metros, y un puente que lo cose.', mira: 'El camino de los molinos: la foto buena del puente es desde abajo.', llegar: 'En coche o autobús, a unos 100 km de Málaga. El punto es el Puente Nuevo.' },
}
