import { NextResponse } from 'next/server'
import { estudioCookie, mismoOrigen } from '@/data/estudio-auth'
import { paseCookie } from '@/data/estudio-web'

export async function POST(request: Request) {
  const respuesta = new NextResponse(null, { status: 303, headers: { Location: '/estudio' } })
  if (mismoOrigen(request)) {
    respuesta.cookies.set(estudioCookie, '', { httpOnly: true, path: '/estudio', maxAge: 0 })
    respuesta.cookies.set(paseCookie, '', { httpOnly: true, path: '/', maxAge: 0 })
  }
  return respuesta
}
