import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { CLASES, clasificar, hayEnvios, pedirPermiso, SinSitio, verEnvios } from '@/data/estudio-envios'
import { conAlmacen, cuerpoJson, json, noAutorizado, noEncontrado, texto } from '@/data/estudio-http'
import { leerAutor } from '@/data/estudio-store'

/** Cuántas fotos y vídeos se pueden mandar ahora, y lo último que se ha mandado. */
export async function GET() {
  if (!(await haySesion())) return noAutorizado()
  if (!hayEnvios()) return noEncontrado()
  return conAlmacen(async () => json(await verEnvios()))
}

/** Pide sitio para un archivo. El límite se decide aquí, antes de que salga nada del móvil. */
export async function POST(request: Request) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  if (!hayEnvios()) return noEncontrado()
  const cuerpo = await cuerpoJson(request)
  const autor = leerAutor(cuerpo?.autor)
  const nombre = texto(cuerpo?.nombre, 300).replace(/[\p{C}/\\]/gu, '').slice(-120)
  const bytes = Number(cuerpo?.bytes)
  const archivo = clasificar(nombre)
  if (!autor || !Number.isSafeInteger(bytes) || bytes < 1) return json({ error: 'Petición no válida' }, 400)
  if (!archivo) return json({ error: 'Tipo no admitido', motivo: 'tipo' }, 415)
  if (bytes > CLASES[archivo.clase].archivo) return json({ error: 'Pesa demasiado', motivo: 'tamano' }, 413)
  return conAlmacen(async () => {
    try {
      return json(await pedirPermiso({ autor, nombre, bytes, nota: texto(cuerpo?.nota, 300) }))
    } catch (error) {
      if (error instanceof SinSitio) return json({ error: 'No queda sitio', motivo: 'lleno', ...(await verEnvios()) }, 409)
      throw error
    }
  })
}
