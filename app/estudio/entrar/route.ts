import { NextResponse } from 'next/server'
import {
  accesoConfigurado,
  claveCorrecta,
  enlaceCorrecto,
  estudioCookie,
  mismoOrigen,
  nuevaSesion,
  SESION_SEGUNDOS,
} from '@/data/estudio-auth'
import { causaDelFallo, intentoPermitido } from '@/data/estudio-store'

const volver = (error?: string) =>
  new NextResponse(null, {
    status: 303,
    headers: { Location: error ? `/estudio?error=${error}` : '/estudio', 'Cache-Control': 'no-store' },
  })

export async function POST(request: Request) {
  if (!mismoOrigen(request)) return volver('clave')
  if (!accesoConfigurado()) return volver('cerrado')

  const clave = (await request.formData()).get('clave')
  if (typeof clave !== 'string') return volver('clave')
  // El enlace privado no se puede adivinar: no necesita límite de intentos.
  if (enlaceCorrecto(clave)) return entrar()

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'sin-ip'
  try {
    const porIp = await intentoPermitido(`ip:${ip}`, 6, 15 * 60)
    if (!porIp || !(await intentoPermitido('total', 60, 60 * 60))) return volver('espera')
  } catch (error) {
    return volver(causaDelFallo(error))
  }

  return claveCorrecta(clave) ? entrar() : volver('clave')
}

function entrar() {
  const respuesta = volver()
  respuesta.cookies.set(estudioCookie, nuevaSesion(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/estudio',
    maxAge: SESION_SEGUNDOS,
  })
  return respuesta
}
