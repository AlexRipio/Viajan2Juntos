import { haySesion } from '@/data/estudio-auth'
import { conAlmacen, noEncontrado } from '@/data/estudio-http'
import { idValido, leerLamina, versionValida } from '@/data/estudio-store'
import { carruselesPublicos, esVistaPrevia } from '@/data/revistas'

type Contexto = { params: Promise<{ id: string; version: string; n: string }> }

export async function GET(_request: Request, { params }: Contexto) {
  const { id, version, n } = await params
  const numero = Number(n)
  if (!idValido(id) || !versionValida(version) || !Number.isInteger(numero)) return noEncontrado()

  return conAlmacen(async () => {
    // La regla se comprueba en cada imagen, no solo en la lista.
    const publica = (await carruselesPublicos()).some((c) => c.id === id && c.version === version && numero >= 1 && numero <= c.laminas.length)
    if (!publica && !(await haySesion())) return noEncontrado()
    const lamina = await leerLamina(id, version, numero)
    if (!lamina) return noEncontrado()
    return new Response(new Uint8Array(Buffer.from(lamina.base64, 'base64')), {
      headers: {
        'Content-Type': lamina.tipo,
        // Caduca pronto para que una retirada se note.
        'Cache-Control': esVistaPrevia ? 'private, max-age=3600' : publica ? 'public, max-age=300, s-maxage=300' : 'private, no-store',
      },
    })
  })
}
