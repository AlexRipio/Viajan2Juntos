import { salidas } from '@/components/planificador/salidas'
import type { Gusto } from '../../data/planes/tipos'
import { esFecha, type Estilo } from '../planear'
import { hoy } from './fechas'
import type { Pedido, Ritmo } from './tipos'
import type { Cambios } from './vista'

/* El viaje entero cabe en la dirección: así se comparte y se vuelve a abrir. */

export const sinCambios: Cambios = { sin: [], con: [], estilo: 'equilibrado' }
const entero = (v: string | null, min: number, max: number, si: number) => { const n = Number(v); return v && Number.isInteger(n) && n >= min && n <= max ? n : si }
const lista = (v: string | null) => (v ? v.split(',').filter((x) => /^[\w-]{1,60}$/.test(x)).slice(0, 40) : [])

export function escribir({ lugar, desde, ida, dias, personas, ritmo, gustos, presupuesto }: Pedido, { sin, con, estilo }: Cambios) {
  const q = new URLSearchParams({ a: lugar?.id ?? '', desde, ida, dias: String(dias), personas: String(personas) })
  if (ritmo !== 'normal') q.set('ritmo', ritmo)
  if (gustos.length) q.set('gustos', gustos.join())
  if (presupuesto) q.set('tope', presupuesto)
  if (sin.length) q.set('sin', sin.join())
  if (con.length) q.set('con', con.join())
  if (estilo !== 'equilibrado') q.set('estilo', estilo)
  return `?${q.toString().replaceAll('%2C', ',').replaceAll('%3A', ':')}`
}

export function leer(busqueda: string): { a: string; pedido: Partial<Pedido>; cambios: Cambios } {
  const q = new URLSearchParams(busqueda)
  const ida = q.get('ida')
  const [desde, ritmo, estilo] = ['desde', 'ritmo', 'estilo'].map((k) => q.get(k))
  return {
    a: q.get('a') ?? '',
    pedido: {
      ...(salidas.some(([iata]) => iata === desde) && { desde: desde! }),
      ...(esFecha(ida) && ida >= hoy() && { ida }),
      ...(q.has('dias') && { dias: entero(q.get('dias'), 2, 30, 7) }),
      ...(q.has('personas') && { personas: entero(q.get('personas'), 1, 8, 2) }),
      ritmo: (['tranquilo', 'intenso'].includes(ritmo!) ? ritmo : 'normal') as Ritmo,
      gustos: lista(q.get('gustos')).filter((g): g is Gusto => ['cultura', 'naturaleza', 'playa'].includes(g)),
      presupuesto: (q.get('tope') ?? '').replace(/\D/g, '').slice(0, 6),
    },
    cambios: { sin: lista(q.get('sin')), con: lista(q.get('con')), estilo: (['barato', 'comodo'].includes(estilo!) ? estilo : 'equilibrado') as Estilo },
  }
}
