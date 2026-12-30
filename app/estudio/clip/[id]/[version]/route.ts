import { haySesion } from '@/data/estudio-auth'
import { verClip } from '@/data/estudio-clips'
import { SinSitio } from '@/data/estudio-envios'
import { conAlmacen, json, noEncontrado } from '@/data/estudio-http'
import { idValido, versionValida } from '@/data/estudio-store'

/** De dónde sale el vídeo de una pieza. La dirección caduca en una hora. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string; version: string }> }) {
  if (!(await haySesion())) return noEncontrado()
  const { id, version } = await params
  if (!idValido(id) || !versionValida(version)) return noEncontrado()
  return conAlmacen(async () => {
    try {
      const url = await verClip(id, version)
      return url ? json({ url }) : noEncontrado()
    } catch (error) {
      if (error instanceof SinSitio) return json({ error: error.message }, 409)
      throw error
    }
  })
}
