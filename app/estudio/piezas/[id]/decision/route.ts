import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noAutorizado, noEncontrado, texto } from '@/data/estudio-http'
import { guardarDecision, idValido, leerPieza, type Decision, type EstadoPieza } from '@/data/estudio-store'

const estados: EstadoPieza[] = ['pendiente', 'cambios', 'aprobada']

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const { id } = await params
  const cuerpo = await cuerpoJson(request)
  const estado = estados.find((valor) => valor === cuerpo?.estado)
  if (!idValido(id)) return noEncontrado()
  if (!cuerpo || !estado) return json({ error: 'Petición no válida' }, 400)

  const nota = estado === 'cambios' ? texto(cuerpo.nota, 1000) : ''
  if (estado === 'cambios' && !nota) return json({ error: 'Falta el comentario' }, 400)

  return conAlmacen(async () => {
    const pieza = await leerPieza(id)
    if (!pieza) return noEncontrado()
    // Si la pieza ha cambiado mientras se revisaba, hay que volver a mirarla.
    if (cuerpo.version !== pieza.version) return json({ error: 'Hay una versión nueva' }, 409)

    const lamina = Number(cuerpo.lamina)
    const decision: Decision = {
      estado,
      version: pieza.version,
      nota,
      lamina: nota && Number.isInteger(lamina) && lamina > 0 && lamina <= pieza.laminas.length ? lamina : 0,
      fecha: new Date().toISOString(),
    }
    await guardarDecision(id, decision)
    return json({ decision })
  })
}
