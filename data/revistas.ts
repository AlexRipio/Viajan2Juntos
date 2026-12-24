import { unstable_cache } from 'next/cache'
import { listarPiezas, type PiezaCompleta } from '@/data/estudio-store'
import { trips } from '@/data/site'
import type { Carrusel } from '@/src/data/carruseles'
import { porVisitar } from '@/src/data/porVisitar'

const sinTildes = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '-')
const destinos = [...trips, ...porVisitar].map(({ slug, country }) => ({ slug, nombre: sinTildes(country) }))

const relojMadrid = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', dateStyle: 'short', timeStyle: 'short' })

/** Aprobada en su versión actual y con su fecha y hora ya cumplidas. El calendario va en hora de Madrid. */
export function yaPublicada({ decision, plan }: Pick<PiezaCompleta, 'decision' | 'plan'>, ahora = new Date()) {
  return decision.estado === 'aprobada' && Boolean(plan?.fecha && plan.hora) && `${plan!.fecha} ${plan!.hora}` <= relojMadrid.format(ahora)
}

const conMayuscula = (texto: string) => texto.toLocaleLowerCase('es').replace(/(^|\s)\p{L}/gu, (letra) => letra.toLocaleUpperCase('es'))

/** Solo salen de aquí los campos públicos. Una pieza sin viaje hecho es un destino por visitar. */
export function comoCarruseles(piezas: PiezaCompleta[]) {
  const carruseles: Carrusel[] = []
  for (const { id, version, titulo, subtitulo, laminas, datos } of piezas) {
    // Sin precios ni datos no es la guía de un destino (por ejemplo, unas capturas para revisar).
    if (!datos.length) continue
    const destino = destinos.find(({ nombre }) => id === nombre || id.startsWith(`${nombre}-`))
    const slug = destino?.slug ?? id
    if (carruseles.some((c) => c.slug === slug)) continue
    const precios = datos.find(({ nota }) => /precios? vistos?/i.test(nota))?.valor ?? ''
    carruseles.push({
      slug,
      id,
      version,
      nombre: conMayuscula(titulo),
      subtitulo: subtitulo.replace(/^carrusel de tiktok\s*·\s*/i, ''),
      laminas: laminas.map(({ alt }) => alt),
      precios,
    })
  }
  return carruseles
}

/* La vista previa de Vercel pide sesión y no la ve el público: ahí se enseñan todas, para poder revisar la web
   entera antes de aprobar cada pieza. En la web de verdad manda la regla de arriba. */
export const esVistaPrevia = process.env.VERCEL_ENV === 'preview'

/** Lo que ve cualquiera. Se guarda un minuto: así las visitas no gastan la base. */
export const carruselesPublicos = unstable_cache(
  async () => comoCarruseles((await listarPiezas()).filter((pieza) => esVistaPrevia || yaPublicada(pieza))),
  ['revistas-publicas', esVistaPrevia ? 'previa' : 'web'],
  { revalidate: 60 },
)
