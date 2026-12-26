import { costaRicaTripLessons } from '../../costaRicaExperience'
import { extraStops } from '../../costaRicaExtras'
import { costaRicaGuideExtras, type PlaceRecommendation } from '../../costaRicaGuideExtras'
import { costaRicaGuides } from '../../costaRicaGuides'
import { costaRicaSavedPlaces } from '../../costaRicaSavedPlaces'
import { fotosBanco as b, fotosGuia } from '../../fotosGuia'
import { fotosDestino as f } from '../../fotosViajes'
import { images, type TripImage } from '../../images'
import { buscarEnBooking } from './booking'
import type { Capitulo, Estante } from './tipos'

const antes = 'Antes de salir'
const alli = 'Ya en Costa Rica'
const final = 'Para rematar'

const enMapa = (texto: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${texto}, Costa Rica`)}`

const capitulos: Capitulo[] = [
  {
    id: 'antes', fase: antes, titulo: 'Antes de comprar', frase: 'Clima, coche, dinero y maleta', foto: b.arenalTarde,
    relato: 'Lo que nos habría gustado saber antes de pagar los vuelos.',
    partes: [{ id: 'esencial', nombre: 'Lo primero' }, { id: 'preparar', nombre: 'Preparar' }, { id: 'seguro', nombre: 'Seguro' }],
  },
  {
    id: 'la-ruta', fase: antes, titulo: 'La ruta', frase: '10, 15 o 20 días', foto: b.arenalReflejo,
    relato: 'Las carreteras cambian todos los cálculos. Elige menos sitios y dales más tiempo.',
    puente: 'Ya tienes lo básico. Toca repartir los días.',
    partes: [{ id: 'itinerarios', nombre: 'Itinerarios' }, { id: 'diario', nombre: 'La nuestra' }, { id: 'mapa-ruta', nombre: 'Mapa' }, { id: 'empezar', nombre: 'La guía' }],
  },
  {
    id: 'visitar', fase: alli, titulo: 'Qué visitar', frase: 'Volcanes, selva y dos mares', foto: b.manuelAntonioPunta,
    relato: 'Seis paradas de nuestra ruta y cinco más por si te sobran días. Abre una carpeta.',
    puente: 'Con la ruta hecha, mira qué te espera en cada parada.',
    partes: [{ id: 'visitar-zonas', nombre: 'Qué visitar', alias: ['destinos', 'extras'] }],
  },
  {
    id: 'dormir', fase: alli, titulo: 'Dónde dormir', frase: 'Dónde dormimos y otras opciones', foto: b.monteverdeMirador,
    relato: 'El primero de cada carpeta es donde dormimos nosotros. Debajo, alternativas de más y de menos precio.',
    puente: 'Ya sabes qué ver. Ahora, dónde dejar la mochila.',
    partes: [{ id: 'dormir-zonas', nombre: 'Dónde dormir', alias: ['mapa-lugares'] }],
  },
  {
    id: 'comer', fase: alli, titulo: 'Qué comer', frase: 'Platos ticos y sodas', foto: f['plato-casado'],
    relato: 'Busca una soda, pide el casado y deja las cenas con vistas para un día señalado.',
    puente: 'La cama está. Falta la cena.',
    partes: [{ id: 'platos-carpetas', nombre: 'Platos', alias: ['platos'] }, { id: 'restaurantes', nombre: 'Restaurantes' }],
  },
  {
    id: 'moverte', fase: alli, titulo: 'Moverte', frase: 'Coche, ferry y tramos largos', foto: b.montezumaCosta,
    relato: 'Los kilómetros engañan. Estos son los tiempos que nos salieron a nosotros.',
    puente: 'Con la tripa llena, a la carretera.',
    partes: [{ id: 'moverse', nombre: 'Moverte' }],
  },
  {
    id: 'consejos', fase: final, titulo: 'Lo aprendido', frase: 'Lo que pagamos y lo que cambiaríamos', foto: images.personalMonkeyManuelAntonio,
    relato: 'Con la ruta ya hecha, esto es lo que te contaríamos con un café delante.',
    puente: 'Lo grande ya está. Quedan los detalles.',
    partes: [{ id: 'experiencia', nombre: 'Lo aprendido' }, { id: 'diario-visual', nombre: 'Nuestras fotos', alias: ['galeria-fotos'] }],
  },
  {
    id: 'preguntas', fase: final, titulo: 'Dudas', frase: 'Respuestas cortas', foto: b.cahuitaPerezoso,
    relato: 'Lo que nos preocupaba antes de ir y ahora podemos responder.',
    puente: '¿Te queda alguna pregunta?',
    partes: [{ id: 'dudas-experiencia', nombre: 'Dudas' }],
  },
]

/** Cómo se busca en Google Maps lo que en la guía no tiene nombre de sitio. Lo que va vacío es un consejo y no lleva mapa. */
const buscar: Record<string, string> = {
  'Ruta 126 por el norte': 'Vara Blanca, Heredia',
  'Puentes colgantes': 'Místico Arenal Hanging Bridges',
  'Termas con presupuesto': 'Baldi Hot Springs',
  'Una reserva bien elegida': 'Reserva Biológica Bosque Nuboso Monteverde',
  Tirolinas: 'Extremo Park, Monteverde',
  'Un mirador al atardecer': 'Mirador Santa Elena, Monteverde',
  'Isla Tortuga y bioluminiscencia': 'Isla Tortuga, Puntarenas',
  'Parque Nacional': 'Parque Nacional Manuel Antonio',
  'Guía certificado': '',
  'Espadilla y Biesanz': 'Playa Biesanz, Manuel Antonio',
}

const deHotel: TripImage = { ...b.arenalPrado, author: 'El alojamiento', license: 'Foto oficial', source: '' }

/** Fotos oficiales de los hoteles, las mismas de la lista de lugares. Solo las que están guardadas en la web. */
const fotoDeHotel = (nombre: string): TripImage | undefined => {
  const lugar = costaRicaSavedPlaces.find((p) => p.category === 'Dormir' && p.name === nombre)
  return lugar?.image?.startsWith('/')
    ? { ...deHotel, id: lugar.image, url: lugar.image, alt: nombre, location: lugar.zone }
    : undefined
}

const recomendado = (p: PlaceRecommendation) => ({ nombre: p.name, dato: `${p.label} · ${p.priceRange}`, texto: p.text, mapa: p.mapUrl })

const zonas = costaRicaGuides.map((guia) => ({ guia, extra: costaRicaGuideExtras[guia.slug], fotos: fotosGuia[guia.slug] }))

const estantes: Estante[] = [
  {
    id: 'visitar-zonas', etiqueta: 'Qué visitar', siguiente: 'Siguiente parada',
    carpetas: [
      ...zonas.map(({ guia, fotos }) => ({
        id: `visitar-${guia.slug}`, nombre: guia.title, foto: fotos.portada, uno: 'sitio', varios: 'sitios',
        lista: guia.essentials.map((e, i) => {
          const texto = buscar[e.title] ?? `${e.title}, ${guia.title}`
          return { nombre: e.title, foto: fotos.motivos[i] ?? undefined, texto: e.text, mapa: texto ? enMapa(texto) : undefined }
        }),
        nota: `Para esta parada, ${guia.stay}.`,
        mas: { texto: `La guía completa de ${guia.title}`, href: `/viajes/costa-rica-2026/${guia.slug}` },
      })),
      {
        id: 'visitar-mas', nombre: 'Si te sobran días', foto: b.rioCeleste, uno: 'sitio', varios: 'sitios',
        lista: extraStops.map((s) => ({ nombre: s.name, foto: s.foto, dato: s.ideal, texto: `${s.text} ${s.practical}`, mapa: s.map })),
      },
    ],
  },
  {
    id: 'dormir-zonas', etiqueta: 'Dónde dormir', siguiente: 'Dormir en',
    carpetas: zonas.map(({ guia, extra, fotos }) => ({
      id: `dormir-${guia.slug}`, nombre: guia.title, foto: fotos.franja, uno: 'opción', varios: 'opciones',
      lista: extra.stayRecommendations.map((p) => ({
        ...recomendado(p), foto: fotoDeHotel(p.name), aviso: 'Foto del propio alojamiento',
        booking: [buscarEnBooking(`${p.name}, ${extra.mapQuery}`)],
      })),
      nota: 'Precios orientativos, por noche y para dos si no dice otra cosa.',
    })),
  },
  {
    id: 'platos-carpetas', etiqueta: 'Qué comer', siguiente: 'Más platos',
    carpetas: [
      {
        id: 'platos-soda', nombre: 'En una soda', foto: f['plato-casado'], uno: 'plato', varios: 'platos',
        lista: [
          { nombre: 'Casado', foto: f['plato-casado'], aviso: 'En la foto, un plato parecido', dato: '8–10 USD, lo que pagamos', texto: 'Arroz, frijoles, plátano maduro, ensalada y carne, pollo o pescado. Un plato y ya has comido.' },
          { nombre: 'Gallo pinto', foto: f['plato-pinto'], aviso: 'En la foto, un desayuno parecido', texto: 'El arroz y los frijoles, salteados juntos. Se desayuna con huevo, natilla y un chorro de salsa Lizano.' },
          { nombre: 'Olla de carne', texto: 'Caldo de ternera con yuca, chayote, plátano y maíz. Para los días de lluvia en la montaña.' },
        ],
      },
      {
        id: 'platos-costa', nombre: 'En la costa', foto: f['plato-kinilaw'], uno: 'plato', varios: 'platos',
        lista: [
          { nombre: 'Ceviche', foto: f['plato-kinilaw'], texto: 'Pescado marinado en limón con cebolla y cilantro. Suele venir con galletas saladas.' },
          { nombre: 'Rice and beans', texto: 'El plato del Caribe: arroz y frijoles cocidos en leche de coco, con pollo en salsa. No es un gallo pinto, y te lo dirán.' },
          { nombre: 'Patacones', texto: 'Plátano verde aplastado y frito dos veces. Se moja en frijol molido.' },
        ],
      },
    ],
  },
  {
    id: 'restaurantes', etiqueta: 'Restaurantes', siguiente: 'Comer en',
    carpetas: zonas.map(({ guia, extra, fotos }) => ({
      id: `restaurantes-${guia.slug}`, nombre: guia.title, foto: fotos.doble[0], uno: 'sitio', varios: 'sitios',
      lista: extra.eatRecommendations.map(recomendado),
      nota: extra.eat,
    })),
  },
  {
    id: 'moverse', etiqueta: 'Moverte',
    lista: [
      ...costaRicaTripLessons.slice(0, 2).map((l) => ({ nombre: l.title, dato: l.accent, texto: l.text })),
      ...zonas.map(({ guia, extra }) => ({ nombre: guia.title, dato: extra.arrival, texto: guia.gettingAround })),
    ],
  },
]

export const costaRicaMovil = { capitulos, estantes }
