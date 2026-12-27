import { apuntar } from '@/data/estudio-actividad'
import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noAutorizado } from '@/data/estudio-http'
import { fechaValida, leerAutor, marcarDia } from '@/data/estudio-store'

/** Marca un día del calendario como listo, o le quita la marca. */
export async function POST(request: Request) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const cuerpo = await cuerpoJson(request)
  const fecha = cuerpo?.fecha
  if (!fechaValida(fecha)) return json({ error: 'Fecha no válida' }, 400)
  return conAlmacen(async () => {
    const autor = leerAutor(cuerpo?.autor)
    const listo = cuerpo?.listo === true
    await marcarDia(fecha, listo, autor)
    await apuntar(autor, listo ? 'dia' : 'sin-dia', { dato: fecha })
    return json({ fecha })
  })
}
