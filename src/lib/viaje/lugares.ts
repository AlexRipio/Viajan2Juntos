import type { Lugar } from './tipos'

export type FilaPais = [cc: string, num: number, nombre: string, lat: number, lon: number]
export type FilaAeropuerto = [iata: string, lat: number, lon: number, cc: string, grande: 0 | 1, ciudad: string]

const guardado = new Map<string, Promise<unknown>>()
/** Cada archivo se pide una sola vez, y solo cuando hace falta. */
export function traer<T>(ruta: string): Promise<T> {
  let va = guardado.get(ruta) as Promise<T> | undefined
  if (!va) {
    va = fetch(ruta).then((r) => { if (!r.ok) throw new Error(`${ruta}: ${r.status}`); return r.json() as Promise<T> })
    va.catch(() => guardado.delete(ruta))
    guardado.set(ruta, va)
  }
  return va
}
export const paises = () => traer<FilaPais[]>('/planifica/paises.json')
export const aeropuertos = () => traer<FilaAeropuerto[]>('/planifica/aeropuertos.json')

/** Sin tildes ni mayúsculas, para comparar lo que se escribe. */
export const llano = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

/** Los colores del álbum, repartidos por países: el mismo país sale siempre del mismo color. */
const colores = ['#1d4e89', '#ab3560', '#2f6b3c', '#b04427', '#4a2f7d', '#14605e', '#6b2e55', '#1c6783', '#56611f', '#b93526']
export const colorDePais = (num = 0) => colores[num % colores.length]

export const dePais = ([cc, num, nombre, lat, lon]: FilaPais): Lugar => ({ id: `pais:${cc}`, nombre, que: 'País', en: [lat, lon], tipo: 'pais', cc, num, color: colorDePais(num) })
