import { fotosDestino as f } from '../../fotosViajes'
import type { FichaMesa } from './montar'

/* Puntos, direcciones y horarios de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. El nombre y el texto son los de cada parada. Sin `en`, no se ha podido situar. */
export const mesasRoma: Record<string, FichaMesa> = {
  'La fuente de Monti': { en: [41.894873, 12.490846], direccion: 'Piazza della Madonna dei Monti', llegar: 'Es la fuente de la plaza, en el centro del barrio de Monti.', mapa: 'Fontana dei Catecumeni, Piazza della Madonna dei Monti, Roma' },
  'Armando al Pantheon': { en: [41.89906, 12.476199], foto: f['plato-amatriciana'], direccion: 'Salita de’ Crescenzi 31', horario: 'De lunes a viernes, de 12:30 a 15:00 y de 19:00 a 23:00. Sábado, de 12:30 a 15:00', llegar: 'A un paso del Panteón.' },
  'Roscioli': { en: [41.89422, 12.47426], foto: f['plato-carbonara'], pide: 'La carbonara.', direccion: 'Via dei Giubbonari 21', horario: 'De lunes a sábado, de 9:00 a 24:00', llegar: 'Cerca de Campo de’ Fiori.', mapa: 'Salumeria Roscioli, Via dei Giubbonari 21, Roma' },
  'Pizzarium': { en: [41.906697, 12.446661], pide: 'Dos o tres trozos distintos, al peso.', direccion: 'Via della Meloria 43', horario: 'De lunes a sábado, de 11:00 a 22:00. Domingo, de 12:00 a 16:00 y de 18:00 a 22:00', llegar: 'Al lado de la parada de metro Cipro, detrás de los Museos Vaticanos.' },
  'Da Enzo al 29': { en: [41.888086, 12.477807], direccion: 'Via dei Vascellari 29', horario: 'De lunes a sábado, de 12:30 a 15:00 y de 19:30 a 23:00', llegar: 'En el lado tranquilo del Trastevere.' },
  'Supplì Roma': { en: [41.887137, 12.471738], foto: f['plato-suppli'], pide: 'Un supplì recién frito.', direccion: 'Via di San Francesco a Ripa 137', horario: 'De lunes a sábado, de 10:00 a 22:00', llegar: 'En el Trastevere.' },
  'Da Giggetto': { en: [41.892658, 12.478369], foto: f['plato-alcachofas'], pide: 'Alcachofa a la judía.', direccion: 'Via del Portico d’Ottavia 21', llegar: 'En la calle principal del Gueto, junto al Pórtico de Octavia.' },
  'Mordi e Vai': { en: [41.877565, 12.47335], pide: 'El bocadillo de ternera guisada.', direccion: 'Mercado de Testaccio, puesto 66', horario: 'El mercado abre de lunes a sábado, de 7:00 a 15:30', llegar: 'Dentro del mercado, por el lado de Via Beniamino Franklin.' },
  'Mercato Primi Piatti': { en: [41.877749, 12.47367], foto: f['plato-cacio'], direccion: 'Mercado de Testaccio', horario: 'El mercado abre de lunes a sábado, de 7:00 a 15:30', llegar: 'El punto es el mercado, no el puesto exacto.', mapa: 'Mercato di Testaccio, Roma' },
  'Flavio al Velavevodetto': { en: [41.876632, 12.476085], foto: f['plato-rabo'], pide: 'Carbonara, gricia o rabo.', direccion: 'Via di Monte Testaccio 97', llegar: 'Al pie del monte de ánforas.' },
  'Trapizzino': { en: [41.879711, 12.473764], direccion: 'Via Giovanni Branca 88', horario: 'De martes a jueves, de 12:00 a 24:00. Viernes y sábado, hasta la 1:00', llegar: 'En el centro de Testaccio.' },
}
