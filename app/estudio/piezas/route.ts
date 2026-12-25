import { haySesion } from '@/data/estudio-auth'
import { conAlmacen, json, noAutorizado } from '@/data/estudio-http'
import { leerDias, leerTodo } from '@/data/estudio-store'

export async function GET() {
  if (!(await haySesion())) return noAutorizado()
  return conAlmacen(async () => {
    const [todo, dias] = await Promise.all([leerTodo(), leerDias()])
    return json({ ...todo, dias, app: process.env.VERSION_ESTUDIO })
  })
}
