import { fotosDestino as f } from '../../fotosViajes'
import type { FichaMesa } from './montar'

/* Puntos, direcciones y horarios de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. El nombre y el texto son los de cada parada. Sin `en`, no se ha podido situar. */
export const mesasMalaga: Record<string, FichaMesa> = {
  'Antigua Casa de Guardia': { en: [36.717813, -4.423311], pide: 'Un pajarete y unas gambas.', direccion: 'Alameda Principal 18', horario: 'De lunes a jueves, de 10:00 a 22:00. Viernes y sábado, hasta las 22:45. Domingo, de 11:00 a 15:00', llegar: 'En el centro, a una calle del mercado de Atarazanas.' },
  'Casa Aranda': { en: [36.718953, -4.423144], pide: 'Tejeringos con chocolate.', direccion: 'Calle Herrería del Rey 2', llegar: 'Entre el mercado de Atarazanas y la calle Larios. Ocupa varios locales de la misma calle.' },
  'Uvedoble Taberna': { en: [36.720467, -4.417528], foto: f['plato-calamares'], pide: 'Fideos negros con calamaritos.', direccion: 'Calle Alcazabilla 1', llegar: 'Cerca de la entrada de la Alcazaba.' },
  'Cortijo de Pepe': { en: [36.722895, -4.417824], direccion: 'Plaza de la Merced 2', llegar: 'En la misma plaza.' },
  'El Pimpi': { en: [36.721797, -4.418042], direccion: 'Calle Granada 62', llegar: 'Entre la calle Granada y el teatro romano.' },
  'Barras del mercado': { en: [36.718427, -4.424052], pide: 'Fritura y conchas finas.', direccion: 'Mercado de Atarazanas, calle Atarazanas 10', horario: 'De lunes a sábado, de 9:00 a 14:00', llegar: 'Dentro del mercado.', mapa: 'Mercado de Atarazanas, Málaga' },
  'Miguelito El Cariñoso': { en: [36.720611, -4.371372], foto: f['plato-espeto'], pide: 'Un espeto de sardinas.', direccion: 'Paseo Marítimo El Pedregal', llegar: 'En el paseo de Pedregalejo.' },
  'El Tintero': { en: [36.716888, -4.348094], direccion: 'Avenida Salvador Allende 340', horario: 'Todos los días, de 12:00 a 24:00', llegar: 'Al final de la playa de El Palo. Hay parada de autobús al lado.' },
  'Hermanos Muñoz': { en: [36.71931, -4.367314], direccion: 'Paseo Marítimo El Pedregal', llegar: 'En el paseo de Pedregalejo.' },
  'Los Tres Cincos': { en: [36.766708, -4.40532], pide: 'El plato de los montes.', direccion: 'Carretera A-7000', llegar: 'En coche, subiendo a los montes.' },
  'El Boticario': { en: [36.770562, -4.386649], pide: 'Lomo de orza.', direccion: 'Carretera A-7000', llegar: 'En coche, algo más arriba que Los Tres Cincos.', mapa: 'Venta el Boticario, Málaga' },
  'Puerto del León': { en: [36.811183, -4.369287], pide: 'Chivo en salsa de almendras.', direccion: 'Carretera A-7000, km 14,5', llegar: 'En coche, en lo alto de los montes.', mapa: 'Venta Puerto del León, Málaga' },
}
