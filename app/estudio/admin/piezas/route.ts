import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, json, noEncontrado } from '@/data/estudio-http'
import { IDEAS, leerHilo, leerVideos, listarEstilos, listarPiezas, WEB } from '@/data/estudio-store'

export async function GET(request: Request) {
  if (!esAutomatizacion(request)) return noEncontrado()
  return conAlmacen(async () => {
    const [piezas, estilos, web, ideas, videos] = await Promise.all([listarPiezas(), listarEstilos(), leerHilo(WEB), leerHilo(IDEAS), leerVideos()])
    return json({ piezas, estilos, web, ideas, videos })
  })
}
