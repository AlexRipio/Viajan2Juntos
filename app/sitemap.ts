import type { MetadataRoute } from 'next'
import { trips } from '@/data/site'
import { fotosAlbania } from '@/src/data/fotosAlbania'
import { dondeComer } from '@/src/data/dondeComer'
import { costaRicaGuides } from '@/src/data/costaRicaGuides'
import { fotosGuia } from '@/src/data/fotosGuia'
import { fotoPublica } from '@/src/data/fotosLocales'
import { fotosViajes } from '@/src/data/fotosViajes'
import { guias } from '@/src/data/guias'
import { siteRevisedAt, siteUrl } from '@/src/data/siteSeo'

/* Google no usa `priority` ni `changefreq`; solo hace caso a la fecha si es verdad. Al cambiar de verdad una
   página, se cambia aquí la suya. */
const paginas: { ruta: string; fecha?: string; imagenes?: string[] }[] = [
  { ruta: '', fecha: '2026-12-27', imagenes: ['/about/barco-costa-rica-1152.webp', '/images/costa-rica/personal/mono-manuel-antonio.jpg', '/images/costa-rica/personal/playa-santa-teresa.jpg'] },
  { ruta: '/planifica', fecha: '2026-12-27' },
  { ruta: '/viajes', fecha: '2027-01-02' },
  { ruta: '/viajes/costa-rica-2026', imagenes: [fotoPublica(fotosGuia['la-fortuna-arenal'].portada)] },
  ...costaRicaGuides.map(({ slug }) => ({
    ruta: `/viajes/costa-rica-2026/${slug}`,
    imagenes: [...new Set([fotosGuia[slug].portada, ...fotosGuia[slug].galeria].map(fotoPublica))],
  })),
  { ruta: '/viajes/costa-rica-2026/lugares-recomendados' },
  { ruta: '/viajes/costa-rica-2026/maleta' },
  { ruta: '/viajes/albania', imagenes: Object.values(fotosAlbania).map(fotoPublica) },
  // Las guías con plantilla común llevan la fecha de su última revisión.
  ...trips.filter(({ slug, available }) => available && slug in guias).map(({ slug, image }) => ({ ruta: `/viajes/${slug}`, fecha: guias[slug].revisado, imagenes: [image, ...fotosViajes[slug].galeria].map(fotoPublica) })),
  ...Object.entries(dondeComer).map(([ciudad, { revisado, foto }]) => ({ ruta: `/donde-comer/${ciudad}`, fecha: revisado, imagenes: [fotoPublica(foto)] })),
  { ruta: '/nosotros', fecha: '2026-12-27', imagenes: ['/about/barco-costa-rica-1152.webp'] },
  { ruta: '/seguro-de-viaje', fecha: '2026-12-27' },
  { ruta: '/internet-de-viaje', fecha: '2026-12-27' },
  ...['/aviso-legal', '/privacidad', '/cookies', '/creditos'].map((ruta) => ({ ruta })),
]

export default function sitemap(): MetadataRoute.Sitemap {
  return paginas.map(({ ruta, fecha = siteRevisedAt, imagenes }) => ({
    url: `${siteUrl}${ruta}`,
    lastModified: fecha,
    ...(imagenes && { images: imagenes.map((imagen) => new URL(imagen, siteUrl).href) }),
  }))
}
