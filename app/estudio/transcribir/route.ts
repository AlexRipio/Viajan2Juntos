import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { conAlmacen, json, noAutorizado } from '@/data/estudio-http'
import { intentoPermitido } from '@/data/estudio-store'
import { calentar, MAX_AUDIO, TIPO_AUDIO, transcribir } from '@/data/estudio-voz'

export const maxDuration = 60

/** Al abrir la grabadora: deja el reconocedor listo. */
export async function GET() {
  if (!(await haySesion())) return noAutorizado()
  calentar()
  return json({ listo: true })
}

export async function POST(request: Request) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  if (request.headers.get('content-type') !== TIPO_AUDIO) return json({ error: 'Formato no admitido' }, 415)

  const audio = Buffer.from(await request.arrayBuffer())
  if (!audio.length || audio.length > MAX_AUDIO) return json({ error: 'Audio demasiado largo' }, 413)
  return conAlmacen(async () => {
    if (!(await intentoPermitido('voz', 600, 60 * 60))) return json({ error: 'Demasiados audios' }, 429)
    return json({ texto: transcribir(audio) })
  })
}
