import { apuntar } from '@/data/estudio-actividad'
import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noAutorizado, noEncontrado, numeroLamina, texto } from '@/data/estudio-http'
import { anadirMensaje, esVideo, existeIdea, IDEAS, idValido, leerAutor, leerFicha, leerHilo, VOTOS, WEB } from '@/data/estudio-store'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const { id } = await params
  const cuerpo = await cuerpoJson(request)
  const nota = texto(cuerpo?.nota, 2000)
  if (!idValido(id)) return noEncontrado()
  // Las ideas de vídeos también se votan. Pedir un cambio lleva siempre su comentario.
  const sobre = id === IDEAS ? texto(cuerpo?.sobre, 60) : ''
  const voto = esVideo(sobre) ? VOTOS.find((valor) => valor === cuerpo?.voto) : undefined
  if (!nota && (!voto || voto === 'cambios')) return json({ error: 'Falta el comentario' }, 400)

  const autor = leerAutor(cuerpo?.autor)
  return conAlmacen(async () => {
    if (id === WEB) {
      await anadirMensaje(WEB, { de: 'equipo', texto: nota, lamina: 0, autor })
      await apuntar(autor, 'web', { id })
      return json({ hilo: await leerHilo(WEB) })
    }
    if (id === IDEAS) {
      if (sobre && !(await existeIdea(sobre))) return noEncontrado()
      await anadirMensaje(IDEAS, { de: 'equipo', texto: nota, lamina: 0, autor, ...(sobre ? { sobre } : {}), ...(voto ? { voto } : {}) })
      if (voto) await apuntar(autor, 'voto', { id: sobre, dato: voto })
      else await apuntar(autor, 'idea', { id: esVideo(sobre) ? sobre : id })
      return json({ hilo: await leerHilo(IDEAS) })
    }
    const pieza = await leerFicha(id)
    if (!pieza) return noEncontrado()
    await anadirMensaje(id, { de: 'equipo', texto: nota, lamina: numeroLamina(cuerpo?.lamina, pieza.laminas.length), autor })
    await apuntar(autor, 'nota', { id })
    return json({ hilo: await leerHilo(id) })
  })
}
