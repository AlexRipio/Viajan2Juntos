import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noAutorizado, noEncontrado, numeroLamina, texto } from '@/data/estudio-http'
import { anadirMensaje, idValido, leerAutor, leerHilo, leerPieza } from '@/data/estudio-store'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const { id } = await params
  const cuerpo = await cuerpoJson(request)
  const nota = texto(cuerpo?.nota, 2000)
  if (!idValido(id)) return noEncontrado()
  if (!nota) return json({ error: 'Falta el comentario' }, 400)

  return conAlmacen(async () => {
    const pieza = await leerPieza(id)
    if (!pieza) return noEncontrado()
    await anadirMensaje(id, { de: 'equipo', texto: nota, lamina: numeroLamina(cuerpo?.lamina, pieza.laminas.length), autor: leerAutor(cuerpo?.autor) })
    return json({ hilo: await leerHilo(id) })
  })
}
