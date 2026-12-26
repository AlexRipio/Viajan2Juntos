import { geoArea, geoContains, geoMercator } from 'd3-geo'
import type { Feature, MultiPolygon, Polygon } from 'geojson'
import { feature } from 'topojson-client'
import mundo from 'world-atlas/countries-10m.json'
import { trips } from '@/data/site'
import { guias } from '@/src/data/guias'
import { planes } from '@/src/data/planes'
import type { Plan } from '@/src/data/planes/tipos'
import { planear, sumar } from '@/src/lib/planear'

/* Se calcula al compilar: a la portada solo llegan el dibujo del país y las rutas ya resueltas, no los planes enteros. */

export const ANCHO = 600
export const ALTO = 640
const MARGEN = 34
const PASO = 7 // cada cuánto se toma un punto de la costa
const LAMINA = 200

/** Dónde aterriza cada plan [longitud, latitud]. Sin su aeropuerto aquí, la ruta empieza en la primera parada. */
const aeropuertos: Record<string, [number, number]> = {
  CMB: [79.8841, 7.1808],
  MNL: [121.0194, 14.5086],
  RAK: [-8.0363, 31.6069],
  FCO: [12.2508, 41.8003],
  BGY: [9.7042, 45.6739],
  VCE: [12.3519, 45.5053],
  SVQ: [-5.8931, 37.418],
  AGP: [-4.4991, 36.6749],
  ALC: [-0.5582, 38.2822],
  OVD: [-6.0346, 43.5636],
}

export type Punto = [x: number, y: number]
export type Mapa = {
  slug: string
  nombre: string
  /** Contorno del país. */
  tierra: string
  /** Si la ruta ocupa solo un trozo del país, el mapa es una hoja recortada y estos son los países de al lado. */
  vecinos?: string
  aeropuerto?: Punto
  /** Aeropuerto de vuelta, si es otro. */
  vuelve?: Punto
  aterriza: number
  /** Días de viaje, contando el de salida y el de vuelta. */
  dias: [min: number, max: number]
  paradas: Record<string, { nombre: string; en: Punto }>
  /** Rutas distintas: paradas en orden, con sus noches. */
  rutas: [parada: string, noches: number][][]
  /** Aviso de la época, por mes (de 0 a 11). */
  avisos: (string | null)[]
  /** Cuántas rutas se han comparado para dar con cada una: [mes][días - mínimo]. */
  comparadas: number[][]
  /** Esquina con más mar, donde cabe la lámina del destino. */
  lamina: Punto
  /** Qué ruta toca: [mes][días - mínimo]. */
  cual: number[][]
}

type Trozo = Feature<Polygon>
const paises = (feature(mundo as never, (mundo as never as { objects: { countries: never } }).objects.countries) as unknown as { features: Feature<Polygon | MultiPolygon>[] }).features
  .map(({ geometry }) => (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).map((coordinates): Trozo => {
    const trozo: Trozo = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates } }
    // Algún islote viene dibujado al revés y d3 lo toma por el resto del planeta.
    return geoArea(trozo) > 2 * Math.PI ? { ...trozo, geometry: { type: 'Polygon', coordinates: coordinates.map((anillo) => [...anillo].reverse()) } } : trozo
  }))

const unir = (trozos: Trozo[]): Feature<MultiPolygon> => ({ type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: trozos.map((t) => t.geometry.coordinates) } })

/** El país donde cae la ruta, y ese mismo país sin los islotes que ni se verían ni se pisan en este viaje. */
function contorno(sitios: Punto[]) {
  const pisa = (trozo: Trozo) => sitios.filter((p) => geoContains(trozo, p)).length
  const votos = paises.map((trozos) => trozos.reduce((n, t) => n + pisa(t), 0))
  const trozos = paises[votos.indexOf(Math.max(...votos))]
  const grande = Math.max(...trozos.map((t) => geoArea(t)))
  const quedan = trozos.filter((t) => geoArea(t) > grande * 0.02 || pisa(t))
  return { trozos, pais: unir(quedan) }
}

