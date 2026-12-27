import type { Plan } from './tipos'

/*
 * Precios y tiempos que no están en la guía, consultados el 26/12/2026 (1 € ≈ 355 rupias, 1 $ ≈ 0,93 €):
 * - Coche: Rome2Rio (Kandy–Mirissa, Trincomalee–Kandy), srilankatravel.ai (Kandy–Sigiriya, Nuwara Eliya y Ella, Galle–Mirissa),
 *   ceylonconnects.com (aeropuerto–Sigiriya, Galle–aeropuerto) y Lakpura (tiempos hasta Galle y el aeropuerto).
 *   Desde Sigiriya sin pasar por Kandy: taxigo.lk (Nuwara Eliya, Ella y aeropuerto) y ceylonexplora.com (Mirissa, y 0,50 $ por km para
 *   Nuwara Eliya–costa y Trincomalee–Ella); tiempos de gotourride.com, daytrip.com y slride.com. Trincomalee–aeropuerto: Rome2Rio y colomboairporttransfers.com.
 *   Donde nadie da precio, 50 € por trayecto, que es el día de coche con conductor de la guía.
 * - Autobús: tarifas oficiales del 06/07/2026 citadas por reservations.lk e induwara.lk (Colombo–Galle 496 rupias, Kandy–Trincomalee 775,
 *   Matara–Badulla 989) y tiempos de yalu.travel. Se redondea hacia arriba y se cuentan los transbordos.
 * - Donde el texto no da horas de autobús, el cálculo usa las del coche más un 40 %: es una estimación nuestra y así se dice en la web.
 */
