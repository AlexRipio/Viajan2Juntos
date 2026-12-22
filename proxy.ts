import { NextResponse, type NextRequest } from 'next/server'
import { cabecerasDePaso, direccionWeb, paseCookie, paseValido } from '@/data/estudio-web'

// Solo se ejecuta para quien está viendo la web nueva desde la zona privada:
// sin la cookie de paso, la web pública ni siquiera pasa por aquí.
export const config = {
  matcher: [{ source: '/((?!estudio(?:/|$)).*)', has: [{ type: 'cookie', key: 'v2j_web' }] }],
}

export function proxy(request: NextRequest) {
  // Fuera del marco se ve siempre la web pública, y ahí el pase ya no hace falta.
  const fuera = request.headers.get('sec-fetch-dest') === 'document'
  if (fuera || !paseValido(request.cookies.get(paseCookie)?.value)) {
    const respuesta = NextResponse.next()
    respuesta.cookies.set(paseCookie, '', { path: '/', maxAge: 0 })
    return respuesta
  }
  // La propuesta se mira, no se usa: sus formularios no guardan nada.
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return NextResponse.json({ error: 'Esto es una demostración: aquí no se envía nada.' }, { status: 403 })
  }

  const headers = new Headers(request.headers)
  for (const privada of ['cookie', 'authorization']) headers.delete(privada)
  for (const [nombre, valor] of Object.entries(cabecerasDePaso(request.headers))) headers.set(nombre, valor)
  const { pathname, search } = request.nextUrl
  const respuesta = NextResponse.rewrite(direccionWeb(pathname + search), { request: { headers } })
  respuesta.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
  // Ni anuncios ni analítica: estas visitas no son de lectores.
  respuesta.headers.set(
    'Content-Security-Policy',
    "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; connect-src 'self' blob: data:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'",
  )
  return respuesta
}
