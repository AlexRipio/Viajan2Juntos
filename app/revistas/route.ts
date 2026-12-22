import { haySesion } from '@/data/estudio-auth'
import { conAlmacen, json } from '@/data/estudio-http'
import { listarPiezas } from '@/data/estudio-store'
import { trips } from '@/data/site'
import type { Carrusel } from '@/src/data/carruseles'
import { porVisitar } from '@/src/data/porVisitar'

const sinTildes = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '-')
const destinos = [...trips, ...porVisitar].map(({ slug, country }) => ({ slug, nombre: sinTildes(country) }))

/**
 * Carruseles de TikTok que se pueden hojear como revista. De momento solo los ve quien
 * tiene sesión en /estudio: aprobar una pieza allí no la publica en la web.
 */
export async function GET() {
  if (!(await haySesion())) return json([])
  return conAlmacen(async () => {
    const carruseles: Carrusel[] = []
    for (const { id, version, laminas, datos } of await listarPiezas()) {
      const destino = destinos.find(({ nombre }) => id === nombre || id.startsWith(`${nombre}-`))
      if (!destino || carruseles.some(({ slug }) => slug === destino.slug)) continue
      const precios = datos.find(({ nota }) => /precios vistos/i.test(nota))?.valor ?? ''
      carruseles.push({ slug: destino.slug, id, version, laminas: laminas.map(({ alt }) => alt), precios })
    }
    return json(carruseles)
  })
}
