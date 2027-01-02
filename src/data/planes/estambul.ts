import type { Plan } from './tipos'

/*
 * Entradas, horarios, transporte y camas: los de la guía, a unas 56 liras por euro.
 * La subida de primavera y lo que se gasta en comer son estimaciones nuestras.
 */
export const estambul: Plan = {
  aeropuerto: { iata: 'IST', nombre: 'Estambul' },
  aterriza: 0,
  noches: [1, 6],
  paradas: [{
    parada: 'sultanahmet', nombre: 'Estambul', zona: 'Estambul, Turquía', noches: [1, 6], valor: [], gustos: { cultura: 1 }, dias: [],
    camas: { barato: { hotel: 'Hotel Peninsula', precio: 50 }, medio: { hotel: 'Hotel Empress Zoe', precio: 110 }, especial: { precio: 180 } },
  }],
  visitas: [
    { id: 'santa-sofia', nombre: 'Santa Sofía', plan: 'Santa Sofía a las 9:00, con hombros y piernas cubiertos.', entradas: 25, valor: 9, zona: 'sultanahmet', cuando: 'mañana', gustos: { cultura: 1 } },
    { id: 'azul', nombre: 'Mezquita Azul', plan: 'Mezquita Azul entre dos rezos y la plaza del hipódromo.', entradas: 0, valor: 8, zona: 'sultanahmet', gustos: { cultura: 1 } },
    { id: 'cisterna', nombre: 'Cisterna Basílica', plan: 'Cisterna Basílica y té con vistas a Santa Sofía.', entradas: 40, valor: 6, zona: 'sultanahmet', gustos: { cultura: 1 } },
    { id: 'topkapi', nombre: 'Topkapi', plan: 'Palacio de Topkapi, empezando por el Harén. Después, el parque Gülhane.', entradas: 59, valor: 8, zona: 'sultanahmet', cuando: 'mañana', cierra: [2], gustos: { cultura: 1 } },
    { id: 'bazar', nombre: 'Gran Bazar y especias', plan: 'Gran Bazar, bajada por Mahmutpasa y Bazar de las Especias.', entradas: 0, valor: 8, zona: 'bazares', cierra: [0], gustos: { cultura: 0.8 } },
    { id: 'suleymaniye', nombre: 'Süleymaniye', plan: 'Mezquita de Süleymaniye, judías con arroz enfrente y vistas desde el jardín.', entradas: 0, valor: 7.5, zona: 'bazares', gustos: { cultura: 1 } },
    { id: 'galata', nombre: 'Gálata y Karaköy', plan: 'Cuestas de Gálata, baklava en Karaköy y el puente al atardecer.', entradas: 0, valor: 7.5, zona: 'galata', cuando: 'tarde', gustos: { cultura: 0.8 } },
    { id: 'beyoglu', nombre: 'Cihangir e Istiklal', plan: 'Desayuno largo en Cihangir, Istiklal y un café en Mandabatmaz.', entradas: 0, valor: 6.5, zona: 'galata', cuando: 'mañana', gustos: { cultura: 0.6 } },
    { id: 'balat', nombre: 'Balat y Fener', plan: 'Casas de colores de Balat e iglesia búlgara de hierro.', entradas: 0, valor: 6.5, zona: 'balat', gustos: { cultura: 0.8 } },
    { id: 'cora', nombre: 'San Salvador de Cora', plan: 'Mosaicos de San Salvador de Cora.', entradas: 20, valor: 5.5, zona: 'balat', cierra: [5], gustos: { cultura: 1 } },
    { id: 'dolmabahce', nombre: 'Dolmabahçe', plan: 'Palacio de Dolmabahçe y mercado de Besiktas.', entradas: 45, valor: 5, zona: 'bosforo', cuando: 'mañana', cierra: [1], gustos: { cultura: 1 } },
    { id: 'ortakoy', nombre: 'Bósforo y Ortaköy', plan: 'Crucero público corto por el Bósforo, que sale a las 14:40 de Eminönü.', entradas: 6, valor: 7, zona: 'bosforo', cuando: 'tarde', gustos: { naturaleza: 0.7, cultura: 0.5 } },
    { id: 'uskudar', nombre: 'Üsküdar', plan: 'Ferry a Üsküdar y té frente a la Torre de la Doncella.', entradas: 0, valor: 7, zona: 'asia', cuando: 'tarde', gustos: { cultura: 0.6, naturaleza: 0.4 } },
    { id: 'kadikoy', nombre: 'Kadiköy y Moda', plan: 'Ferry a Kadiköy, comida en el mercado y paseo por Moda.', entradas: 0, valor: 7.2, zona: 'asia', gustos: { cultura: 0.6, naturaleza: 0.4 } },
  ],
  saltos: {
    'avion>sultanahmet': { horas: 1.2, coche: 45, texto: 'Del aeropuerto al centro en taxi, con taxímetro. El importe es una estimación.', publico: { horas: 1.8, precio: 9, texto: 'Autobús Havaist a Sultanahmet, 470 liras. El metro M11 sale más barato y pide un transbordo o dos.' } },
    'sultanahmet>avion': { horas: 1.2, coche: 45, texto: 'Taxi al aeropuerto, con taxímetro.', publico: { horas: 1.8, precio: 9, texto: 'Autobús Havaist al aeropuerto. Sal con margen por el tráfico.' } },
  },
  porDia: { publico: 4, coche: 25 },
  alta: { meses: [4, 5, 6, 9, 10], por: 1.2 },
  avisos: [
    { meses: [2, 3], texto: 'En 2027, Ramadán va del 8 de febrero al 8 de marzo, con fiesta hasta el 11. Se visita todo, con otros horarios.' },
    { meses: [5], texto: 'La fiesta del Sacrificio de 2027 cae del 16 al 19 de mayo. El Gran Bazar cierra y los transportes van llenos.' },
    { meses: [7, 8], texto: 'Calor húmedo. Madruga y deja los barcos para la tarde.' },
    { meses: [12, 1, 2], texto: 'Frío, lluvia y algún día de nieve. Lleva calzado que agarre en las cuestas.' },
  ],
  comida: { barato: 20, medio: 40, especial: 70 },
  papeles: [
    { titulo: 'DNI o pasaporte', texto: 'Con seis meses de validez desde la llegada. Sin visado hasta 90 días.' },
    { titulo: 'Seguro de viaje', texto: 'La tarjeta sanitaria europea no sirve en Turquía.' },
    { titulo: 'Internet', texto: 'Turquía no entra en el roaming europeo.' },
  ],
}