export const sriLanka: Plan = {
  aeropuerto: { iata: 'CMB', nombre: 'Colombo' },
  aterriza: 1,
  noches: [4, 21],
  paradas: [
    {
      parada: 'sigiriya', nombre: 'Sigiriya', zona: 'Sigiriya, Sri Lanka', noches: [2, 4], valor: [10, 13, 15], gustos: { cultura: 1, naturaleza: 0.4 },
      dias: [
        ['Siesta, paseo corto y cena en la pensión.', 0],
        ['Pidurangala al amanecer y cuevas de Dambulla por la tarde.', 11],
        ['Sigiriya a la apertura y tarde de piscina.', 33],
        ['Polonnaruwa en bici, ida y vuelta en el día.', 28],
      ],
      camas: { barato: { hotel: 'Galaxy View Homestay', precio: 21 }, medio: { hotel: 'The Hideout Sigiriya', precio: 82 }, especial: { hotel: 'Water Garden Sigiriya', precio: 140 } },
    },
    {
      parada: 'este', nombre: 'Nilaveli', zona: 'Nilaveli, Sri Lanka', noches: [2, 8], valor: [9, 12, 14, 15.5, 16.5, 17, 17.3], gustos: { playa: 1, naturaleza: 0.3 },
      fuera: { meses: [10, 11, 12, 1, 2, 3, 4], porque: 'La costa este se disfruta de mayo a septiembre.' },
      dias: [['Playa y cena junto al mar.', 0], ['Barco a Pigeon Island a las 8:00, antes de los grupos.', 17], ['Día libre, sin plan.', 0]],
      camas: { barato: { hotel: 'Suman Beach Rooms', precio: 28 }, medio: { hotel: 'Yaalu Maalu Chill', precio: 47 }, especial: { precio: 93 } },
    },
    {
      parada: 'kandy', nombre: 'Kandy', zona: 'Kandy, Sri Lanka', noches: [1, 2], valor: [4.5, 7], gustos: { cultura: 1 },
      dias: [['Mercado y ceremonia de las 18:30 en el Templo del Diente.', 7], ['Jardín de Peradeniya por la mañana y curris por la tarde.', 10]],
      camas: { barato: { hotel: 'Kandy Krush Hostel', precio: 21 }, medio: { hotel: 'The Trees', precio: 82 }, especial: { hotel: 'W15 Hanthana', precio: 100 } },
    },
    {
      parada: 'nuwara-eliya', nombre: 'Nuwara Eliya', zona: 'Nuwara Eliya, Sri Lanka', noches: [1, 2], valor: [4.5, 7.5], gustos: { naturaleza: 1 },
      dias: [['Una fábrica de té de camino y merienda en el Grand Hotel.', 3], ['Horton Plains desde las 6:00. Tarde tranquila.', 30]],
      camas: { barato: { hotel: 'Laughing Leopard Hostel', precio: 28 }, medio: { hotel: 'The Trevene', precio: 82 }, especial: { hotel: 'Heritance Tea Factory', precio: 100 } },
    },
    {
      parada: 'ella', nombre: 'Ella', zona: 'Ella, Sri Lanka', noches: [2, 3], valor: [10, 12.5], gustos: { naturaleza: 1 },
      dias: [['Puente de los Nueve Arcos cuando baja el sol.', 0], ['Little Adam’s Peak al amanecer y el resto del día sin prisa.', 0], ['Haputale y el mirador de Lipton’s Seat.', 0]],
      camas: { barato: { hotel: 'Tomorrowland Hostel', precio: 21 }, medio: { hotel: 'Winwood', precio: 45 }, especial: { hotel: 'Zion View', precio: 100 } },
    },
    {
      parada: 'udawalawe', nombre: 'Udawalawe', zona: 'Udawalawe, Sri Lanka', noches: [1, 1], valor: [5.5], gustos: { naturaleza: 1 },
      dias: [['Safari de tarde para ver elefantes.', 56]],
      camas: { barato: { hotel: 'Green View Safari Resort', precio: 46 }, medio: { hotel: 'Jungle Paradise', precio: 79 }, especial: { hotel: 'Grand Udawalawe', precio: 102 } },
    },
    {
      parada: 'costa-sur', nombre: 'Mirissa', zona: 'Mirissa, Sri Lanka', noches: [2, 8], valor: [8.5, 11.5, 13.5, 15, 16, 16.5, 17], gustos: { playa: 1 },
      fuera: { meses: [5, 6, 7, 8, 9], porque: 'De mayo a septiembre el sur tiene monzón y mar peligroso.' },
      floja: { meses: [4, 10, 11], por: 0.75 },
      dias: [['Playa y kottu para cenar.', 0], ['Clase de surf en Weligama.', 15], ['Un día en la bahía de Hiriketiya.', 0], ['Día libre, sin plan.', 0]],
      camas: { barato: { hotel: 'Banana Bunks', precio: 21 }, medio: { hotel: 'Riverside Cabanas', precio: 82 }, especial: { hotel: 'The Slow', precio: 100 } },
    },
    {
      parada: 'galle', nombre: 'Galle', zona: 'Galle Fort, Sri Lanka', noches: [1, 2], valor: [5, 7], gustos: { cultura: 0.7, playa: 0.2 },
      dias: [['Vuelta entera a la muralla al atardecer.', 0], ['Las calles sin tiendas y arroz con curry fuera del fuerte.', 0]],
      camas: { barato: { precio: 28 }, medio: { precio: 82 }, especial: { hotel: 'Sirene Galle Fort', precio: 100 } },
    },
  ],
  saltos: {
    'avion>sigiriya': { horas: 3.5, coche: 80, texto: 'Del aeropuerto directo a Sigiriya, 3 o 4 h en coche.', publico: { horas: 6, precio: 5, texto: 'Autobuses hasta Dambulla y Sigiriya, con transbordo. Se te va medio día.' } },
    'avion>kandy': { horas: 3.5, coche: 60, texto: 'Del aeropuerto a Kandy, de 2 h 30 min a 5 h según el tráfico.', publico: { horas: 5, precio: 3, texto: 'Autobús a Kandy. En coche son de 2 h 30 min a 5 h; cuenta con algo más.' } },
    'avion>este': { horas: 4.5, coche: 115, texto: 'Del aeropuerto directo a la costa este, unas 4 h sin tráfico.', publico: { horas: 7, precio: 5, texto: 'Autobús a Colombo y otro a Trincomalee. Cuenta con el día entero.' } },
    'avion>costa-sur': { horas: 3, coche: 75, texto: 'Del aeropuerto a la costa por autopista, unas 3 h.', publico: { horas: 5.5, precio: 5, texto: 'Autobús a Colombo y otro a Mirissa, de 3 a 4 h el segundo.' } },
    'sigiriya>kandy': { horas: 2.5, coche: 45, texto: 'A Kandy, unas 2 h 30 min.', publico: { horas: 2.5, precio: 2, texto: 'Autobús a Kandy, de 2 a 3 h.' } },
    'sigiriya>este': { horas: 2, coche: 50, texto: 'A la costa este, unas 2 h.', publico: { horas: 3, precio: 3, texto: 'Autobús por Dambulla a la costa este. En coche son unas 2 h; cuenta con algo más.' } },
    'sigiriya>nuwara-eliya': { horas: 4.7, coche: 95, texto: 'A Nuwara Eliya, algo menos de 5 h por carretera.', publico: { horas: 6.5, precio: 4, texto: 'Autobús a Kandy y otro a Nuwara Eliya. Es un día entero de viaje.' } },
    'sigiriya>ella': { horas: 4.3, coche: 88, texto: 'A Ella por carretera, unas 4 h 20 min sin paradas.', publico: { horas: 8.5, precio: 5, texto: 'Autobús a Kandy y otro a Ella. Es un día entero de viaje.' } },
    'sigiriya>costa-sur': { horas: 6, coche: 140, texto: 'A la costa sur, de 5 a 7 h de coche. Es el traslado largo del viaje.', publico: { horas: 9.5, precio: 7, texto: 'Autobuses por Kandy y Colombo hasta la costa. Es un día entero de viaje.' } },
    'sigiriya>galle': { horas: 5.5, coche: 140, texto: 'A Galle, de 5 a 6 h de coche. Es el traslado largo del viaje.', publico: { horas: 9, precio: 6, texto: 'Autobuses por Kandy y Colombo hasta Galle. Es un día entero de viaje.' } },
    'sigiriya>avion': { horas: 3.5, coche: 80, texto: 'Al aeropuerto, 3 o 4 h en coche. Sal con margen.', publico: { horas: 6, precio: 5, texto: 'Autobuses por Dambulla hacia Colombo y el aeropuerto. Sal con mucho margen.' } },
    'este>ella': { horas: 6.8, coche: 125, texto: 'A Ella, casi 7 h de coche. Es el traslado largo del viaje.', publico: { horas: 10, precio: 6, texto: 'Autobús a Kandy y otro a Ella. Es un día entero de viaje, saliendo muy temprano.' } },
    'este>avion': { horas: 4.5, coche: 115, texto: 'Al aeropuerto, unas 4 h sin tráfico. Sal con mucho margen.', publico: { horas: 7, precio: 5, texto: 'Autobús de Trincomalee hacia Colombo y otro al aeropuerto. Cuenta con el día entero.' } },
    'este>kandy': { horas: 3.2, coche: 50, texto: 'A Kandy, algo más de 3 h.', publico: { horas: 5, precio: 3, texto: 'Autobús de Trincomalee a Kandy. En coche son más de 3 h; cuenta con bastante más.' } },
    'kandy>nuwara-eliya': { horas: 3.5, coche: 45, texto: 'Subida a las montañas, 3 o 4 h por carretera.', publico: { horas: 3.5, precio: 2, texto: 'Autobús a Nuwara Eliya, unas 3 h.' } },
    'kandy>ella': { horas: 5.5, coche: 75, texto: 'A Ella por carretera, 5 o 6 h.', publico: { horas: 5.5, precio: 3, texto: 'Autobús a Ella, 5 h o más.' } },
    'kandy>costa-sur': { horas: 4, coche: 115, texto: 'A la costa sur, unas 4 h.', publico: { horas: 7, precio: 5, texto: 'Autobús a Colombo y otro a la costa. Es un día entero de viaje.' } },
    'kandy>galle': { horas: 4.4, coche: 115, texto: 'A Galle, unas 4 h 30 min.', publico: { horas: 6.5, precio: 4, texto: 'Autobús a Colombo y otro a Galle. Es un día entero de viaje.' } },
    'nuwara-eliya>ella': { horas: 2.8, coche: 0, tren: 4, texto: 'Tren de Nanu Oya a Ella, unas 2 h 15 min.', publico: { horas: 2.8, precio: 4, texto: 'Tren de Nanu Oya a Ella, unas 2 h 15 min.' } },
    'nuwara-eliya>costa-sur': { horas: 6, coche: 115, texto: 'A la costa sur, de 5 a 7 h de coche.', publico: { horas: 8.5, precio: 5, texto: 'Autobuses con transbordo hasta la costa. En coche son de 5 a 7 h: es un día entero de viaje.' } },
    'nuwara-eliya>galle': { horas: 6, coche: 115, texto: 'A Galle, de 5 a 7 h de coche.', publico: { horas: 8.5, precio: 5, texto: 'Autobuses con transbordo hasta Galle. En coche son de 5 a 7 h: es un día entero de viaje.' } },
    'ella>udawalawe': { horas: 1.5, coche: 50, texto: 'A Udawalawe, 1 h 30 min.', publico: { horas: 2.5, precio: 2, texto: 'Autobús a Udawalawe. En coche es 1 h 30 min; cuenta con más.' } },
    'ella>costa-sur': { horas: 3.5, coche: 75, texto: 'A la costa sur, 3 o 4 h.', publico: { horas: 5, precio: 4, texto: 'Autobús a Matara y otro a Mirissa. En coche son 3 o 4 h; cuenta con más.' } },
    'ella>galle': { horas: 4, coche: 75, texto: 'A Galle, entre 3 y 5 h.', publico: { horas: 6, precio: 4, texto: 'Autobús a Matara y otro a Galle. En coche son entre 3 y 5 h; cuenta con más.' } },
    'udawalawe>costa-sur': { horas: 2, coche: 50, texto: 'A la costa, unas 2 h.', publico: { horas: 3, precio: 3, texto: 'Autobús a la costa. En coche son unas 2 h; cuenta con más.' } },
    'costa-sur>galle': { horas: 0.7, coche: 15, texto: 'A Galle por la costa, menos de una hora.', publico: { horas: 1, precio: 1, texto: 'Autobús a Galle por la costa, de 40 min a 1 h.' } },
    'costa-sur>avion': { horas: 3, coche: 75, texto: 'Al aeropuerto por autopista, unas 3 h. Sal con margen.', publico: { horas: 5.5, precio: 5, texto: 'Autobús a Colombo, de 3 a 4 h, y otro al aeropuerto. Sal con mucho margen.' } },
    'galle>avion': { horas: 3, coche: 65, texto: 'Al aeropuerto por autopista, de 2 h 30 min a 4 h. Sal con margen.', publico: { horas: 4.5, precio: 4, texto: 'Autobús a Colombo, de 2 a 4 h, y otro al aeropuerto. Sal con mucho margen.' } },
    'kandy>avion': { horas: 3.5, coche: 60, texto: 'Al aeropuerto, de 2 h 30 min a 5 h según el tráfico. Sal con margen.', publico: { horas: 5, precio: 3, texto: 'Autobús hacia Colombo y el aeropuerto. En coche son de 2 h 30 min a 5 h: sal con mucho margen.' } },
  },
  avisos: [
    { meses: [4, 10, 11], texto: 'En abril, octubre y noviembre llueve a ratos. Lleva un plan B y pregunta por las corrientes antes de bañarte en el sur.' },
    { meses: [5, 6, 7, 8, 9], texto: 'En estas fechas la playa buena está en la costa este. En el sur hay monzón.' },
  ],
  lunaLlena: 'es poya, la fiesta de la luna llena: no venden alcohol y cierran muchos negocios.',
  // Barato, todo en sitios locales; medio, la cena en zona turística; especial, comida y cena en zona turística.
  comida: { barato: 5, medio: 10, especial: 16 },
  papeles: [
    { titulo: 'La ETA', texto: 'Es gratis para españoles y se pide antes de volar. Si una web te cobra, no es la oficial.', enlace: ['Pedir la ETA', 'https://eta.gov.lk'] },
    { titulo: 'El pasaporte', texto: 'Con seis meses de validez y dos páginas libres.' },
  ],
}
