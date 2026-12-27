import { NextResponse, type NextRequest } from 'next/server'
import { salidas } from '@/components/planificador/salidas'
import pistas from '@/public/planifica/aeropuertos.json'
import { entre, esFecha, origenes, sumar, type PrecioVuelo } from '@/src/lib/planear'

/*
 * Precios de vuelos vistos hace poco por usuarios de Aviasales, para un adulto (Aviasales Data API, de Travelpayouts;
 * support.travelpayouts.com/hc/en-us/articles/203956163, consultado el 26/12/2026). No son precios en firme.
 *
 * Solo guarda la clave y junta respuestas: quien elige es el navegador (elegirVuelos). Así, para cambiar de servidor
 * basta con rehacer este archivo. Sin TRAVELPAYOUTS_TOKEN no responde precios y quedan los buscadores.
 */
const destinos = new Set((pistas as unknown[][]).map(([iata]) => iata))
type Billete = { price: number; departure_at?: string; return_at?: string; transfers?: number; return_transfers?: number; link?: string }

async function pedir(token: string, desde: string, hasta: string, ida: string, vuelta: string): Promise<PrecioVuelo[]> {
  const q = new URLSearchParams({ origin: desde, destination: hasta, departure_at: ida, return_at: vuelta, one_way: 'false', currency: 'eur', market: 'es', sorting: 'price', limit: '300' })
  try {
    const r = await fetch(`https://api.travelpayouts.com/aviasales/v3/prices_for_dates?${q}`, {
      headers: { 'X-Access-Token': token },
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 3 * 3600 },
    })
    if (!r.ok) {
      console.error(`Aviasales Data API: ${r.status}`)
      return []
    }
    const { success, data } = await r.json()
    return success && Array.isArray(data) ? data.flatMap((b) => limpiar(b, desde)) : []
  } catch (error) {
    console.error(`Aviasales Data API: ${(error as Error).name}`)
    return []
  }
}

function limpiar(b: Billete, desde: string): PrecioVuelo[] {
  const [ida, vuelta] = [b.departure_at?.slice(0, 10) ?? null, b.return_at?.slice(0, 10) ?? null]
  if (!(b.price > 0) || !esFecha(ida) || !esFecha(vuelta) || !b.link?.startsWith('/search/')) return []
  return [{ desde, precio: Math.ceil(b.price), ida, vuelta, escalas: Math.max(b.transfers ?? 0, b.return_transfers ?? 0), enlace: `https://www.aviasales.com${b.link}` }]
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams
  const [desde, hasta, ida, vuelta] = ['desde', 'hasta', 'ida', 'vuelta'].map((k) => q.get(k))
  const hoy = new Date().toISOString().slice(0, 10)
  // Solo desde nuestras salidas y a aeropuertos que existen: esto no es una puerta abierta a la API.
  const conocido = desde !== hasta && salidas.some(([iata]) => iata === desde) && destinos.has(hasta!)
  if (!conocido || !esFecha(ida) || !esFecha(vuelta) || vuelta <= ida || entre(ida, vuelta) > 60 || ida < sumar(hoy, -1) || ida > sumar(hoy, 400)) {
    return NextResponse.json({ error: 'Datos no válidos' }, { status: 400 })
  }
  const token = process.env.TRAVELPAYOUTS_TOKEN
  if (!token) return NextResponse.json({})

  const meses = (fecha: string) => [...new Set([-14, 0, 14].map((n) => sumar(fecha, n).slice(0, 7)))].filter((m) => m >= hoy.slice(0, 7))
  const listas = await Promise.all(origenes(desde!).filter((o) => o !== hasta).flatMap((origen) => [
    pedir(token, origen, hasta!, ida, vuelta),
    ...(origen === desde
      ? meses(ida).flatMap((a) => meses(vuelta).filter((b) => b >= a).map((b) => pedir(token, origen, hasta!, a, b)))
      : [pedir(token, origen, hasta!, ida.slice(0, 7), vuelta.slice(0, 7))]),
  ]))
  // En un viaje largo hay pocos precios y caben más cambios: dos semanas y cuatro noches arriba o abajo. En una escapada, una semana y una noche.
  const [margen, holgura] = entre(ida, vuelta) >= 8 ? [14, 4] : [7, 1]
  const vistos = listas.flat().filter((v) => v.ida > hoy && Math.abs(entre(ida, v.ida)) <= margen && Math.abs(entre(v.ida, v.vuelta) - entre(ida, vuelta)) <= holgura)
  return NextResponse.json({ vistos }, { headers: { 'Cache-Control': 'public, max-age=600, s-maxage=3600' } })
}
