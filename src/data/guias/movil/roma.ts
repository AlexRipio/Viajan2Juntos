import { fotosDestino as f } from '../../fotosViajes'
import { roma } from '../roma-2026'
import { montar } from './montar'

export const romaMovil = montar(roma, {
  alli: 'Ya en Roma',
  pasos: {
    antes: { foto: f['roma-conciliazione'], frase: 'Cuándo ir, entradas y dinero', relato: 'Las fechas mandan, y las entradas del Coliseo también: salen a la venta 30 días antes.' },
    ruta: { foto: f['roma-coliseo-aire'], frase: '3 o 5 días, uno a uno', relato: 'Todo parece cerca en el mapa y al final del día has andado 20.000 pasos. Mejor un barrio por jornada.', puente: 'Ya tienes fechas. Toca repartir los días.' },
    visitar: { foto: f['roma-foro'], frase: 'Ruinas, iglesias, plazas y miradores', relato: 'Abre la carpeta de un barrio. Dentro tienes cada sitio, lo que cuesta y su mapa.', puente: 'Con los días repartidos, mira qué hay en cada barrio.' },
    dormir: { foto: f['roma-trastevere'], frase: 'Hoteles por barrio, con su enlace', relato: 'Elige barrio primero y hotel después. Los precios se mueven: míralos con tus fechas.', puente: 'Ya sabes qué ver. Ahora, dónde dejar la maleta.' },
    comer: { foto: f['plato-carbonara'], frase: '9 platos y dónde pedirlos', relato: 'Cuatro pastas, una croqueta de arroz y un bollo de nata. Con eso ya has comido en Roma.', puente: 'La cama está. Falta la cena.' },
    moverte: { foto: f['roma-tiber'], frase: 'A pie, metro, bus y aeropuerto', relato: 'Se anda casi siempre. El transporte es para llegar, volver y salvar las cuestas.', puente: 'Con la tripa llena, a caminar.' },
    consejos: { foto: f['roma-coliseo-noche'], frase: 'Lo que casi nadie cuenta', relato: 'Cosas que se aprenden al tercer día y vienen mejor el primero.', puente: 'Lo grande ya está. Quedan los detalles.' },
    preguntas: { foto: f['roma-trevi-noche'], frase: 'Respuestas cortas', relato: 'Lo que se suele preguntar antes de comprar el vuelo.', puente: '¿Te queda alguna pregunta?' },
  },
  visitar: {
    'coliseo-monti': [
      ['Coliseo, Foro y Palatino', 'Colosseo, Roma', f['roma-coliseo-noche']],
      ['Domus Aurea', 'Domus Aurea, Roma'],
      ['Monti sin mapa', 'Piazza della Madonna dei Monti, Roma'],
    ],
    centro: [
      ['Panteón', 'Pantheon, Roma', f['roma-panteon']],
      ['Fontana di Trevi', 'Fontana di Trevi, Roma', f['roma-trevi-lado']],
      ['Museos Capitolinos', 'Musei Capitolini, Roma', f['roma-campidoglio']],
      ['Tres iglesias con cuadros de museo', 'San Luigi dei Francesi, Roma'],
    ],
    'vaticano-prati': [
      ['Museos Vaticanos', 'Musei Vaticani', f['roma-mapas']],
      ['Basílica y cúpula', 'Basilica di San Pietro, Vaticano', f['roma-vaticano']],
      ['Castel Sant’Angelo', 'Castel Sant\'Angelo, Roma', f['roma-castel']],
    ],
    trastevere: [
      ['Santa Maria in Trastevere', 'Basilica di Santa Maria in Trastevere, Roma', f['roma-santa-maria']],
      ['Gianicolo', 'Terrazza del Gianicolo, Roma'],
      ['El Gueto', 'Portico d\'Ottavia, Roma'],
    ],
    'testaccio-aventino': [
      ['Jardín de los naranjos', 'Giardino degli Aranci, Roma', f['roma-naranjos']],
      ['Mercado de Testaccio', 'Mercato Testaccio, Roma'],
      ['La cerradura del Aventino', 'Buco della serratura dell\'Ordine di Malta, Roma'],
      ['Cementerio no católico', 'Cimitero Acattolico, Roma'],
    ],
    borghese: [
      ['Galería Borghese', 'Galleria Borghese, Roma', f['roma-lago']],
      ['Plaza de España', 'Piazza di Spagna, Roma', f['roma-plaza-espana']],
      ['Terraza del Pincio', 'Terrazza del Pincio, Roma'],
    ],
  },
  platos: {
    'Las cuatro pastas': [
      ['Carbonara', f['plato-carbonara']],
      ['Cacio e pepe', f['plato-cacio']],
      ['Amatriciana', f['plato-amatriciana'], 'En la foto, con rigatoni en vez de bucatini'],
      ['Gricia'],
    ],
    'Para picar': [['Supplì', f['plato-suppli'], 'En la foto, arancini, los primos sicilianos'], ['Maritozzo']],
    'Verdura y cuchara': [
      ['Alcachofas', f['plato-alcachofas'], 'En la foto, alcachofas en aceite'],
      ['Coda alla vaccinara', f['plato-rabo'], 'En la foto, un rabo guisado parecido'],
      ['Puntarelle'],
    ],
  },
  dormirEn: { 'coliseo-monti': 'Roma', centro: 'Roma', 'vaticano-prati': 'Roma', trastevere: 'Roma', 'testaccio-aventino': 'Roma' },
  hoteles: { 'Apartamento en Testaccio': 'Testaccio, Roma' },
})
