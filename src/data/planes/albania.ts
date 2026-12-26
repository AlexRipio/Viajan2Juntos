import type { Plan } from './tipos'

/*
 * Consultado el 26/12/2026 (1 € ≈ 89,5 lek). Lo del sur y el autobús del aeropuerto a Sarandë, de la guía.
 * - Tiempos de coche y autobús y billetes: albanianhorizons.com (28/09/2026) e himara.net/bus-routes. Donde no coinciden, el valor más alto.
 *   Desde el aeropuerto a Berat, Gjirokastër e Himarë se suma el autobús a Tirana (4 €, simbye.com) y el transbordo: estimación nuestra.
 * - Camas: chasingthedonkey.com (17/04/2026) para los hoteles con nombre, triplinkhub.com (marzo de 2026) y albania-spirit.com para lo demás.
 *   La subida del verano también sale de triplinkhub.com.
 * - Coche de alquiler: compacto de empresa internacional, 35–55 € al día (albania-spirit.com), más la gasolina, que es estimación nuestra.
 */
const salto = (horas: number, enBus: number, precio: number, texto: string, bus: string) => ({ horas, coche: 0, texto, publico: { horas: enBus, precio, texto: bus } })

export const albania: Plan = {
  aeropuerto: { iata: 'TIA', nombre: 'Tirana' },
  aterriza: 0,
  noches: [3, 14],
  paradas: [
    {
      parada: 'berat', nombre: 'Berat', zona: 'Berat, Albania', noches: [1, 2], valor: [7, 9.5], gustos: { cultura: 1 },
      dias: [['El barrio de Mangalem y el castillo al atardecer.', 5], ['Las iglesias del castillo por la mañana y Gorica, al otro lado del río.', 0]],
      camas: { barato: { hotel: 'Hotel Mangalemi', precio: 35 }, medio: { hotel: 'White City Hotel', precio: 45 }, especial: { precio: 75 } },
    },
    {
      parada: 'gjirokaster', nombre: 'Gjirokastër', zona: 'Gjirokastër, Albania', noches: [1, 2], valor: [7.5, 9.5], gustos: { cultura: 1, naturaleza: 0.3 },
      dias: [['El bazar y una cena de qifqi, las bolitas de arroz de aquí.', 0], ['El castillo a primera hora y la casa Skenduli.', 8]],
      camas: { barato: { hotel: 'Hotel Gjirokastra', precio: 30 }, medio: { hotel: 'Hotel Kalemi 2', precio: 50 }, especial: { precio: 70 } },
    },
    {
      parada: 'ksamil', nombre: 'Ksamil', zona: 'Ksamil, Albania', noches: [2, 7], valor: [10, 13.5, 16, 17.5, 18.5, 19], gustos: { playa: 1, cultura: 0.4, naturaleza: 0.4 },
      floja: { meses: [11, 12, 1, 2, 3], por: 0.5 },
      dias: [
        ['Baño y cena mirando a los islotes.', 0],
        ['Butrint a las 8:30, con menos calor, y playa por la tarde.', 14],
        ['Los islotes: al más cercano se va nadando o en barca.', 7],
        ['El Ojo Azul por la mañana y el atardecer en el castillo de Lëkurësi. Al manantial no llega ningún autobús.', 1],
        ['Barco a las calas de Krorez y Kakome.', 40],
        ['Día libre, sin plan.', 0],
      ],
      camas: { barato: { precio: 35 }, medio: { precio: 60 }, especial: { precio: 100 } },
    },
    {
      parada: 'himare', nombre: 'Himarë', zona: 'Himarë, Albania', noches: [1, 4], valor: [6, 10, 12, 13], gustos: { playa: 1, naturaleza: 0.5 },
      floja: { meses: [11, 12, 1, 2, 3], por: 0.4 },
      dias: [['Paseo junto al mar y pescado a la brasa. Pregunta el precio al peso.', 0], ['Playas de la Riviera, de una en una.', 0], ['Dhërmi y las curvas de Llogara, siempre de día.', 0], ['Día libre, sin plan.', 0]],
      camas: { barato: { precio: 45 }, medio: { precio: 70 }, especial: { hotel: 'Rea Boutique Hotel', precio: 95 } },
    },
    {
      parada: 'tirana', nombre: 'Tirana', zona: 'Tirana, Albania', noches: [1, 2], valor: [4.5, 6.5], gustos: { cultura: 0.9 },
      dias: [['La plaza Skanderbeg y cena en el barrio de Blloku.', 0], ['Bunk’Art 1 y el teleférico del monte Dajti.', 22]],
      camas: { barato: { precio: 40 }, medio: { hotel: 'Theranda Hotel', precio: 60 }, especial: { hotel: 'The Plaza Tirana', precio: 86 } },
    },
  ],
  saltos: {
    'avion>berat': salto(2, 3.5, 11, 'Recoges el coche y vas a Berat, unas 2 horas.', 'Autobús a Tirana y otro a Berat, unas 3 horas y media con el cambio.'),
    'avion>gjirokaster': salto(3.6, 5.5, 18, 'Recoges el coche y bajas a Gjirokastër, unas 3 horas y media.', 'Autobús a Tirana y otro a Gjirokastër, unas 5 horas y media con el cambio.'),
    'avion>ksamil': salto(4.3, 8, 24, 'Recoges el coche y bajas a Ksamil, más de 4 horas.', 'Autobús a Sarandë, con un transbordo, y otro a Ksamil. Se va el día.'),
    'avion>himare': salto(3.8, 7, 20, 'Recoges el coche y bajas a Himarë, cerca de 4 horas.', 'Autobús a Tirana y otro a Himarë, unas 7 horas.'),
    'avion>tirana': salto(0.5, 0.8, 4, 'Recoges el coche y en media hora estás en Tirana.', 'Autobús al centro de Tirana, 4 €.'),
    'berat>gjirokaster': salto(2.5, 3, 12, 'A Gjirokastër, 2 horas y media.', 'Autobús a Gjirokastër, unas 3 horas. Hay pocos: mira la hora el día antes.'),
    'berat>ksamil': salto(3.3, 5, 17, 'A Ksamil, algo más de 3 horas.', 'Autobús a Sarandë y otro a Ksamil, unas 5 horas.'),
    'berat>himare': salto(3, 5, 15, 'A Himarë, 3 horas por la costa.', 'Autobús a Himarë con un cambio, unas 5 horas.'),
    'berat>tirana': salto(1.8, 2.3, 7, 'A Tirana, 1 hora y 45 minutos.', 'Autobús directo a Tirana, algo más de 2 horas.'),
    'gjirokaster>ksamil': salto(1.3, 2.5, 7, 'A Ksamil en hora y cuarto. El Ojo Azul queda de camino.', 'Autobús a Sarandë y otro a Ksamil, unas 2 horas y media.'),
    'gjirokaster>himare': salto(1.8, 3, 13, 'A Himarë, 1 hora y 45 minutos.', 'Un autobús directo al día a Himarë, entre 2 y 3 horas.'),
    'gjirokaster>tirana': salto(3.5, 4, 14, 'A Tirana, 3 horas y media.', 'Autobús directo a Tirana, 4 horas.'),
    'ksamil>himare': salto(1.3, 2.5, 12, 'A Himarë por la costa, hora y cuarto.', 'Autobús a Sarandë y otro a Himarë, unas 2 horas y media.'),
    'ksamil>tirana': salto(4.3, 5.5, 19, 'A Tirana, más de 4 horas.', 'Autobús a Sarandë y otro a Tirana, unas 5 horas y media.'),
    'himare>tirana': salto(3.8, 4.7, 16, 'A Tirana, cerca de 4 horas.', 'Autobús directo a Tirana, hasta 4 horas y media.'),
    'berat>avion': salto(2, 3.5, 11, 'Al aeropuerto, unas 2 horas.', 'Autobús a Tirana y otro al aeropuerto. Sal con 4 horas de margen.'),
    'gjirokaster>avion': salto(3.6, 5.5, 18, 'Al aeropuerto, unas 3 horas y media.', 'Autobús a Tirana y otro al aeropuerto, unas 5 horas y media.'),
    'ksamil>avion': salto(4.3, 8, 24, 'Al aeropuerto, más de 4 horas.', 'Autobús a Sarandë y otro al aeropuerto. Con un vuelo de mañana, solo llegas con el nocturno.'),
    'himare>avion': salto(3.8, 7, 20, 'Al aeropuerto, cerca de 4 horas.', 'Autobús a Tirana y otro al aeropuerto, unas 7 horas.'),
    'tirana>avion': salto(0.5, 0.8, 4, 'Al aeropuerto, media hora.', 'Autobús al aeropuerto desde el centro, 4 €.'),
  },
  medios: { publico: 'en autobús', coche: 'en coche de alquiler' },
  porDia: { publico: 3, coche: 58 },
  alta: { meses: [7, 8], por: 1.6 },
  avisos: [
    { meses: [11, 12, 1, 2, 3], texto: 'En la costa llueve mucho y buena parte de los hoteles de playa cierra. Berat y Gjirokastër aguantan mejor.' },
    { meses: [4, 5], texto: 'El mar aún está fresco: unos 19 °C en mayo.' },
    { meses: [7, 8], texto: 'La costa se llena y los precios suben. Reserva con varias semanas.' },
  ],
  comida: { barato: 15, medio: 30, especial: 55 },
  papeles: [
    { titulo: 'El DNI o el pasaporte', texto: 'Con el DNI basta si le quedan tres meses. Exteriores recomienda llevar también el pasaporte.' },
    { titulo: 'Si conduces', texto: 'Permiso internacional además del español. La tasa de alcohol permitida es cero.' },
    { titulo: 'El móvil', texto: 'Albania no entra en el roaming gratuito europeo. Mira tu tarifa o lleva una eSIM.' },
  ],
}
