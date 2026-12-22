import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noAutorizado, noEncontrado } from '@/data/estudio-http'
import { fechaValida, guardarPlan, idValido, leerAutor, leerPieza, quitarPlan } from '@/data/estudio-store'

/** Pone una pieza en el calendario, la mueve o, sin fecha, la devuelve al cajón. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const { id } = await params
  const cuerpo = await cuerpoJson(request)
  if (!idValido(id)) return noEncontrado()
  if (!cuerpo) return json({ error: 'Petición no válida' }, 400)
  const { fecha, hora, programada } = cuerpo

  return conAlmacen(async () => {
    if (!(await leerPieza(id))) return noEncontrado()
    if (!fecha) {
      await quitarPlan(id)
      return json({ plan: null })
    }
    if (!fechaValida(fecha) || typeof hora !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) {
      return json({ error: 'Fecha no válida' }, 400)
    }
    const plan = await guardarPlan(id, { fecha, hora, programada: programada === true, autor: leerAutor(cuerpo.autor) })
    return plan ? json({ plan }) : json({ error: 'Ese día está completo' }, 409)
  })
}
