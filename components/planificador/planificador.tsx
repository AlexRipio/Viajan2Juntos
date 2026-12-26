'use client'

import { ArrowRight, ArrowUpRight, ChevronDown, Share2 } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { Plan, Precio } from '@/src/data/planes/tipos'
import { IATI_AFFILIATE_URL } from '@/src/lib/iati'
import { enlaceBooking, enlacesVuelos, entre, esFecha, planear, sumar, type PrecioVuelo } from '@/src/lib/planear'
import { salidas } from './salidas'

type Datos = { desde: string; ida: string; vuelta: string; personas: number }
/** Hoteles de la guía: parada, y dentro su nombre con lo que se dice de él. */
type Hoteles = Record<string, Record<string, string>>

const pasos = ['Vuelos', 'Ruta', 'Hoteles', 'Antes de ir'] as const
const bolsillos: [Precio, string][] = [['barato', 'Económico'], ['medio', 'Medio'], ['especial', 'Especial']]

const formato = (opciones: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat('es-ES', { ...opciones, timeZone: 'UTC' })
  return (fecha: string) => f.format(new Date(fecha)).replace(',', '')
}
const corta = formato({ day: 'numeric', month: 'short' })
const conDia = formato({ weekday: 'short', day: 'numeric', month: 'short' })
const enMes = formato({ month: 'long' })
const euros = (n: number) => `${n.toLocaleString('es-ES', { useGrouping: 'always' })} €`
const cuantas = (n: number, una: string, varias: string) => `${n} ${n === 1 ? una : varias}`
const hoy = () => {
  const d = new Date()
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10)
}

function leer(): Datos | null {
  const q = new URLSearchParams(window.location.search)
  const [desde, ida, vuelta, personas] = [q.get('desde'), q.get('ida'), q.get('vuelta'), Number(q.get('personas'))]
  if (!salidas.some(([iata]) => iata === desde) || !esFecha(ida) || !esFecha(vuelta) || ida < hoy()) return null
  return { desde: desde!, ida, vuelta, personas: personas >= 1 && personas <= 8 ? Math.floor(personas) : 2 }
}

