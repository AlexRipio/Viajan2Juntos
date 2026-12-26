import { fotosDestino as f } from '../../fotosViajes'
import { images } from '../../images'
import { paginasDeBooking } from './booking'
import type { GuiaMovil } from './tipos'

const antes = 'Antes de salir'
const alli = 'Ya en la isla'
const final = 'Para rematar'

export const sriLankaMovil: GuiaMovil = {
  capitulos: [
    {
      id: 'antes', fase: antes, titulo: 'Fechas y papeles', frase: 'Cuándo ir, permisos y dinero', foto: f['sri-lanka-cascada'],
      relato: 'Primero las fechas y el permiso de entrada. El resto se decide después.',
      partes: [{ id: 'cuando', nombre: 'Cuándo' }, { id: 'preparar', nombre: 'Papeles' }, { id: 'presupuesto', nombre: 'Precios' }, { id: 'seguro', nombre: 'Seguro' }],
    },
    {
      id: 'ruta', fase: antes, titulo: 'La ruta', frase: '10 o 14 días, uno a uno', foto: f['ella-puente'],
      relato: 'La isla parece pequeña y la carretera dice lo contrario. Así se reparten los días.',
      puente: 'Ya tienes fechas. Toca repartir los días.',
      partes: [{ id: 'rutas', nombre: 'Día a día' }, { id: 'paradas', nombre: 'Paradas' }, { id: 'mapa', nombre: 'Mapa' }, { id: 'historia', nombre: 'Lo básico' }],
    },
    {
      id: 'visitar', fase: alli, titulo: 'Qué visitar', frase: 'Templos, rocas, té, elefantes y playas', foto: f['sigiriya-aire'],
      relato: 'Abre la carpeta de una zona. Dentro tienes cada sitio con su foto, lo que cuesta y cómo llegar.',
      puente: 'Con la ruta hecha, mira qué te espera en cada parada.',
      partes: [{ id: 'visitar-zonas', nombre: 'Qué visitar' }],
    },
    {
      id: 'dormir', fase: alli, titulo: 'Dónde dormir', frase: 'Hoteles por zona, con su enlace', foto: f['sl-little-adams'],
      relato: 'Elige la zona y compara. Los precios se mueven: míralos con tus fechas.',
      puente: 'Ya sabes qué ver. Ahora, dónde dejar la mochila.',
      partes: [{ id: 'dormir-zonas', nombre: 'Dónde dormir' }],
    },
    {
      id: 'comer', fase: alli, titulo: 'Qué comer', frase: '10 platos y dónde pedirlos', foto: f['plato-hoppers'],
      relato: 'Hoppers para desayunar, arroz con curry a mediodía y kottu de cena.',
      puente: 'La cama está. Falta la cena.',
      partes: [{ id: 'platos-carpetas', nombre: 'Platos', alias: ['platos'] }, { id: 'restaurantes', nombre: 'Restaurantes' }],
    },
    {
      id: 'moverte', fase: alli, titulo: 'Moverte', frase: 'Tren, coche, autobús y tuk-tuk', foto: f['ella-curva'],
      relato: 'Pocos kilómetros y muchas horas. Conviene saber qué tramo va en qué.',
      puente: 'Con la tripa llena, al tren.',
      partes: [{ id: 'moverse', nombre: 'Moverte' }],
    },
    {
      id: 'consejos', fase: final, titulo: 'Trucos', frase: 'Lo que casi nadie cuenta', foto: images.sriLankaTea,
      relato: 'Cosas que se aprenden al tercer día y vienen mejor el primero.',
      puente: 'Lo grande ya está. Quedan los detalles.',
      partes: [{ id: 'trucos', nombre: 'Trucos' }, { id: 'historias', nombre: 'Historias' }],
    },
    {
      id: 'preguntas', fase: final, titulo: 'Dudas', frase: 'Respuestas cortas', foto: f['galle-faro'],
      relato: 'Lo que se suele preguntar antes de comprar el vuelo.',
      puente: '¿Te queda alguna pregunta?',
      partes: [{ id: 'dudas', nombre: 'Dudas' }, { id: 'fuentes', nombre: 'Fuentes' }],
    },
  ],

  visitar: [
    {
      id: 'visitar-sigiriya', nombre: 'Sigiriya y Dambulla', foto: f['sigiriya-aire'], paradas: ['sigiriya'],
      lugares: [
        { nombre: 'Roca de Sigiriya', foto: f['sigiriya-aire'], dato: '35 $ (unos 33 €)', texto: 'Un palacio en ruinas encima de una roca de casi 200 metros. Son 1.200 escalones: entra en cuanto abran, antes del calor y de la fila.', mapa: 'Sigiriya Rock Fortress, Sri Lanka' },
        { nombre: 'Pidurangala', foto: f['sl-pidurangala'], dato: 'Unas 1.000 rupias (2,80 €)', texto: 'La roca de enfrente, y la que tiene la vista de Sigiriya entera. Se sube en 45 o 60 minutos. Lleva frontal si vas al amanecer.', mapa: 'Pidurangala Rock, Sigiriya, Sri Lanka' },
        { nombre: 'Cuevas de Dambulla', foto: f['sl-dambulla'], dato: 'Unas 3.000 rupias (8,50 €)', texto: 'Cinco cuevas pintadas y llenas de budas. Suelen cerrar un rato sobre las 10:30, para la oración.', mapa: 'Dambulla Cave Temple, Sri Lanka' },
      ],
    },
    {
      id: 'visitar-ciudades', nombre: 'Ciudades antiguas', foto: f['polonnaruwa-ruinas'], paradas: ['ciudades-antiguas'],
      lugares: [
        { nombre: 'Polonnaruwa', foto: f['polonnaruwa-ruinas'], dato: '30 $ (28 €)', texto: 'Se recorre en bici, que alquilas en la puerta. Deja para el final Gal Vihara, los budas tallados en la roca.', mapa: 'Polonnaruwa Ancient City, Sri Lanka' },
        { nombre: 'Anuradhapura', foto: f['sl-anuradhapura'], dato: '30 $ (28 €)', texto: 'Dagobas enormes y peregrinos vestidos de blanco. Te descalzas muchas veces y el suelo quema: lleva calcetines.', mapa: 'Anuradhapura Ancient City, Sri Lanka' },
      ],
    },
    {
      id: 'visitar-kandy', nombre: 'Kandy', foto: f['kandy-templo'], paradas: ['kandy'],
      lugares: [
        { nombre: 'Templo del Diente', foto: f['kandy-templo'], dato: '2.000–3.000 rupias (5,60–8,50 €)', texto: 'Guarda la reliquia más venerada del país. Hay ceremonias hacia las 5:30, las 9:30 y las 18:30. A la del alba va la gente de Kandy.', mapa: 'Temple of the Sacred Tooth Relic, Kandy' },
        { nombre: 'Buda de Bahirawakanda', foto: f['sl-buda-kandy'], dato: 'Unas 300 rupias (0,85 €)', texto: 'El buda blanco que se ve desde todas partes. Desde arriba se entiende la ciudad y el valle.', mapa: 'Bahirawakanda Vihara Buddha Statue, Kandy' },
      ],
    },
    {
      id: 'visitar-montanas', nombre: 'Las montañas del té', foto: f['ella-puente'], paradas: ['nuwara-eliya', 'ella'],
      lugares: [
        { nombre: 'Puente de los Nueve Arcos', foto: f['ella-puente'], dato: 'En Ella, a pie', texto: 'Se llega por un sendero entre el bosque. Pregunta en tu alojamiento a qué hora pasa el tren ese día y apártate de la vía con tiempo.', mapa: 'Nine Arches Bridge, Ella, Sri Lanka' },
        { nombre: 'Little Adam’s Peak', foto: f['sl-little-adams'], dato: 'En Ella, paseo fácil', texto: 'La subida corta para ver amanecer. Ella Rock, enfrente, son varias horas y es fácil perderse.', mapa: 'Little Adam\'s Peak, Ella, Sri Lanka' },
        { nombre: 'Horton Plains', foto: f['sl-horton'], dato: 'De 25 $ a más de 40 $ con vehículo', texto: 'Un altiplano que acaba de golpe en el Fin del Mundo, un corte de cientos de metros. Abre a las 6:00 y a partir de las 10 suele taparse.', mapa: 'World\'s End, Horton Plains National Park, Sri Lanka' },
        { nombre: 'Lipton’s Seat', foto: f['sl-haputale'], dato: 'En Haputale', texto: 'El mirador desde el que Thomas Lipton vigilaba su té. Sube en tuk-tuk al amanecer y baja andando entre los campos.', mapa: 'Lipton\'s Seat, Haputale, Sri Lanka' },
      ],
    },
    {
      id: 'visitar-safari', nombre: 'Safari', foto: f['udawalawe-elefantes'], paradas: ['udawalawe'],
      lugares: [
        { nombre: 'Parque de Udawalawe', foto: f['udawalawe-elefantes'], dato: '100–123 € para dos, todo incluido', texto: 'Elefantes todo el año y menos coches que en Yala, que es el de los leopardos. El precio suma entradas, tasas y jeep de medio día.', mapa: 'Udawalawe National Park, Sri Lanka' },
      ],
    },
    {
      id: 'visitar-sur', nombre: 'Playas del sur y Galle', foto: f['mirissa-palmeras'], paradas: ['costa-sur', 'galle'],
      lugares: [
        { nombre: 'Coconut Tree Hill, Mirissa', foto: f['mirissa-palmeras'], dato: 'En un extremo de la playa', texto: 'Una colina de tierra roja llena de cocoteros, con el mar a los dos lados. Mirissa es también el puerto de los barcos de ballenas, de noviembre a abril.', mapa: 'Coconut Tree Hill, Mirissa, Sri Lanka' },
        { nombre: 'Weligama', foto: f['sl-weligama'], dato: 'Clase de surf, 10–20 €', texto: 'La playa para ponerse de pie en la tabla por primera vez: fondo de arena y olas que perdonan.', mapa: 'Weligama Beach, Sri Lanka' },
        { nombre: 'Hiriketiya', foto: f['sl-hiriketiya'], dato: 'Bahía pequeña', texto: 'Cafés, olas y gente que iba para dos días y lleva dos semanas.', mapa: 'Hiriketiya Beach, Sri Lanka' },
        { nombre: 'Fuerte de Galle', foto: f['galle-faro'], dato: 'Gratis', texto: 'Una ciudad holandesa dentro de una muralla. Da la vuelta completa a última hora, empezando por el faro.', mapa: 'Galle Fort Lighthouse, Sri Lanka' },
      ],
    },
    {
      id: 'visitar-este', nombre: 'La costa este, en verano', foto: f['trincomalee-rocas'], paradas: ['este'],
      lugares: [
        { nombre: 'Koneswaram, Trincomalee', foto: f['sl-koneswaram'], dato: 'Templo hindú', texto: 'Un templo asomado a un acantilado, con el mar debajo. Muy cerca quedan las playas de Nilaveli.', mapa: 'Koneswaram Temple, Trincomalee, Sri Lanka' },
        { nombre: 'Arugam Bay', foto: f['sl-arugam'], dato: 'Temporada de mayo a octubre', texto: 'La capital del surf de la isla. Si no surfeas también se está bien, a base de siestas y pescado.', mapa: 'Arugam Bay, Sri Lanka' },
      ],
    },
  ],

  platos: [
    {
      id: 'comer-desayuno', nombre: 'Para desayunar',
      platos: [{ nombre: 'Hoppers', foto: f['plato-hoppers'] }, { nombre: 'String hoppers', foto: f['plato-string-hoppers'] }, { nombre: 'Pol sambol', foto: f['plato-sambol'] }],
    },
    {
      id: 'comer-arroz', nombre: 'Arroz y curry',
      platos: [{ nombre: 'Arroz con curry', foto: f['plato-curris'] }, { nombre: 'Lamprais', foto: f['plato-lamprais'] }, { nombre: 'Ambul thiyal', foto: f['plato-pescado'], aviso: 'En la foto, un pescado especiado parecido' }],
    },
    {
      id: 'comer-calle', nombre: 'En la calle',
      platos: [{ nombre: 'Isso vadai', foto: f['plato-vadai'] }, { nombre: 'Kottu', foto: f['plato-kottu'], aviso: 'En la foto, la versión del sur de la India' }],
    },
    {
      id: 'comer-dulce', nombre: 'Dulce y fresco',
      platos: [{ nombre: 'Coco rey', foto: f['plato-coco'] }, { nombre: 'Curd con treacle', foto: f['plato-yogur'], aviso: 'En la foto, un yogur parecido, sin el sirope' }],
    },
  ],

  booking: paginasDeBooking('lk', {
    'Galaxy View Homestay': 'galaxy-view-home-stay-sigiriya',
    'The Hideout Sigiriya': 'gues-house-the-hideout-sigiriya',
    'Water Garden Sigiriya': 'water-garden-sigiriya',
    'Clay Hut Village': 'clay-hut-village-polonnaruwa',
    'Gamodh Citadel': 'gamodh-citadel-resort-anuradhapura',
    'The Trees': 'the-trees',
    'Helga’s Folly': 'helga-s-folly-chalet-ltd',
    'W15 Hanthana': 'w15-hanthana',
    'Laughing Leopard Hostel': 'laughing-leopard-hostel',
    'The Trevene': 'the-trevene',
    'Heritance Tea Factory': 'heritance-tea-factory',
    'Tomorrowland Hostel': 'tomorrow-land-hostel',
    'Winwood': 'winwood-ella',
    'Zion View': 'zion-view',
    'Green View Safari Resort': 'green-view-safari-resort',
    'Jungle Paradise': 'jungle-paradise',
    'Ele Camp': 'ele-camp-udawalawe',
    'Grand Udawalawe': 'grand-udawalawe-safari-resort',
    'Banana Bunks': 'banana-bunks-mirissa-mirissa',
    'Riverside Cabanas': 'riverside-cabanas',
    'The Slow': 'the-slow-by-stolen-paradise',
    'Sirene Galle Fort': 'sirene-galle-fort',
    'Yaalu Maalu Chill': 'yaalu-maalu-chill-cabana-and-restaurant',
    'Hangten SurfSkate Hostel': 'hangten-hostel',
  }),
  sinRestaurantes: ['ciudades-antiguas', 'udawalawe'],
}
