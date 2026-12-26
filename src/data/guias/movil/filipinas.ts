import { fotosDestino as f } from '../../fotosViajes'
import { filipinas } from '../filipinas-2024'
import { montar } from './montar'

export const filipinasMovil = montar(filipinas, {
  alli: 'Ya en las islas',
  pasos: {
    antes: { foto: f['el-nido-bahia'], frase: 'Cuándo ir, papeles y dinero', relato: 'Aquí el tiempo decide la ruta. Mira primero el mes y luego las islas.' },
    ruta: { foto: f['el-nido-barca'], frase: '14 o 21 días, isla a isla', relato: 'Son más de siete mil islas. Elige una zona, dos como mucho, y deja un día suelto por si el mar se pone serio.', puente: 'Ya tienes fechas. Toca elegir islas.' },
    visitar: { foto: f['el-nido-laguna'], frase: 'Lagunas, cascadas, colinas y olas', relato: 'Abre la carpeta de una isla. Dentro tienes cada sitio, lo que cuesta y su mapa.', puente: 'Con las islas elegidas, mira qué hay en cada una.' },
    dormir: { foto: f['siquijor-playa'], frase: 'De hostel a resort, con su enlace', relato: 'Elige la isla y compara. Los precios se mueven: míralos con tus fechas.', puente: 'Ya sabes qué ver. Ahora, dónde dejar la mochila.' },
    comer: { foto: f['plato-adobo'], frase: '10 platos y dónde pedirlos', relato: 'Mucho cerdo, mucho vinagre y arroz con todo. El pescado, a la brasa y del día.', puente: 'La cama está. Falta la cena.' },
    moverte: { foto: f['el-nido-helicopter'], frase: 'Vuelos, ferris, furgonetas y moto', relato: 'Lo que más tiempo se come del viaje. Cuéntalo antes de reservar nada.', puente: 'Con la tripa llena, al ferry.' },
    consejos: { foto: f['siargao-pasarela'], frase: 'Lo que casi nadie cuenta', relato: 'Cosas que se aprenden al tercer día y vienen mejor el primero.', puente: 'Lo grande ya está. Quedan los detalles.' },
    preguntas: { foto: f['el-nido-kayak'], frase: 'Respuestas cortas', relato: 'Lo que se suele preguntar antes de comprar el vuelo.', puente: '¿Te queda alguna pregunta?' },
  },
  visitar: {
    'el-nido': [
      ['Big Lagoon', 'Big Lagoon, El Nido, Palawan', f['el-nido-lagoon']],
      ['Los tours A, B, C y D', 'El Nido Port, Palawan', f['el-nido-helicopter']],
      ['Nacpan', 'Nacpan Beach, El Nido, Palawan'],
    ],
    'port-barton': [['Tour de islas', 'Port Barton Beach, Palawan', f['port-barton']]],
    coron: [
      ['Kayangan, Barracuda y Twin Lagoon', 'Kayangan Lake, Coron, Palawan', f['coron-kayangan']],
      ['Malcapuya y Banana', 'Malcapuya Island, Coron, Palawan'],
      ['Monte Tapyas y Maquinit', 'Mount Tapyas, Coron, Palawan'],
      ['Los barcos hundidos', 'Coron Bay wrecks, Palawan'],
    ],
    bohol: [
      ['Chocolate Hills', 'Chocolate Hills, Carmen, Bohol', f['bohol-colinas']],
      ['Tarseros, con cuidado', 'Philippine Tarsier Sanctuary, Corella, Bohol', f['bohol-tarsero']],
      ['Candijay', 'Can-umantad Falls, Candijay, Bohol'],
      ['Virgin Island', 'Virgin Island, Panglao, Bohol'],
    ],
    siquijor: [
      ['Cambugahay', 'Cambugahay Falls, Siquijor', f['siquijor-cambugahay']],
      ['Tubod', 'Tubod Marine Sanctuary, San Juan, Siquijor'],
      ['El árbol encantado', 'Old Enchanted Balete Tree, Siquijor'],
    ],
    moalboal: [
      ['Las sardinas', 'Panagsama Beach, Moalboal, Cebu', f['moalboal-sardinas']],
      ['Cascadas de Kawasan', 'Kawasan Falls, Badian, Cebu', f['moalboal-kawasan']],
      ['Barranquismo en Badian', 'Kawasan canyoneering, Badian, Cebu'],
    ],
    siargao: [
      ['Cloud 9', 'Cloud 9, General Luna, Siargao', f['siargao-pasarela']],
      ['Tres islas en barco', 'Guyam Island, Siargao', f['siargao-isla']],
      ['Pozas de Magpupungko', 'Magpupungko Rock Pools, Pilar, Siargao', f['siargao-pozas']],
      ['Laguna de Sugba', 'Sugba Lagoon, Siargao'],
    ],
  },
  platos: {
    'De diario': [['Adobo', f['plato-adobo']], ['Sinigang', f['plato-sinigang']], ['Kare-kare'], ['Bulalo']],
    'Del mar': [['Kinilaw', f['plato-kinilaw'], 'En la foto, un ceviche parecido'], ['Bangus'], ['Tamilok']],
    'Para compartir': [['Sisig', f['plato-sisig']], ['Lechón de Cebú', f['plato-lechon'], 'En la foto, lechón frito en trozos'], ['Halo-halo']],
  },
  dormirEn: { 'el-nido': 'El Nido, Palawan', 'port-barton': 'Port Barton, Palawan', coron: 'Coron, Palawan', bohol: 'Panglao, Bohol', siquijor: 'San Juan, Siquijor', moalboal: 'Moalboal, Cebu', siargao: 'General Luna, Siargao' },
  hoteles: {
    'Zona Corong Corong': 'Corong Corong, El Nido, Palawan',
    'Pueblo de El Nido': 'El Nido, Palawan',
    'Zona Nacpan': ['Nacpan Beach Glamping'],
    'Zona Lio': ['Piece Lio'],
    'Zona Tagbilaran': 'Tagbilaran, Bohol',
  },
})
