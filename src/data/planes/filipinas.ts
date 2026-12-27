import type { Plan } from './tipos'

/*
 * Tours, entradas, ferris y furgonetas: los de la guía (100 pesos = 1,45 €; 1 $ ≈ 0,93 €). Consultado además el 26/12/2026:
 * - Camas: maptrotting.com (Bohol, Siquijor y Moalboal, tarifas de enero de 2027) y travelaroundthephilippines.com (Corón y Siargao). En un hostel se cuentan dos camas.
 * - Vuelos internos: viajerosconruta.com (30–80 €) y viajarporfilipinas.com (Manila–Puerto Princesa, 1 h 20 min). Aquí, 55 € cada uno.
 * - Ferris de Siquijor: travelphil.com y pamasahe.com.
 * - Las horas van de hotel a hotel, con la espera en aeropuertos y puertos: son una estimación nuestra.
 */
const vuelo = 55
const salto = (horas: number, precio: number, texto: string) => ({ horas, coche: 0, tren: precio, texto, publico: { horas, precio, texto } })

export const filipinas: Plan = {
  aeropuerto: { iata: 'MNL', nombre: 'Manila' },
  aterriza: 1,
  noches: [6, 24],
  paradas: [
    {
      parada: 'coron', nombre: 'Corón', zona: 'Corón, Palawan, Filipinas', noches: [2, 4], valor: [9, 12.5, 14], gustos: { naturaleza: 1, playa: 0.8 },
      floja: { meses: [6, 7, 8, 9, 10], por: 0.6 },
      dias: [['Monte Tapyas al atardecer y aguas termales de Maquinit.', 3], ['Tour de los lagos: pide empezar por Kayangan.', 26], ['Islas de Malcapuya y Banana, un día más tranquilo.', 25], ['Buceo o tubo sobre los barcos hundidos.', 25]],
      camas: { barato: { hotel: 'Hop Hostel', precio: 28 }, medio: { hotel: 'Acacia Garden Inn', precio: 42 }, especial: { hotel: 'The Funny Lion', precio: 140 } },
    },
    {
      parada: 'el-nido', nombre: 'El Nido', zona: 'El Nido, Palawan, Filipinas', noches: [3, 5], valor: [13.5, 16.5, 18], gustos: { playa: 1, naturaleza: 1 },
      floja: { meses: [6, 7, 8, 9, 10], por: 0.6 },
      dias: [['Pueblo y atardecer en Corong Corong.', 0], ['Tour A, el de las lagunas. Big Lagoon solo se entra en kayak y con cupo.', 34], ['Nacpan a pasar el día entero.', 6], ['Tour C, el de las playas y calas escondidas.', 23], ['Día libre, sin plan.', 0]],
      camas: { barato: { precio: 28 }, medio: { precio: 85 }, especial: { precio: 180 } },
    },
    {
      parada: 'port-barton', nombre: 'Port Barton', zona: 'Port Barton, Palawan, Filipinas', noches: [2, 3], valor: [6.5, 8], gustos: { playa: 1 },
      floja: { meses: [6, 7, 8, 9, 10], por: 0.6 },
      dias: [['Hamaca, libro y paseo por la orilla.', 0], ['Tour de islas, con tortugas y pocos barcos.', 28], ['Día libre, sin plan.', 0]],
      camas: { barato: { hotel: 'Russell Place', precio: 28 }, medio: { hotel: 'Elsa’s Cottage', precio: 53 }, especial: { precio: 80 } },
    },
    {
      parada: 'moalboal', nombre: 'Moalboal', zona: 'Moalboal, Cebú, Filipinas', noches: [2, 3], valor: [9, 10.5], gustos: { naturaleza: 1, playa: 0.5 },
      floja: { meses: [7, 8, 9, 10], por: 0.75 },
      dias: [['Paseo por Panagsama y a dormir pronto.', 0], ['Las sardinas entre las 6 y las 8, y barranquismo hasta Kawasan.', 27], ['Cascadas de Kawasan con la primera luz.', 3]],
      camas: { barato: { precio: 38 }, medio: { hotel: 'Pescadores Seaview Suites', precio: 65 }, especial: { precio: 190 } },
    },
    {
      parada: 'siquijor', nombre: 'Siquijor', zona: 'San Juan, Siquijor, Filipinas', noches: [2, 3], valor: [8, 10], gustos: { naturaleza: 1, playa: 0.7 },
      floja: { meses: [7, 8, 9, 10], por: 0.75 },
      dias: [['Atardecer en San Juan.', 0], ['Cambugahay a las 8:00, el árbol encantado y vuelta a la isla en moto.', 8], ['Santuario marino de Tubod, a unos metros de la orilla.', 3]],
      camas: { barato: { precio: 18 }, medio: { hotel: 'Coco Grove', precio: 70 }, especial: { precio: 95 } },
    },
    {
      parada: 'bohol', nombre: 'Bohol', zona: 'Panglao, Bohol, Filipinas', noches: [2, 4], valor: [8, 11, 12.8], gustos: { naturaleza: 0.8, playa: 0.8, cultura: 0.3 },
      floja: { meses: [7, 8, 9, 10], por: 0.75 },
      dias: [['Playa en Panglao.', 0], ['Tarseros de Corella a la apertura, en silencio, y Chocolate Hills.', 8], ['Candijay: arrozales de Cadapdapan y cascada Can-Umantad.', 8], ['Virgin Island, con cupo: tu barquero te apunta antes.', 15]],
      camas: { barato: { precio: 45 }, medio: { precio: 100 }, especial: { precio: 260 } },
    },
    {
      parada: 'siargao', nombre: 'Siargao', zona: 'General Luna, Siargao, Filipinas', noches: [3, 6], valor: [11.5, 14.5, 16, 17], gustos: { playa: 1, naturaleza: 0.6 },
      floja: { meses: [11, 12, 1, 2], por: 0.6 },
      dias: [['Cloud 9 desde la pasarela de madera.', 1.5], ['Naked, Daku y Guyam en barco, con pescado a la brasa.', 20], ['Pozas de Magpupungko, solo con marea baja.', 7], ['Laguna de Sugba.', 8], ['Primera clase de surf en Jacking Horse. Pregunta el precio allí.', 0], ['Día libre, sin plan.', 0]],
      camas: { barato: { hotel: 'Yes Surf', precio: 26 }, medio: { precio: 70 }, especial: { precio: 150 } },
    },
    {
      parada: 'manila', nombre: 'Manila', zona: 'Aeropuerto de Manila, Filipinas', noches: [1, 1], valor: [0], gustos: {}, fija: true,
      dias: [['Noche cerca del aeropuerto. Así un retraso en las islas no te cuesta el vuelo a casa.', 0]],
      camas: { barato: { precio: 35 }, medio: { precio: 60 }, especial: { precio: 110 } },
    },
  ],
  saltos: {
    'avion>coron': salto(5, vuelo + 4, 'Vuelo a Corón y furgoneta al pueblo. Mira de dónde sale: algunos vuelos van desde Clark, no desde Manila.'),
    'avion>el-nido': salto(10, vuelo + 12, 'Vuelo a Puerto Princesa y 5 o 6 h de furgoneta a El Nido.'),
    'avion>moalboal': salto(7, vuelo + 5, 'Vuelo a Cebú y autobús a Moalboal, unas 3 h.'),
    'avion>bohol': salto(4, vuelo + 5, 'Vuelo a Panglao.'),
    'avion>siargao': salto(5, vuelo + 5, 'Vuelo a Siargao y furgoneta a General Luna.'),
    'coron>el-nido': salto(4.5, 34, 'Ferry a El Nido, unas 3 h 30 min.'),
    'coron>moalboal': salto(8, vuelo + 5, 'Vuelo a Cebú y autobús a Moalboal, unas 3 h.'),
    'coron>bohol': salto(9, vuelo + 17, 'Vuelo a Cebú y ferry rápido a Bohol.'),
    'coron>siargao': salto(9, vuelo * 2 + 5, 'Dos vuelos hasta Siargao, con escala en Cebú o Manila.'),
    'el-nido>port-barton': salto(4.5, 11, 'Furgoneta compartida a Port Barton, de 3 h 30 min a 5 h.'),
    'el-nido>moalboal': salto(13, vuelo + 17, 'Furgoneta a Puerto Princesa, vuelo a Cebú y autobús a Moalboal. Es el día más largo del viaje.'),
    'el-nido>bohol': salto(13, vuelo + 29, 'Furgoneta a Puerto Princesa, vuelo a Cebú y ferry a Bohol. Es el día más largo del viaje.'),
    'port-barton>moalboal': salto(11, vuelo + 15, 'Furgoneta a Puerto Princesa, vuelo a Cebú y autobús a Moalboal. Día entero de viaje.'),
    'port-barton>bohol': salto(11, vuelo + 27, 'Furgoneta a Puerto Princesa, vuelo a Cebú y ferry a Bohol. Día entero de viaje.'),
    'port-barton>siargao': salto(13, vuelo * 2 + 15, 'Furgoneta a Puerto Princesa y dos vuelos hasta Siargao. Día entero de viaje.'),
    'moalboal>siquijor': salto(5.5, 12, 'Autobús al sur de Cebú, barco a Dumaguete y ferry a Siquijor.'),
    'moalboal>bohol': salto(6.5, 20, 'Autobús a Cebú, unas 3 h, y ferry rápido a Bohol.'),
    'moalboal>siargao': salto(8, vuelo + 8, 'Autobús a Cebú y vuelo a Siargao.'),
    'siquijor>bohol': salto(3.5, 14, 'Ferry a Tagbilaran, unas 2 h.'),
    'siquijor>siargao': salto(10, vuelo + 28, 'Ferry a Cebú y vuelo a Siargao. Día entero de viaje.'),
    'bohol>siargao': salto(7, vuelo + 20, 'Ferry a Cebú y vuelo a Siargao.'),
    'coron>manila': salto(5, vuelo + 4, 'Vuelo a Manila. Comprueba si aterriza en Clark: está a horas de distancia.'),
    'el-nido>manila': salto(10, vuelo + 12, 'Furgoneta a Puerto Princesa, 5 o 6 h, y vuelo a Manila.'),
    'port-barton>manila': salto(8, vuelo + 10, 'Furgoneta a Puerto Princesa, 3 o 4 h, y vuelo a Manila.'),
    'moalboal>manila': salto(7, vuelo + 5, 'Autobús a Cebú, unas 3 h, y vuelo a Manila.'),
    'siquijor>manila': salto(7, vuelo + 6, 'Ferry a Dumaguete y vuelo a Manila.'),
    'bohol>manila': salto(4, vuelo + 5, 'Vuelo de Panglao a Manila.'),
    'siargao>manila': salto(5, vuelo + 5, 'Vuelo a Manila.'),
    'manila>avion': salto(0.5, 5, 'Al aeropuerto, con tiempo de sobra.'),
  },
  medios: { publico: 'en avión, ferry y furgoneta', coche: 'en avión, ferry y furgoneta' },
  porDia: { publico: 4, coche: 12 },
  avisos: [
    { meses: [6, 7, 8, 9, 10], texto: 'Son meses de lluvias y tifones, sobre todo de julio en adelante. Se puede ir, con seguro y plan flexible.' },
    { meses: [3, 4, 5], texto: 'El mejor mar y el peor calor. En Semana Santa se llena.' },
  ],
  comida: { barato: 8, medio: 16, especial: 30 },
  papeles: [
    { titulo: 'El eTravel', texto: 'Registro obligatorio y gratis en las 72 horas anteriores a la llegada. Haz captura del código.', enlace: ['Hacer el eTravel', 'https://etravel.gov.ph'] },
    { titulo: 'El pasaporte', texto: 'Con seis meses de validez y billete de salida. Sin visado hasta 30 días.' },
    { titulo: 'La moto', texto: 'Puedes conducir 90 días con el carné español, pero necesitas que cubra motos.' },
  ],
}
