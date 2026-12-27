import type { Punto } from './tipos'

const RAD = Math.PI / 180
/** Kilómetros en línea recta. */
export function km([a, b]: Punto, [c, d]: Punto) {
  const h = Math.sin(((c - a) * RAD) / 2) ** 2 + Math.cos(a * RAD) * Math.cos(c * RAD) * Math.sin(((d - b) * RAD) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

/** Lo que alarga el camino frente a la línea recta: por calles y por carretera ronda un tercio más. */
const RODEO = 1.3

export type Tramo = { min: number; km: number; medio: 'andando' | 'transporte' | 'coche' }
/** Ir de un sitio a otro dentro de una zona. Hasta 1,8 km, andando; más allá, en transporte público o, si todo queda lejos, en coche. */
export function moverse(a: Punto, b: Punto, enCoche: boolean): Tramo {
  const d = km(a, b) * RODEO
  if (d <= 1.8) return { min: Math.round((d / 4.6) * 60), km: d, medio: 'andando' }
  if (enCoche) return { min: Math.round(8 + (d / 48) * 60), km: d, medio: 'coche' }
  // Lejos ya es un tren o un autobús de línea, que corre más que el metro.
  return { min: Math.round(d > 14 ? 38 + ((d - 14) / 50) * 60 : 12 + (d / 19) * 60), km: d, medio: 'transporte' }
}

/** Un sitio y el trozo de tierra firme en que está: si no es el mismo, hay mar por medio. */
export type Suelo = { en: Punto; tierra?: number; /** Ciudad grande de un país con alta velocidad. */ tren?: boolean }
export type Traslado = { horas: number; km: number; medio: 'carretera' | 'tren' | 'barco' | 'avión' }
/** Horas de puerta a puerta entre dos bases: por carretera, en tren rápido entre ciudades que lo tienen, en barco si hay mar por medio y no es mucho, o en avión. Estimación nuestra. */
export function traslado(a: Suelo, b: Suelo): Traslado {
  const recta = km(a.en, b.en), d = recta * RODEO
  const avion: Traslado = { horas: 3.8 + recta / 740, km: recta, medio: 'avión' }
  if (a.tierra !== undefined && b.tierra !== undefined && a.tierra !== b.tierra) return recta < 90 ? { horas: 1.5 + recta / 32, km: recta, medio: 'barco' } : avion
  const carretera: Traslado = { horas: d < 3 ? 0.3 : 0.4 + d / 68, km: d, medio: 'carretera' }
  if (a.tren && b.tren && recta > 90 && recta < 900) return { horas: 1 + (recta * 1.2) / 185, km: recta * 1.2, medio: 'tren' }
  return d > 600 && avion.horas < carretera.horas ? avion : carretera
}

/** Salida y puesta de sol, en minutos desde medianoche y en la hora oficial de `zona`. Fórmulas de la NOAA; un par de minutos de error. */
export function sol([lat, lon]: Punto, fecha: string, zona?: string): { sale: number; pone: number } | null {
  const inicio = Date.parse(fecha)
  const n = (inicio - Date.UTC(new Date(inicio).getUTCFullYear(), 0, 1)) / 86_400_000 + 0.5
  const g = (2 * Math.PI * n) / 365
  const ecuacion = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)
  const cos = Math.cos(90.833 * RAD) / (Math.cos(lat * RAD) * Math.cos(decl)) - Math.tan(lat * RAD) * Math.tan(decl)
  if (Math.abs(cos) > 1) return null
  const medioArco = (Math.acos(cos) / RAD) * 4
  const mediodia = 720 - 4 * lon - ecuacion
  const huso = zona ? desfase(zona, fecha) : Math.round(lon / 15) * 60
  return { sale: mediodia - medioArco + huso, pone: mediodia + medioArco + huso }
}

/** Minutos de diferencia con UTC en una zona y un día. */
export function desfase(zona: string, fecha: string) {
  const t = new Date(`${fecha}T12:00:00Z`)
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zona, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(t).map((x) => [x.type, Number(x.value)]))
  return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - t.getTime()) / 60_000
}

export const reloj = (min: number) => { const m = Math.round(min / 5) * 5; return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}` }

/** Vuelo estimado: horas en el aire con sus escalas y si se llega al día siguiente. */
export function vuelo(a: Punto, b: Punto) {
  const d = km(a, b)
  const horas = d / 820 + 0.6 + (d > 5500 ? 2.5 : 0)
  // Saliendo a mediodía, contando la diferencia de hora por la longitud.
  const llega = 12 + horas + ((((b[1] - a[1] + 540) % 360) - 180) / 15)
  return { km: d, horas, aterriza: llega >= 25 ? 1 : 0 }
}
