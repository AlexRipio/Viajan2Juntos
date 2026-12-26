import type { Plan } from './tipos'

/*
 * Entradas, horarios y transporte: los de la guía. Consultado además el 26/12/2026:
 * camas y comida, elviajerofisgon.com (doble básica 50–70 €, de 2 y 3 estrellas 70–120 €, de 4 desde 140–180 €) y la guía (Hotel Forum);
 * tasa de alojamiento, losviajesdegulliver.es. La subida de primavera es una estimación nuestra.
 */
export const roma: Plan = {
  aeropuerto: { iata: 'FCO', nombre: 'Roma' },
  aterriza: 0,
  noches: [1, 6],
  paradas: [{
    parada: 'centro', nombre: 'Roma', zona: 'Roma, Italia', noches: [1, 6], valor: [], gustos: { cultura: 1 }, dias: [],
    camas: { barato: { precio: 60 }, medio: { hotel: 'Hotel Forum', precio: 118 }, especial: { precio: 180 } },
  }],
  visitas: [
    { id: 'coliseo', nombre: 'Coliseo, Foro y Palatino', plan: 'Coliseo, Foro y Palatino. La entrada va con nombre y sale 30 días antes, a las 9:00.', entradas: 18, valor: 10, zona: 'coliseo', cuando: 'mañana', gustos: { cultura: 1 } },
    { id: 'monti', nombre: 'Monti', plan: 'Monti sin mapa y un rato en la fuente de la Madonna dei Monti.', entradas: 0, valor: 4, zona: 'coliseo', cuando: 'tarde', gustos: { cultura: 0.6 } },
    { id: 'domus', nombre: 'Domus Aurea', plan: 'Domus Aurea, el palacio enterrado de Nerón. Con reserva.', entradas: 18, valor: 4.5, zona: 'coliseo', cierra: [1, 2, 3, 4], gustos: { cultura: 1 } },
    { id: 'panteon', nombre: 'Panteón y los Caravaggios', plan: 'Panteón y tres iglesias con cuadros de Caravaggio.', entradas: 7, valor: 8, zona: 'centro', gustos: { cultura: 1 } },
    { id: 'trevi', nombre: 'Navona y Trevi de noche', plan: 'Navona, cena por el centro y la Fontana di Trevi después de las 22:00.', entradas: 0, valor: 7.5, zona: 'centro', cuando: 'tarde', gustos: { cultura: 0.8 } },
    { id: 'capitolinos', nombre: 'Museos Capitolinos', plan: 'Museos Capitolinos: la loba, Constantino y el ventanal al Foro.', entradas: 15, valor: 5, zona: 'centro', gustos: { cultura: 1 } },
    { id: 'vaticano', nombre: 'Museos Vaticanos', plan: 'Museos Vaticanos, con hora reservada.', entradas: 20, valor: 8.5, zona: 'vaticano', cierra: [0], gustos: { cultura: 1 } },
    { id: 'san-pedro', nombre: 'San Pedro', plan: 'San Pedro antes de las 8:00, con hombros y rodillas cubiertos.', entradas: 0, valor: 8, zona: 'vaticano', cuando: 'mañana', gustos: { cultura: 1 } },
    { id: 'sant-angelo', nombre: 'Castel Sant’Angelo', plan: 'Castel Sant’Angelo a la hora de la puesta.', entradas: 16, valor: 5.5, zona: 'vaticano', cuando: 'tarde', gustos: { cultura: 0.9 } },
    { id: 'trastevere', nombre: 'El Gueto y Trastevere', plan: 'El Gueto, la isla Tiberina y cena en Trastevere.', entradas: 0, valor: 7.8, zona: 'rio', cuando: 'tarde', gustos: { cultura: 0.8 } },
    { id: 'testaccio', nombre: 'Testaccio y el Aventino', plan: 'Mercado de Testaccio con hambre, la cerradura del Aventino y el jardín de los naranjos.', entradas: 0, valor: 6.2, zona: 'rio', cuando: 'mañana', cierra: [0], gustos: { cultura: 0.6, naturaleza: 0.3 } },
    { id: 'borghese', nombre: 'Galería Borghese', plan: 'Galería Borghese, en turno de dos horas y con reserva.', entradas: 18, valor: 6.5, zona: 'borghese', cierra: [1], gustos: { cultura: 1 } },
    { id: 'pincio', nombre: 'Villa Borghese y el Pincio', plan: 'Paseo por Villa Borghese y atardecer en la terraza del Pincio.', entradas: 0, valor: 5, zona: 'borghese', cuando: 'tarde', gustos: { naturaleza: 1 } },
  ],
  saltos: {
    'avion>centro': { horas: 0.8, coche: 55, texto: 'De Fiumicino al centro en taxi, con tarifa fija.', publico: { horas: 0.8, precio: 8, texto: 'De Fiumicino en el tren FL1, 8 €. El Leonardo Express cuesta 14 € y tarda 32 minutos.' } },
    'centro>avion': { horas: 0.8, coche: 55, texto: 'Taxi a Fiumicino, con tarifa fija.', publico: { horas: 0.8, precio: 8, texto: 'Tren FL1 a Fiumicino, 8 €.' } },
  },
  porDia: { publico: 5, coche: 15 },
  alta: { meses: [4, 5, 6, 7], por: 1.3 },
  avisos: [
    { meses: [6, 7, 8], texto: 'Calor duro. Deja las ruinas para primera hora y las iglesias para el mediodía. A mediados de agosto cierran muchos restaurantes de barrio.' },
    { meses: [3, 4], texto: 'Si coincides con Semana Santa, reserva todo con mucha antelación.' },
  ],
  comida: { barato: 15, medio: 35, especial: 55 },
  papeles: [
    { titulo: 'El DNI', texto: 'En vigor, y encima el día del Coliseo: la entrada es nominal.' },
    { titulo: 'La tasa de alojamiento', texto: 'Se paga en el hotel, por persona y noche, y no está en las cuentas. Ronda los 3,50 € en un hostel y los 7,50 € en un cuatro estrellas.' },
    { titulo: 'La tarjeta sanitaria europea', texto: 'Sirve en la sanidad pública. No cubre la repatriación.' },
  ],
}
