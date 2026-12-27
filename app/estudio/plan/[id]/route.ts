import { apuntar } from '@/data/estudio-actividad'
import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noAutorizado, noEncontrado } from '@/data/estudio-http'
import { fechaValida, guardarPlan, horaValida, idValido, leerAutor, leerPieza, leerPlan, quitarPlan } from '@/data/estudio-store'

/** Pone una pieza en el calendario, la mueve o, sin fecha, la devuelve al cajón. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const { id } = await params
  const cuerpo = await cuerpoJson(request)
  if (!idValido(id)) return noEncontrado()
  if (!cuerpo) return json({ error: 'Petición no válida' }, 400)
  const { fecha, hora, programada } = cuerpo
  const autor = leerAutor(cuerpo.autor)

  return conAlmacen(async () => {
    if (!(await leerPieza(id))) return noEncontrado()
    if (!fecha) {
      await quitarPlan(id)
      await apuntar(autor, 'sin-fecha', { id })
      return json({ plan: null })
    }
    if (!fechaValida(fecha) || !horaValida(hora)) {
      return json({ error: 'Fecha no válida' }, 400)
    }
    const antes = await leerPlan(id)
    const plan = await guardarPlan(id, { fecha, hora, programada: programada === true, autor })
    if (!plan) return json({ error: 'Ese día está completo' }, 409)
    if (antes?.fecha !== fecha || antes.hora !== hora) await apuntar(autor, 'fecha', { id, dato: `${fecha} ${hora}` })
    else if (antes.programada !== plan.programada) await apuntar(autor, plan.programada ? 'tiktok' : 'sin-tiktok', { id })
    return json({ plan })
  })
}
