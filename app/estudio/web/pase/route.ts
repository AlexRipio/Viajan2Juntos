import { haySesion, mismoOrigen } from '@/data/estudio-auth'
import { json, noAutorizado } from '@/data/estudio-http'
import { cabecerasDePaso, direccionWeb, nuevoPase, PASE_SEGUNDOS, paseCookie } from '@/data/estudio-web'

/** Comprueba que la web nueva responde y deja verla en este navegador durante un rato. */
export async function POST(request: Request) {
  if (!(await haySesion()) || !mismoOrigen(request)) return noAutorizado()
  try {
    const portada = await fetch(direccionWeb('/'), {
      headers: cabecerasDePaso(request.headers), redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(8000),
    })
    await portada.body?.cancel()
    if (portada.status !== 200) throw new Error(`responde ${portada.status}`)
  } catch (error) {
    console.error('web nueva', error instanceof Error ? error.message : 'error desconocido')
    return json({ error: 'La web nueva no responde' }, 502)
  }
  const respuesta = json({ lista: true })
  respuesta.cookies.set(paseCookie, nuevoPase(), {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: PASE_SEGUNDOS,
  })
  return respuesta
}
