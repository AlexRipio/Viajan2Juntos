import { dudas, extras, paradas, platos, puntos } from '../../albania'
import { fotosAlbania as f } from '../../fotosAlbania'
import { fotosDestino } from '../../fotosViajes'
import type { TripImage } from '../../images'
import { buscarEnBooking } from './booking'
import type { Capitulo, Estante } from './tipos'

const antes = 'Antes de salir'
const alli = 'Ya en Albania'
const final = 'Para rematar'

const enMapa = (texto: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(texto)}`

const verParada = (id: string) => {
  const p = paradas.find((x) => x.id === id)!
  return { nombre: p.nombre, foto: p.foto, dato: p.datos.map(([valor, que]) => `${valor}, ${que}`)[0], texto: `${p.texto} ${p.aviso}`, mapa: p.mapa }
}
const verPlato = (nombre: string, foto?: TripImage, aviso?: string) => {
  const p = platos.find((x) => x.nombre === nombre)!
  return { nombre, foto, aviso, dato: p.precio, texto: p.texto }
}
const respuestaA = (pregunta: string) => dudas.find((d) => d.pregunta === pregunta)!.respuesta
const como = (id: string) => puntos.find((p) => p.id === id)!.texto
const dormir = (nombre: string, dato: string, texto: string, zona = 'Ksamil, Albania') =>
  ({ nombre, dato, texto, mapa: enMapa(`${nombre} ${zona}`), booking: [buscarEnBooking(`${nombre}, ${zona}`)] })
const comer = (zona: string) => (nombre: string, dato: string, texto: string) => ({ nombre, dato, texto, mapa: enMapa(`${nombre} ${zona}, Albania`) })
const enKsamil = comer('Ksamil')
const enGjirokaster = comer('Gjirokastër')

const deDonde = 'Las notas son de Google, recogidas por Himara.net en octubre de 2026.'

const capitulos: Capitulo[] = [
  {
    id: 'antes', fase: antes, titulo: 'Fechas y papeles', frase: 'Cuándo ir, DNI y dinero', foto: f.sombrillas,
    relato: 'Con el DNI entras, pero el móvil y la tarjeta sanitaria no funcionan como en casa.',
    partes: [{ id: 'clima', nombre: 'Cuándo' }, { id: 'preparar', nombre: 'Papeles' }, { id: 'cuentas', nombre: 'Vuelo y cama' }, { id: 'presupuesto', nombre: 'Tu cuenta' }, { id: 'seguro', nombre: 'Seguro' }],
  },
  {
    id: 'la-ruta', fase: antes, titulo: 'La ruta', frase: 'Una semana, día a día', foto: f.islotes,
    relato: 'Una sola cama en Ksamil y salidas de ida y vuelta. No hay que rehacer la maleta.',
    puente: 'Ya tienes fechas. Toca repartir los días.',
    partes: [{ id: 'ruta', nombre: 'Día a día' }, { id: 'mapa', nombre: 'Mapa' }, { id: 'empezar', nombre: 'Lo básico' }],
  },
  {
    id: 'visitar', fase: alli, titulo: 'Qué visitar', frase: 'Islotes, ruinas y ciudades de piedra', foto: f.pulebardha,
    relato: 'Abre una carpeta. Dentro tienes cada sitio con su foto, lo que cuesta y su mapa.',
    puente: 'Con la ruta hecha, mira qué te espera.',
    partes: [{ id: 'visitar-zonas', nombre: 'Qué visitar', alias: ['paradas', 'extras', ...paradas.map(({ id }) => id)] }],
  },
  {
    id: 'dormir', fase: alli, titulo: 'Dónde dormir', frase: 'Por precio, con su enlace', foto: f.aire,
    relato: 'La base es Ksamil. Los precios se mueven mucho en verano: míralos con tus fechas.',
    puente: 'Ya sabes qué ver. Ahora, dónde dejar la maleta.',
    partes: [{ id: 'dormir-zonas', nombre: 'Dónde dormir' }],
  },
  {
    id: 'a-la-mesa', fase: alli, titulo: 'Qué comer', frase: '6 platos y dónde pedirlos', foto: fotosDestino['plato-byrek'],
    relato: 'Hojaldre para desayunar, pescado en la costa y guisos en la montaña.',
    puente: 'La cama está. Falta la cena.',
    partes: [{ id: 'platos-carpetas', nombre: 'Platos', alias: ['comer'] }, { id: 'restaurantes', nombre: 'Restaurantes' }],
  },
  {
    id: 'moverte', fase: alli, titulo: 'Moverte', frase: 'Autobuses, taxi y la vuelta', foto: f.llogara,
    relato: 'El tramo largo es el del aeropuerto. Luego casi todo queda en la misma esquina.',
    puente: 'Con la tripa llena, al autobús.',
    partes: [{ id: 'moverse', nombre: 'Moverte' }, { id: 'vuelta', nombre: 'La vuelta' }],
  },
  {
    id: 'consejos', fase: final, titulo: 'Lek y palabras', frase: 'Cambio y ocho palabras', foto: f.bazar,
    relato: 'Cuánto es eso en euros y cómo se da las gracias.',
    puente: 'Lo grande ya está. Quedan los detalles.',
    partes: [{ id: 'dinero-frases', nombre: 'Lek y palabras' }],
  },
  {
    id: 'preguntas', fase: final, titulo: 'Dudas', frase: 'Respuestas cortas', foto: f.palomas,
    relato: 'Lo que se suele preguntar antes de comprar el vuelo.',
    puente: '¿Te queda alguna pregunta?',
    partes: [{ id: 'dudas', nombre: 'Dudas' }, { id: 'fuentes', nombre: 'Fuentes' }],
  },
]

const estantes: Estante[] = [
  {
    id: 'visitar-zonas', etiqueta: 'Qué visitar', siguiente: 'Siguiente carpeta',
    carpetas: [
      { id: 'visitar-agua', nombre: 'Playa y agua', foto: f.barca, uno: 'sitio', varios: 'sitios', lista: ['ksamil', 'ojo-azul', 'saranda'].map(verParada) },
      { id: 'visitar-piedra', nombre: 'Ruinas y piedra', foto: f.reloj, uno: 'sitio', varios: 'sitios', lista: ['butrint', 'gjirokaster'].map(verParada) },
      {
        id: 'visitar-mas', nombre: 'Si tienes más días', foto: f.berat, uno: 'sitio', varios: 'sitios',
        lista: extras.map((e) => ({ nombre: e.nombre, foto: e.foto, dato: `${e.ideal} · ${e.encaje}`, texto: e.texto, mapa: enMapa(`${e.nombre === 'Riviera y Llogara' ? 'Llogara Pass' : e.nombre}, Albania`) })),
      },
    ],
  },
  {
    id: 'dormir-zonas', etiqueta: 'Dónde dormir', siguiente: 'Dormir',
    carpetas: [
      {
        id: 'dormir-poco', nombre: 'Gastando poco', foto: f.barca, uno: 'opción', varios: 'opciones', nota: deDonde,
        lista: [
          dormir('Vila Baka', '140 € las siete noches para dos', 'La de las cuentas de esta guía, con precio visto el 21/12/2026 para mayo de 2027.'),
          dormir('Brothers of the World', 'hostal', 'A unos 200 metros del centro y con desayuno.'),
        ],
      },
      {
        id: 'dormir-medio', nombre: 'Término medio', foto: f.aire, uno: 'opción', varios: 'opciones', nota: `${deDonde} De cada hotel no tenemos precio cerrado; esta gama se mueve entre 60 y 120 €.`,
        lista: [
          dormir('Blue Eye Hotel', '4,9 con 344 reseñas', 'A unos 150 metros de la playa.'),
          dormir('Hotel Sole Mare', '4,8 con 474 reseñas', 'A unos 250 metros de la playa.'),
          dormir('Hotel Meta', '4,8 con 508 reseñas', 'A unos 400 metros de la playa.'),
          dormir('BELSAR Hotel', '60–120 € la noche', 'Lo recomiendan por la limpieza, el aparcamiento y el desayuno.'),
        ],
      },
      {
        id: 'dormir-mar', nombre: 'Para darse un capricho', foto: f.islotes, uno: 'opción', varios: 'opciones',
        lista: [
          dormir('Ksamil’s Island View', 'desde 120 € la noche', 'Frente al mar, con los islotes delante.'),
          dormir('Ilio Boutique Hotel', 'desde 120 € la noche', 'Pequeño y pensado para parejas.'),
        ],
      },
      {
        id: 'dormir-ultima', nombre: 'La última noche', foto: f.tirana, uno: 'opción', varios: 'opciones',
        lista: [{
          nombre: 'Cerca del aeropuerto de Tirana', dato: 'precio NO VERIFICADO',
          texto: 'Si vuelves en el autobús de la tarde, duermes en una cama y te levantas a un paso del avión.',
          mapa: enMapa('hoteles Tirana International Airport, Rinas'), booking: [buscarEnBooking('Tirana International Airport, Rinas')],
        }],
      },
    ],
  },
  {
    id: 'platos-carpetas', etiqueta: 'Qué comer', siguiente: 'Más platos',
    carpetas: [
      {
        id: 'platos-calle', nombre: 'Al paso', foto: fotosDestino['plato-byrek'], uno: 'plato', varios: 'platos',
        lista: [
          verPlato('Byrek', fotosDestino['plato-byrek'], 'En la foto, un börek, su pariente turco'),
          verPlato('Sufllaqe', fotosDestino['plato-pita'], 'En la foto, un gyros griego, que es casi lo mismo'),
          verPlato('Qifqi'),
        ],
      },
      {
        id: 'platos-mesa', nombre: 'Sentados', foto: fotosDestino['plato-pescado-brasa'], uno: 'plato', varios: 'platos',
        lista: [verPlato('Pescado a la parrilla', fotosDestino['plato-pescado-brasa']), verPlato('Tavë kosi'), verPlato('Fërgesë')],
      },
    ],
  },
  {
    id: 'restaurantes', etiqueta: 'Restaurantes', siguiente: 'Comer',
    carpetas: [
      {
        id: 'restaurantes-ksamil', nombre: 'Ksamil', foto: f.sombrillas, uno: 'sitio', varios: 'sitios', nota: `${deDonde} Una cena de marisco con vino ronda los 15–25 € por persona, más en primera línea en agosto.`,
        lista: [
          enKsamil('Mr.Crabs', '4,7 con más de 7.600 reseñas', 'Marisco. El que más opiniones tiene del pueblo en lo suyo.'),
          enKsamil('Rrapa’s Grill', '4,8 con más de 4.300 reseñas', 'Parrilla a 150 metros del centro.'),
          enKsamil('Ftelea Fish Taverna', '4,6 con más de 2.400 reseñas', 'Taberna de pescado.'),
          enKsamil('Museum Restaurant', '4,8 con más de 1.500 reseñas', 'Cocina albanesa de siempre, en pleno centro.'),
          enKsamil('MËNDRA Restaurant', '4,8 con más de 1.200 reseñas', 'Su especialidad es el lakror, un hojaldre salado.'),
          enKsamil('The Mussel House', 'a unos 2,4 km', 'Mejillones de la laguna de Butrint. Hay que acercarse en coche o taxi.'),
        ],
      },
      {
        id: 'restaurantes-gjirokaster', nombre: 'Gjirokastër', foto: f.calle, uno: 'sitio', varios: 'sitios', nota: `${deDonde} Aquí se cena por menos que en la costa. Pregunta por el qifqi.`,
        lista: [
          enGjirokaster('Restorant Tradicional Urat', '4,8 con más de 6.500 reseñas', 'Cocina tradicional, unos minutos cuesta abajo desde el bazar.'),
          enGjirokaster('Furra Restaurant & Rooms', '4,8 con más de 2.900 reseñas', 'En el propio bazar, y también tiene habitaciones.'),
          enGjirokaster('Traditional Food Balcony View', '5,0 con más de 1.200 reseñas', 'Terraza con vistas al valle.'),
          enGjirokaster('Grill House 13', '4,9 con más de 2.000 reseñas', 'Parrilla a menos de 50 metros del bazar.'),
        ],
      },
    ],
  },
  {
    id: 'moverse', etiqueta: 'Moverte',
    lista: [
      { nombre: 'Del aeropuerto a Ksamil', dato: 'el tramo largo', texto: respuestaA('¿Cómo se llega a Ksamil desde el aeropuerto de Tirana?') },
      { nombre: 'A Butrint', texto: como('butrint') },
      { nombre: 'Al Ojo Azul', texto: `${como('ojo-azul')} Ve en coche, en taxi o en excursión.` },
      { nombre: 'A Gjirokastër', texto: como('gjirokaster') },
      { nombre: '¿Y alquilar coche?', texto: respuestaA('¿Hace falta alquilar coche?') },
    ],
  },
]

export const albaniaMovil = { capitulos, estantes }
