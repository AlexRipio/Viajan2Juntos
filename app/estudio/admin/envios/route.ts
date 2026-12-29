import { esAutomatizacion } from '@/data/estudio-auth'
import { hayEnvios, porRecoger } from '@/data/estudio-envios'
import { conAlmacen, json, noEncontrado } from '@/data/estudio-http'

/** Las fotos y los vídeos que faltan por copiar fuera. */
export async function GET(request: Request) {
  if (!esAutomatizacion(request) || !hayEnvios()) return noEncontrado()
  return conAlmacen(async () => json(await porRecoger()))
}
