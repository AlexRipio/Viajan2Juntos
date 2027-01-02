import type { FichaMesa } from './montar'

/* Puntos, direcciones y horarios de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. El nombre y el texto son los de cada parada. Sin `en`, no se ha podido situar. */
export const mesasSevilla: Record<string, FichaMesa> = {
  'Bodega Santa Cruz, Las Columnas': { en: [37.386039, -5.990767], pide: 'Montadito de pringá.', direccion: 'Calle Rodrigo Caro 1', horario: 'Todos los días, de 11:30 a 24:00', llegar: 'A la vuelta de la Catedral, en la entrada del barrio de Santa Cruz.', mapa: 'Bodega Santa Cruz Las Columnas, Calle Rodrigo Caro 1, Sevilla' },
  'Casa Morales': { en: [37.386527, -5.994614], direccion: 'Calle García de Vinuesa 11', horario: 'De lunes a sábado, de 12:00 a 16:00 y de 20:00 a 24:00', llegar: 'Cruzando la avenida de la Constitución desde la Catedral.' },
  'Bar Santa Teresa': { pide: 'Papas con jamón.' },
  'Las Golondrinas': { en: [37.384104, -6.005603], pide: 'Punta de solomillo y champiñones a la plancha.', direccion: 'Calle Pagés del Corro 76', horario: 'Todos los días, de 13:00 a 16:00 y de 20:30 a 24:00', llegar: 'En Triana, a unas calles del mercado.' },
  'Casa Cuesta': { en: [37.386027, -6.004411], pide: 'Menudo o croquetas.', direccion: 'Calle Castilla 1', horario: 'De lunes a sábado, de 8:00 a 24:00. Domingo, desde las 12:00', llegar: 'En Triana, al lado del mercado.' },
  'Puestos del mercado': { en: [37.385749, -6.00355], pide: 'Pescado frito u ostras.', direccion: 'Mercado de Triana, calle San Jorge', horario: 'De lunes a sábado, de 9:00 a 17:00. Domingo, desde las 10:00', llegar: 'Nada más cruzar el puente de Triana.', mapa: 'Mercado de Triana, Sevilla' },
  'El Rinconcillo': { en: [37.39334, -5.988294], pide: 'Espinacas con garbanzos y pavía de bacalao.', direccion: 'Calle Gerona 40', llegar: 'En el centro, al norte de las Setas.' },
  'Eslava': { en: [37.397549, -5.996924], pide: 'Huevo sobre bizcocho de setas y el cigarro para Bécquer.', direccion: 'Calle Eslava 3', horario: 'De lunes a sábado, de 12:30 a 24:00. Domingo, hasta las 17:00', llegar: 'Junto a la plaza de San Lorenzo.' },
  'La Brunilda': { en: [37.388319, -5.999398], direccion: 'Calle Galera', llegar: 'En el Arenal, entre la Maestranza y el museo.' },
  'Bodega Dos de Mayo': { en: [37.395127, -5.997103], pide: 'Las frituras.', direccion: 'Plaza de la Gavidia', llegar: 'En la misma plaza, al sur de San Lorenzo.' },
  'Casa Manolo León': { en: [37.399858, -5.997086], direccion: 'Calle Guadalquivir 8', llegar: 'En San Lorenzo, cerca de la Alameda.' },
  'Antigua Abacería de San Lorenzo': { en: [37.397843, -5.997565], direccion: 'Calle Teodosio 53', llegar: 'En San Lorenzo, a una calle de Eslava.' },
}
