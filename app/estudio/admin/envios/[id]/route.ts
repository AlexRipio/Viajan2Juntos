import { esAutomatizacion } from '@/data/estudio-auth'
import { darPorRecogido, direccionDeBajada, hayEnvios, ocultar, SinSitio } from '@/data/estudio-envios'
import { conAlmacen, cuerpoJson, json, noEncontrado } from '@/data/estudio-http'

type Contexto = { params: Promise<{ id: string }> }

/** Da una dirección temporal para copiarlo. */
export async function POST(request: Request, { params }: Contexto) {
  if (!esAutomatizacion(request) || !hayEnvios()) return noEncontrado()
  const { id } = await params
  return conAlmacen(async () => {
    try {
      const bajada = await direccionDeBajada(id)
      return bajada ? json(bajada) : noEncontrado()
    } catch (error) {
      if (error instanceof SinSitio) return json({ error: error.message }, 409)
      throw error
    }
  })
}

/** Lo quita de la lista de la app cuando ya está recogido. */
export async function PATCH(request: Request, { params }: Contexto) {
  if (!esAutomatizacion(request) || !hayEnvios()) return noEncontrado()
  const { id } = await params
  return conAlmacen(async () => ((await ocultar(id)) ? json({ oculto: true }) : noEncontrado()))
}

/** Lo borra del almacén, solo si la copia mide lo mismo. */
export async function DELETE(request: Request, { params }: Contexto) {
  if (!esAutomatizacion(request) || !hayEnvios()) return noEncontrado()
  const { id } = await params
  const cuerpo = await cuerpoJson(request)
  return conAlmacen(async () => ((await darPorRecogido(id, cuerpo?.bytes)) ? json({ borrado: true }) : json({ error: 'La copia no coincide' }, 409)))
}
