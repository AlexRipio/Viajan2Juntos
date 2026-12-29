import { haySesion } from '@/data/estudio-auth'
import { hayEnvios } from '@/data/estudio-envios'
import { conAlmacen, json, noAutorizado } from '@/data/estudio-http'
import { leerDias, leerTodo } from '@/data/estudio-store'

export async function GET() {
  if (!(await haySesion())) return noAutorizado()
  return conAlmacen(async () => {
    const [todo, dias] = await Promise.all([leerTodo(), leerDias()])
    return json({ ...todo, dias, envios: hayEnvios(), app: process.env.VERSION_ESTUDIO })
  })
}
