import type { Plan, Tramo } from '../data/planes/tipos'

const dia = 86_400_000

/** Las fechas van siempre como AAAA-MM-DD y se cuentan en UTC, para que el cambio de hora no quite ni ponga días. */
export const sumar = (fecha: string, dias: number) => new Date(Date.parse(fecha) + dias * dia).toISOString().slice(0, 10)
export const entre = (desde: string, hasta: string) => Math.round((Date.parse(hasta) - Date.parse(desde)) / dia)
export const esFecha = (texto: string | null): texto is string => {
  if (!texto || !/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false
  const tiempo = Date.parse(texto)
  return !Number.isNaN(tiempo) && new Date(tiempo).toISOString().startsWith(texto)
}

export type Estancia = { tramo: Tramo; entra: string; sale: string; noches: number }
export type Jornada = { fecha: string; parada?: string; traslado?: string; plan?: string }
export type Viaje = { noches: number; aviso?: string; estancias: Estancia[]; jornadas: Jornada[]; traslados: number }

/** Precio visto por otros viajeros; las escalas, las del trayecto que más tiene. */
export type PrecioVuelo = { precio: number; ida: string; vuelta: string; escalas: number; enlace: string }

/** Reparte las noches entre las paradas. Devuelve `null` si el viaje es más corto o más largo de lo que cubre la guía. */
export function planear(plan: Plan, ida: string, vuelta: string): Viaje | null {
  const llegada = sumar(ida, plan.aterriza)
  const noches = entre(llegada, vuelta)
  if (noches < plan.noches[0] || noches > plan.noches[1]) return null

  const mes = Number(sumar(llegada, Math.floor(noches / 2)).slice(5, 7))
  const variante = plan.variantes.find(({ meses }) => meses.includes(mes)) ?? plan.variantes[0]

  const reparto: Record<string, number> = {}
  let quedan = noches
  for (const paso of variante.crece) {
    const suma = Object.values(paso.noches).reduce((a, b) => a + b, 0)
    if (suma > quedan || (paso.si && !reparto[paso.si])) continue
    for (const [parada, n] of Object.entries(paso.noches)) reparto[parada] = (reparto[parada] ?? 0) + n
    quedan -= suma
  }

  const estancias: Estancia[] = []
  const jornadas: Jornada[] = []
  for (let i = 0; i < plan.aterriza; i++) jornadas.push({ fecha: sumar(ida, i), plan: `Vuelo a ${plan.aeropuerto.nombre}.` })
  let fecha = llegada
  let previa = 'avion'
  for (const tramo of variante.tramos) {
    const n = reparto[tramo.parada]
    if (!n) continue
    estancias.push({ tramo, entra: fecha, sale: sumar(fecha, n), noches: n })
    for (let i = 0; i < n; i++) {
      jornadas.push({
        fecha: sumar(fecha, i),
        parada: tramo.nombre,
        traslado: i ? undefined : plan.traslados[`${previa}>${tramo.parada}`],
        plan: tramo.dias[Math.min(i, tramo.dias.length - 1)],
      })
    }
    fecha = sumar(fecha, n)
    previa = tramo.parada
  }
  jornadas.push({ fecha: vuelta, traslado: plan.traslados[`${previa}>avion`], plan: 'Vuelo de vuelta.' })
  return { noches, aviso: variante.aviso, estancias, jornadas, traslados: estancias.length + 1 }
}

/** Enlaces oficiales de Skyscanner para webs (developers.skyscanner.net/docs/referrals, consultado el 26/12/2026). */
export function enlacesVuelos({ desde, hasta, ida, vuelta, personas }: { desde: string; hasta: string; ida: string; vuelta: string; personas: number }) {
  const enlace = (vista: string, datos: Record<string, string>) =>
    `https://www.skyscanner.net/g/referrals/v1/flights/${vista}/?${new URLSearchParams({ origin: desde, destination: hasta, adultsv2: String(personas), market: 'ES', locale: 'es-ES', currency: 'EUR', ...datos })}`
  return {
    fechas: enlace('day-view', { outboundDate: ida, inboundDate: vuelta, cabinclass: 'economy', sortby: 'cheapest' }),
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
