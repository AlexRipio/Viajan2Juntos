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
    await marcarDia(fecha, cuerpo?.listo === true, leerAutor(cuerpo?.autor))
    return json({ fecha })
  })
}
