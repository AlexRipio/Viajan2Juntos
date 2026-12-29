import { esAutomatizacion } from '@/data/estudio-auth'
import { subirClip } from '@/data/estudio-clips'
import { SinSitio } from '@/data/estudio-envios'
import { conAlmacen, cuerpoJson, json, noEncontrado, texto } from '@/data/estudio-http'
import { esClip, idValido, versionValida } from '@/data/estudio-store'

/** Permiso para subir el vídeo de una pieza, antes de guardarla. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!esAutomatizacion(request)) return noEncontrado()
  const { id } = await params
  const cuerpo = await cuerpoJson(request)
  const version = texto(cuerpo?.version, 64)
  const bytes = Number(cuerpo?.bytes)
  if (!idValido(id) || !esClip(id) || !versionValida(version) || !Number.isSafeInteger(bytes) || bytes < 1) return json({ error: 'Vídeo no válido' }, 400)
  return conAlmacen(async () => {
    try {
      return json({ url: await subirClip(id, version, bytes) })
    } catch (error) {
      if (error instanceof SinSitio) return json({ error: error.message }, 409)
      throw error
    }
  })
}
