import { geoArea, geoContains, geoMercator } from 'd3-geo'
import type { Feature, MultiPolygon, Polygon } from 'geojson'
import { feature } from 'topojson-client'
import mundo from 'world-atlas/countries-10m.json'
import { trips } from '@/data/site'
import { guias } from '@/src/data/guias'
import { planes } from '@/src/data/planes'
import type { Plan } from '@/src/data/planes/tipos'
import { planear, sumar } from '@/src/lib/planear'
import { visitas } from './ciudades'
import planos from './planos.json'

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
  TIA: [19.7206, 41.4147],
  SJO: [-84.2088, 9.9939],
}

/** Paradas de las guías que no tienen ficha en src/data/guias [latitud, longitud]. */
const sueltas: Record<string, Record<string, [number, number]>> = {
  albania: { tirana: [41.3275, 19.8187], berat: [40.7058, 19.9522], himare: [40.1019, 19.7447], gjirokaster: [40.0758, 20.1389], ksamil: [39.7689, 20.0003] },
  'costa-rica-2026': { alajuela: [9.9672, -84.2627], arenal: [10.4704, -84.6448], monteverde: [10.3165, -84.8247], 'santa-teresa': [9.6425, -85.1665], 'manuel-antonio': [9.4205, -84.1595], 'puerto-viejo': [9.6565, -82.7535] },
}

