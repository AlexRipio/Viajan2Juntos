import { NextResponse } from 'next/server'
import { SinAlmacen, type Lugar } from '@/data/estudio-store'

export function json(datos: unknown, status = 200) {
  return NextResponse.json(datos, { status, headers: { 'Cache-Control': 'private, no-store' } })
}

export const noEncontrado = () => json({ error: 'No encontrado' }, 404)
export const noAutorizado = () => json({ error: 'No autorizado' }, 401)

/** Convierte los fallos del almacén en una respuesta legible, sin filtrar detalles. */
export async function conAlmacen(accion: () => Promise<Response>) {
  try {
    return await accion()
  } catch (error) {
    console.error('estudio', error instanceof Error ? error.message : 'error desconocido')
    return json({ error: error instanceof SinAlmacen ? 'Falta la base de datos' : 'Error al guardar' }, 503)
  }
}

export const texto = (valor: unknown, max: number) =>
  typeof valor === 'string' ? valor.trim().slice(0, max) : ''

/** Número de lámina válido para la pieza, o 0 si se habla de ella en general. */
export function numeroLamina(valor: unknown, total: number) {
  const n = Number(valor)
  return Number.isInteger(n) && n > 0 && n <= total ? n : 0
}

const entre = (valor: unknown, min: number, max: number) => Math.min(max, Math.max(min, Number(valor) || 0))

/** Página y punto de la web nueva de los que habla un comentario. */
export function leerLugar(valor: unknown): Lugar | undefined {
  const lugar = (valor && typeof valor === 'object' ? valor : {}) as Record<string, unknown>
  const ruta = texto(lugar.ruta, 300)
  if (!/^\/(?!\/)/.test(ruta)) return undefined
  return {
    ruta, titulo: texto(lugar.titulo, 80), trozo: texto(lugar.trozo, 120),
    x: entre(lugar.x, 0, 1), y: entre(lugar.y, 0, 1), ancho: Math.round(entre(lugar.ancho, 0, 10000)),
  }
}

export async function cuerpoJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const cuerpo = await request.json()
    return cuerpo && typeof cuerpo === 'object' && !Array.isArray(cuerpo) ? cuerpo : null
  } catch {
    return null
  }
}
