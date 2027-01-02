import { fotosDestino as f } from '../../fotosViajes'
import type { Detalle, Guia, Mesa } from '../tipos'

/* Puntos de OpenStreetMap, comprobados por nombre el 02/01/2027. © colaboradores de OpenStreetMap, ODbL. Las notas son de Google, recogidas por Himara.net en octubre de 2026. */
const sitio = (pueblo: string) => (nombre: string, zona: string, texto: string, mas: Partial<Mesa> = {}): Mesa => ({ nombre, zona, texto, mapa: `${nombre}, ${pueblo}, Albania`, ...mas })
const enKsamil = sitio('Ksamil')
const enGjirokaster = sitio('Gjirokastër')

export const mesasAlbania: NonNullable<Guia['mesas']> = {
  titulo: 'Restaurantes en Ksamil y Gjirokastër',
  texto: 'Pescado y mejillones en la costa, parrilla y cocina de casa en la montaña. Toca un número del mapa y vas a su ficha.',
  grupos: [
    {
      nombre: 'Ksamil',
      nota: 'Una cena de marisco con vino ronda los 15–25 € por persona, más en primera línea en agosto.',
      sitios: [
        enKsamil('Mr.Crabs', '4,7 con más de 7.600 reseñas', 'El que más opiniones tiene del pueblo en lo suyo, que es el marisco.', { foto: f['plato-gambas'], pide: 'Marisco. Si va al peso, pregunta el precio antes.', llegar: 'En el centro de Ksamil.' }),
        enKsamil('Rrapa’s Grill', '4,8 con más de 4.300 reseñas', 'Parrilla a 150 metros del centro.', { pide: 'Carne a la parrilla.', horario: 'De 10:00 a 23:00. Sábado, hasta las 23:30', llegar: 'Al sur del centro, a unos 150 metros.' }),
        enKsamil('Ftelea Fish Taverna', '4,6 con más de 2.400 reseñas', 'Taberna de pescado, también con pescadería.', { foto: f['plato-pescado-brasa'], pide: 'El pescado del día, a la parrilla.', llegar: 'En el centro de Ksamil.' }),
        enKsamil('Museum Restaurant', '4,8 con más de 1.500 reseñas', 'Cocina albanesa de siempre, en pleno centro.', { direccion: 'Rruga Alida Hisku, Ksamil', llegar: 'En el centro de Ksamil.' }),
        enKsamil('MËNDRA Restaurant', '4,8 con más de 1.200 reseñas', 'Cocina tradicional albanesa.', { pide: 'Lakror, un hojaldre salado. Es su especialidad.', llegar: 'En el centro de Ksamil.' }),
        enKsamil('The Mussel House', 'a unos 2,4 km', 'Al lado de la laguna de Butrint, de donde salen los mejillones.', { pide: 'Mejillones de la laguna.', llegar: 'Hay que acercarse en coche o taxi, por la carretera de Sarandë.' }),
      ],
    },
    {
      nombre: 'Gjirokastër',
      nota: 'Aquí se cena por menos que en la costa. Pregunta por el qifqi.',
      sitios: [
        enGjirokaster('Restorant Tradicional Urat', '4,8 con más de 6.500 reseñas', 'Cocina tradicional, a unos minutos del bazar.', { horario: 'De 9:00 a 23:00', llegar: 'Andando desde el bazar, unos minutos.' }),
        enGjirokaster('Furra Restaurant & Rooms', '4,8 con más de 2.900 reseñas', 'Restaurante que también tiene habitaciones.', { llegar: 'En el propio bazar.' }),
        enGjirokaster('Traditional Food Balcony View', '5,0 con más de 1.200 reseñas', 'Terraza con vistas al valle.'),
        enGjirokaster('Grill House 13', '4,9 con más de 2.000 reseñas', 'Parrilla.', { pide: 'Carne a la parrilla.', llegar: 'A menos de 50 metros del bazar.' }),
      ],
    },
  ],
  nota: 'Las fotos son de los platos, no de cada local. Las notas son de Google, recogidas por Himara.net en octubre de 2026. Los sitios sin punto en el mapa son los que no se han podido situar con seguridad: su botón abre la búsqueda en Google Maps.',
}

export const puntosMesasAlbania: Record<string, Detalle> = {
  'Mr.Crabs': { en: [39.769575, 19.999577] },
  'Rrapa’s Grill': { en: [39.767265, 20.002376] },
  'Ftelea Fish Taverna': { en: [39.768604, 19.999625] },
  'Museum Restaurant': { en: [39.768587, 20.001435] },
  'MËNDRA Restaurant': { en: [39.768926, 19.999792] },
  'The Mussel House': { en: [39.788579, 20.011354] },
  'Restorant Tradicional Urat': { en: [40.071255, 20.13736] },
}
