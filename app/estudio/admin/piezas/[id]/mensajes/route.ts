import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noEncontrado, texto } from '@/data/estudio-http'
import { anadirMensaje, idValido, leerPieza, retirarMensajes, WEB } from '@/data/estudio-store'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!esAutomatizacion(request)) return noEncontrado()
  const { id } = await params
  const respuesta = texto((await cuerpoJson(request))?.texto, 2000)
  if (!idValido(id)) return noEncontrado()
  if (!respuesta) return json({ error: 'Falta el texto' }, 400)

  return conAlmacen(async () => {
    if (id !== WEB && !(await leerPieza(id))) return noEncontrado()
    return json({ mensaje: await anadirMensaje(id, { de: 'claude', texto: respuesta, lamina: 0 }) })
  })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!esAutomatizacion(request)) return noEncontrado()
  const { id } = await params
  const mensajes = (await cuerpoJson(request))?.mensajes
  if (!idValido(id)) return noEncontrado()
  if (!Array.isArray(mensajes) || !mensajes.length) return json({ error: 'Faltan los mensajes' }, 400)
  return conAlmacen(async () => json({ retirados: await retirarMensajes(id, mensajes.map(String)) }))
}
