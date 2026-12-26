import { NextResponse, type NextRequest } from 'next/server'
import { salidas } from '@/components/planificador/salidas'
import { planes } from '@/src/data/planes'
import { entre, esFecha, sumar, type PrecioVuelo } from '@/src/lib/planear'

/*
 * Precios de vuelos vistos por usuarios de Aviasales en las últimas 48 h (Aviasales Data API, de Travelpayouts;
 * support.travelpayouts.com/hc/en-us/articles/203956163, consultado el 26/12/2026). No son precios en firme.
 * Sin TRAVELPAYOUTS_TOKEN responde vacío y el planificador enseña solo los buscadores.
 */
type Billete = { price: number; departure_at: string; return_at?: string; transfers?: number; return_transfers?: number; link?: string }

async function pedir(token: string, datos: Record<string, string>): Promise<Billete[]> {
  const q = new URLSearchParams({ one_way: 'false', currency: 'eur', market: 'es', sorting: 'price', ...datos })
  try {
    const r = await fetch(`https://api.travelpayouts.com/aviasales/v3/prices_for_dates?${q}`, {
      headers: { 'X-Access-Token': token },
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 3 * 3600 },
    })
    if (!r.ok) return []
    const { success, data } = await r.json()
    return success && Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

const limpiar = (b: Billete): PrecioVuelo | null => {
  const [ida, vuelta] = [b.departure_at?.slice(0, 10), b.return_at?.slice(0, 10) ?? null]
  if (!(b.price > 0) || !esFecha(ida) || !esFecha(vuelta) || !b.link?.startsWith('/search/')) return null
  return { precio: Math.ceil(b.price), ida, vuelta, escalas: Math.max(b.transfers ?? 0, b.return_transfers ?? 0), enlace: `https://www.aviasales.com${b.link}` }
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams
  const [desde, hasta, ida, vuelta] = ['desde', 'hasta', 'ida', 'vuelta'].map((k) => q.get(k))
  // Solo los trayectos de las guías: esto no es una puerta abierta a la API.
  const conocido = salidas.some(([iata]) => iata === desde) && Object.values(planes).some((p) => p.aeropuerto.iata === hasta)
  if (!conocido || !esFecha(ida) || !esFecha(vuelta) || vuelta <= ida) return NextResponse.json({ error: 'Datos no válidos' }, { status: 400 })

  const token = process.env.TRAVELPAYOUTS_TOKEN
  if (!token) return NextResponse.json({})

  const trayecto = { origin: desde!, destination: hasta! }
  const [justos, cercanos] = await Promise.all([
    pedir(token, { ...trayecto, departure_at: ida, return_at: vuelta, limit: '10' }),
    pedir(token, { ...trayecto, departure_at: ida.slice(0, 7), return_at: vuelta.slice(0, 7), limit: '300' }),
  ])
  const barato = (lista: Billete[]) => lista.map(limpiar).filter((v) => v !== null).sort((a, b) => a.precio - b.precio)
  const fechas = barato(justos).find((v) => v.ida === ida && v.vuelta === vuelta)
  // Otra fecha, solo si ahorra y se parece: hasta una semana antes o después y tres noches de diferencia.
  const manana = sumar(new Date().toISOString().slice(0, 10), 1)
  const otras = barato(cercanos).find((v) =>
    v.ida >= manana && (v.ida !== ida || v.vuelta !== vuelta) && Math.abs(entre(ida, v.ida)) <= 7 && Math.abs(entre(v.ida, v.vuelta) - entre(ida, vuelta)) <= 3)

  return NextResponse.json(
    { fechas, otras: otras && (!fechas || otras.precio < fechas.precio) ? otras : undefined },
    { headers: { 'Cache-Control': 'public, max-age=600, s-maxage=3600' } },
  )
}
