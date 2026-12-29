import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { confirmar, hayEnvios } from '@/data/estudio-envios'
import { conAlmacen, json, noAutorizado, noEncontrado } from '@/data/estudio-http'

/** El móvil dice que ha terminado; se comprueba en el almacén. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  if (!hayEnvios()) return noEncontrado()
  const { id } = await params
  return conAlmacen(async () => ((await confirmar(id)) ? json({ recibido: true }) : json({ error: 'No ha llegado entero' }, 409)))
}
