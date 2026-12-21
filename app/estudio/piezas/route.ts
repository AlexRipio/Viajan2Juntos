import { haySesion } from '@/data/estudio-auth'
import { conAlmacen, json, noAutorizado } from '@/data/estudio-http'
import { listarPiezas } from '@/data/estudio-store'

export async function GET() {
  if (!(await haySesion())) return noAutorizado()
  return conAlmacen(async () => json({ piezas: await listarPiezas() }))
}
