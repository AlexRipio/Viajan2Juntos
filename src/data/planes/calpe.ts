import type { Plan } from './tipos'

/*
 * Entradas y horarios: los de la guía. Consultado además el 26/12/2026: camas, hoteles.com y logitravel.com (precios de temporada baja;
 * lo que suben en verano es una estimación nuestra); aeropuerto, Rome2Rio (autobús directo 7–12 €) y traveltheworld.es (traslado 60–80 €).
 */
export const calpe: Plan = {
  aeropuerto: { iata: 'ALC', nombre: 'Alicante' },
  aterriza: 0,
  noches: [1, 5],
  paradas: [{
    parada: 'playas', nombre: 'Calpe', zona: 'Calpe, España', noches: [1, 5], valor: [], gustos: { playa: 1 }, dias: [],
    camas: { barato: { hotel: 'Porto Calpe', precio: 68 }, medio: { hotel: 'Hotel Bahía Calpe', precio: 80 }, especial: { hotel: 'AR Roca Esmeralda', precio: 120 } },
  }],
  visitas: [
    { id: 'penon', nombre: 'Peñón de Ifach', plan: 'Peñón de Ifach a primera hora. Hasta el túnel es un paseo; la cumbre pide reserva gratuita.', entradas: 0, valor: 10, zona: 'puerto', cuando: 'mañana', gustos: { naturaleza: 1 } },
    { id: 'fossa', nombre: 'La Fossa', plan: 'Arroz en el puerto y playa de La Fossa, con el Peñón encima.', entradas: 0, valor: 6.5, zona: 'puerto', floja: { meses: [11, 12, 1, 2, 3], por: 0.6 }, gustos: { playa: 1 } },
    { id: 'reina', nombre: 'Baños de la Reina y el Arenal', plan: 'Baños de la Reina con gafas de bucear y paseo del Arenal.', entradas: 0, valor: 7, zona: 'arenal', gustos: { playa: 1, cultura: 0.5 } },
    { id: 'salinas', nombre: 'Las salinas', plan: 'Vuelta a las salinas, con flamencos buena parte del año.', entradas: 0, valor: 5, zona: 'arenal', gustos: { naturaleza: 0.9 } },
    { id: 'casco', nombre: 'Casco antiguo', plan: 'Casco antiguo: calle Puchalt, el Torreón de la Peça y cena en la plaza.', entradas: 0, valor: 6, zona: 'arenal', cuando: 'tarde', gustos: { cultura: 1 } },
    { id: 'manzanera', nombre: 'La Manzanera y las calas', plan: 'Calas de la Manzanera y Les Urques, con la Muralla Roja vista desde fuera: es privada.', entradas: 0, valor: 7, zona: 'calas', gustos: { playa: 0.9, cultura: 0.5 } },
    { id: 'altea', nombre: 'Altea', plan: 'Altea en TRAM: cuestas blancas, atardecer y cena. El billete se compra en la máquina.', entradas: 0, valor: 7.5, zona: 'fuera', cuando: 'tarde', gustos: { cultura: 1 } },
    { id: 'algar', nombre: 'Guadalest y Fuentes del Algar', plan: 'Guadalest antes de las 11:00 y las pozas heladas de Algar. Hace falta coche, que se paga aparte.', entradas: 5, valor: 13, zona: 'fuera', mitades: 2, floja: { meses: [11, 12, 1, 2], por: 0.6 }, gustos: { naturaleza: 1, cultura: 0.4 } },
    { id: 'olta', nombre: 'Sierra de Oltà', plan: 'Ruta por la sierra de Oltà, detrás del pueblo.', entradas: 0, valor: 4.5, zona: 'oltà', cuando: 'mañana', floja: { meses: [6, 7, 8, 9], por: 0.4 }, gustos: { naturaleza: 1 } },
  ],
  saltos: {
    'avion>playas': { horas: 1, coche: 75, texto: 'Traslado privado del aeropuerto de Alicante a Calpe, cerca de una hora.', publico: { horas: 2, precio: 12, texto: 'Autobús directo del aeropuerto de Alicante a Calpe, casi dos horas.' } },
    'playas>avion': { horas: 1, coche: 75, texto: 'Traslado privado al aeropuerto de Alicante, cerca de una hora.', publico: { horas: 2, precio: 12, texto: 'Autobús directo al aeropuerto de Alicante, casi dos horas.' } },
  },
  medios: { publico: 'en autobús', coche: 'con traslado desde el aeropuerto' },
  alta: { meses: [7, 8], por: 1.8 },
  sinAvion: { titulo: 'En tren', texto: 'Hasta Alicante. De ahí a Calpe, autobús o TRAM', url: 'https://www.renfe.com/es/es' },
  avisos: [
    { meses: [7, 8], texto: 'Playa llena y calor. El Peñón, solo a primera hora.' },
    { meses: [1], texto: 'Muchos restaurantes cierran unas semanas en enero.' },
  ],
  comida: { barato: 20, medio: 35, especial: 55 },
  papeles: [
    { titulo: 'La reserva del Peñón', texto: 'Gratis, una por persona y día, también para niños. Se abre unos 9 o 10 días antes en la web de parques naturales de la Generalitat Valenciana.' },
    { titulo: 'En la maleta', texto: 'Zapatilla con suela que agarre, escarpines y gafas de bucear.' },
  ],
}
