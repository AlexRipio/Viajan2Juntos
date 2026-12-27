import { soltarAparatos } from '@/data/estudio-actividad'
import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, json, noEncontrado } from '@/data/estudio-http'

/** Desliga los aparatos que ven el registro. La automatización no puede leerlo. */
export async function DELETE(request: Request) {
  if (!esAutomatizacion(request)) return noEncontrado()
  return conAlmacen(async () => {
    await soltarAparatos()
    return json({ soltados: true })
  })
}
