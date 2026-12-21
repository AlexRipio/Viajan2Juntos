import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { conAlmacen, json, noAutorizado } from '@/data/estudio-http'
import { intentoPermitido } from '@/data/estudio-store'
import { FalloVoz, MAX_AUDIO, TIPOS_AUDIO, transcribir } from '@/data/estudio-voz'

export const maxDuration = 60

export async function POST(request: Request) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  const tipo = (request.headers.get('content-type') ?? '').split(';')[0]
  if (!TIPOS_AUDIO.includes(tipo)) return json({ error: 'Formato no admitido' }, 415)

  const audio = Buffer.from(await request.arrayBuffer())
  if (!audio.length || audio.length > MAX_AUDIO) return json({ error: 'Audio demasiado largo' }, 413)
  return conAlmacen(async () => {
    if (!(await intentoPermitido('voz', 60, 60 * 60))) return json({ error: 'Demasiados audios' }, 429)
    try {
      return json({ texto: await transcribir(request, audio, tipo) })
    } catch (error) {
      if (error instanceof FalloVoz) return json({ error: 'No se ha podido transcribir', motivo: error.message }, 502)
      throw error
    }
  })
}
