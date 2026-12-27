import type { Plan } from './tipos'

/*
 * Entradas, horarios y camas: los de la guía. Consultado además el 26/12/2026: aeropuerto, nordikcompany.com (C-1 1,80 €, taxi desde 18,24 €);
 * Room Mate Valeria, centraldereservas.com y hotelesenmalaga.net (162–190 €); autobús a Ronda, citorah.com (12,72 € por trayecto).
 */
export const malaga: Plan = {
  aeropuerto: { iata: 'AGP', nombre: 'Málaga' },
  aterriza: 0,
  noches: [1, 6],
  paradas: [{
    parada: 'soho-puerto', nombre: 'Málaga', zona: 'Málaga, España', noches: [1, 6], valor: [], gustos: { cultura: 1 }, dias: [],
    camas: { barato: { precio: 50 }, medio: { precio: 115 }, especial: { hotel: 'Room Mate Valeria', precio: 180 } },
  }],
  visitas: [
    { id: 'alcazaba', nombre: 'Alcazaba y Gibralfaro', plan: 'Alcazaba y castillo de Gibralfaro. Sube en autobús y baja andando.', entradas: 10, valor: 9, zona: 'centro', gratis: [0], gustos: { cultura: 1, naturaleza: 0.3 } },
    { id: 'picasso', nombre: 'Museo Picasso', plan: 'Museo Picasso y la plaza de la Merced. Los domingos es gratis en las dos últimas horas.', entradas: 13, valor: 7, zona: 'centro', gratis: [0], gustos: { cultura: 1 } },
    { id: 'catedral', nombre: 'Catedral', plan: 'Catedral y sus cubiertas, que se venden aparte.', entradas: 10, valor: 6, zona: 'centro', cierra: [0], gustos: { cultura: 1 } },
    { id: 'museo', nombre: 'Museo de Málaga', plan: 'Museo de Málaga, enorme y medio vacío, con terraza.', entradas: 0, valor: 5.5, zona: 'centro', cierra: [1], gustos: { cultura: 1 } },
    { id: 'tabernas', nombre: 'Tabernas del centro', plan: 'Paseo por el centro y cena de taberna en taberna.', entradas: 0, valor: 6, zona: 'centro', cuando: 'tarde', gustos: { cultura: 0.6 } },
    { id: 'atarazanas', nombre: 'Atarazanas y el Soho', plan: 'Mercado de Atarazanas y los murales del Soho.', entradas: 0, valor: 7, zona: 'soho', cuando: 'mañana', cierra: [0], gustos: { cultura: 0.8 } },
    { id: 'pompidou', nombre: 'Centre Pompidou y el puerto', plan: 'Centre Pompidou y paseo por el puerto.', entradas: 7, valor: 5.2, zona: 'soho', cierra: [2], gratis: [0], gustos: { cultura: 0.9 } },
    { id: 'palo', nombre: 'Pedregalejo y El Palo', plan: 'Paseo junto al mar desde los Baños del Carmen y espetos en El Palo.', entradas: 0, valor: 8, zona: 'este', gustos: { playa: 1 } },
    { id: 'penon-cuervo', nombre: 'Peñón del Cuervo', plan: 'Playa del Peñón del Cuervo, con agua y algo de comer en la mochila.', entradas: 0, valor: 5, zona: 'este', floja: { meses: [11, 12, 1, 2, 3], por: 0.4 }, gustos: { playa: 1, naturaleza: 0.6 } },
    { id: 'concepcion', nombre: 'Jardín de La Concepción', plan: 'Jardín histórico de La Concepción.', entradas: 5.2, valor: 5.2, zona: 'montes', cierra: [1], gratis: [0], gustos: { naturaleza: 1 } },
    { id: 'caminito', nombre: 'Caminito del Rey', plan: 'Caminito del Rey. Se va en tren hasta El Chorro, que se paga aparte. No entran menores de 8 años.', entradas: 12.5, valor: 15, zona: 'fuera', mitades: 2, cierra: [1], gustos: { naturaleza: 1 } },
    { id: 'ronda', nombre: 'Ronda', plan: 'Ronda en autobús, entre hora y media y dos horas. La foto buena es desde abajo, en el camino de los molinos.', entradas: 25.5, valor: 13, zona: 'fuera', mitades: 2, gustos: { cultura: 0.9, naturaleza: 0.6 } },
  ],
  saltos: {
    'avion>soho-puerto': { horas: 0.4, coche: 22, texto: 'Taxi del aeropuerto al centro.', publico: { horas: 0.3, precio: 1.8, texto: 'Cercanías C-1 del aeropuerto al centro, unos 12 minutos.' } },
    'soho-puerto>avion': { horas: 0.4, coche: 22, texto: 'Taxi al aeropuerto.', publico: { horas: 0.3, precio: 1.8, texto: 'Cercanías C-1 al aeropuerto, unos 12 minutos.' } },
  },
  alta: { meses: [6, 7, 8, 9], por: 1.7 },
  sinAvion: { titulo: 'En tren', texto: 'Llega a María Zambrano. Míralo en Renfe con tus fechas', url: 'https://www.renfe.com/es/es' },
  avisos: [
    { meses: [8], texto: 'La feria es en agosto: ambiente de sobra y camas caras.' },
    { meses: [3, 4], texto: 'En Semana Santa hay calles cortadas y los precios casi se doblan.' },
  ],
  comida: { barato: 20, medio: 35, especial: 55 },
  papeles: [
    { titulo: 'Reserva esto', texto: 'El Caminito del Rey, con semanas. El Picasso en fin de semana y las tabernas pequeñas, con unos días.' },
    { titulo: 'En la maleta', texto: 'Bañador casi siempre, chaqueta para el levante y zapato plano: el mármol resbala.' },
  ],
}
