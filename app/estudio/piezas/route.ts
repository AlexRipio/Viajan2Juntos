import { haySesion } from '@/data/estudio-auth'
import { conAlmacen, json, noAutorizado } from '@/data/estudio-http'
import { leerDias, listarPiezas } from '@/data/estudio-store'

export async function GET() {
  if (!(await haySesion())) return noAutorizado()
  return conAlmacen(async () => {
    const [piezas, dias] = await Promise.all([listarPiezas(), leerDias()])
    return json({ piezas, dias })
  })
}
