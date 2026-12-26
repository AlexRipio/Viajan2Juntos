import { fotosDestino as f } from '../../fotosViajes'
import { images } from '../../images'
import { malaga } from '../malaga'
import { montar } from './montar'

export const malagaMovil = montar(malaga, {
  alli: 'Ya en Málaga',
  pasos: {
    antes: { foto: f['malaga-atardecer'], frase: 'Cuándo ir y cuánto cuesta', relato: 'Se puede ir todo el año. Si cuadras un domingo, varios museos salen gratis.' },
    ruta: { foto: f['malaga-tejados'], frase: '2 o 3 días, y uno para salir', relato: 'Centro por la mañana, mar por la tarde. Con un día más, montaña.', puente: 'Ya tienes fechas. Toca repartir los días.' },
    visitar: { foto: f['malaga-alcazaba'], frase: 'Fortaleza, museos, playa y sierra', relato: 'Abre la carpeta de una zona. Dentro tienes cada sitio, lo que cuesta y su mapa.', puente: 'Con los días repartidos, mira qué hay en cada zona.' },
    dormir: { foto: f['malaga-calle'], frase: 'Por zonas, con su enlace', relato: 'Centro para ir a pie, Soho para dormir algo más, Pedregalejo para oír el mar.', puente: 'Ya sabes qué ver. Ahora, dónde dejar la maleta.' },
    comer: { foto: f['plato-espeto'], frase: '9 platos y dónde pedirlos', relato: 'Sardinas con los dedos, sopas frías y vino dulce en vaso pequeño.', puente: 'La cama está. Falta la cena.' },
    moverte: { foto: f['malaga-noche'], frase: 'A pie, bus, tren y coche', relato: 'La ciudad se anda. El coche solo hace falta para la sierra.', puente: 'Con la tripa llena, a moverse.' },
    consejos: { foto: f['malaga-plaza-toros'], frase: 'Lo que casi nadie cuenta', relato: 'Cosas que se aprenden al segundo día y vienen mejor el primero.', puente: 'Lo grande ya está. Quedan los detalles.' },
    preguntas: { foto: images.malagaMalagueta, frase: 'Respuestas cortas', relato: 'Lo que se suele preguntar antes de reservar.', puente: '¿Te queda alguna pregunta?' },
  },
  visitar: {
    centro: [
      ['Alcazaba', 'Alcazaba de Málaga', f['malaga-alcazaba']],
      ['Catedral', 'Catedral de Málaga', f['malaga-tejados']],
      ['Gibralfaro', 'Castillo de Gibralfaro, Málaga', f['malaga-plaza-toros']],
      ['Museo Picasso', 'Museo Picasso Málaga'],
      ['Museo de Málaga', 'Museo de Málaga, Palacio de la Aduana'],
    ],
    'soho-puerto': [
      ['Centre Pompidou', 'Centre Pompidou Málaga', f['malaga-pompidou']],
      ['Murales del Soho', 'Soho, Málaga'],
      ['Atarazanas', 'Mercado Central de Atarazanas, Málaga'],
    ],
    'pedregalejo-palo': [
      ['El paseo de los merenderos', 'Paseo Marítimo de Pedregalejo, Málaga', f['plato-espeto']],
      ['Peñón del Cuervo', 'Playa del Peñón del Cuervo, Málaga'],
    ],
    montes: [
      ['Jardín de La Concepción', 'Jardín Botánico Histórico La Concepción, Málaga'],
      ['La carretera de las ventas', 'A-7000, Montes de Málaga'],
    ],
    excursiones: [
      ['Caminito del Rey', 'Caminito del Rey, Ardales', f['malaga-caminito']],
      ['Ronda', 'Puente Nuevo, Ronda', f['malaga-ronda']],
      ['El Torcal de Antequera', 'El Torcal de Antequera'],
    ],
  },
  platos: {
    'Del mar': [
      ['Espeto de sardinas', f['plato-espeto']],
      ['Fritura malagueña', f['plato-calamares'], 'En la foto, solo calamares'],
      ['Concha fina'],
      ['Gazpachuelo'],
    ],
    'Fresco, para el calor': [
      ['Porra antequerana', f['plato-salmorejo'], 'En la foto, su primo, el salmorejo'],
      ['Ajoblanco'],
      ['Ensalada malagueña'],
    ],
    'Dulce y salado': [['Berenjenas con miel de caña', f['plato-berenjenas'], 'En la foto, antes de la miel'], ['Vino dulce']],
  },
  dormirEn: { centro: 'Málaga', 'soho-puerto': 'Málaga', 'pedregalejo-palo': 'Málaga' },
  hoteles: {
    'Hostal u hostel en el centro': 'Centro histórico de Málaga',
    'Hotel de 4 estrellas en el centro': ['Palacio Solecio', 'Vincci Larios Diez'],
    'Apartamento en El Palo o Pedregalejo': 'Pedregalejo, Málaga',
  },
})