export type Punto = [x: number, y: number]
export type Mapa = {
  slug: string
  nombre: string
  /** Contorno del país. */
  tierra: string
  /** Si la ruta ocupa solo un trozo del país, el mapa es una hoja recortada y estos son los países de al lado. */
  vecinos?: string
  /** Si es una ciudad, su plano. Lo que en un país son noches aquí es el día en que toca cada visita. */
  ciudad?: { agua: string; verde: string; barrio: string }
  aeropuerto?: Punto
  /** Aeropuerto de vuelta, si es otro. */
  vuelve?: Punto
  aterriza: number
  /** Días de viaje, contando el de salida y el de vuelta. */
  dias: [min: number, max: number]
  /** `rumbo`: cae fuera del plano y la chincheta se queda en el borde, mirando hacia allí (en grados). */
  paradas: Record<string, { nombre: string; en: Punto; rumbo?: number }>
  /** Rutas distintas: paradas en orden, con sus noches (o su día, en una ciudad). */
  rutas: [parada: string, noches: number][][]
  /** Aviso de la época, por mes (de 0 a 11). */
  avisos: (string | null)[]
  /** Cuántas rutas se han comparado para dar con cada una, en el mismo orden que `cual`. */
  comparadas: number[][]
  /** Esquina con más mar, donde cabe la lámina del destino. */
  lamina: Punto
  /** Qué ruta toca: [mes][días - mínimo]. En una ciudad manda también el día de la semana en que se sale: [mes * 7 + día][días - mínimo]. */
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
function dibujar(pais: Feature<MultiPolygon>, poner: (p: Punto) => Punto, paso = PASO) {
  return pais.geometry.coordinates.map(([costa]) => {
    const puntos: Punto[] = []
    for (const p of costa) {
      // Lo que cae fuera del papel no se ve: se pega al borde y casi todo se funde en un punto.
      const [x, y] = poner(p as Punto)
      const nuevo: Punto = [limitar(x, ANCHO), limitar(y, ALTO)]
      const previo = puntos.at(-1)
      if (!previo || Math.hypot(nuevo[0] - previo[0], nuevo[1] - previo[1]) > paso) puntos.push(nuevo)
    }
    if (puntos.length < 4 || !asoma(puntos)) return ''
    const medio = (i: number) => { const [a, b] = [puntos[i], puntos[(i + 1) % puntos.length]]; return `${redondo((a[0] + b[0]) / 2)} ${redondo((a[1] + b[1]) / 2)}` }
    return `M${medio(puntos.length - 1)}${puntos.map((p, i) => `Q${p.join(' ')} ${medio(i)}`).join('')}Z`
  }).join('')
}

const redondo = (n: number) => Math.round(n * 10) / 10

const avisosDe = (plan: Plan) => Array.from({ length: 12 }, (_, mes) => plan.avisos.find(({ meses }) => meses.includes(mes + 1))?.texto ?? null)

function mapaDe(slug: string, nombre: string, plan: Plan): Mapa | null {
  if (plan.visitas) return ciudadDe(slug, nombre, plan)
  const paradas = guias[slug]?.paradas.map(({ id, en }) => [id, en] as const) ?? Object.entries(sueltas[slug] ?? {})
  const donde = new Map(paradas.map(([id, [lat, lon]]) => [id, [lon, lat] as Punto]))

  const [min, max] = plan.noches
  const ano = new Date().getUTCFullYear() + 1
  const nombres = new Map<string, string>()
  const rutas: Mapa['rutas'] = []
  const vistas = new Map<string, number>()
  const avisos = avisosDe(plan)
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

const mediana = (n: number[]) => [...n].sort((a, b) => a - b)[Math.floor(n.length / 2)]

/** Una ciudad: el hilo une las visitas, y las que quedan lejos se clavan en el borde del plano. */
function ciudadDe(slug: string, nombre: string, plan: Plan): Mapa | null {
  const sitios = visitas[slug]
  const plano: Partial<Record<'agua' | 'verde' | 'barrio', number[][][]>> | undefined = planos[slug as keyof typeof planos]
  if (!sitios || !plano) return null

  const [min, max] = plan.noches
  const ano = new Date().getUTCFullYear() + 1
  const rutas: Mapa['rutas'] = []
  const vistas = new Map<string, number>()
  const comparadas: number[][] = []
  const cual = Array.from({ length: 84 }, (_, fila) =>
    Array.from({ length: max - min + 1 }, (_, i) => {
      const noches = min + i
      const ida = sumar(new Date(Date.UTC(ano, Math.floor(fila / 7), 15)).toISOString().slice(0, 10), -Math.floor(noches / 2) - plan.aterriza)
      const sale = sumar(ida, ((fila % 7) - new Date(ida).getUTCDay() + 7) % 7)
      const propuesta = planear(plan, { ida: sale, vuelta: sumar(sale, noches + plan.aterriza), personas: 2 })
      const viaje = propuesta?.viajes.find(({ estilo }) => estilo === 'equilibrado') ?? propuesta?.viajes[0]
      ;(comparadas[fila] ??= [])[i] = propuesta?.comparadas ?? 0
      const ruta = (viaje?.visitas ?? []).filter(({ id }) => sitios[id]).map(({ id, dia }) => [id, dia] as [string, number])
      if (!ruta.length) return -1
      const clave = JSON.stringify(ruta)
      if (!vistas.has(clave)) vistas.set(clave, rutas.push(ruta) - 1)
      return vistas.get(clave)!
    }))
  if (cual.flat().includes(-1)) return null

  const usadas = [...new Set(rutas.flat().map(([id]) => id))]
  const donde = new Map(usadas.map((id) => [id, [sitios[id][2], sitios[id][1]] as Punto]))
  const puntos = [...donde.values()]
  const medio: Punto = [mediana(puntos.map((p) => p[0])), mediana(puntos.map((p) => p[1]))]
  const lejos = (p: Punto) => Math.hypot((p[0] - medio[0]) * Math.cos((medio[1] * Math.PI) / 180), p[1] - medio[1])
  const tope = mediana(puntos.map(lejos)) * 3.5
  const dentro = puntos.filter((p) => lejos(p) <= tope)
  const proyeccion = geoMercator().fitExtent([[90, 95], [ANCHO - 105, ALTO - 95]], { type: 'MultiPoint', coordinates: dentro })
  const poner = (p: Punto): Punto => proyeccion(p)!.map(redondo) as Punto
  const BORDE = 58
  const centro: Punto = [ANCHO / 2, ALTO / 2]
  /** Lo que no cabe se lleva al borde de la hoja, en la dirección en que está. */
  const clavar = (p: Punto) => {
    const en = poner(p)
    const [dx, dy] = [en[0] - centro[0], en[1] - centro[1]]
    const t = Math.min((ANCHO / 2 - BORDE) / Math.abs(dx || 1), (ALTO / 2 - BORDE) / Math.abs(dy || 1))
    return t >= 1 ? { en } : { en: [redondo(centro[0] + dx * t), redondo(centro[1] + dy * t)] as Punto, rumbo: Math.round((Math.atan2(dy, dx) * 180) / Math.PI) }
  }
  const pintar = (anillos: number[][][] = []) => anillos.map((anillo) => dibujar({ type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: [[anillo]] } }, poner, 3)).join('')
  const paradas = Object.fromEntries(usadas.map((id) => [id, { nombre: sitios[id][0], ...clavar(donde.get(id)!) }]))
  const pista = aeropuertos[plan.aeropuerto.iata]
  const aeropuerto = pista && clavar(pista).en
  const marcas = [...Object.values(paradas).map(({ en }) => en), ...(aeropuerto ? [aeropuerto] : [])]
  const esquinas: Punto[] = [[ANCHO - LAMINA - 6, ALTO - LAMINA - 6], [ANCHO - LAMINA - 6, 6], [6, ALTO - LAMINA - 6], [6, 6]]
  const tapa = ([x, y]: Punto) => marcas.filter(([a, b]) => a > x - 60 && a < x + LAMINA + 60 && b > y - 30 && b < y + LAMINA + 30).length

  return {
    slug,
    nombre,
    tierra: '',
    ciudad: { agua: pintar(plano.agua), verde: pintar(plano.verde), barrio: pintar(plano.barrio) },
    lamina: esquinas.reduce((a, b) => (tapa(b) < tapa(a) ? b : a)),
    aeropuerto,
    aterriza: plan.aterriza,
    dias: [min + plan.aterriza + 1, max + plan.aterriza + 1],
    paradas,
    rutas,
    avisos: avisosDe(plan),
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
