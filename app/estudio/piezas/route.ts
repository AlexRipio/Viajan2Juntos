import { haySesion } from '@/data/estudio-auth'
import { conAlmacen, json, noAutorizado } from '@/data/estudio-http'
import { leerDias, leerHilo, listarPiezas, WEB } from '@/data/estudio-store'

export async function GET() {
  if (!(await haySesion())) return noAutorizado()
  return conAlmacen(async () => {
    const [piezas, dias, web] = await Promise.all([listarPiezas(), leerDias(), leerHilo(WEB)])
    return json({ piezas, dias, web })
  })
}
