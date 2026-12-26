import { fotosDestino as f } from '../../fotosViajes'
import { asturias } from '../asturias-luarca'
import { montar } from './montar'

export const asturiasMovil = montar(asturias, {
  alli: 'Ya en Asturias',
  pasos: {
    antes: { foto: f['asturias-puerto'], frase: 'Cuándo ir y cuánto cuesta', relato: 'Va a llover algún día. Con eso claro, elige mes y mira cuándo se puede subir en coche a los lagos.' },
    ruta: { foto: f['asturias-costa'], frase: '4 o 7 días, con plan de lluvia', relato: 'Una base en el oeste y otra cerca de Picos. Así conduces menos y comes con calma.', puente: 'Ya tienes fechas. Toca repartir los días.' },
    visitar: { foto: f['asturias-silencio'], frase: 'Puertos, acantilados, playas y lagos', relato: 'Abre la carpeta de una zona. Dentro tienes cada sitio, cómo se llega y su mapa.', puente: 'Con la ruta hecha, mira qué te espera en cada parada.' },
    dormir: { foto: f['luarca-vista'], frase: 'Casonas y hoteles, con su enlace', relato: 'Aquí se duerme en casas de indianos y en prados con vistas. Compara con tus fechas.', puente: 'Ya sabes qué ver. Ahora, dónde dejar la maleta.' },
    comer: { foto: f['luarca-puerto'], frase: '10 platos y dónde pedirlos', relato: 'Pescado del puerto, cuchara y sidra. Las raciones son para dos aunque no lo avisen.', puente: 'La cama está. Falta la cena.' },
    moverte: { foto: f['asturias-covadonga'], frase: 'Coche, autobuses y los lagos', relato: 'Aquí el coche sí hace falta. Menos para los lagos, que tienen sus normas.', puente: 'Con la tripa llena, a la carretera.' },
    consejos: { foto: f['asturias-casas'], frase: 'Lo que casi nadie cuenta', relato: 'Cosas que se aprenden al tercer día y vienen mejor el primero.', puente: 'Lo grande ya está. Quedan los detalles.' },
    preguntas: { foto: f['gijon-laboral'], frase: 'Respuestas cortas', relato: 'Lo que se suele preguntar antes de reservar.', puente: '¿Te queda alguna pregunta?' },
  },
  visitar: {
    luarca: [
      ['La Atalaya', 'Cementerio de Luarca, Asturias', f['luarca-vista']],
      ['La subasta del pescado', 'Lonja de Luarca, Asturias', f['luarca-puerto']],
      ['El barrio del Cambaral', 'Mesa de Mareantes, Luarca, Asturias'],
      ['Jardín de la Fonte Baixa', 'Jardines de la Fonte Baixa, Luarca, Asturias'],
    ],
    'busto-cadavedo': [
      ['Ruta de cabo Busto', 'Cabo Busto, Asturias'],
      ['La Regalina, en Cadavedo', 'Ermita de La Regalina, Cadavedo, Asturias'],
      ['Playa de Barayo', 'Playa de Barayo, Asturias'],
      ['Puerto de Vega', 'Puerto de Vega, Asturias'],
    ],
    cudillero: [
      ['Los miradores', 'Mirador de La Garita, Cudillero, Asturias', f['asturias-cudillero']],
      ['Playa del Silencio', 'Playa del Silencio, Asturias', f['asturias-silencio']],
      ['Cabo Vidio', 'Cabo Vidio, Asturias'],
      ['Playa de Gueirúa', 'Playa de Gueirúa, Asturias'],
    ],
    'oviedo-gijon': [
      ['La Laboral', 'Laboral Ciudad de la Cultura, Gijón', f['gijon-laboral']],
      ['Prerrománico del Naranco', 'Santa María del Naranco, Oviedo'],
      ['Cimavilla', 'Elogio del Horizonte, Gijón'],
    ],
    covadonga: [
      ['Cómo se sube', 'Lagos de Covadonga, Asturias', f['asturias-covadonga']],
      ['Santa Cueva y basílica', 'Santa Cueva de Covadonga, Asturias', f['covadonga-basilica']],
      ['Cangas de Onís', 'Puente Romano, Cangas de Onís, Asturias'],
    ],
    oriente: [
      ['Gulpiyuri', 'Playa de Gulpiyuri, Asturias'],
      ['Bufones de Pría', 'Bufones de Pría, Llanes, Asturias'],
    ],
  },
  platos: {
    'Del mar': [['Oricios', f['plato-oricios']], ['Pixín'], ['Curadillo']],
    'De cuchara y de sidrería': [
      ['Cachopo', f['plato-cachopo'], 'En la foto, un filete empanado parecido'],
      ['Fabada'],
      ['Pitu de caleya'],
      ['Tortos'],
      ['Menú del día'],
    ],
    'De postre': [
      ['Frixuelos y casadielles', f['plato-frixuelos'], 'En la foto, unas crepes parecidas a los frixuelos'],
      ['Arroz con leche', f['plato-arroz-leche'], 'En la foto, la versión turca'],
    ],
  },
  dormirEn: { luarca: 'Luarca, Asturias', cudillero: 'Cudillero, Asturias', 'oviedo-gijon': 'Asturias', covadonga: 'Asturias' },
})
