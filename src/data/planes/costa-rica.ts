import type { Plan } from './tipos'

/*
 * Hoteles, entradas, coche, gasolina y tiempos: los de la guía (1 $ ≈ 0,93 €). De cada hotel, el centro de su horquilla; de los especiales, lo más bajo.
 * El coche sale de su presupuesto: 844 € de 4x4 y unos 270 € de gasolina para 16 días.
 * Tiempos que la guía no da, consultados el 26/12/2026: 4x4rentacar.com (11/11/2026), entercostarica.com y costaricafrontier.com.
 * Monteverde–Puerto Viejo es la suma de sus dos tramos por San José. La subida de diciembre a abril es estimación nuestra.
 */
const salto = (horas: number, texto: string, coche = 0) => ({ horas, coche, texto, publico: { horas, precio: 0, texto } })

export const costaRica: Plan = {
  aeropuerto: { iata: 'SJO', nombre: 'San José' },
  aterriza: 0,
  noches: [5, 21],
  paradas: [
    {
      parada: 'alajuela', nombre: 'Alajuela', zona: 'Alajuela, Costa Rica', noches: [1, 1], valor: [4.5], gustos: { naturaleza: 0.6 },
      dias: [['Llegar, cenar cerca y dormir. El coche, mejor por la mañana.', 0]],
      camas: { barato: { hotel: 'La Guaria Inn & Suites', precio: 67 }, medio: { hotel: 'El Rodeo Estancia Boutique Hotel', precio: 107 }, especial: { hotel: 'El Rodeo Estancia Boutique Hotel', precio: 107 } },
    },
    {
      parada: 'arenal', nombre: 'La Fortuna', zona: 'La Fortuna, Costa Rica', noches: [2, 4], valor: [10, 13, 14.5], gustos: { naturaleza: 1 },
      dias: [['Paseo por el pueblo y un casado en una soda.', 0], ['Puentes de Místico a primera hora y el mirador El Silencio.', 42], ['La catarata de La Fortuna por la mañana y el volcán si despeja.', 18], ['Termas, o el río en El Choyín, que es gratis.', 47]],
      camas: { barato: { hotel: 'Arenal Xilopalo', precio: 63 }, medio: { hotel: 'Hotel Monte Real', precio: 100 }, especial: { hotel: 'Natura Bungalows', precio: 158 } },
    },
    {
      parada: 'monteverde', nombre: 'Monteverde', zona: 'Santa Elena, Monteverde, Costa Rica', noches: [1, 3], valor: [6, 10.5, 12.5], gustos: { naturaleza: 1 },
      dias: [['Atardecer en un mirador y paseo nocturno con guía.', 30], ['Bosque nuboso temprano, con chaqueta e impermeable.', 28], ['Tirolinas en el primer turno.', 55]],
      camas: { barato: { hotel: 'Cabinas Eddy B&B', precio: 65 }, medio: { hotel: 'Monteverde Eco Love', precio: 67 }, especial: { hotel: 'Cloud Forest Lodge', precio: 250 } },
    },
    {
      parada: 'santa-teresa', nombre: 'Santa Teresa', zona: 'Santa Teresa, Puntarenas, Costa Rica', noches: [2, 6], valor: [7.5, 11, 13.5, 15, 16], gustos: { playa: 1, naturaleza: 0.2 },
      floja: { meses: [9, 10], por: 0.6 },
      dias: [['Elegir playa y ver el atardecer.', 0], ['Clase de surf según la marea.', 53], ['Playa Hermosa, más tranquila.', 0], ['Barco a isla Tortuga desde Montezuma y bioluminiscencia al anochecer.', 100], ['Las cascadas de Montezuma.', 5], ['Día libre, sin plan.', 0]],
      camas: { barato: { hotel: 'Pagalù Hostel', precio: 70 }, medio: { hotel: 'Buena Onda Bungalows', precio: 112 }, especial: { hotel: 'Otro Lado Lodge', precio: 140 } },
    },
    {
      parada: 'manuel-antonio', nombre: 'Manuel Antonio', zona: 'Manuel Antonio, Quepos, Costa Rica', noches: [2, 4], valor: [9, 11.5, 13], gustos: { playa: 0.8, naturaleza: 0.8 },
      floja: { meses: [9, 10], por: 0.8 },
      dias: [['Playa Espadilla hasta que caiga el sol.', 0], ['El parque nacional, a la apertura. Los martes cierra: ese día, playa.', 17], ['Playa Biesanz y tarde de piscina.', 0], ['Las cataratas Nauyaca, si no ha llovido fuerte.', 11]],
      camas: { barato: { hotel: 'Hotel Flor Tica', precio: 65 }, medio: { hotel: 'Glamping Tomaselli', precio: 107 }, especial: { hotel: 'Shana by the Beach', precio: 225 } },
    },
    {
      parada: 'puerto-viejo', nombre: 'Puerto Viejo', zona: 'Puerto Viejo de Talamanca, Costa Rica', noches: [2, 4], valor: [8.5, 11.5, 13], gustos: { playa: 1, naturaleza: 0.6 },
      floja: { meses: [11, 12, 1, 7], por: 0.8 },
      dias: [['Paseo por el pueblo y cena caribeña.', 0], ['El parque de Cahuita por la mañana y Punta Uva por la tarde.', 6], ['En bici por las playas hasta Manzanillo.', 0], ['El centro de rescate de animales Jaguar.', 26]],
      camas: { barato: { hotel: 'Roots Family', precio: 60 }, medio: { hotel: 'Chilamate Holiday House', precio: 172 }, especial: { hotel: 'Namu Garden Hotel & Spa', precio: 258 } },
    },
  ],
  saltos: {
    'avion>alajuela': salto(0.3, 'Taxi al hotel, unos minutos.'),
    'avion>arenal': salto(3, 'Recoges el coche y vas a La Fortuna, unas 3 horas. Solo si aterrizas de día.'),
    'avion>monteverde': salto(3.8, 'Recoges el coche y subes a Monteverde, cerca de 4 horas. Solo si aterrizas de día.'),
    'avion>santa-teresa': salto(5.5, 'Recoges el coche y vas a Santa Teresa, más de 5 horas con el ferry.', 15),
    'avion>manuel-antonio': salto(3, 'Recoges el coche y bajas a Manuel Antonio, unas 3 horas.'),
    'avion>puerto-viejo': salto(4.5, 'Recoges el coche y cruzas al Caribe, unas 4 horas y media.'),
    'alajuela>arenal': salto(4.5, 'A La Fortuna por Bajos del Toro, con parada en la Catarata del Toro o en Blue Falls. Son 4 horas y media de coche, de día.'),
    'alajuela>monteverde': salto(3.8, 'A Monteverde, cerca de 4 horas. Llega antes de que oscurezca.'),
    'alajuela>santa-teresa': salto(5.5, 'A Santa Teresa, más de 5 horas con el ferry de Puntarenas.', 15),
    'alajuela>manuel-antonio': salto(3, 'A Manuel Antonio, unas 3 horas.'),
    'alajuela>puerto-viejo': salto(4.5, 'A Puerto Viejo, unas 4 horas y media.'),
    'arenal>monteverde': salto(3.3, 'A Monteverde rodeando el lago, entre 3 y 4 horas según la lluvia.'),
    'arenal>manuel-antonio': salto(4.5, 'A Manuel Antonio, más de 4 horas.'),
    'arenal>puerto-viejo': salto(5.2, 'A Puerto Viejo, unas 5 horas.'),
    'monteverde>santa-teresa': salto(4.7, 'A Santa Teresa por carretera, unas 4 horas y media.'),
    'monteverde>manuel-antonio': salto(3.9, 'A Manuel Antonio, cerca de 4 horas.'),
    'monteverde>puerto-viejo': salto(8.3, 'A Puerto Viejo pasando por San José, más de 8 horas. Sal al amanecer.'),
    'santa-teresa>manuel-antonio': salto(6, 'A Manuel Antonio con el ferry Paquera–Puntarenas, unas 6 horas.', 15),
    'manuel-antonio>puerto-viejo': salto(7, 'A Puerto Viejo pasando por San José, unas 7 horas. Sal al amanecer.'),
    'alajuela>avion': salto(0.3, 'Al aeropuerto, unos minutos.'),
    'arenal>avion': salto(3, 'Al aeropuerto, unas 3 horas. Sal con margen.'),
    'monteverde>avion': salto(3.8, 'Al aeropuerto, cerca de 4 horas. Sal con margen.'),
    'santa-teresa>avion': salto(5.5, 'Al aeropuerto con el ferry, más de 5 horas. Sal al amanecer.', 15),
    'manuel-antonio>avion': salto(3, 'Al aeropuerto, unas 3 horas. Sal con margen.'),
    'puerto-viejo>avion': salto(5.5, 'Al aeropuerto, entre 5 y 6 horas. Sal con mucho margen.'),
  },
  medios: { publico: 'en coche de alquiler', coche: 'en coche de alquiler' },
  soloCoche: true,
  porDia: { publico: 70, coche: 70 },
  alta: { meses: [12, 1, 2, 3, 4], por: 1.2 },
  avisos: [
    { meses: [5, 6, 7, 8, 11], texto: 'Suele llover por la tarde. Deja lo importante para primera hora.' },
    { meses: [9, 10], texto: 'Son los meses de más lluvia en el Pacífico. El Caribe suele estar mejor.' },
    { meses: [12, 1, 2, 3, 4], texto: 'Temporada seca en el Pacífico, y también la más cara. Reserva con tiempo.' },
  ],
  comida: { barato: 24, medio: 35, especial: 60 },
  papeles: [
    { titulo: 'Antes de comprar', texto: 'Mira qué documentos piden para entrar.', enlace: ['Exteriores: Costa Rica', 'https://www.exteriores.gob.es/es/ServiciosAlCiudadano/Paginas/Detalle-recomendaciones-de-viaje.aspx?trc=Costa+Rica'] },
    { titulo: 'El parque Manuel Antonio', texto: 'La entrada se compra solo en la web oficial, con antelación. Cierra los martes.', enlace: ['Comprar en SINAC', 'https://serviciosenlinea.sinac.go.cr/'] },
    { titulo: 'Efectivo', texto: 'Casi todo se paga con tarjeta, pero en algunas sodas y hoteles hace falta.' },
  ],
}
