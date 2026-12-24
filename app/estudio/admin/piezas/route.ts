import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, json, noEncontrado } from '@/data/estudio-http'
import { leerHilo, listarEstilos, listarPiezas, WEB } from '@/data/estudio-store'

export async function GET(request: Request) {
  if (!esAutomatizacion(request)) return noEncontrado()
  return conAlmacen(async () => {
    const [piezas, estilos, web] = await Promise.all([listarPiezas(), listarEstilos(), leerHilo(WEB)])
    return json({ piezas, estilos, web })
  })
}
