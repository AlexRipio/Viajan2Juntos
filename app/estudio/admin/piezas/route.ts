import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, json, noEncontrado } from '@/data/estudio-http'
import { listarPiezas } from '@/data/estudio-store'

export async function GET(request: Request) {
  if (!esAutomatizacion(request)) return noEncontrado()
  return conAlmacen(async () => json({ piezas: await listarPiezas() }))
}
