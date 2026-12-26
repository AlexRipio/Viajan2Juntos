import { fotosDestino as f } from '../../fotosViajes'
import { calpe } from '../calpe'
import { montar } from './montar'

export const calpeMovil = montar(calpe, {
  alli: 'Ya en Calpe',
  pasos: {
    antes: { foto: f['calpe-vista'], frase: 'Cuándo ir, reservas y precios', relato: 'La cumbre del Peñón se reserva unos diez días antes. Es lo único que no puede esperar.' },
    ruta: { foto: f['calpe-ladera'], frase: '2 o 3 días, verano o invierno', relato: 'El Peñón por la mañana, el arroz a mediodía y el agua cuando quieras.', puente: 'Ya tienes fechas. Toca repartir los días.' },
    visitar: { foto: f['calpe-penon'], frase: 'El Peñón, calas, salinas y pueblos', relato: 'Abre la carpeta de una zona. Dentro tienes cada sitio, lo que cuesta y su mapa.', puente: 'Con los días repartidos, mira qué hay en cada zona.' },
    dormir: { foto: f['calpe-arenal'], frase: 'Junto al puerto o en la playa', relato: 'Puerto para madrugar al Peñón, Arenal para el ambiente, La Fossa para ir con niños.', puente: 'Ya sabes qué ver. Ahora, dónde dejar la maleta.' },
    comer: { foto: f['plato-arroz'], frase: '7 platos y dónde pedirlos', relato: 'Arroz a mediodía y pescado de la lonja de enfrente. Reserva el fin de semana.', puente: 'La cama está. Falta la comida.' },
    moverte: { foto: f['calpe-puerto'], frase: 'A pie, TRAM y coche', relato: 'El pueblo se anda. Para las montañas de detrás hace falta coche.', puente: 'Con la tripa llena, a moverse.' },
    consejos: { foto: f['calpe-gaviota'], frase: 'Lo que casi nadie cuenta', relato: 'Cosas que se aprenden al segundo día y vienen mejor el primero.', puente: 'Lo grande ya está. Quedan los detalles.' },
    preguntas: { foto: f['calpe-luna'], frase: 'Respuestas cortas', relato: 'Lo que se suele preguntar antes de reservar.', puente: '¿Te queda alguna pregunta?' },
  },
  visitar: {
    penon: [
      ['Hasta el túnel', 'Parque Natural del Peñón de Ifach, Calpe', f['calpe-ladera']],
      ['Hasta la cumbre', 'Cima del Peñón de Ifach, Calpe', f['calpe-gaviota']],
    ],
    playas: [
      ['Arenal-Bol o La Fossa', 'Playa Arenal-Bol, Calpe', f['calpe-arenal']],
      ['Las salinas', 'Salinas de Calpe', f['calpe-puerto']],
      ['Baños de la Reina', 'Baños de la Reina, Calpe'],
    ],
    'casco-antiguo': [
      ['Plaza de la Villa', 'Plaza de la Villa, Calpe', f['calpe-calle']],
      ['Calle Puchalt', 'Calle Puchalt, Calpe'],
      ['Torreón de la Peça', 'Torreó de la Peça, Calpe'],
    ],
    manzanera: [
      ['La Muralla Roja', 'La Muralla Roja, Calpe', f['calpe-muralla-roja']],
      ['Xanadú', 'Edificio Xanadú, Calpe'],
      ['Cala de la Manzanera y Les Urques', 'Cala de la Manzanera, Calpe'],
      ['Morro de Toix', 'Mirador Morro de Toix, Calpe'],
    ],
    alrededores: [
      ['Altea', 'Iglesia de Nuestra Señora del Consuelo, Altea', f['altea-iglesia']],
      ['Guadalest', 'El Castell de Guadalest', f['guadalest']],
      ['Fuentes del Algar', 'Fonts de l\'Algar, Callosa d\'en Sarrià'],
      ['Moraira', 'Moraira, Alicante'],
    ],
  },
  platos: {
    Arroces: [
      ['Arròs del senyoret', f['plato-arroz'], 'En la foto, un arroz con las gambas sin pelar'],
      ['Arroz a banda'],
      ['Arròs amb fessols i naps'],
    ],
    'De la lonja': [['Gamba de Calpe', f['plato-gambas'], 'En la foto, gamba roja en un mercado'], ['Llauna de Calp'], ['Putxero de polp'], ['Coca']],
  },
  dormirEn: { penon: 'Calpe', playas: 'Calpe' },
})
