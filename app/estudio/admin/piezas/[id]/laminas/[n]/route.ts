import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, json, noEncontrado } from '@/data/estudio-http'
import { guardarLamina, idValido, MAX_LAMINAS, TIPOS_IMAGEN, versionValida } from '@/data/estudio-store'

const MAX_BYTES = 3 * 1024 * 1024

type Contexto = { params: Promise<{ id: string; n: string }> }

export async function PUT(request: Request, { params }: Contexto) {
  if (!esAutomatizacion(request)) return noEncontrado()
  const { id, n } = await params
  const version = new URL(request.url).searchParams.get('version') ?? ''
  const tipo = request.headers.get('content-type') ?? ''
  const numero = Number(n)
  const valida =
    idValido(id) && versionValida(version) && TIPOS_IMAGEN.includes(tipo) &&
    Number.isInteger(numero) && numero >= 1 && numero <= MAX_LAMINAS
  if (!valida) return json({ error: 'Lámina no válida' }, 400)

  const contenido = Buffer.from(await request.arrayBuffer())
  if (!contenido.length || contenido.length > MAX_BYTES) return json({ error: 'La imagen supera 3 MB' }, 413)
  return conAlmacen(async () => {
    await guardarLamina(id, version, numero, tipo, contenido)
    return json({ guardada: numero })
  })
}
