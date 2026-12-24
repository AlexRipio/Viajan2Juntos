import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noAutorizado, noEncontrado } from '@/data/estudio-http'
import { idValido, leerAutor, marcarVisto } from '@/data/estudio-store'

/** Quien firma ya ha entrado a ver los cambios hechos: su aviso deja de salir. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const { id } = await params
  const autor = leerAutor((await cuerpoJson(request))?.autor)
  if (!idValido(id)) return noEncontrado()
  if (!autor) return json({ error: 'Falta quién lo ha visto' }, 400)
  return conAlmacen(async () => {
    await marcarVisto(id, autor)
    return json({ visto: id })
  })
}
