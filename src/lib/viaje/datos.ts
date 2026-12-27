import type { Clase } from './jornadas'
import { km } from './geo'
import { colorDePais, llano, paises, traer } from './lugares'
import type { Lugar, Punto } from './tipos'

/* Lo que sale de scripts/planifica-sitios.mjs: archivos pequeños y fijos, así que no depende de ningún servicio de fuera. */

type FilaBusca = [qid: number, nombre: string, cc: string, lat: number, lon: number, zona: 0 | 1, interes: number, ingles?: string]
type FilaDestino = [qid: number, nombre: string, lat: number, lon: number, zona: 0 | 1, valor: number, gustos: string, tz: number, area: number, padres: number[], tierra: number]
type FilaVer = [qid: number, nombre: string, lat: number, lon: number, clase: number, wikis: number, citado: 0 | 1]

export type Destino = { qid: number; nombre: string; en: Punto; zona: boolean; valor: number; playa: number; naturaleza: number; cultura: number; tz: string; area: number; padres: number[]; tierra: number; cc: string }
export type Visto = { qid: number; nombre: string; en: Punto; clase: Clase; wikis: number; citado: boolean }

const clases: Clase[] = ['museo', 'templo', 'monumento', 'ruinas', 'plaza', 'mirador', 'parque', 'naturaleza', 'playa', 'mercado', 'ocio', 'barrio', 'puente']

export const precios = () => traer<Record<string, number>>('/planifica/precios.json')

export const destinosDe = async (cc: string): Promise<Destino[]> => {
  const { zonas, filas } = await traer<{ zonas: string[]; filas: FilaDestino[] }>(`/planifica/d/${cc}.json`)
  return filas.map(([qid, nombre, lat, lon, zona, valor, g, tz, area, padres, tierra]) => ({ qid, nombre, en: [lat, lon], zona: zona === 1, valor, playa: Number(g[0]) / 9, naturaleza: Number(g[1]) / 9, cultura: Number(g[2]) / 9, tz: zonas[tz], area, padres, tierra, cc }))
}

/** Lo que hay que ver a menos de `radio` kilómetros. */
export async function verCerca(en: Punto, radio: number): Promise<Visto[]> {
  const margen = radio / 111, ancho = margen / Math.max(0.2, Math.cos((en[0] * Math.PI) / 180))
  const cuadros = new Set<string>()
  for (const y of [en[0] - margen, en[0] + margen]) for (const x of [en[1] - ancho, en[1] + ancho]) cuadros.add(`${Math.floor(y / 5)}_${Math.floor((((x + 540) % 360) - 180) / 5)}`)
  const listas = await Promise.all([...cuadros].map((k) => traer<FilaVer[]>(`/planifica/s/${k}.json`).catch((): FilaVer[] => [])))
  return listas.flat().filter(([, , lat, lon]) => km(en, [lat, lon]) <= radio)
    .map(([qid, nombre, lat, lon, clase, wikis, citado]) => ({ qid, nombre, en: [lat, lon], clase: clases[clase], wikis, citado: citado === 1 }))
}

/** Cualquier lugar del mundo, según se escribe. */
export async function buscar(texto: string, numDe: (cc: string) => number | undefined, paisDe: (cc: string) => string | undefined): Promise<Lugar[]> {
  const q = llano(texto)
  const clave = q.replace(/[^a-z]/g, '').slice(0, 2)
  if (clave.length < 2) return []
  const filas = await traer<FilaBusca[]>(`/planifica/b/${clave}.json`).catch((): FilaBusca[] => [])
  const encaja = (t: string) => { const l = llano(t); return l === q ? 3 : l.startsWith(q) ? 2 : l.split(/[^a-z0-9]+/).some((p, i, todas) => todas.slice(i).join(' ').startsWith(q)) ? 1 : 0 }
  return filas.map((f) => ({ f, e: Math.max(encaja(f[1]), f[7] ? encaja(f[7]) : 0) })).filter(({ e }) => e)
    .sort((a, b) => (b.e === 3 ? 25 : b.e * 5) + b.f[6] - (a.e === 3 ? 25 : a.e * 5) - a.f[6]).slice(0, 7)
    .map(({ f }) => aLugar(f, numDe(f[2]), paisDe(f[2])))
}

/** Lo mismo, poniendo a cada sitio su país. */
export async function buscarEnTodo(texto: string) {
  const filas = await paises()
  const de = (cc: string) => filas.find((f) => f[0] === cc)
  return buscar(texto, (cc) => de(cc)?.[1], (cc) => de(cc)?.[2])
}

const aLugar = ([qid, nombre, cc, lat, lon, zona]: FilaBusca, num?: number, pais = ''): Lugar => ({ id: `${cc}:${qid}`, nombre, que: pais, en: [lat, lon], tipo: zona ? 'zona' : 'ciudad', cc, num, color: colorDePais(num) })

/** El lugar de un enlace compartido. */
export async function lugarDe(id: string, num?: number, pais = ''): Promise<Lugar | undefined> {
  const [cc, qid] = id.split(':')
  if (!/^[A-Z]{2}$/.test(cc) || !/^\d+$/.test(qid ?? '')) return
  const d = (await destinosDe(cc)).find((x) => x.qid === Number(qid))
  return d && { id, nombre: d.nombre, que: pais, en: d.en, tipo: d.zona ? 'zona' : 'ciudad', cc, num, color: colorDePais(num) }
}