const LEJOS = 60
const limitar = (v: number, max: number) => Math.min(max + LEJOS, Math.max(-LEJOS, v))
/** Si la caja que ocupan esos puntos toca el papel. */
const asoma = (puntos: Punto[]) => {
  const [xs, ys] = [puntos.map((p) => p[0]), puntos.map((p) => p[1])]
  return Math.max(...xs) > 0 && Math.min(...xs) < ANCHO && Math.max(...ys) > 0 && Math.min(...ys) < ALTO
}

/** Quita los dientes de sierra de la costa y redondea las esquinas, para que parezca dibujada a mano. */
function dibujar(pais: Feature<MultiPolygon>, poner: (p: Punto) => Punto) {
  return pais.geometry.coordinates.map(([costa]) => {
    const puntos: Punto[] = []
    for (const p of costa) {
      // Lo que cae fuera del papel no se ve: se pega al borde y casi todo se funde en un punto.
      const [x, y] = poner(p as Punto)
      const nuevo: Punto = [limitar(x, ANCHO), limitar(y, ALTO)]
      const previo = puntos.at(-1)
      if (!previo || Math.hypot(nuevo[0] - previo[0], nuevo[1] - previo[1]) > PASO) puntos.push(nuevo)
    }
    if (puntos.length < 4 || !asoma(puntos)) return ''
    const medio = (i: number) => { const [a, b] = [puntos[i], puntos[(i + 1) % puntos.length]]; return `${redondo((a[0] + b[0]) / 2)} ${redondo((a[1] + b[1]) / 2)}` }
    return `M${medio(puntos.length - 1)}${puntos.map((p, i) => `Q${p.join(' ')} ${medio(i)}`).join('')}Z`
  }).join('')
}

const redondo = (n: number) => Math.round(n * 10) / 10

