import { haySesion } from '@/data/estudio-auth'
import { conAlmacen, json, noAutorizado } from '@/data/estudio-http'
import { leerDias, leerHilo, listarEstilos, listarPiezas, WEB } from '@/data/estudio-store'

export async function GET() {
  if (!(await haySesion())) return noAutorizado()
  return conAlmacen(async () => {
    const [piezas, estilos, dias, web] = await Promise.all([listarPiezas(), listarEstilos(), leerDias(), leerHilo(WEB)])
    return json({ piezas, estilos, dias, web })
  })
}
