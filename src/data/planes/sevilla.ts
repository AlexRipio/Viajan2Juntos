import type { Plan } from './tipos'

/*
 * Entradas y horarios: los de la guía. Consultado además el 26/12/2026: aeropuerto, brujulaviajera.com (línea EA 6 €, taxi 24,98–27,84 €);
 * camas, ohotel.es (dobles desde 70 y 112 $) y KAYAK (Las Casas de la Judería, 205–217 $ de media y 326 $ en abril).
 */
export const sevilla: Plan = {
  aeropuerto: { iata: 'SVQ', nombre: 'Sevilla' },
  aterriza: 0,
  noches: [1, 5],
  paradas: [{
    parada: 'alcazar-santa-cruz', nombre: 'Sevilla', zona: 'Sevilla, España', noches: [1, 5], valor: [], gustos: { cultura: 1 }, dias: [],
    camas: { barato: { precio: 65 }, medio: { precio: 110 }, especial: { hotel: 'Las Casas de la Judería', precio: 190 } },
  }],
  visitas: [
    { id: 'alcazar', nombre: 'Real Alcázar', plan: 'Real Alcázar en el primer turno, directo a los jardines.', entradas: 15.5, valor: 10, zona: 'catedral', cuando: 'mañana', gustos: { cultura: 1, naturaleza: 0.3 } },
    { id: 'catedral', nombre: 'Catedral y Giralda', plan: 'Catedral y Giralda. Arriba se sube por rampas.', entradas: 13, valor: 8.5, zona: 'catedral', cuando: 'tarde', gustos: { cultura: 1 } },
    { id: 'santa-cruz', nombre: 'Santa Cruz y tapas', plan: 'Barrio de Santa Cruz y tapas por el Arenal.', entradas: 0, valor: 6, zona: 'catedral', cuando: 'tarde', gustos: { cultura: 0.7 } },
    { id: 'triana', nombre: 'Triana', plan: 'Triana: mercado, castillo de San Jorge y hornos de cerámica.', entradas: 2.1, valor: 7.5, zona: 'triana', cuando: 'mañana', cierra: [0], gustos: { cultura: 0.8 } },
    { id: 'betis', nombre: 'Atardecer en la calle Betis', plan: 'Corrales de vecinos y atardecer en la calle Betis.', entradas: 0, valor: 5, zona: 'triana', cuando: 'tarde', gustos: { cultura: 0.5, naturaleza: 0.3 } },
    { id: 'plaza-espana', nombre: 'Plaza de España y María Luisa', plan: 'Plaza de España a primera hora y el parque de María Luisa a la sombra.', entradas: 0, valor: 8, zona: 'parque', cuando: 'mañana', gustos: { naturaleza: 0.7, cultura: 0.7 } },
    { id: 'duenas', nombre: 'Palacio de las Dueñas', plan: 'Palacio de las Dueñas, la casa donde nació Antonio Machado.', entradas: 12, valor: 5.8, zona: 'alameda', gustos: { cultura: 1 } },
    { id: 'pilatos', nombre: 'Casa de Pilatos', plan: 'Casa de Pilatos y sus azulejos.', entradas: 12, valor: 5.5, zona: 'alameda', gustos: { cultura: 1 } },
    { id: 'alameda', nombre: 'Calle Feria y la Alameda', plan: 'Calle Feria, dulces de convento y noche en la Alameda.', entradas: 0, valor: 5.8, zona: 'alameda', cuando: 'tarde', gustos: { cultura: 0.6 } },
    { id: 'jueves', nombre: 'Mercadillo del Jueves', plan: 'El Jueves, el mercadillo de la calle Feria. Solo hay una mañana a la semana y te coincide.', entradas: 0, valor: 6.5, zona: 'alameda', cuando: 'mañana', cierra: [0, 1, 2, 3, 5, 6], gustos: { cultura: 0.8 } },
    { id: 'bellas-artes', nombre: 'Museo de Bellas Artes', plan: 'Museo de Bellas Artes: Murillo y Zurbarán en un convento.', entradas: 0, valor: 5, zona: 'centro', cierra: [1], gustos: { cultura: 1 } },
    { id: 'setas', nombre: 'Las Setas', plan: 'Las Setas de noche. Caras para lo que son.', entradas: 15, valor: 3.5, zona: 'centro', cuando: 'tarde', gustos: { cultura: 0.4 } },
    { id: 'italica', nombre: 'Itálica', plan: 'Itálica, el anfiteatro romano, a unos 20 minutos en autobús. Mira el precio y el horario antes de ir.', entradas: 0, valor: 5.2, zona: 'italica', cuando: 'mañana', cierra: [1], gustos: { cultura: 1 } },
  ],
  saltos: {
    'avion>alcazar-santa-cruz': { horas: 0.5, coche: 28, texto: 'Taxi del aeropuerto al centro, con tarifa única.', publico: { horas: 0.7, precio: 6, texto: 'Autobús EA del aeropuerto al centro, unos 40 minutos.' } },
    'alcazar-santa-cruz>avion': { horas: 0.5, coche: 28, texto: 'Taxi al aeropuerto, con tarifa única.', publico: { horas: 0.7, precio: 6, texto: 'Autobús EA al aeropuerto, unos 40 minutos.' } },
  },
  alta: { meses: [3, 4, 5, 10], por: 1.5 },
  sinAvion: { titulo: 'En tren', texto: 'Llega a Santa Justa. Míralo en Renfe con tus fechas', url: 'https://www.renfe.com/es/es' },
  avisos: [
    { meses: [6, 7, 8, 9], texto: 'Muchos días pasan de 40 °C. Madruga, duerme la siesta y cena a las 22:30.' },
    { meses: [3, 4, 5], texto: 'En Semana Santa y Feria los hoteles triplican el precio y se llenan con meses. Mira si te coinciden.' },
  ],
  comida: { barato: 20, medio: 35, especial: 55 },
  papeles: [
    { titulo: 'Reserva esto', texto: 'El Alcázar, con semanas en primavera y solo en su web oficial. El tablao y los baños, con unos días.' },
    { titulo: 'Aire acondicionado', texto: 'De mayo a octubre, busca opiniones recientes que hablen de él.' },
  ],
}
