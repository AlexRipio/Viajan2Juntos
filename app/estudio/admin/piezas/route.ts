import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, json, noEncontrado } from '@/data/estudio-http'
import { leerHilo, listarPiezas, WEB } from '@/data/estudio-store'

export async function GET(request: Request) {
  if (!esAutomatizacion(request)) return noEncontrado()
  return conAlmacen(async () => {
    const [piezas, web] = await Promise.all([listarPiezas(), leerHilo(WEB)])
    return json({ piezas, web })
  })
}
