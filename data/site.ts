import { fotosAlbania } from '@/src/data/fotosAlbania'
import { fotosDestino } from '@/src/data/fotosViajes'
import { images, type TripImage } from '@/src/data/images'

export const brand = {
  name: 'Viajan2Juntos',
  tagline: 'Dos viajeros, un mapa y muchas historias.',
  description: 'Guías de viaje para ir por libre: rutas, mapas, precios y trucos para preparar cada destino.',
}

export type Trip = {
  slug: string
  country: string
  countryGroup: string
  continent: 'América' | 'Europa' | 'Asia' | 'África'
  territory: string
  scope: 'internacional' | 'nacional'
  /** Año, fechas y duración: solo si cuentan algo útil. No decimos cuándo fuimos a cada sitio. */
  year?: string
  title: string
  subtitle: string
  dates?: string
  duration?: string
  bases: string
  image: TripImage
  hasPersonalPhotos: boolean
  accent: string
  secondary: string
  mapId: string
  mapCoordinates: [number, number]
  available: boolean
  heroVideo?: {
    desktop: string
    mobile: string
    poster: string
  }
}

export const trips: Trip[] = [
  {
    slug: 'costa-rica-2026',
    country: 'Costa Rica',
    countryGroup: 'Costa Rica',
    continent: 'América',
    territory: 'Costa Rica',
    scope: 'internacional',
    year: '2026',
    title: 'Costa Rica',
    subtitle: 'Volcanes, selva, surf y Caribe',
    dates: '9–25 julio 2026',
    duration: '17 días',
    bases: '6 bases',
    image: images.arenal,
    hasPersonalPhotos: true,
    accent: '#f4a63a',
    secondary: '#123f35',
    mapId: '188',
    mapCoordinates: [-84.2, 9.8],
    available: true,
    heroVideo: {
      desktop: '/media/playa-negra-drone.mp4',
      mobile: '/media/playa-negra-drone-ligero.mp4',
      poster: '/media/playa-negra-drone-poster.jpg',
    },
  },
  {
    slug: 'albania',
    country: 'Albania',
    countryGroup: 'Albania',
    continent: 'Europa',
    territory: 'Albania',
    scope: 'internacional',
    title: 'Albania',
    subtitle: 'Playas de Ksamil, ruinas y una ciudad de piedra',
    duration: '7 noches',
    bases: 'Base en Ksamil',
    image: fotosAlbania.islotes,
    hasPersonalPhotos: false,
    accent: '#2b5f75',
    secondary: '#184b85',
    mapId: '008',
    mapCoordinates: [20, 39.77],
    available: true,
  },
  {
    slug: 'roma-2026',
    country: 'Roma',
    countryGroup: 'Italia',
    continent: 'Europa',
    territory: 'Italia',
    scope: 'internacional',
    title: 'Roma',
    subtitle: 'Cinco días entre ruinas, plazas y trattorias',
    duration: '5 días',
    bases: '6 zonas',
    image: images.romeColosseum,
    hasPersonalPhotos: false,
    accent: '#d26448',
    secondary: '#6f3027',
    mapId: '380',
    mapCoordinates: [12.4964, 41.9028],
    available: true,
  },
  {
    slug: 'italia-2025',
    country: 'Italia',
    countryGroup: 'Italia',
    continent: 'Europa',
    territory: 'Italia',
    scope: 'internacional',
    title: 'Venecia, Bérgamo y Verona',
    subtitle: 'Tres ciudades del norte de Italia en un mismo tren',
    duration: '7 días',
    bases: '3 ciudades',
    image: images.veniceSunrise,
    hasPersonalPhotos: false,
    accent: '#4e7868',
    secondary: '#8d5f3e',
    mapId: '380',
    mapCoordinates: [11.2, 43.3],
    available: true,
  },
  {
    slug: 'sri-lanka-2025',
    country: 'Sri Lanka',
    countryGroup: 'Sri Lanka',
    continent: 'Asia',
    territory: 'Sri Lanka',
    scope: 'internacional',
    title: 'Sri Lanka',
    subtitle: 'Templos, trenes, té y océano Índico',
    duration: '14 días',
    bases: '9 paradas',
    image: images.sigiriya,
    hasPersonalPhotos: false,
    accent: '#e56f51',
    secondary: '#334f31',
    mapId: '144',
    mapCoordinates: [80.77, 7.87],
    available: true,
  },
  {
    slug: 'filipinas-2024',
    country: 'Filipinas',
    countryGroup: 'Filipinas',
    continent: 'Asia',
    territory: 'Filipinas',
    scope: 'internacional',
    title: 'Filipinas',
    subtitle: 'Lagunas, cascadas y ferris entre islas',
    duration: '14 a 21 días',
    bases: '7 paradas',
    image: images.palawanLagoon,
    hasPersonalPhotos: false,
    accent: '#2c9b9a',
    secondary: '#175b69',
    mapId: '608',
    mapCoordinates: [121.77, 12.88],
    available: true,
  },
  {
    slug: 'marrakech-desierto',
    country: 'Marrakech',
    countryGroup: 'Marruecos',
    continent: 'África',
    territory: 'Marruecos',
    scope: 'internacional',
    title: 'Marrakech y desierto',
    subtitle: 'De la medina a las dunas de Merzouga',
    duration: '6 días',
    bases: '4 paradas',
    image: images.marrakechJemaa,
    hasPersonalPhotos: false,
    accent: '#cf6540',
    secondary: '#744028',
    mapId: '504',
    mapCoordinates: [-7.9811, 31.6295],
    available: true,
  },
  {
    slug: 'malaga',
    country: 'Málaga',
    countryGroup: 'España',
    continent: 'Europa',
    territory: 'Andalucía · España',
    scope: 'nacional',
    title: 'Málaga',
    subtitle: 'Museos por la mañana, espetos por la tarde',
    duration: '3 días',
    bases: '5 zonas',
    image: fotosDestino['malaga-atardecer'],
    hasPersonalPhotos: false,
    accent: '#2c989d',
    secondary: '#a56d2f',
    mapId: '724',
    mapCoordinates: [-4.4214, 36.7213],
    available: true,
  },
  {
    slug: 'sevilla',
    country: 'Sevilla',
    countryGroup: 'España',
    continent: 'Europa',
    territory: 'Andalucía · España',
    scope: 'nacional',
    title: 'Sevilla',
    subtitle: 'Patios, azulejos y tapas de barra en barra',
    duration: '3 días',
    bases: '4 zonas',
    image: images.sevillePlaza,
    hasPersonalPhotos: false,
    accent: '#bd5038',
    secondary: '#834027',
    mapId: '724',
    mapCoordinates: [-5.9845, 37.3891],
    available: true,
  },
  {
    slug: 'asturias-luarca',
    country: 'Asturias',
    countryGroup: 'España',
    continent: 'Europa',
    territory: 'Asturias · España',
    scope: 'nacional',
    title: 'Asturias',
    subtitle: 'Acantilados, pueblos marineros y Picos',
    duration: '7 días',
    bases: '6 paradas',
    image: fotosDestino['asturias-silencio'],
    hasPersonalPhotos: false,
    accent: '#286e6a',
    secondary: '#173f3d',
    mapId: '724',
    mapCoordinates: [-6.5357, 43.5436],
    available: true,
  },
  {
    slug: 'calpe',
    country: 'Calpe',
    countryGroup: 'España',
    continent: 'Europa',
    territory: 'Comunidad Valenciana · España',
    scope: 'nacional',
    title: 'Calpe',
    subtitle: 'El Peñón, las calas y un buen arroz',
    duration: '3 días',
    bases: '5 zonas',
    image: images.calpeIfach,
    hasPersonalPhotos: false,
    accent: '#2a8297',
    secondary: '#b57d35',
    mapId: '724',
    mapCoordinates: [0.0445, 38.6436],
    available: true,
  },
]

const cuantos = (valores: string[]) => String(new Set(valores).size).padStart(2, '0')

export const travelStats = [
  { value: cuantos(trips.map(({ slug }) => slug)), label: 'guías de viaje' },
  { value: cuantos(trips.map(({ mapId }) => mapId)), label: 'países' },
  { value: cuantos(trips.map(({ continent }) => continent)), label: 'continentes' },
  { value: '02', label: 'viajeros' },
]
