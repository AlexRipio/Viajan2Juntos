import { fotosDestino as f } from '../../fotosViajes'
import { marrakech } from '../marrakech-desierto'
import { montar } from './montar'

export const marrakechMovil = montar(marrakech, {
  alli: 'Ya en Marruecos',
  pasos: {
    antes: { foto: f['marrakech-atlas'], frase: 'Cuándo ir, papeles y dirhams', relato: 'Mira el calor y el calendario de Ramadán antes de comprar nada. Luego, el pasaporte.' },
    ruta: { foto: f['merzouga-caravana'], frase: '3 días de ciudad o 6 con dunas', relato: 'La duda es siempre la misma: si te da tiempo a ir al desierto. Aquí tienes las dos versiones.', puente: 'Ya tienes fechas. Toca repartir los días.' },
    visitar: { foto: f['marrakech-ben-youssef'], frase: 'Palacios, zocos, jardines y dunas', relato: 'Abre la carpeta de una zona. Dentro tienes cada sitio, lo que cuesta y su mapa.', puente: 'Con la ruta hecha, mira qué hay en cada sitio.' },
    dormir: { foto: f['marrakech-azulejos'], frase: 'Riads y jaimas, con su enlace', relato: 'En la medina se duerme en un riad: puerta fea, patio precioso. En las dunas, en jaima.', puente: 'Ya sabes qué ver. Ahora, dónde dejar la mochila.' },
    comer: { foto: f['plato-tajin'], frase: '8 platos y dónde pedirlos', relato: 'Guisos de horas, pan para mojar y té muy dulce. El plato de la ciudad es la tanjia, no el tajín.', puente: 'La cama está. Falta la cena.' },
    moverte: { foto: f['marrakech-calle'], frase: 'Taxis, autobuses y el desierto', relato: 'Dentro de la medina, a pie. Para lo demás conviene saber el precio antes de subirse.', puente: 'Con la tripa llena, al camino.' },
    consejos: { foto: f['marrakech-especias'], frase: 'Lo que casi nadie cuenta', relato: 'Cosas que se aprenden al tercer día y vienen mejor el primero.', puente: 'Lo grande ya está. Quedan los detalles.' },
    preguntas: { foto: f['merzouga-descanso'], frase: 'Respuestas cortas', relato: 'Lo que se suele preguntar antes de comprar el vuelo.', puente: '¿Te queda alguna pregunta?' },
  },
  visitar: {
    medina: [
      ['Madraza Ben Youssef', 'Medersa Ben Youssef, Marrakech', f['marrakech-ben-youssef']],
      ['Palacio de la Bahía y El Badi', 'Palais Bahia, Marrakech', f['marrakech-bahia']],
      ['Tumbas saadíes', 'Tombeaux Saadiens, Marrakech'],
      ['Dar El Bacha', 'Dar El Bacha, Marrakech'],
      ['Le Jardin Secret', 'Le Jardin Secret, Marrakech'],
    ],
    gueliz: [
      ['Jardín Majorelle', 'Jardin Majorelle, Marrakech', f['marrakech-majorelle']],
      ['Sidi Ghanem', 'Sidi Ghanem, Marrakech'],
      ['Jardines de la Menara', 'Jardins de la Ménara, Marrakech'],
    ],
    merzouga: [
      ['El amanecer', 'Erg Chebbi, Merzouga', f['merzouga-amanecer']],
      ['Noche en el campamento', 'Merzouga desert camps', f['merzouga-caravana']],
      ['Khamlia', 'Khamlia, Merzouga'],
    ],
    'agafay-zagora': [
      ['Atardecer y cena en Agafay', 'Agafay Desert, Marrakech', f['marrakech-agafay']],
      ['Zagora en dos días', 'Zagora, Marruecos'],
    ],
  },
  platos: {
    'De olla y brasa': [['Tajín', f['plato-tajin']], ['Cuscús', f['plato-cuscus']], ['Tanjia'], ['Pastilla']],
    'En la plaza': [['Harira', f['plato-harira']], ['Caracoles', f['plato-caracoles'], 'En la foto, unos caracoles servidos de otra forma'], ['Msemen']],
    'Para acabar': [['Té con menta', f['plato-te-menta']]],
  },
  dormirEn: { medina: 'Marrakech', merzouga: 'Merzouga' },
  sinRestaurantes: ['merzouga'],
})
