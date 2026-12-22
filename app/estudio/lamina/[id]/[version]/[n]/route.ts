import { haySesion } from '@/data/estudio-auth'
import { conAlmacen, noEncontrado } from '@/data/estudio-http'
import { idValido, leerLamina, versionValida } from '@/data/estudio-store'

type Contexto = { params: Promise<{ id: string; version: string; n: string }> }

export async function GET(_request: Request, { params }: Contexto) {
  // Sin sesión responde igual que si la imagen no existiera.
  if (!(await haySesion())) return noEncontrado()
  const { id, version, n } = await params
  const numero = Number(n)
  if (!idValido(id) || !versionValida(version) || !Number.isInteger(numero)) return noEncontrado()

  return conAlmacen(async () => {
    const lamina = await leerLamina(id, version, numero)
    if (!lamina) return noEncontrado()
    return new Response(new Uint8Array(Buffer.from(lamina.base64, 'base64')), {
      headers: { 'Content-Type': lamina.tipo, 'Cache-Control': 'private, max-age=2592000, immutable' },
    })
  })
}
