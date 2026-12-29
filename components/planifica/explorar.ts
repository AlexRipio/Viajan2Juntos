import type { Gusto } from '@/src/data/planes/tipos'
import type { Mapa } from './datos'

/** Lo que se busca: `mes` de 0 a 11 y `tope` por persona, sin vuelos. */
export type Busca = { dias: number; mes: number; gustos: Gusto[]; tope: number }
export type Hallazgo = { slug: string; puntos: number; precio: number; /** Por qué no encaja del todo; el primero es el que más pesa. */ peros: string[] }

/** Desde cuánto se puede decir que un destino tiene algo. */
export const HAY = 0.35

const euros = (n: number) => `${n.toLocaleString('es-ES', { useGrouping: 'always' })} €`

/** Lo que cuesta el viaje por persona, sin vuelos, redondeado a decenas. */
export const precioDe = (m: Mapa, dias: number, mes: number) => Math.round(m.precios[mes][Math.min(m.dias[1], Math.max(m.dias[0], dias)) - m.dias[0]] / 10) * 10

/*
 * Cada guía se mide con lo mismo que usa su planificador: los días que admite, lo que hay de cada gusto en ese mes,
 * si es buena época y lo que cuesta. Lo que no se cumple resta mucho más de lo que suma lo que encaja,
 * así que solo gana una guía con peros cuando ninguna los cumple todos.
 */
export function medir(m: Mapa, { dias, mes, gustos, tope }: Busca): Hallazgo {
  const [min, max] = m.dias
  const precio = precioDe(m, dias, mes)
  const peros: [peso: number, texto: string][] = []
  if (dias < min) peros.push([3 + (min - dias) / 2, `Pide ${min} días`])
  if (dias > max) peros.push([3 + (dias - max) / 2, `Da para ${max} días`])
  for (const g of gustos) if (m.gustos[g][mes] < HAY) peros.push([2.5, Math.max(...m.gustos[g]) < 0.05 ? `Sin ${g}` : `Poca ${g}`])
  if (precio > tope && dias >= min && dias <= max) peros.push([2 + (precio - tope) / tope, `Unos ${euros(precio)}`])
  if (m.floja?.meses.includes(mes + 1)) peros.push([1.5, m.floja.porque])
  peros.sort((a, b) => b[0] - a[0])

  const gusto = gustos.length ? gustos.reduce((s, g) => s + m.gustos[g][mes], 0) / gustos.length : 0.5
  // Ni con los días justos ni estirando el sitio: lo mejor es quedar por la mitad.
  const holgura = 1 - Math.abs((Math.min(max, Math.max(min, dias)) - min) / (max - min || 1) - 0.5)
  return { slug: m.slug, precio, puntos: 2 * gusto + holgura - peros.reduce((s, [p]) => s + p, 0), peros: peros.map(([, t]) => t) }
}
