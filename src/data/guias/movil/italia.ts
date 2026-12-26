import { fotosDestino as f } from '../../fotosViajes'
import { italia } from '../italia-2025'
import { montar } from './montar'

export const italiaMovil = montar(italia, {
  alli: 'Ya en Italia',
  pasos: {
    antes: { foto: f['bergamo-colina'], frase: 'Cuándo ir, papeles y precios', relato: 'Elige bien el mes: Venecia en agosto y Venecia en noviembre son dos ciudades.' },
    ruta: { foto: f['verona-puente'], frase: '4 o 7 días, en tren', relato: 'Tres ciudades en la misma línea. Entras por una punta y sales por la otra, sin repetir camino.', puente: 'Ya tienes fechas. Toca repartir los días.' },
    visitar: { foto: f['venecia-san-marcos'], frase: 'Murallas, una arena romana y canales', relato: 'Abre la carpeta de una ciudad. Dentro tienes cada sitio, lo que cuesta y su mapa.', puente: 'Con la ruta hecha, mira qué te espera en cada ciudad.' },
    dormir: { foto: f['venecia-canal'], frase: 'Hoteles por ciudad, con su enlace', relato: 'En Bérgamo y Verona se elige barrio. En Venecia, dentro o fuera de la isla.', puente: 'Ya sabes qué ver. Ahora, dónde dejar la maleta.' },
    comer: { foto: f['plato-cicchetti'], frase: '8 platos y dónde pedirlos', relato: 'De los casoncelli de Bérgamo a los cicchetti de Venecia. Cambias de ciudad y cambia la carta.', puente: 'La cama está. Falta la cena.' },
    moverte: { foto: f['venecia-gran-canal'], frase: 'Trenes, vaporetto y funicular', relato: 'El coche sobra. Tren entre ciudades y, en cada una, los pies.', puente: 'Con la tripa llena, al tren.' },
    consejos: { foto: f['bergamo-puerta'], frase: 'Lo que casi nadie cuenta', relato: 'Cosas que se aprenden al tercer día y vienen mejor el primero.', puente: 'Lo grande ya está. Quedan los detalles.' },
    preguntas: { foto: f['venecia-atardecer'], frase: 'Respuestas cortas', relato: 'Lo que se suele preguntar antes de comprar el vuelo.', puente: '¿Te queda alguna pregunta?' },
  },
  visitar: {
    bergamo: [
      ['Piazza Vecchia y Santa Maria Maggiore', 'Piazza Vecchia, Bergamo', f['bergamo-colleoni']],
      ['El Campanone', 'Campanone, Bergamo', f['bergamo-campanone']],
      ['Las murallas', 'Porta San Giacomo, Bergamo', f['bergamo-murallas']],
      ['San Vigilio', 'Castello di San Vigilio, Bergamo'],
    ],
    verona: [
      ['La Arena', 'Arena di Verona', f['verona-arena']],
      ['Casa de Julieta', 'Casa di Giulietta, Verona', f['verona-julieta']],
      ['Castel San Pietro', 'Castel San Pietro, Verona', f['verona-vista']],
      ['Castelvecchio y su puente', 'Castelvecchio, Verona', f['verona-castelvecchio']],
      ['Torre dei Lamberti', 'Torre dei Lamberti, Verona', f['verona-tejados']],
    ],
    venecia: [
      ['San Marcos, a deshora', 'Piazza San Marco, Venezia', f['venecia-san-marcos']],
      ['Burano, Torcello y Murano', 'Burano, Venezia', f['venecia-burano']],
      ['Cannaregio', 'Cannaregio, Venezia'],
      ['Dorsoduro y Castello', 'Dorsoduro, Venezia'],
    ],
  },
  platos: {
    'En Venecia': [['Cicchetti', f['plato-cicchetti']], ['Sarde in saor'], ['Bigoli']],
    'En Bérgamo': [['Casoncelli', f['plato-ravioli'], 'En la foto, raviolis parecidos'], ['Polenta taragna']],
    'En Verona': [['Pandoro', f['plato-pandoro']], ['Risotto al Amarone'], ['Pastissada de caval']],
  },
  dormirEn: { bergamo: 'Bergamo', verona: 'Verona', venecia: 'Venezia' },
  hoteles: {
    'Zona Città Alta': ['GombitHotel', 'Hotel Piazza Vecchia', 'Il Sole'],
    'Zona Città Bassa': ['Hotel Excelsior San Marco', 'Arli', 'Antico Ducato'],
    'Borgo Santa Caterina': ['The Key Of Bergamo', 'Residenza del Borgo'],
    'Junto al aeropuerto': ['NH Orio al Serio'],
    'Città Antica': ['NH Collection Palazzo Verona', 'Relais Balcone di Giulietta'],
    Veronetta: ['B&B Verona Centro', 'The Hostello'],
    'San Zeno': ['Arena Suite', 'La Nuova Corte'],
    Cittadella: ['StraVagante Hostel'],
    'Hotel Bologna o Leonardo': 'Mestre, Venezia',
  },
})
