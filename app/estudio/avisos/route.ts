import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noAutorizado, texto } from '@/data/estudio-http'
import { enviarAviso, leerSuscripcion } from '@/data/estudio-push'
import { apuntarEnviado, apuntarMostrado, guardarMovil, leerAutor, llavesDeAvisos, marcarAvisado, olvidarMovil } from '@/data/estudio-store'

/** La llave pública con la que el móvil se suscribe. */
export async function GET() {
  if (!(await haySesion())) return noAutorizado()
  return conAlmacen(async () => json({ llave: (await llavesDeAvisos()).publica }))
}

/** Apunta este móvil y le manda un primer aviso, para comprobar que llega. */
export async function POST(request: Request) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const cuerpo = await cuerpoJson(request)
  const autor = leerAutor(cuerpo?.autor)
  const suscripcion = leerSuscripcion(cuerpo?.suscripcion)
  if (!autor || !suscripcion) return json({ error: 'Suscripción no válida' }, 400)
  return conAlmacen(async () => {
    const aviso = { titulo: 'Avisos activados', texto: `${autor}, aquí te diremos cuándo hay algo por ver.` }
    const resultado = await enviarAviso(suscripcion, aviso, await llavesDeAvisos())
    if (resultado !== 'enviado') return json({ error: 'No se ha podido avisar a este móvil' }, 502)
    await guardarMovil({ autor, suscripcion })
    await apuntarEnviado(suscripcion.endpoint)
    await marcarAvisado(autor)
    return json({ activado: autor })
  })
}

/**
 * El móvil dice que ha enseñado un aviso. Llega con la app cerrada y quizá sin sesión:
 * vale la dirección de su suscripción, que solo conocen él y el servidor.
 */
export async function PUT(request: Request) {
  if (!mismoOrigen(request)) return noAutorizado()
  const endpoint = texto((await cuerpoJson(request))?.endpoint, 1000)
  return conAlmacen(async () => {
    if (endpoint) await apuntarMostrado(endpoint)
    return json({ apuntado: true })
  })
}

export async function DELETE(request: Request) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const endpoint = texto((await cuerpoJson(request))?.endpoint, 1000)
  return conAlmacen(async () => {
    if (endpoint) await olvidarMovil(endpoint)
    return json({ quitado: true })
  })
}
