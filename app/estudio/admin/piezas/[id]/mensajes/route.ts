import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noEncontrado, texto } from '@/data/estudio-http'
import { avisarPronto } from '@/data/estudio-reparto'
import { anadirMensaje, esVideo, ESTADOS_IDEA, existeIdea, IDEAS, idValido, leerFicha, leerPieza, marcarHecho, retirarMensajes, WEB } from '@/data/estudio-store'

/** El aviso espera a que acabe la tanda de cambios. */
export const maxDuration = 120

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!esAutomatizacion(request)) return noEncontrado()
  const { id } = await params
  const cuerpo = await cuerpoJson(request)
  const respuesta = texto(cuerpo?.texto, 2000)
  if (!idValido(id)) return noEncontrado()
  const hecho = cuerpo?.hecho === true
  const estado = ESTADOS_IDEA.find((valor) => valor === cuerpo?.estado)
  const sobre = id === IDEAS ? texto(cuerpo?.sobre, 60) : ''
  /** Un voto se da por leído sin contestar ni avisar a nadie. */
  const leido = esVideo(sobre) && cuerpo?.leido === true
  if (!respuesta && !hecho && !leido && !(id === IDEAS && estado)) return json({ error: 'Falta el texto' }, 400)

  return conAlmacen(async () => {
    if (id === IDEAS) {
      if (!(await existeIdea(sobre))) return noEncontrado()
      const mensaje = await anadirMensaje(IDEAS, { de: 'claude', texto: respuesta, lamina: 0, sobre, ...(estado ? { estado } : {}) })
      if (respuesta || estado) avisarPronto()
      return json({ mensaje })
    }
    if (id !== WEB && !(await leerFicha(id))) return noEncontrado()
    const mensaje = respuesta ? await anadirMensaje(id, { de: 'claude', texto: respuesta, lamina: 0 }) : null
    // Los cambios ya están puestos: se avisa a quien los pidió.
    if (hecho && (await leerPieza(id))) await marcarHecho(id)
    avisarPronto()
    return json({ mensaje })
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
