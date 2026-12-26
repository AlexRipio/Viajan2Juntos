import type { Plan, Tramo, Variante } from './tipos'

/*
 * Tiempos de carretera que no están en la guía, consultados el 26/12/2026:
 * Kandy–costa y Kandy–Galle, 3 h 22 min (Rome2Rio) a 4 h 25 min (Lakpura). Trincomalee–Kandy, 3 h 5 min (Rome2Rio).
 * Ella–Galle, de 3 h a 4 h 44 min (GoAsia). Mirissa–aeropuerto, 2 h 50 min (Lakpura). Galle–aeropuerto, de 2 h 30 min a 4 h
 * (App Savvy Traveller). Kandy–aeropuerto, de 2 h 30 min (12Go) a 5 h (App Savvy Traveller).
 */
const kandy: Tramo = {
  parada: 'kandy', nombre: 'Kandy', zona: 'Kandy, Sri Lanka',
  dias: ['Mercado y ceremonia de las 18:30 en el Templo del Diente.', 'Jardín de Peradeniya por la mañana y curris por la tarde.'],
}
const nuwara: Tramo = {
  parada: 'nuwara-eliya', nombre: 'Nuwara Eliya', zona: 'Nuwara Eliya, Sri Lanka',
  dias: ['Una fábrica de té de camino y merienda en el Grand Hotel.', 'Horton Plains desde las 6:00. Tarde tranquila.'],
}
const ella: Tramo = {
  parada: 'ella', nombre: 'Ella', zona: 'Ella, Sri Lanka',
  dias: ['Puente de los Nueve Arcos cuando baja el sol.', 'Little Adam’s Peak al amanecer y el resto del día sin prisa.', 'Haputale y el mirador de Lipton’s Seat.'],
}
const galle: Tramo = {
  parada: 'galle', nombre: 'Galle', zona: 'Galle Fort, Sri Lanka',
  dias: ['Vuelta entera a la muralla al atardecer.', 'Las calles sin tiendas y arroz con curry fuera del fuerte.'],
}
const sigiriya = (tercero: string): Tramo => ({
  parada: 'sigiriya', nombre: 'Sigiriya', zona: 'Sigiriya, Sri Lanka',
  dias: ['Siesta, paseo corto y cena en la pensión.', 'Pidurangala al amanecer y cuevas de Dambulla por la tarde.', tercero, 'Polonnaruwa en bici, ida y vuelta en el día.'],
})

const sur: Tramo[] = [
  sigiriya('Sigiriya a la apertura y tarde de piscina.'), kandy, nuwara, ella,
  { parada: 'udawalawe', nombre: 'Udawalawe', zona: 'Udawalawe, Sri Lanka', dias: ['Safari de tarde para ver elefantes.'] },
  {
    parada: 'costa-sur', nombre: 'Mirissa', zona: 'Mirissa, Sri Lanka',
    dias: ['Playa y kottu para cenar.', 'Clase de surf en Weligama.', 'Un día en la bahía de Hiriketiya.', 'Día libre, sin plan.'],
  },
  galle,
]
const creceSur: Variante['crece'] = [
  { noches: { sigiriya: 2 } }, { noches: { kandy: 1 } }, { noches: { 'costa-sur': 2 } },
  { noches: { ella: 2 } }, { noches: { 'nuwara-eliya': 1 }, si: 'ella' }, { noches: { udawalawe: 1 }, si: 'ella' },
  { noches: { galle: 1 } }, { noches: { sigiriya: 1 } }, { noches: { kandy: 1 } }, { noches: { 'nuwara-eliya': 1 }, si: 'nuwara-eliya' },
  { noches: { sigiriya: 1 } }, { noches: { 'costa-sur': 1 } }, { noches: { ella: 1 }, si: 'ella' }, { noches: { 'costa-sur': 1 } },
  { noches: { galle: 1 } }, { noches: { 'costa-sur': 1 } }, { noches: { 'costa-sur': 1 } }, { noches: { 'costa-sur': 1 } },
]