export function Planificador({ destino, plan, hoteles, mascota }: { destino: string; plan: Plan; hoteles: Hoteles; mascota: ReactNode }) {
  const [datos, setDatos] = useState<Datos>({ desde: 'MAD', ida: '', vuelta: '', personas: 2 })
  const [minimo, setMinimo] = useState<string>()
  const [fallo, setFallo] = useState('')
  const [montado, setMontado] = useState(false)
  const [paso, setPaso] = useState(0)
  const [bolsillo, setBolsillo] = useState<Precio>('medio')
  const [aviso, setAviso] = useState('')
  const [precios, setPrecios] = useState<{ fechas?: PrecioVuelo; otras?: PrecioVuelo }>({})
  const caja = useRef<HTMLDivElement>(null)
  const voz = useRef<HTMLParagraphElement>(null)

  // Las fechas de hoy y las del enlace compartido solo se saben en el navegador.
  useEffect(() => {
    setMinimo(hoy())
    const compartido = leer()
    if (!compartido) return
    setDatos(compartido)
    setMontado(Boolean(planear(plan, compartido.ida, compartido.vuelta)))
  }, [plan])

  // Si no hay precios (sin clave, sin datos o sin red) quedan los buscadores, que no dependen de esto.
  const { desde, ida, vuelta } = datos
  useEffect(() => {
    setPrecios({})
    if (!montado) return
    const corte = new AbortController()
    fetch(`/api/vuelos?${new URLSearchParams({ desde, hasta: plan.aeropuerto.iata, ida, vuelta })}`, { signal: corte.signal })
      .then((r) => (r.ok ? r.json() : {}))
      .then(setPrecios)
      .catch(() => {})
    return () => corte.abort()
  }, [montado, desde, ida, vuelta, plan])

  const viaje = montado ? planear(plan, datos.ida, datos.vuelta) : null
  const cambiar = (nuevo: Partial<Datos>) => { setDatos((d) => ({ ...d, ...nuevo })); setFallo('') }

  // Cada pantalla empieza por arriba, y el lector de pantalla la anuncia.
  const subir = () => requestAnimationFrame(() => {
    voz.current?.focus({ preventScroll: true })
    const arriba = caja.current?.getBoundingClientRect().top ?? 0
    if (arriba < 0 || arriba > window.innerHeight / 2) window.scrollBy({ top: arriba - 90, behavior: 'instant' })
  })
  const ir = (n: number) => { setPaso(n); setAviso(''); subir() }

  const montar = (e: FormEvent) => {
    e.preventDefault()
    const { ida, vuelta } = datos
    const [min, max] = plan.noches
    if (!esFecha(ida) || !esFecha(vuelta)) return setFallo('Me faltan las dos fechas: la de ida y la de vuelta.')
    if (ida < hoy()) return setFallo('Esa ida ya ha pasado. Elige otra fecha.')
    if (vuelta <= ida) return setFallo('La vuelta tiene que ser después de la ida.')
    const noches = entre(ida, vuelta) - plan.aterriza
    if (noches < min) return setFallo(`Te quedarían ${cuantas(Math.max(noches, 0), 'noche', 'noches')} allí. Para ${destino}, busca ${min} o más.`)
    if (noches > max) return setFallo(`Esta ruta llega hasta ${max} noches y ahí hay ${noches}. Prueba con menos días.`)
    setMontado(true)
    ir(0)
  }

  const compartir = async () => {
    const q = new URLSearchParams({ desde: datos.desde, ida: datos.ida, vuelta: datos.vuelta, personas: String(datos.personas) })
    const url = `${window.location.origin}${window.location.pathname}?${q}#planificador`
    try {
      if (navigator.share) await navigator.share({ title: `Nuestro viaje a ${destino}`, url })
      else { await navigator.clipboard.writeText(url); setAviso('Enlace copiado.') }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setAviso('No se ha podido copiar. Prueba otra vez.')
    }
  }

  if (!viaje) {
    return (
      <div className="plan" ref={caja}>
        <Presenta mascota={mascota} voz={voz}>¿Qué días tienes? Dímelo y te monto {destino} entera.</Presenta>
        <form className="plan-hoja" onSubmit={montar} noValidate>
          <label className="plan-campo">
            <span>Salgo de</span>
            <select value={datos.desde} onChange={(e) => cambiar({ desde: e.target.value })}>
              {salidas.map(([iata, nombre]) => <option value={iata} key={iata}>{nombre}</option>)}
            </select>
          </label>
          <div className="plan-fechas">
            <label className="plan-campo">
              <span>Ida</span>
              <input type="date" value={datos.ida} min={minimo} onChange={(e) => cambiar({ ida: e.target.value })} aria-describedby="plan-fallo" />
            </label>
            <label className="plan-campo">
              <span>Vuelta</span>
              <input type="date" value={datos.vuelta} min={esFecha(datos.ida) ? sumar(datos.ida, 1) : minimo} onChange={(e) => cambiar({ vuelta: e.target.value })} aria-describedby="plan-fallo" />
            </label>
          </div>
          <div className="plan-campo" role="group" aria-label="Cuántos vais">
            <span>Vamos</span>
            <div className="plan-cuantos">
              <button type="button" aria-label="Quitar una persona" disabled={datos.personas <= 1} onClick={() => cambiar({ personas: datos.personas - 1 })}>−</button>
              <output aria-live="polite">{datos.personas}</output>
              <button type="button" aria-label="Añadir una persona" disabled={datos.personas >= 8} onClick={() => cambiar({ personas: datos.personas + 1 })}>+</button>
            </div>
          </div>
          <p className="plan-fallo" id="plan-fallo" role="alert">{fallo}</p>
          <button className="plan-boton" data-analytics-event="planner_build" data-analytics-label={destino}>Montar mi viaje <ArrowRight aria-hidden="true" /></button>
        </form>
      </div>
    )
  }

  const origen = salidas.find(([iata]) => iata === datos.desde)![1]
  const vuelos = enlacesVuelos({ ...datos, hasta: plan.aeropuerto.iata })
  const habitaciones = Math.ceil(datos.personas / 2)
  const [camaMin, camaMax] = plan.gastos.cama[bolsillo].map((n) => n * habitaciones * viaje.noches)
  const [comidaMin, comidaMax] = plan.gastos.comida.map((n) => n * datos.personas * (viaje.noches + 1))
  const frases = [
    'Primero, el avión. Te lo dejo buscado y ordenado por precio.',
    `Con ${viaje.noches} noches te da para ${cuantas(viaje.estancias.length, 'sitio', 'sitios')}. Este sería el orden.`,
    'Una cama en cada parada, con tus noches ya puestas.',
    'Y esto, antes de cerrar la maleta.',
  ]

  return (
    <div className="plan" ref={caja}>
      <Presenta mascota={mascota} voz={voz}>{frases[paso]}</Presenta>
      <div className="plan-hoja">
        <p className="plan-resumen">
          <span>{corta(datos.ida)} – {corta(datos.vuelta)} · {cuantas(datos.personas, 'persona', 'personas')}</span>
          <button type="button" onClick={() => { setMontado(false); subir() }}>Cambiar</button>
        </p>
        <nav className="plan-pasos" aria-label="Partes del viaje">
          {pasos.map((nombre, i) => <button type="button" key={nombre} aria-current={paso === i ? 'step' : undefined} onClick={() => ir(i)}>{nombre}</button>)}
        </nav>

        {paso === 0 && (
          <div className="plan-cara">
            <h3>{origen} – {plan.aeropuerto.nombre}</h3>
            <p>{conDia(datos.ida)} – {conDia(datos.vuelta)}.{plan.aterriza > 0 && ' Cuento con que llegas al día siguiente de salir.'}</p>
            {precios.fechas && (
              <p className="plan-precio">
                <span>Visto desde</span> <strong>{euros(precios.fechas.precio)}</strong>
                <small>{precios.fechas.escalas ? cuantas(precios.fechas.escalas, 'escala', 'escalas') : 'Directo'}, ida y vuelta. <a href={precios.fechas.enlace} target="_blank" rel="noreferrer">Ver en Aviasales</a></small>
              </p>
            )}
            {precios.otras && planear(plan, precios.otras.ida, precios.otras.vuelta) && (
              <p className="plan-precio plan-precio-otras">
                <span>Del {corta(precios.otras.ida)} al {corta(precios.otras.vuelta)}, desde</span> <strong>{euros(precios.otras.precio)}</strong>
                <button type="button" onClick={() => cambiar({ ida: precios.otras!.ida, vuelta: precios.otras!.vuelta })}>Cambiar a esos días</button>
              </p>
            )}
            {(precios.fechas || precios.otras) && <p className="plan-nota">Precios que encontraron otros viajeros en las últimas 48 horas. Pueden haber cambiado.</p>}
            <a className="plan-enlace" href={vuelos.fechas} target="_blank" rel="noreferrer" data-analytics-event="planner_flights" data-analytics-label="fechas">
              <span><strong>Los más baratos en tus fechas</strong><small>Precio de ahora mismo, en Skyscanner</small></span><ArrowUpRight aria-hidden="true" />
            </a>
            <a className="plan-enlace" href={vuelos.mes} target="_blank" rel="noreferrer" data-analytics-event="planner_flights" data-analytics-label="mes">
              <span><strong>¿Puedes mover un día?</strong><small>Mira qué días de {enMes(datos.ida)} salen más baratos</small></span><ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        )}

        {paso === 1 && (
          <div className="plan-cara">
            {viaje.aviso && <p className="plan-aviso">{viaje.aviso}</p>}
            {viaje.estancias.map(({ tramo, entra, sale, noches }, i) => (
              <details className="plan-parada" key={tramo.parada} open={i === 0}>
                <summary><span><strong>{tramo.nombre}</strong><small>{corta(entra)} – {corta(sale)} · {cuantas(noches, 'noche', 'noches')}</small></span><ChevronDown aria-hidden="true" /></summary>
                <ol className="plan-dias">
                  {viaje.jornadas.filter((j) => j.parada === tramo.nombre).map((j) => (
                    <li key={j.fecha}>
                      <time dateTime={j.fecha}>{conDia(j.fecha)}</time>
                      <div>{j.traslado && <small>{j.traslado}</small>}<p>{j.plan}</p></div>
                    </li>
                  ))}
                </ol>
              </details>
            ))}
            <p className="plan-nota">{conDia(datos.vuelta)}, de vuelta. {viaje.jornadas.at(-1)!.traslado}</p>
          </div>
        )}

        {paso === 2 && (
          <div className="plan-cara">
            <div className="plan-bolsillo" role="group" aria-label="Cuánto quieres gastar">
              {bolsillos.map(([id, nombre]) => <button type="button" key={id} aria-pressed={bolsillo === id} onClick={() => setBolsillo(id)}>{nombre}</button>)}
            </div>
            <ul className="plan-camas">
              {viaje.estancias.map(({ tramo, entra, sale, noches }) => {
                const hotel = plan.camas[tramo.parada]?.[bolsillo]
                return (
                  <li key={tramo.parada}>
                    <small>{tramo.nombre} · {cuantas(noches, 'noche', 'noches')}, del {corta(entra)} al {corta(sale)}</small>
                    <strong>{hotel ?? `Lo más barato en ${tramo.nombre}`}</strong>
                    {hotel && <p>{hoteles[tramo.parada]?.[hotel]}</p>}
                    <a href={enlaceBooking({ hotel, zona: tramo.zona, entra, sale, personas: datos.personas })} target="_blank" rel="noreferrer" aria-label={`Ver ${hotel ?? tramo.nombre} en Booking con tus fechas`} data-analytics-event="planner_hotel" data-analytics-label={tramo.parada}>Ver precio en Booking <ArrowUpRight aria-hidden="true" /></a>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {paso === 3 && (
          <div className="plan-cara">
            <h3>Cuánto llevar, más o menos</h3>
            <dl className="plan-cuentas">
              <div><dt>Dormir {viaje.noches} noches<small>{bolsillos.find(([id]) => id === bolsillo)![1]}, {cuantas(habitaciones, 'habitación', 'habitaciones')}</small></dt><dd>{camaMax ? `${euros(camaMin)} – ${euros(camaMax)}` : `desde ${euros(camaMin)}`}</dd></div>
              <div><dt>Comer<small>{cuantas(datos.personas, 'persona', 'personas')}</small></dt><dd>{euros(comidaMin)} – {euros(comidaMax)}</dd></div>
              <div><dt>Coche con conductor<small>{viaje.traslados} traslados</small></dt><dd>unos {euros(plan.gastos.coche * viaje.traslados)}</dd></div>
            </dl>
            <p className="plan-nota">Orientativo, con los precios de esta guía. {plan.gastos.aparte}</p>
            <h3>Papeles</h3>
            <ul className="plan-papeles">
              {plan.papeles.map(({ titulo, texto, enlace }) => (
                <li key={titulo}><strong>{titulo}</strong><p>{texto} {enlace && <a href={enlace[1]} target="_blank" rel="noreferrer">{enlace[0]}</a>}</p></li>
              ))}
              <li><strong>El seguro</strong><p>Con asistencia médica y repatriación. <a href={IATI_AFFILIATE_URL} target="_blank" rel="sponsored noopener noreferrer" data-analytics-event="affiliate_click" data-analytics-label="iati_planificador">Verlo en IATI</a>, con un 5 % de descuento. Es un enlace de afiliado: a ti no te cuesta más y a nosotros nos dan una comisión.</p></li>
            </ul>
          </div>
        )}

        {paso < pasos.length - 1
          ? <button type="button" className="plan-boton" onClick={() => ir(paso + 1)}>Seguir: {pasos[paso + 1]} <ArrowRight aria-hidden="true" /></button>
          : <button type="button" className="plan-boton" onClick={compartir}>Compartir el viaje <Share2 aria-hidden="true" /></button>}
        <p className="plan-nota" role="status">{aviso}</p>
      </div>
    </div>
  )
}

function Presenta({ mascota, voz, children }: { mascota: ReactNode; voz: React.RefObject<HTMLParagraphElement | null>; children: ReactNode }) {
  return (
    <div className="plan-presenta">
      <div className="plan-mascota" aria-hidden="true">{mascota}</div>
      <p ref={voz} tabIndex={-1}>{children}</p>
    </div>
  )
}
