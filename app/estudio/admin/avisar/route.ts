import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, json, noEncontrado } from '@/data/estudio-http'
import { repartirAvisos } from '@/data/estudio-reparto'
import { estadoDeAvisos } from '@/data/estudio-store'

/** Cuándo salió y cuándo se enseñó el último aviso en cada móvil. No manda nada. */
export async function GET(request: Request) {
  if (!esAutomatizacion(request)) return noEncontrado()
  return conAlmacen(async () => json(await estadoDeAvisos()))
}

/** El repaso de cada hora: recoge lo que no se haya avisado al momento y los recordatorios del calendario. */
export async function POST(request: Request) {
  if (!esAutomatizacion(request)) return noEncontrado()
  return conAlmacen(async () => json(await repartirAvisos()))
}