export const sriLanka: Plan = {
  aeropuerto: { iata: 'CMB', nombre: 'Colombo' },
  aterriza: 1,
  noches: [5, 21],
  variantes: [
    { meses: [12, 1, 2, 3], tramos: sur, crece: creceSur },
    {
      meses: [4, 10, 11], tramos: sur, crece: creceSur,
      aviso: 'En abril, octubre y noviembre llueve a ratos. Lleva un plan B y pregunta por las corrientes antes de bañarte en el sur.',
    },
    {
      meses: [5, 6, 7, 8, 9],
      aviso: 'En estas fechas el sur tiene monzón y mar peligroso, así que la playa va en la costa este.',
      tramos: [
        sigiriya('Sigiriya a la apertura y safari en Minneriya por la tarde.'),
        {
          parada: 'este', nombre: 'Nilaveli', zona: 'Nilaveli, Sri Lanka',
          dias: ['Playa y cena junto al mar.', 'Barco a Pigeon Island a las 8:00, antes de los grupos.', 'Día libre, sin plan.'],
        },
        kandy, nuwara, ella, galle,
      ],
      crece: [
        { noches: { sigiriya: 2 } }, { noches: { este: 2 } }, { noches: { kandy: 1 } },
        // La última noche no puede ser en Ella: el aeropuerto queda a 5 o 6 h.
        { noches: { ella: 2, galle: 1 } }, { noches: { 'nuwara-eliya': 1 }, si: 'ella' },
        { noches: { este: 1 } }, { noches: { sigiriya: 1 } }, { noches: { kandy: 1 } }, { noches: { 'nuwara-eliya': 1 }, si: 'nuwara-eliya' },
        { noches: { sigiriya: 1 } }, { noches: { ella: 1 }, si: 'ella' }, { noches: { galle: 1 }, si: 'galle' },
        { noches: { este: 1 } }, { noches: { este: 1 } }, { noches: { este: 1 } }, { noches: { este: 1 } }, { noches: { este: 1 } },
      ],
    },
  ],
  traslados: {
    'avion>sigiriya': 'Del aeropuerto directo a Sigiriya, 3 o 4 h en coche.',
    'sigiriya>kandy': 'A Kandy, unas 2 h 30 min.',
    'sigiriya>este': 'A la costa este, unas 2 h.',
    'este>kandy': 'A Kandy, algo más de 3 h.',
    'kandy>nuwara-eliya': 'Subida a las montañas, 3 o 4 h por carretera.',
    'kandy>ella': 'A Ella por carretera, 5 o 6 h.',
    'kandy>costa-sur': 'A la costa sur, unas 4 h.',
    'nuwara-eliya>ella': 'Tren de Nanu Oya a Ella, unas 2 h 15 min.',
    'ella>udawalawe': 'A Udawalawe, 1 h 30 min.',
    'ella>costa-sur': 'A la costa sur, 3 o 4 h.',
    'ella>galle': 'A Galle, entre 3 y 5 h.',
    'udawalawe>costa-sur': 'A la costa, unas 2 h.',
    'costa-sur>galle': 'A Galle por la carretera de la costa.',
    'costa-sur>avion': 'Al aeropuerto por autopista, unas 3 h. Sal con margen.',
    'galle>avion': 'Al aeropuerto por autopista, de 2 h 30 min a 4 h. Sal con margen.',
    'kandy>avion': 'Al aeropuerto, de 2 h 30 min a 5 h según el tráfico. Sal con margen.',
  },
  camas: {
    sigiriya: { barato: 'Galaxy View Homestay', medio: 'The Hideout Sigiriya', especial: 'Water Garden Sigiriya' },
    kandy: { barato: 'Kandy Krush Hostel', medio: 'The Trees', especial: 'W15 Hanthana' },
    'nuwara-eliya': { barato: 'Laughing Leopard Hostel', medio: 'The Trevene', especial: 'Heritance Tea Factory' },
    ella: { barato: 'Tomorrowland Hostel', medio: 'Winwood', especial: 'Zion View' },
    udawalawe: { barato: 'Green View Safari Resort', medio: 'Jungle Paradise', especial: 'Grand Udawalawe' },
    'costa-sur': { barato: 'Banana Bunks', medio: 'Riverside Cabanas', especial: 'The Slow' },
    galle: { especial: 'Sirene Galle Fort' },
    este: { barato: 'Suman Beach Rooms', medio: 'Yaalu Maalu Chill' },
  },
  // Horquillas del apartado «Cuánto cuesta» de la guía. La comida: desayuno y mediodía en sitios locales y cena en zona turística.
  gastos: { cama: { barato: [14, 28], medio: [55, 110], especial: [100] }, comida: [5, 16], coche: 50, aparte: 'Los vuelos, las entradas y los safaris van aparte.' },
  papeles: [
    { titulo: 'La ETA', texto: 'Es gratis para españoles y se pide antes de volar. Si una web te cobra, no es la oficial.', enlace: ['Pedir la ETA', 'https://eta.gov.lk'] },
    { titulo: 'El pasaporte', texto: 'Con seis meses de validez y dos páginas libres.' },
  ],
}
