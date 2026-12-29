import { apuntar } from '@/data/estudio-actividad'
import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noAutorizado, noEncontrado, numeroLamina, texto } from '@/data/estudio-http'
import {
  anadirMensaje,
  guardarDecision,
  idValido,
  leerAutor,
  leerDecision,
  leerFicha,
  leerHilo,
  retirarUltimoMensaje,
  type Decision,
  type EstadoPieza,
} from '@/data/estudio-store'

const estados: EstadoPieza[] = ['pendiente', 'cambios', 'aprobada']

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const { id } = await params
  const cuerpo = await cuerpoJson(request)
  const estado = estados.find((valor) => valor === cuerpo?.estado)
  if (!idValido(id)) return noEncontrado()
  if (!cuerpo || !estado) return json({ error: 'Petición no válida' }, 400)

  const nota = estado === 'cambios' ? texto(cuerpo.nota, 2000) : ''
  if (estado === 'cambios' && !nota) return json({ error: 'Falta el comentario' }, 400)

  const autor = leerAutor(cuerpo.autor)
  return conAlmacen(async () => {
    const pieza = await leerFicha(id)
    if (!pieza) return noEncontrado()
    // Si la pieza ha cambiado mientras se revisaba, hay que volver a mirarla.
    if (cuerpo.version !== pieza.version) return json({ error: 'Hay una versión nueva' }, 409)

    const opcion = pieza.tipo === 'estilo' ? numeroLamina(cuerpo.opcion, pieza.laminas.length) : 0
    if (pieza.tipo === 'estilo' && estado === 'aprobada' && !opcion) return json({ error: 'Falta la opción' }, 400)

    if (estado === 'pendiente') await retirarUltimoMensaje(id, (await leerDecision(pieza)).mensaje)
    const mensaje = nota
      ? await anadirMensaje(id, { de: 'equipo', texto: nota, lamina: numeroLamina(cuerpo.lamina, pieza.laminas.length), autor })
      : null
    const decision: Decision = {
      estado,
      version: pieza.version,
      fecha: new Date().toISOString(),
      mensaje: mensaje?.id ?? '',
      autor,
      ...(opcion ? { opcion } : {}),
    }
    await guardarDecision(id, decision)
    await apuntar(autor, estado === 'cambios' ? 'nota' : estado === 'pendiente' ? 'reabre' : opcion ? 'elige' : 'aprueba', { id })
    return json({ decision, hilo: await leerHilo(id) })
  })
}
