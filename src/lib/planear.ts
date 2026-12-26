import type { Gusto, Plan, Precio, Tramo } from '../data/planes/tipos'
import { diaDe, esTarde, repartir, type Colocada } from './repartir'

const dia = 86_400_000

/** Las fechas van siempre como AAAA-MM-DD y se cuentan en UTC, para que el cambio de hora no quite ni ponga días. */
export const sumar = (fecha: string, dias: number) => new Date(Date.parse(fecha) + dias * dia).toISOString().slice(0, 10)
export const entre = (desde: string, hasta: string) => Math.round((Date.parse(hasta) - Date.parse(desde)) / dia)
export const esFecha = (texto: string | null): texto is string => {
  if (!texto || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false
  const tiempo = Date.parse(texto)
  return !Number.isNaN(tiempo) && new Date(tiempo).toISOString().startsWith(texto)
}

export type Estancia = { tramo: Tramo; entra: string; sale: string; noches: number; cama: Precio }
export type Jornada = { fecha: string; parada?: string; traslado?: string; plan: string; /** En las ciudades, qué toca y cuándo. */ mitades?: { cuando: string; plan: string }[] }
export type Estilo = 'barato' | 'equilibrado' | 'comodo'
export type Gastos = { dormir: number; comer: number; moverse: number; entradas: number; total: number }

export type Encargo = {
  ida: string
  vuelta: string
  personas: number
  gustos?: Gusto[]
  /** Para todos y sin vuelos. */
  presupuesto?: number
  /** Paradas que la persona ha quitado o quiere sí o sí. */
  sin?: string[]
  con?: string[]
}

export type Viaje = {
  estilo: Estilo
  noches: number
  estancias: Estancia[]
  jornadas: Jornada[]
  /** En las ciudades, lo que se visita y qué día de la estancia, empezando por el 1. */
  visitas?: { id: string; nombre: string; dia: number }[]
  gastos: Gastos
  /** Horas de traslados, del aeropuerto al aeropuerto. */
  horas: number
  porque: string
  /** Lo que se queda fuera y qué habría que soltar para meterlo; si no `cabe`, no hay forma. */
  fuera: { parada: string; nombre: string; porque: string; cabe: boolean }[]
}

export type Propuesta = {
  noches: number
  /** Rutas distintas que se han comparado, o maneras de repartir los días de una ciudad. */
  comparadas: number
  avisos: string[]
  /** El presupuesto no llega ni para la más barata: se enseña esa y lo que cuesta. */
  corto: boolean
  viajes: Viaje[]
}

/** Precio visto por otros viajeros; las escalas, las del trayecto que más tiene. */
export type PrecioVuelo = { desde: string; precio: number; ida: string; vuelta: string; escalas: number; enlace: string }

/*
 * Cómo se elige. Se recorren todas las rutas posibles (qué paradas, en su orden, y cuántas noches en cada una) y se puntúa cada una:
 * lo que aporta cada parada según la época y los gustos, menos las horas de viaje, las veces que hay que hacer la maleta y lo que cuesta.
 * Cada estilo da su peso a esas cuatro cosas. Son pocas miles de rutas, así que se miran todas y la elegida es la mejor de verdad.
 */
const estilos: Record<Estilo, { cama: Precio; publico: boolean; hora: number; maleta: number; euro: number }> = {
  barato: { cama: 'barato', publico: true, hora: 0.45, maleta: 0.8, euro: 1 / 25 },
  equilibrado: { cama: 'medio', publico: false, hora: 0.6, maleta: 0.8, euro: 1 / 120 },
  comodo: { cama: 'especial', publico: false, hora: 0.75, maleta: 2.2, euro: 0 },
}
const escala: Precio[] = ['barato', 'medio', 'especial']

type Ruta = { tramo: Tramo; noches: number }[]

function rutas(plan: Plan, noches: number, mes: number, sin: string[], con: string[]): Ruta[] {
  const paradas = plan.paradas.filter((t) => !sin.includes(t.parada) && !t.fuera?.meses.includes(mes))
  const salen: Ruta[] = []
  const andar = (i: number, quedan: number, ruta: Ruta) => {
    const previa = ruta.at(-1)?.tramo.parada ?? 'avion'
    if (!quedan) {
      if (plan.saltos[`${previa}>avion`] && con.every((c) => ruta.some(({ tramo }) => tramo.parada === c))) salen.push(ruta)
      return
    }
    for (let j = i; j < paradas.length; j++) {
      const tramo = paradas[j]
      if (!plan.saltos[`${previa}>${tramo.parada}`]) continue
      for (let n = tramo.noches[0]; n <= Math.min(tramo.noches[1], quedan); n++) andar(j + 1, quedan - n, [...ruta, { tramo, noches: n }])
    }
  }
  andar(0, noches, [])
  return salen
}

const saltosDe = (plan: Plan, ruta: Ruta) =>
  ['avion', ...ruta.map(({ tramo }) => tramo.parada), 'avion'].flatMap((p, i, todas) => (i ? [plan.saltos[`${todas[i - 1]}>${p}`]] : []))
const horasDe = (plan: Plan, ruta: Ruta, publico: boolean) => saltosDe(plan, ruta).reduce((s, x) => s + (publico ? x.publico.horas : x.horas), 0)
const habitaciones = (personas: number) => Math.ceil(personas / 2)
const dormirEn = ({ tramo, noches }: Ruta[number], cama: Precio, personas: number) => tramo.camas[cama].precio * noches * habitaciones(personas)

function gastosDe(plan: Plan, ruta: Ruta, camas: Precio[], publico: boolean, comida: Precio, personas: number): Gastos {
  const noches = ruta.reduce((s, r) => s + r.noches, 0)
  const dormir = ruta.reduce((s, r, i) => s + dormirEn(r, camas[i], personas), 0)
  const comer = plan.comida[comida] * personas * (noches + 1)
  const moverse = saltosDe(plan, ruta).reduce((s, x) => s + (publico ? x.publico.precio * personas : x.coche * Math.ceil(personas / 4) + (x.tren ?? 0) * personas), 0)
  const entradas = personas * ruta.reduce((s, r) => s + r.tramo.dias.slice(0, r.noches).reduce((a, [, precio]) => a + precio, 0), 0)
  return sumarGastos({ dormir, comer, moverse: moverse + diario(plan, noches, publico, personas), entradas })
}

const sumarGastos = (g: Omit<Gastos, 'total'>): Gastos => ({ ...g, total: g.dormir + g.comer + g.moverse + g.entradas })
/** Transporte de cada día, aparte de los traslados. */
const diario = ({ porDia }: Plan, noches: number, publico: boolean, personas: number) =>
  porDia ? (noches + 1) * (publico ? porDia.publico * personas : porDia.coche * Math.ceil(personas / 4)) : 0
const enPublico = (plan: Plan, estilo: Estilo) => estilos[estilo].publico && !plan.soloCoche

function valorDe({ tramo, noches }: Ruta[number], mes: number, gustos: Gusto[]) {
  const base = tramo.valor[noches - tramo.noches[0]] * (tramo.floja?.meses.includes(mes) ? tramo.floja.por : 1)
  if (!gustos.length) return base
  // Lo que encaja con sus gustos sube; lo que no, baja, pero no desaparece.
  return base * (0.5 + 1.2 * Math.max(...gustos.map((g) => tramo.gustos[g] ?? 0)))
}

type Elegida = { ruta: Ruta; camas: Precio[]; gastos: Gastos; puntos: number }

function elegir(plan: Plan, estilo: Estilo, posibles: Ruta[], mes: number, { personas, gustos = [], presupuesto = Infinity }: Encargo): Elegida | null {
  const { cama, hora, maleta, euro } = estilos[estilo]
  const publico = enPublico(plan, estilo)
  // Si no llega con las camas del estilo, se prueba con las de un escalón menos.
  for (let nivel = escala.indexOf(cama); nivel >= 0; nivel--) {
    let mejor: Elegida | null = null
    for (const ruta of posibles) {
      const camas = ruta.map(() => escala[nivel])
      const gastos = gastosDe(plan, ruta, camas, publico, cama, personas)
      if (gastos.total > presupuesto) continue
      const puntos = ruta.reduce((s, r) => s + valorDe(r, mes, gustos), 0)
        - hora * horasDe(plan, ruta, publico) - maleta * ruta.length - (euro * gastos.total) / personas
      if (!mejor || puntos > mejor.puntos) mejor = { ruta, camas, gastos, puntos }
    }
    if (!mejor) continue
    if (presupuesto === Infinity) return mejor
    // Con lo que sobra se mejoran camas, empezando por la subida más barata. El equilibrado se permite un capricho.
    const { ruta, camas } = mejor
    let capricho = estilo === 'equilibrado' ? 1 : 0
    for (;;) {
      const total = gastosDe(plan, ruta, camas, publico, cama, personas).total
      const subidas = ruta.flatMap((r, i) => {
        const sube = escala[escala.indexOf(camas[i]) + 1]
        if (!sube || !r.tramo.camas[sube].hotel || (escala.indexOf(sube) > escala.indexOf(cama) && !capricho)) return []
        const extra = dormirEn(r, sube, personas) - dormirEn(r, camas[i], personas)
        return extra > 0 && total + extra <= presupuesto ? [{ i, sube, extra }] : []
      }).sort((a, b) => a.extra - b.extra)
      if (!subidas.length) break
      if (escala.indexOf(subidas[0].sube) > escala.indexOf(cama)) capricho--
      camas[subidas[0].i] = subidas[0].sube
    }
    mejor.gastos = gastosDe(plan, ruta, camas, publico, cama, personas)
    return mejor
  }
  return null
}

const lista = (cosas: string[]) => (cosas.length < 2 ? cosas.join('') : `${cosas.slice(0, -1).join(', ')} y ${cosas.at(-1)}`)
export const cuantas = (n: number, una: string, varias: string) => `${n} ${n === 1 ? una : varias}`

/** Los precios de las camas, con la subida de temporada alta. */
function enTemporada(plan: Plan, mes: number): Plan {
  const { alta } = plan
  if (!alta?.meses.includes(mes)) return plan
  const sube = (cama: Tramo['camas'][Precio]) => ({ ...cama, precio: Math.round((cama.precio * alta.por) / 5) * 5 })
  return { ...plan, paradas: plan.paradas.map((t) => ({ ...t, camas: { barato: sube(t.camas.barato), medio: sube(t.camas.medio), especial: sube(t.camas.especial) } })) }
}

function avisosDe(plan: Plan, mes: number, llegada: string, vuelta: string) {
  const avisos = plan.avisos.filter((a) => a.meses.includes(mes)).map((a) => a.texto)
  const luna = plan.lunaLlena && lunasLlenas(llegada, vuelta)
  if (luna && luna.length) avisos.push(`Alrededor del ${lista(luna.map((f) => new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(f))))} ${plan.lunaLlena}`)
  return avisos
}

/** Las tres propuestas para unas fechas. Devuelve `null` si las noches no están entre las que cubre la guía. */
export function planear(guia: Plan, encargo: Encargo): Propuesta | null {
  const { ida, vuelta, personas, sin = [], con = [] } = encargo
  const llegada = sumar(ida, guia.aterriza)
  const noches = entre(llegada, vuelta)
  if (noches < guia.noches[0] || noches > guia.noches[1]) return null

  const mes = Number(sumar(llegada, Math.floor(noches / 2)).slice(5, 7))
  const plan = enTemporada(guia, mes)
  if (plan.visitas) return planearCiudad(plan, encargo, llegada, noches, mes)

  const posibles = rutas(plan, noches, mes, sin, con)
  const elegidas = (Object.keys(estilos) as Estilo[]).flatMap((estilo) => {
    const e = elegir(plan, estilo, posibles, mes, encargo)
    return e ? [{ estilo, ...e }] : []
  })
  let corto = false
  if (!elegidas.length && posibles.length) {
    // No llega: se enseña lo más barato que hay, con su precio.
    corto = true
    const publico = enPublico(plan, 'barato')
    const [ruta] = posibles.map((r) => ({ r, total: gastosDe(plan, r, r.map(() => 'barato'), publico, 'barato', personas).total })).sort((a, b) => a.total - b.total)
    const camas = ruta.r.map((): Precio => 'barato')
    elegidas.push({ estilo: 'barato', ruta: ruta.r, camas, gastos: gastosDe(plan, ruta.r, camas, publico, 'barato', personas), puntos: 0 })
  }
  // Con poco dinero dos estilos pueden acabar en el mismo viaje: se enseña una vez.
  const huella = (e: (typeof elegidas)[number]) => JSON.stringify([e.ruta.map((r) => [r.tramo.parada, r.noches]), e.camas, e.gastos.total])
  const unicas = elegidas.filter((e, i) => elegidas.findIndex((o) => huella(o) === huella(e)) === i)

  const avisos = avisosDe(plan, mes, llegada, vuelta)

  const medios = plan.medios ?? { publico: 'en autobús y tren', coche: 'en coche con conductor' }
  const base = unicas.find((e) => e.estilo === 'equilibrado')
  const viajes = unicas.map(({ estilo, ruta, camas, gastos }): Viaje => {
    const publico = enPublico(plan, estilo)
    const horas = Math.round(horasDe(plan, ruta, publico))
    const caprichos = estilo === 'equilibrado' ? ruta.filter((_, i) => camas[i] === 'especial').map(({ tramo }) => tramo.nombre) : []
    const paradas = (r: Ruta) => r.filter(({ tramo }) => !tramo.fija).length
    const sitios = cuantas(paradas(ruta), 'sitio', 'sitios')
    const menos = base ? paradas(base.ruta) - paradas(ruta) : 0
    const hoteles = camas.every((c) => c === 'especial') ? 'hoteles especiales' : 'las mejores camas que caben en tu presupuesto'
    const porque = {
      barato: `${sitios}, ${medios.publico} y con camas sencillas. Son unas ${horas} h de viaje en total.`,
      equilibrado: `${sitios} y unas ${horas} h de viaje, ${medios.coche}. ${caprichos.length ? `Con lo que sobra, un hotel especial en ${lista(caprichos)}.` : paradas(ruta) > 3 ? 'Es el mejor reparto entre ver y moverte.' : 'Pocas maletas y tiempo en cada sitio.'}`,
      comodo: `${sitios}${menos > 0 ? ` en vez de ${paradas(base!.ruta)}` : ''}, ${medios.coche} y con ${hoteles}.`,
    }[estilo]
    return { estilo, noches, horas, porque, gastos, ...calendario(plan, ruta, camas, publico, ida, vuelta), fuera: descartes(plan, estilo, ruta, posibles, mes, encargo) }
  })
  return { noches, comparadas: posibles.length, avisos, corto, viajes }
}

/** Por qué no está cada parada que falta, comparando con la mejor ruta que sí la lleva. */
function descartes(plan: Plan, estilo: Estilo, ruta: Ruta, posibles: Ruta[], mes: number, encargo: Encargo): Viaje['fuera'] {
  return plan.paradas.filter((t) => !t.fija && !ruta.some((r) => r.tramo === t)).map((t) => {
    const dato = { parada: t.parada, nombre: t.nombre }
    if (t.fuera?.meses.includes(mes)) return { ...dato, porque: t.fuera.porque, cabe: false }
    if (encargo.sin?.includes(t.parada)) return { ...dato, porque: 'La has quitado tú.', cabe: true }
    const otra = elegir(plan, estilo, posibles.filter((r) => r.some(({ tramo }) => tramo === t)), mes, encargo)
    if (!otra) return { ...dato, porque: encargo.presupuesto ? 'No encaja en esta ruta con ese presupuesto.' : 'No encaja en esta ruta.', cabe: false }
    const caen = ruta.filter((r) => !otra.ruta.some((o) => o.tramo === r.tramo)).map((r) => r.tramo.nombre)
    const pierden = ruta.filter((r) => otra.ruta.some((o) => o.tramo === r.tramo && o.noches < r.noches)).map((r) => r.tramo.nombre)
    const quita = [caen.length ? `${caen.length > 1 ? 'salen' : 'sale'} ${lista(caen)}` : '', pierden.length ? `${pierden.length > 1 ? 'pierden' : 'pierde'} noches ${lista(pierden)}` : ''].filter(Boolean)
    return { ...dato, porque: quita.length ? `Si la metes, ${lista(quita)}.` : 'Cabe, con más carretera.', cabe: true }
  })
}

function calendario(plan: Plan, ruta: Ruta, camas: Precio[], publico: boolean, ida: string, vuelta: string) {
  const estancias: Estancia[] = []
  const jornadas: Jornada[] = []
  for (let i = 0; i < plan.aterriza; i++) jornadas.push({ fecha: sumar(ida, i), plan: `Vuelo a ${plan.aeropuerto.nombre}.` })
  const texto = (salto: string) => (publico ? plan.saltos[salto].publico.texto : plan.saltos[salto].texto)
  let fecha = sumar(ida, plan.aterriza)
  let previa = 'avion'
  ruta.forEach(({ tramo, noches }, k) => {
    estancias.push({ tramo, entra: fecha, sale: sumar(fecha, noches), noches, cama: camas[k] })
    for (let i = 0; i < noches; i++) {
      jornadas.push({
        fecha: sumar(fecha, i),
        parada: tramo.parada,
        traslado: i ? undefined : texto(`${previa}>${tramo.parada}`),
        plan: tramo.dias[Math.min(i, tramo.dias.length - 1)][0],
      })
    }
    fecha = sumar(fecha, noches)
    previa = tramo.parada
  })
  jornadas.push({ fecha: vuelta, traslado: texto(`${previa}>avion`), plan: 'Vuelo de vuelta.' })
  return { estancias, jornadas }
}

/** Una ciudad se planea por días: una cama y las visitas repartidas según lo que abre cada día. */
function planearCiudad(plan: Plan, { ida, vuelta, personas, gustos = [], presupuesto = Infinity, sin = [], con = [] }: Encargo, llegada: string, noches: number, mes: number): Propuesta {
  const [tramo] = plan.paradas
  const visitas = plan.visitas!.filter((v) => !sin.includes(v.id))
  const saltos = [plan.saltos[`avion>${tramo.parada}`], plan.saltos[`${tramo.parada}>avion`]]
  let comparadas = 0
  let caben = new Set<string>()

  type Opcion = { estilo: Estilo; cama: Precio; colocadas: Colocada[]; gastos: Gastos }
  const montar = (estilo: Estilo, cama: Precio, euro: number): Opcion => {
    const { colocadas, formas, caben: algunDia } = repartir(visitas, { llegada, noches, mes, gustos, con, euro })
    comparadas = formas
    caben = algunDia
    const publico = enPublico(plan, estilo)
    const enCasa = noches - colocadas.reduce((s, { visita }) => s + (visita.nochesFuera ?? 0), 0)
    return {
      estilo, cama, colocadas,
      gastos: sumarGastos({
        dormir: dormirEn({ tramo, noches: enCasa }, cama, personas),
        comer: plan.comida[estilos[estilo].cama] * personas * (noches + 1),
        moverse: saltos.reduce((s, x) => s + (publico ? x.publico.precio * personas : x.coche * Math.ceil(personas / 4)), 0) + diario(plan, noches, publico, personas),
        entradas: personas * colocadas.reduce((s, c) => s + c.entradas, 0),
      }),
    }
  }
  // Si no llega, se va mirando más el dinero y, después, se baja un escalón la cama.
  const elegirDias = (estilo: Estilo): Opcion | undefined => {
    const base = { barato: 0.1, equilibrado: 0.04, comodo: 0 }[estilo]
    for (let nivel = escala.indexOf(estilos[estilo].cama); nivel >= 0; nivel--) {
      for (const euro of presupuesto === Infinity ? [base] : [base, 0.15, 0.3, 0.6, 5]) {
        const opcion = montar(estilo, escala[nivel], euro)
        if (opcion.gastos.total <= presupuesto) return opcion
      }
    }
  }
  const elegidas = (Object.keys(estilos) as Estilo[]).flatMap((e) => elegirDias(e) ?? [])
  const corto = !elegidas.length
  if (corto) elegidas.push(montar('barato', 'barato', 5))
  const huella = (o: Opcion) => JSON.stringify([o.cama, o.gastos.total, o.colocadas.map((c) => c.visita.id)])
  const unicas = elegidas.filter((o, i) => elegidas.findIndex((x) => huella(x) === huella(o)) === i)

  const viajes = unicas.map(({ estilo, cama, colocadas, gastos }): Viaje => {
    const publico = enPublico(plan, estilo)
    const planes = cuantas(colocadas.length, 'plan', 'planes')
    const gratis = colocadas.filter((c) => !c.entradas).length
    const camaDicha = { barato: 'cama sencilla', medio: 'hotel de precio medio', especial: 'hotel especial' }[cama]
    const porque = {
      barato: `${planes}${gratis ? `, ${gratis === colocadas.length ? 'todos' : gratis} gratis` : ''}. Con ${camaDicha}, ${plan.medios?.publico ?? 'en transporte público'}.`,
      equilibrado: `${planes}, uno por la mañana y otro por la tarde. Con ${camaDicha}, ${plan.medios?.coche ?? 'en taxi desde el aeropuerto'}.`,
      comodo: `${planes}, con ${camaDicha}, ${plan.medios?.coche ?? 'en taxi desde el aeropuerto'}.`,
    }[estilo]

    const fueraDeCasa = new Set(colocadas.flatMap(({ visita, hueco }) => Array.from({ length: visita.nochesFuera ?? 0 }, (_, i) => diaDe(hueco) + i)))
    const estancias: Estancia[] = []
    for (let noche = 0; noche < noches; noche++) {
      if (fueraDeCasa.has(noche)) continue
      const [entra, sale] = [sumar(llegada, noche), sumar(llegada, noche + 1)]
      const previa = estancias.at(-1)
      if (previa?.sale === entra) Object.assign(previa, { sale, noches: previa.noches + 1 })
      else estancias.push({ tramo, entra, sale, noches: 1, cama })
    }

    const texto = (salto: Plan['saltos'][string]) => (publico ? salto.publico.texto : salto.texto)
    const jornadas = Array.from({ length: noches + 1 }, (_, dia): Jornada => {
      const deHoy = colocadas.filter(({ visita, hueco }) => dia >= diaDe(hueco) && dia <= diaDe(hueco + (visita.mitades ?? 1) - 1))
      return {
        fecha: sumar(llegada, dia),
        parada: tramo.parada,
        traslado: dia === 0 ? texto(saltos[0]) : dia === noches ? texto(saltos[1]) : undefined,
        plan: '',
        mitades: deHoy.map(({ visita, hueco }) => {
          const seguido = dia - diaDe(hueco)
          if (seguido) return { cuando: `Día ${seguido + 1}`, plan: visita.siguen?.[seguido - 1] ?? `${visita.nombre}.` }
          return { cuando: visita.mitades ? (visita.mitades > 2 ? 'Día 1' : 'Todo el día') : dia === noches ? 'Si vuelas por la tarde' : esTarde(hueco) ? 'Tarde' : 'Mañana', plan: visita.plan }
        }),
      }
    })

    const dias = Array.from({ length: noches + 1 }, (_, i) => (new Date(llegada).getUTCDay() + i) % 7)
    const fuera = plan.visitas!.filter((v) => !colocadas.some((c) => c.visita.id === v.id)).map((v) => {
      const dato = { parada: v.id, nombre: v.nombre }
      if (v.fuera?.meses.includes(mes)) return { ...dato, porque: v.fuera.porque, cabe: false }
      if (sin.includes(v.id)) return { ...dato, porque: 'Lo has quitado tú.', cabe: true }
      const cabe = caben.has(v.id)
      if (cabe) return { ...dato, porque: '', cabe }
      return { ...dato, porque: dias.every((d) => v.cierra?.includes(d)) ? 'Esos días está cerrado.' : (v.mitades ?? 1) > 1 ? 'Pide más días.' : 'No cuadra con el horario de esos días.', cabe }
    })
    return { estilo, noches, horas: 0, porque, gastos, estancias, jornadas, visitas: colocadas.map(({ visita, hueco }) => ({ id: visita.id, nombre: visita.nombre, dia: diaDe(hueco) + 1 })), fuera }
  })
  return { noches, comparadas, avisos: avisosDe(plan, mes, llegada, vuelta), corto, viajes }
}

/** Días de luna llena entre dos fechas, con los términos principales de Meeus (Astronomical Algorithms, cap. 49): menos de una hora de error. */
export function lunasLlenas(desde: string, hasta: string): string[] {
  const rad = Math.PI / 180
  const dias: string[] = []
  const inicio = Math.floor((Date.parse(desde) / dia - 10962.26) / 29.530588861) - 1
  for (let n = inicio; n < inicio + 4; n++) {
    const k = n + 0.5
    const T = k / 1236.85
    const M = (2.5534 + 29.1053567 * k) * rad
    const Mp = (201.5643 + 385.81693528 * k) * rad
    const F = (160.7108 + 390.67050284 * k) * rad
    const juliano = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T
      - 0.40614 * Math.sin(Mp) + 0.17302 * Math.sin(M) + 0.01614 * Math.sin(2 * Mp) + 0.01043 * Math.sin(2 * F)
      + 0.00734 * Math.sin(Mp - M) - 0.00515 * Math.sin(Mp + M)
    const fecha = new Date((juliano - 2440587.5) * dia).toISOString().slice(0, 10)
    if (fecha >= desde && fecha <= hasta) dias.push(fecha)
  }
  return dias
}

/** Enlaces oficiales de Skyscanner para webs (developers.skyscanner.net/docs/referrals, consultado el 26/12/2026). */
export function enlacesVuelos({ desde, hasta, vuelve, ida, vuelta, personas }: { desde: string; hasta: string; vuelve?: string; ida: string; vuelta: string; personas: number }) {
  const enlace = (vista: string, datos: Record<string, string>, origin = desde, destination = hasta) =>
    `https://www.skyscanner.net/g/referrals/v1/flights/${vista}/?${new URLSearchParams({ origin, destination, adultsv2: String(personas), market: 'ES', locale: 'es-ES', currency: 'EUR', ...datos })}`
  const dia = { cabinclass: 'economy', sortby: 'cheapest' }
  return {
    // Si se vuelve desde otra ciudad, son dos billetes sueltos.
    sueltos: vuelve ? [enlace('day-view', { outboundDate: ida, ...dia }), enlace('day-view', { outboundDate: vuelta, ...dia }, vuelve, desde)] : null,
    fechas: enlace('day-view', { outboundDate: ida, inboundDate: vuelta, ...dia }),
    mes: enlace('calendar-month-view', { oym: ida.slice(0, 7), iym: vuelta.slice(0, 7), rtn: '1' }),
  }
}

/** Búsqueda de Booking con las fechas puestas. Sin hotel, la zona empezando por lo más barato. */
export function enlaceBooking({ hotel, zona, entra, sale, personas }: { hotel?: string; zona: string; entra: string; sale: string; personas: number }) {
  const datos = new URLSearchParams({
    ss: hotel ? `${hotel}, ${zona}` : zona,
    checkin: entra,
    checkout: sale,
    group_adults: String(personas),
    no_rooms: String(Math.ceil(personas / 2)),
    group_children: '0',
  })
  if (!hotel) datos.set('order', 'price')
  return `https://www.booking.com/searchresults.es.html?${datos}`
}

const cerca: Record<string, string> = {
  ALC: 'VLC', RMU: 'ALC', LEI: 'AGP', AGP: 'SVQ', GRX: 'AGP', SVQ: 'AGP', XRY: 'SVQ', OVD: 'SDR', SDR: 'BIO', BIO: 'SDR',
  SCQ: 'OPO', VGO: 'OPO', LCG: 'SCQ', OPO: 'LIS', LIS: 'OPO', TFN: 'TFS', TFS: 'TFN',
}
/** Desde dónde merece la pena mirar vuelos: el aeropuerto elegido, su vecino y los dos grandes, que son los que más precios traen. */
export const origenes = (desde: string) => [...new Set([desde, cerca[desde] ?? desde, 'MAD', 'BCN'])]

/** De todos los precios vistos: el de esas fechas y, si de verdad ahorran, otros días y otro aeropuerto. */
export function elegirVuelos(vistos: PrecioVuelo[], { desde, ida, vuelta }: { desde: string; ida: string; vuelta: string }, vale: (v: PrecioVuelo) => boolean) {
  // Una escala de más tiene que ahorrar al menos 60 €: si no, no compensa.
  const peso = (v: PrecioVuelo) => v.precio + v.escalas * 60
  const orden = vistos.filter(vale).sort((a, b) => peso(a) - peso(b))
  const mismas = (v: PrecioVuelo) => v.ida === ida && v.vuelta === vuelta
  // En sus fechas, el más barato sin más: es el precio que espera ver.
  const fechas = orden.filter((v) => v.desde === desde && mismas(v)).sort((a, b) => a.precio - b.precio)[0]
  const ahorra = (tope: PrecioVuelo | undefined, minimo: number) => (v: PrecioVuelo) => !tope || tope.precio - v.precio >= minimo
  const dias = orden.find((v) => v.desde === desde && !mismas(v) && ahorra(fechas, 15)(v))
  // Cambiar de aeropuerto cuesta tiempo y dinero: pide un ahorro mayor.
  const aeropuerto = orden.find((v) => v.desde !== desde && ahorra(dias ?? fechas, 60)(v))
  return { fechas, dias, aeropuerto }
}
