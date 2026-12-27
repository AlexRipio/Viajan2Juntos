import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, json, noEncontrado } from '@/data/estudio-http'
import { repartirAvisos } from '@/data/estudio-reparto'

/** El repaso de cada hora: recoge lo que no se haya avisado al momento y los recordatorios del calendario. */
export async function POST(request: Request) {
  if (!esAutomatizacion(request)) return noEncontrado()
  return conAlmacen(async () => json(await repartirAvisos()))
}
