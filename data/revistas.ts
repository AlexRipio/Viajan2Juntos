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

/** Solo salen de aquí los campos públicos, y solo de piezas que corresponden a un destino de la web. */
export function comoCarruseles(piezas: PiezaCompleta[]) {
  const carruseles: Carrusel[] = []
  for (const { id, version, laminas, datos } of piezas) {
    const destino = destinos.find(({ nombre }) => id === nombre || id.startsWith(`${nombre}-`))
    if (!destino || carruseles.some(({ slug }) => slug === destino.slug)) continue
    const precios = datos.find(({ nota }) => /precios? vistos?/i.test(nota))?.valor ?? ''
    carruseles.push({ slug: destino.slug, id, version, laminas: laminas.map(({ alt }) => alt), precios })
  }
  return carruseles
}

/** Lo que ve cualquiera. Se guarda un minuto: así las visitas no gastan la base. */
export const carruselesPublicos = unstable_cache(
  async () => comoCarruseles((await listarPiezas()).filter((pieza) => yaPublicada(pieza))),
  ['revistas-publicas'],
  { revalidate: 60 },
)