function mapaDe(slug: string, nombre: string, plan: Plan): Mapa | null {
  const paradas = guias[slug]?.paradas
  // Las ciudades se planean por visitas, no por paradas: todavía no tienen dibujo aquí.
  if (!paradas || plan.visitas) return null
  const donde = new Map(paradas.map(({ id, en: [lat, lon] }) => [id, [lon, lat] as Punto]))

  const [min, max] = plan.noches
  const ano = new Date().getUTCFullYear() + 1
  const nombres = new Map<string, string>()
  const rutas: Mapa['rutas'] = []
  const vistas = new Map<string, number>()
  const avisos = Array.from({ length: 12 }, (_, mes) => plan.avisos.find(({ meses }) => meses.includes(mes + 1))?.texto ?? null)
  const comparadas: number[][] = Array.from({ length: 12 }, () => [])
  const cual = Array.from({ length: 12 }, (_, mes) =>
    Array.from({ length: max - min + 1 }, (_, i) => {
      const noches = min + i
      // La época la decide la mitad de la estancia, igual que en el planificador.
      const ida = sumar(new Date(Date.UTC(ano, mes, 15)).toISOString().slice(0, 10), -Math.floor(noches / 2) - plan.aterriza)
      const propuesta = planear(plan, { ida, vuelta: sumar(ida, noches + plan.aterriza), personas: 2 })
      const viaje = propuesta?.viajes.find(({ estilo }) => estilo === 'equilibrado')
      if (!viaje) return -1
      comparadas[mes][i] = propuesta!.comparadas
      // Las noches de paso, junto al aeropuerto, no son una parada del viaje.
      const estancias = viaje.estancias.filter(({ tramo }) => !tramo.fija)
      for (const { tramo } of estancias) nombres.set(tramo.parada, tramo.nombre)
      const ruta = estancias.map(({ tramo, noches }) => [tramo.parada, noches] as [string, number])
      const clave = JSON.stringify(ruta)
      if (!vistas.has(clave)) vistas.set(clave, rutas.push(ruta) - 1)
      return vistas.get(clave)!
    }))
  // Una parada sin coordenadas no se puede pintar: mejor sin mapa que con uno a medias.
  if (cual.flat().includes(-1) || [...nombres.keys()].some((id) => !donde.has(id))) return null

  const pista = aeropuertos[plan.aeropuerto.iata]
  const otra = plan.vuelve && aeropuertos[plan.vuelve.iata]
  const sitios = [...[...nombres.keys()].map((id) => donde.get(id)!), ...(pista ? [pista] : []), ...(otra ? [otra] : [])]
  const { trozos, pais } = contorno(sitios)
  const caja: [Punto, Punto] = [[MARGEN, MARGEN], [ANCHO - MARGEN, ALTO - MARGEN]]
  const proyeccion = geoMercator().fitExtent(caja, pais)
  const lado = (eje: 0 | 1) => { const v = sitios.map((p) => proyeccion(p)![eje]); return Math.max(...v) - Math.min(...v) }
  // Si en el país entero las paradas quedarían apelotonadas, se acerca el mapa a la zona.
  const cerca = lado(0) < ANCHO * 0.45 && lado(1) < ALTO * 0.45
  if (cerca) proyeccion.fitExtent([[100, 150], [ANCHO - 130, ALTO - 150]], { type: 'MultiPoint', coordinates: sitios })
  const poner = (p: Punto): Punto => proyeccion(p)!.map(redondo) as Punto

  // La lámina va donde menos país y menos paradas tapa.
  const costa = (cerca ? [] : pais.geometry.coordinates.flatMap(([anillo]) => anillo.map((p) => poner(p as Punto))))
  const marcas = sitios.map(poner)
  const esquinas: Punto[] = cerca ? [[ANCHO - LAMINA - 6, ALTO - LAMINA - 6], [ANCHO - LAMINA - 6, 6], [6, ALTO - LAMINA - 6], [6, 6]] : [[ANCHO - LAMINA + 40, ALTO - LAMINA + 10], [ANCHO - LAMINA + 40, 10], [-30, ALTO - LAMINA + 10], [-30, 10]]
  const tapa = ([x, y]: Punto) => costa.filter(([a, b]) => a > x - 20 && a < x + LAMINA + 20 && b > y - 20 && b < y + LAMINA + 20).length
    + (geoContains(pais, proyeccion.invert!([x + LAMINA / 2, y + LAMINA / 2])!) ? (cerca ? 0.5 : 1e4) : 0)
    + marcas.filter(([a, b]) => a > x - 90 && a < x + LAMINA + 90 && b > y - 40 && b < y + LAMINA + 40).length * 1e3

  return {
    slug,
    nombre,
    tierra: dibujar(cerca ? unir(trozos) : pais, poner),
    vecinos: cerca ? paises.filter((p) => p !== trozos).map((p) => dibujar(unir(p), poner)).join('') : undefined,
    lamina: esquinas.reduce((a, b) => (tapa(b) < tapa(a) ? b : a)),
    aeropuerto: pista && poner(pista),
    vuelve: otra && poner(otra),
    aterriza: plan.aterriza,
    dias: [min + plan.aterriza + 1, max + plan.aterriza + 1],
    paradas: Object.fromEntries([...nombres].map(([id, nombre]) => [id, { nombre, en: poner(donde.get(id)!) }])),
    rutas,
    avisos,
    comparadas,
    cual,
  }
}

/** Un mapa por cada guía que ya tiene planificador, en el orden de `planes`. */
export const mapas: Mapa[] = Object.entries(planes).flatMap(([slug, plan]) => {
  const viaje = trips.find((t) => t.slug === slug)
  const mapa = viaje && mapaDe(slug, viaje.title, plan)
  return mapa ? [mapa] : []
})
