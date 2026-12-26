import type { Plan } from './tipos'

/* Entradas, camas, comidas y transporte: los de la guía, con el dírham a 10,80 por euro. Agafay y Merzouga, a su precio «desde», con las comidas del camino. */
export const marrakech: Plan = {
  aeropuerto: { iata: 'RAK', nombre: 'Marrakech' },
  aterriza: 0,
  noches: [2, 7],
  paradas: [{
    parada: 'medina', nombre: 'Marrakech', zona: 'Medina, Marrakech, Marruecos', noches: [2, 7], valor: [], gustos: { cultura: 1 }, dias: [],
    camas: { barato: { hotel: 'Riad Rockech', precio: 40 }, medio: { hotel: 'Riad BE', precio: 110 }, especial: { hotel: 'El Fenn', precio: 350 } },
  }],
  visitas: [
    { id: 'plaza', nombre: 'Jemaa el-Fna', plan: 'La plaza Jemaa el-Fna desde una azotea, al caer el sol.', entradas: 0, valor: 9, zona: 'medina', cuando: 'tarde', gustos: { cultura: 1 } },
    { id: 'ben-youssef', nombre: 'Ben Youssef y los zocos', plan: 'Madraza Ben Youssef al abrir y, después, los zocos.', entradas: 4.6, valor: 9.5, zona: 'medina', cuando: 'mañana', gustos: { cultura: 1 } },
    { id: 'jardin-secreto', nombre: 'Le Jardin Secret y hammam', plan: 'Le Jardin Secret para sentarse y hammam, que se paga aparte.', entradas: 9.3, valor: 5.5, zona: 'medina', cuando: 'tarde', gustos: { naturaleza: 0.6, cultura: 0.6 } },
    { id: 'bacha', nombre: 'Dar El Bacha', plan: 'Dar El Bacha, con café dentro. Ponte en la cola antes de las 9:30.', entradas: 5.6, valor: 4.5, zona: 'medina', cuando: 'mañana', cierra: [1], gustos: { cultura: 1 } },
    { id: 'palacios', nombre: 'La Bahía y El Badi', plan: 'Palacio de la Bahía y las ruinas de El Badi, con sus cigüeñas.', entradas: 18.6, valor: 7, zona: 'kasbah', gustos: { cultura: 1 } },
    { id: 'saadies', nombre: 'Tumbas saadíes', plan: 'Tumbas saadíes a las 9:00, cuando la cola dura cinco minutos.', entradas: 9.3, valor: 5.5, zona: 'kasbah', cuando: 'mañana', gustos: { cultura: 1 } },
    { id: 'majorelle', nombre: 'Jardín Majorelle', plan: 'Jardín Majorelle, con hora comprada en internet.', entradas: 15.8, valor: 6.8, zona: 'gueliz', gustos: { naturaleza: 0.9, cultura: 0.6 } },
    { id: 'sidi-ghanem', nombre: 'Sidi Ghanem', plan: 'Talleres de Sidi Ghanem: cerámica y lámparas con precio marcado.', entradas: 0, valor: 4, zona: 'gueliz', cierra: [0], gustos: { cultura: 0.5 } },
    { id: 'menara', nombre: 'Jardines de la Menara', plan: 'Jardines de la Menara, con el Atlas detrás.', entradas: 0, valor: 3, zona: 'gueliz', cuando: 'tarde', gustos: { naturaleza: 0.7 } },
    { id: 'agafay', nombre: 'Agafay', plan: 'Atardecer y cena en el desierto de piedra de Agafay.', entradas: 18, valor: 7.8, zona: 'fuera', cuando: 'tarde', gustos: { naturaleza: 1 } },
    { id: 'merzouga', nombre: 'Merzouga y las dunas', plan: 'Sales hacia las dunas de Merzouga, en excursión de tres días: Atlas, Aït Ben Haddou y noche en el valle del Dades.', entradas: 147, valor: 46, zona: 'fuera', mitades: 6, nochesFuera: 2, siguen: ['Gargantas del Todra y llegada a las dunas al atardecer. Noche en el campamento.', 'Amanecer en la duna y carretera de vuelta. Es un día largo.'], floja: { meses: [6, 7, 8], por: 0.3 }, gustos: { naturaleza: 1, cultura: 0.5 } },
  ],
  saltos: {
    'avion>medina': { horas: 0.4, coche: 12, texto: 'Taxi a la medina. Acuerda el precio antes de subir: 100–150 dírhams.', publico: { horas: 0.6, precio: 2.8, texto: 'Autobús 19 del aeropuerto a la medina, 30 dírhams.' } },
    'medina>avion': { horas: 0.4, coche: 12, texto: 'Taxi al aeropuerto. Acuerda el precio antes de subir.', publico: { horas: 0.6, precio: 2.8, texto: 'Autobús 19 al aeropuerto, 30 dírhams.' } },
  },
  porDia: { publico: 1.5, coche: 6 },
  avisos: [
    { meses: [6, 7, 8], texto: 'Pasa de 40 °C. Vida de seis a diez de la mañana y vuelta a la calle al anochecer. En las dunas, aún más.' },
    { meses: [11, 12, 1, 2], texto: 'De noche, el desierto ronda los 0 °C. Lleva gorro, forro y calcetines gordos.' },
    { meses: [2, 3], texto: 'En 2027 el Ramadán cae entre febrero y marzo. De día cierran muchos sitios y al ponerse el sol sale todo el mundo.' },
  ],
  comida: { barato: 10, medio: 22, especial: 40 },
  papeles: [
    { titulo: 'El pasaporte', texto: 'Con más de seis meses de validez. El DNI no sirve.' },
    { titulo: 'El dinero', texto: 'Se paga casi todo en efectivo. No se pueden sacar del país más de 2.000 dírhams.' },
    { titulo: 'El dron, en casa', texto: 'Están prohibidos y los retienen en la aduana.' },
  ],
}
