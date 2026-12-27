import { abrirHueco, activarAparato, aparatoConocido, apuntar, hayAparatos, leerActividad, PRESENCIAS } from '@/data/estudio-actividad'
import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noAutorizado } from '@/data/estudio-http'
import { leerAutor } from '@/data/estudio-store'

/** El registro, solo para los aparatos de Alex. A los demás se les dice si queda por activar. */
export async function GET() {
  if (!(await haySesion())) return noAutorizado()
  return conAlmacen(async () => {
    if (await aparatoConocido()) return json({ sucesos: await leerActividad() })
    return json({ acceso: (await hayAparatos()) ? 'cerrado' : 'libre' })
  })
}

/** Apunta que se entra o se sale. */
export async function POST(request: Request) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const cuerpo = await cuerpoJson(request)
  const que = PRESENCIAS.find((presencia) => presencia === cuerpo?.que)
  if (!que) return json({ error: 'Petición no válida' }, 400)
  await apuntar(leerAutor(cuerpo?.autor), que)
  return json({ apuntado: true })
}

/** Liga este aparato al registro o, desde uno ya ligado, deja que entre otro. */
export async function PUT(request: Request) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const cuerpo = await cuerpoJson(request)
  return conAlmacen(async () => {
    if (cuerpo?.otro === true) {
      if (!(await aparatoConocido())) return noAutorizado()
      await abrirHueco()
      return json({ abierto: true })
    }
    return (await activarAparato()) ? json({ activado: true }) : json({ error: 'Ya está activado en otro aparato' }, 409)
  })
}
