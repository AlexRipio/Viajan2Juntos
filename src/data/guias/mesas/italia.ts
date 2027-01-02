import { fotosDestino as f } from '../../fotosViajes'
import type { FichaMesa } from './montar'

/* Puntos, direcciones y horarios de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. El nombre y el texto son los de cada parada. Sin `en`, no se ha podido situar. */
export const mesasItalia: Record<string, FichaMesa> = {
  'Il Circolino': { en: [45.705153, 9.661618], foto: f['plato-ravioli'], pide: 'Casoncelli.', direccion: 'Vicolo Sant’Agata 19', horario: 'Todos los días, de 8:00 a 1:00', llegar: 'En la ciudad alta.' },
  'La Marianna': { en: [45.706386, 9.658057], pide: 'Helado de stracciatella.', direccion: 'Largo Colle Aperto', horario: 'Todos los días, de 7:30 a 24:00', llegar: 'Junto a la puerta de Sant’Alessandro, en la ciudad alta.' },
  'Caffè del Tasso': { en: [45.703771, 9.662891], pide: 'Un café en barra.', direccion: 'Piazza Vecchia', horario: 'De domingo a viernes, de 8:00 a 22:00. Sábado, hasta la 1:00', llegar: 'En la misma plaza.' },
  'Osteria al Duca': { en: [45.44345, 10.999386], pide: 'Pastissada de caballo o bigoli con ragú de asno.', direccion: 'Via Arche Scaligere 2', llegar: 'En el centro, junto a las tumbas de los Scaligeri.' },
  'Osteria del Bugiardo': { en: [45.442964, 10.995569], pide: 'Un vino de Valpolicella y una tabla.', direccion: 'Corso Porta Borsari 17a', llegar: 'En la calle peatonal que va a la plaza delle Erbe.' },
  'Osteria Ponte Pietra': { en: [45.447374, 10.999579], direccion: 'Via Ponte Pietra', horario: 'De 12:00 a 15:00 y de 19:30 a 23:00', llegar: 'Al lado del puente de piedra.' },
  'Antica Bottega del Vino': { en: [45.441642, 10.997109], pide: 'Risotto al Amarone.', direccion: 'Vicolo Scudo di Francia', llegar: 'En una calle corta que sale de Via Mazzini.' },
  'All’Arco': { en: [45.438868, 12.334052], foto: f['plato-cicchetti'], pide: 'Los cicchetti del día.', direccion: 'San Polo 436', horario: 'De lunes a sábado, de 10:00 a 14:30', llegar: 'A un minuto del mercado de Rialto.' },
  'Al Mercà': { en: [45.438971, 12.335029], pide: 'Un spritz y un bocadillito.', direccion: 'San Polo 213', llegar: 'En una plaza pegada al mercado de Rialto.' },
  'Cantinone Già Schiavi': { en: [45.430897, 12.326667], direccion: 'Fondamenta Nani 992', horario: 'De lunes a sábado, de 8:30 a 20:30', llegar: 'En Dorsoduro, frente al taller de góndolas de San Trovaso.' },
  'Cantina Do Spade': { en: [45.439178, 12.333394], pide: 'Las frituras calientes.', direccion: 'San Polo 860', horario: 'De 10:00 a 15:00 y de 18:00 a 22:00. Martes, solo por la tarde', llegar: 'En un callejón detrás del mercado de Rialto.' },
  'Bacareto da Lele': { en: [45.437549, 12.321255], pide: 'Una ombra y un panecillo.', horario: 'Todos los días, de 6:00 a 24:00', llegar: 'Entre Piazzale Roma y los Frari. Queda de camino a la estación.' },
}
