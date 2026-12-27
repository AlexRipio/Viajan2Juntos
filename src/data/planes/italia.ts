import type { Plan } from './tipos'

/*
 * Entradas y camas: las de la guía. Consultado además el 26/12/2026: tren Bérgamo–Verona, omio.es (1 h 41 min de media, desde 11 € ese día);
 * Verona–Venecia, conociendoitalia.com (regional desde 9 €, 1 h 30 min–2 h); camas de Verona, conociendoitalia.com (Veronetta 70–130 €, centro 60–250 €).
 */
const salto = (horas: number, precio: number, texto: string) => ({ horas, coche: 0, tren: precio, texto, publico: { horas, precio, texto } })

export const italia: Plan = {
  aeropuerto: { iata: 'BGY', nombre: 'Bérgamo' },
  vuelve: { iata: 'VCE', nombre: 'Venecia' },
  aterriza: 0,
  noches: [2, 9],
  paradas: [
    {
      parada: 'bergamo', nombre: 'Bérgamo', zona: 'Bérgamo, Italia', noches: [1, 2], valor: [6.5, 9], gustos: { cultura: 1 },
      dias: [['Ciudad alta: Piazza Vecchia, Santa Maria Maggiore y las cien campanadas de las 22:00.', 7], ['Las murallas y el segundo funicular, a San Vigilio.', 3.4]],
      camas: { barato: { precio: 95 }, medio: { precio: 135 }, especial: { precio: 215 } },
    },
    {
      parada: 'verona', nombre: 'Verona', zona: 'Verona, Italia', noches: [1, 3], valor: [8.5, 12, 13.5], gustos: { cultura: 1 },
      dias: [['Piazza delle Erbe y atardecer en el Castel San Pietro.', 0], ['La Arena, el puente de Castelvecchio y la torre dei Lamberti.', 19], ['San Zeno por la mañana y vinos por la tarde.', 0]],
      camas: { barato: { precio: 75 }, medio: { precio: 120 }, especial: { precio: 220 } },
    },
    {
      parada: 'venecia', nombre: 'Venecia', zona: 'Venecia, Italia', noches: [1, 4], valor: [8, 14, 17.5, 19], gustos: { cultura: 1 },
      dias: [['Cannaregio y ronda de cicchetti para cenar.', 12], ['Rialto temprano, Dorsoduro y Castello.', 0], ['Torcello, Burano y Murano, empezando por la más lejana. Con abono de vaporetto de 48 h.', 35], ['San Marcos a las 7:00 y San Giorgio Maggiore enfrente.', 0]],
      camas: { barato: { hotel: 'Hotel Bologna o Leonardo', precio: 90, busca: 'Mestre, Venecia, Italia' }, medio: { hotel: 'Hotel Pausania', precio: 180 }, especial: { hotel: 'Hotel L’Orologio', precio: 260 } },
    },
  ],
  saltos: {
    'avion>bergamo': salto(0.5, 3, 'Autobús del aeropuerto de Bérgamo a la ciudad: está al lado.'),
    'avion>verona': salto(2.7, 14, 'Autobús a la estación de Bérgamo y tren a Verona, con un transbordo.'),
    'avion>venecia': salto(4.5, 24, 'Autobús a la estación de Bérgamo y tren a Venecia, con transbordo.'),
    'bergamo>verona': salto(2, 11, 'Tren a Verona, algo más de hora y media con un transbordo.'),
    'bergamo>venecia': salto(3.8, 21, 'Tren a Venecia, con transbordo en Brescia o Milán.'),
    'verona>venecia': salto(1.8, 9, 'Tren regional a Venecia, de 1 h 30 min a 2 h. Baja en Santa Lucia.'),
    'bergamo>avion': salto(4.8, 31, 'Tren a Venecia, con transbordo, y autobús al aeropuerto Marco Polo. Sal con mucho margen.'),
    'verona>avion': salto(2.8, 19, 'Tren a Mestre y autobús al aeropuerto Marco Polo. Sal con margen.'),
    'venecia>avion': salto(0.8, 10, 'Autobús al aeropuerto Marco Polo, 8–10 €, o barco Alilaguna, 9–15 €.'),
  },
  medios: { publico: 'en tren', coche: 'en tren' },
  porDia: { publico: 3, coche: 0 },
  avisos: [
    { meses: [6, 7, 8], texto: 'Hay ópera en la Arena de Verona. Las noches de función, reserva con meses.' },
    { meses: [10, 11], texto: 'En Venecia puede subir la marea. Tu hotel te dice por dónde ir y las pasarelas funcionan.' },
  ],
  comida: { barato: 22, medio: 40, especial: 60 },
  papeles: [
    { titulo: 'El DNI', texto: 'En vigor, y la tarjeta sanitaria europea.' },
    { titulo: 'La tasa de alojamiento', texto: 'Cada ciudad cobra la suya, por persona y noche. No está en las cuentas.' },
  ],
}
