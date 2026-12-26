import { fotosDestino as f } from '../../fotosViajes'
import { sevilla } from '../sevilla'
import { montar } from './montar'

export const sevillaMovil = montar(sevilla, {
  alli: 'Ya en Sevilla',
  pasos: {
    antes: { foto: f['sevilla-calle'], frase: 'Cuándo ir y cuánto cuesta', relato: 'En agosto se vive de noche; en Semana Santa y Feria se reserva con meses. Empieza por el calendario.' },
    ruta: { foto: f['sevilla-setas-aire'], frase: '2, 3 o 4 días', relato: 'Lo grande a primera hora, la siesta en serio y la calle cuando cae el sol.', puente: 'Ya tienes fechas. Toca repartir los días.' },
    visitar: { foto: f['sevilla-alcazar'], frase: 'Patios, torres, azulejos y barrios', relato: 'Abre la carpeta de una zona. Dentro tienes cada sitio, lo que cuesta y su mapa.', puente: 'Con los días repartidos, mira qué hay en cada barrio.' },
    dormir: { foto: f['sevilla-giralda'], frase: 'Hoteles por barrio, con su enlace', relato: 'Santa Cruz para estar en medio, Triana para el río, la Alameda para salir.', puente: 'Ya sabes qué ver. Ahora, dónde dejar la maleta.' },
    comer: { foto: f['plato-salmorejo'], frase: '9 tapas y dónde pedirlas', relato: 'Una tapa y una caña en cada bar, y al siguiente. Sentarse a cenar es opcional.', puente: 'La cama está. Falta la cena.' },
    moverte: { foto: f['sevilla-torre-oro'], frase: 'A pie, tranvía y bici', relato: 'Es plana y se anda entera. Lo que hay que esquivar son las horas de sol.', puente: 'Con la tripa llena, a la calle.' },
    consejos: { foto: f['sevilla-barcas'], frase: 'Lo que casi nadie cuenta', relato: 'Cosas que se aprenden al segundo día y vienen mejor el primero.', puente: 'Lo grande ya está. Quedan los detalles.' },
    preguntas: { foto: f['sevilla-puente'], frase: 'Respuestas cortas', relato: 'Lo que se suele preguntar antes de reservar.', puente: '¿Te queda alguna pregunta?' },
  },
  visitar: {
    'alcazar-santa-cruz': [
      ['Real Alcázar', 'Real Alcázar de Sevilla', f['sevilla-alcazar']],
      ['Catedral y Giralda', 'Catedral de Sevilla', f['sevilla-giralda']],
      ['El Salvador', 'Iglesia del Salvador, Sevilla'],
      ['Archivo de Indias', 'Archivo General de Indias, Sevilla'],
    ],
    triana: [
      ['Mercado y castillo de San Jorge', 'Mercado de Triana, Sevilla', f['sevilla-mercado']],
      ['Los corrales de vecinos', 'Calle Castilla, Triana, Sevilla'],
      ['Centro de la cerámica', 'Centro Cerámica Triana, Sevilla'],
    ],
    'centro-alameda': [
      ['Casa de Pilatos', 'Casa de Pilatos, Sevilla', f['sevilla-pilatos']],
      ['Las Setas', 'Setas de Sevilla', f['sevilla-setas']],
      ['Palacio de las Dueñas', 'Palacio de las Dueñas, Sevilla'],
      ['El Jueves, en la calle Feria', 'Mercadillo El Jueves, calle Feria, Sevilla'],
    ],
    'plaza-espana': [
      ['La plaza', 'Plaza de España, Sevilla', f['sevilla-barcas']],
      ['El parque', 'Parque de María Luisa, Sevilla'],
      ['Museo de Bellas Artes', 'Museo de Bellas Artes de Sevilla'],
    ],
  },
  platos: {
    'De cuchara y de guiso': [
      ['Salmorejo', f['plato-salmorejo']],
      ['Cola de toro', f['plato-rabo'], 'En la foto, un rabo guisado parecido'],
      ['Caracoles', f['plato-caracoles'], 'En la foto, unos caracoles servidos de otra forma'],
      ['Espinacas con garbanzos'],
    ],
    'En la barra': [
      ['Pavía de bacalao', f['plato-calamares'], 'En la foto, otra fritura: calamares'],
      ['Montadito de pringá'],
      ['Solomillo al whisky'],
      ['Serranito'],
    ],
    'Para merendar': [['Torrija y pestiño', f['plato-torrija'], 'En la foto, pan frito con sirope, parecido a la torrija']],
  },
  dormirEn: { 'alcazar-santa-cruz': 'Sevilla', triana: 'Sevilla', 'centro-alameda': 'Sevilla' },
})
