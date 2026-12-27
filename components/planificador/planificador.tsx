'use client'

import { ArrowRight, ArrowUpRight, CalendarDays, ChevronDown, Share2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { EstadoNube, GestoNube } from '@/components/mascota/nube-viva'
import { Nube } from './nube'
import type { Gusto, Plan, Precio } from '@/src/data/planes/tipos'
import { IATI_AFFILIATE_URL } from '@/src/lib/iati'
import { cuantas, elegirVuelos, enlaceBooking, enlacesVuelos, entre, esFecha, planear, sumar, type Encargo, type Estilo, type PrecioVuelo } from '@/src/lib/planear'
import { salidas } from './salidas'

type Datos = { desde: string; ida: string; vuelta: string; personas: number; gustos: Gusto[]; presupuesto: string; sin: string[]; con: string[] }
/** Hoteles de la guía: parada, y dentro su nombre con lo que se dice de él. */
type Hoteles = Record<string, Record<string, string>>

const pasos = ['Opciones', 'Vuelos', 'Ruta', 'Hoteles', 'Antes'] as const
const nombres: Record<Estilo, string> = { barato: 'La más barata', equilibrado: 'La equilibrada', comodo: 'La más cómoda' }
const camas: Record<Precio, string> = { barato: 'Económico', medio: 'Precio medio', especial: 'Especial' }
const gustos: [Gusto, string][] = [['playa', 'Playa'], ['naturaleza', 'Naturaleza'], ['cultura', 'Templos y ciudades']]
const vacio: Datos = { desde: 'MAD', ida: '', vuelta: '', personas: 2, gustos: [], presupuesto: '', sin: [], con: [] }

const formato = (opciones: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat('es-ES', { ...opciones, timeZone: 'UTC' })
  return (fecha: string) => f.format(new Date(fecha)).replace(',', '')
}
const corta = formato({ day: 'numeric', month: 'short' })
const conDia = formato({ weekday: 'short', day: 'numeric', month: 'short' })
const mayuscula = (t: string) => t[0].toUpperCase() + t.slice(1)
const dia = formato({ weekday: 'long' })
const enMes = formato({ month: 'long' })
const euros = (n: number) => `${n.toLocaleString('es-ES', { useGrouping: 'always' })} €`
const redondo = (n: number) => euros(Math.round(n / 10) * 10)
const hoy = () => {
  const d = new Date()
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10)
}

const encargar = (d: Datos): Encargo => ({ ida: d.ida, vuelta: d.vuelta, personas: d.personas, gustos: d.gustos, sin: d.sin, con: d.con, presupuesto: Number(d.presupuesto) || undefined })

/** El viaje viaja en la dirección de la página: así se comparte sin guardar nada. */
function escribir(d: Datos, estilo: Estilo) {
  const q = new URLSearchParams({ desde: d.desde, ida: d.ida, vuelta: d.vuelta, personas: String(d.personas), estilo })
  if (d.presupuesto) q.set('presupuesto', d.presupuesto)
  for (const k of ['gustos', 'sin', 'con'] as const) if (d[k].length) q.set(k, d[k].join(','))
  return q
}

/** Lo que traiga el enlace. Lo que falte o no valga se queda como en el formulario vacío. */
function leer(plan: Plan): { datos: Datos; estilo: Estilo; completo: boolean } {
  const q = new URLSearchParams(window.location.search)
  const [desde, ida, vuelta, personas, presupuesto] = [q.get('desde'), q.get('ida'), q.get('vuelta'), Number(q.get('personas')), Number(q.get('presupuesto'))]
  const conocido = desde !== plan.aeropuerto.iata && salidas.some(([iata]) => iata === desde)
  const fechas = esFecha(ida) && esFecha(vuelta) && ida >= hoy() && vuelta > ida
  const varios = (k: string, validos: string[]) => (q.get(k) ?? '').split(',').filter((v) => validos.includes(v))
  const ids = plan.visitas?.map((v) => v.id) ?? plan.paradas.map((t) => t.parada)
  const estilo = q.get('estilo') as Estilo
  return {
    completo: conocido && fechas,
    estilo: estilo in nombres ? estilo : 'equilibrado',
    datos: {
      desde: conocido ? desde! : vacio.desde, ida: fechas ? ida : '', vuelta: fechas ? vuelta : '',
      personas: personas >= 1 && personas <= 8 ? Math.floor(personas) : 2,
      presupuesto: presupuesto > 0 ? String(Math.floor(presupuesto)) : '',
      gustos: varios('gustos', gustos.map(([id]) => id)) as Gusto[],
      sin: varios('sin', ids), con: varios('con', ids),
    },
  }
}

export function Planificador({ destino, color, plan, hoteles }: { destino: string; color: string; plan: Plan; hoteles: Hoteles }) {
  const [datos, setDatos] = useState<Datos>(vacio)
  const [minimo, setMinimo] = useState<string>()
  const [fallo, setFallo] = useState('')
  const [montado, setMontado] = useState(false)
  const [paso, setPaso] = useState(0)
  const [estilo, setEstilo] = useState<Estilo>('equilibrado')
  const [aviso, setAviso] = useState('')
  const [calcula, setCalcula] = useState(0)
  const [vistos, setVistos] = useState<PrecioVuelo[]>([])
  const [busqueda, setBusqueda] = useState<'no' | 'en marcha' | 'con precios' | 'sin precios'>('no')
  const [gesto, setGesto] = useState<{ nombre: GestoNube; vez: number }>({ nombre: 'saluda', vez: 0 })
  const hacer = (nombre: GestoNube) => setGesto((g) => ({ nombre, vez: g.vez + 1 }))
  const caja = useRef<HTMLDivElement>(null)
  const voz = useRef<HTMLParagraphElement>(null)

  // Las fechas de hoy y las del enlace compartido solo se saben en el navegador.
  useEffect(() => {
    setMinimo(hoy())
    const compartido = leer(plan)
    setDatos(compartido.datos)
    setEstilo(compartido.estilo)
    setMontado(compartido.completo && Boolean(planear(plan, encargar(compartido.datos))?.viajes.length))
  }, [plan])

  // Si no hay precios (sin clave, sin datos o sin red) quedan los buscadores, que no dependen de esto.
  const { desde, ida, vuelta } = datos
  useEffect(() => {
    setVistos([])
    setBusqueda('no')
    // Los precios son de ida y vuelta al mismo aeropuerto: si se vuelve desde otro, no sirven.
    if (!montado || plan.vuelve) return
    setBusqueda('en marcha')
    const corte = new AbortController()
    fetch(`/api/vuelos?${new URLSearchParams({ desde, hasta: plan.aeropuerto.iata, ida, vuelta })}`, { signal: corte.signal })
      .then((r) => (r.ok ? r.json() : {}))
      .then(({ vistos }: { vistos?: PrecioVuelo[] }) => {
        if (!Array.isArray(vistos)) return setBusqueda('no')
        setVistos(vistos)
        setBusqueda(vistos.length ? 'con precios' : 'sin precios')
      })
      .catch(() => { if (!corte.signal.aborted) setBusqueda('no') })
    return () => corte.abort()
  }, [montado, desde, ida, vuelta, plan])

  // Al montar el viaje, la luz del borde da una vuelta larga.
  useEffect(() => {
    if (!calcula) return
    const reloj = setTimeout(() => setCalcula(0), 1600)
    return () => clearTimeout(reloj)
  }, [calcula])

  const propuesta = useMemo(() => (montado ? planear(plan, encargar(datos)) : null), [montado, datos, plan])
  const viaje = propuesta?.viajes.find((v) => v.estilo === estilo) ?? propuesta?.viajes[0]
  const cambiar = (nuevo: Partial<Datos>) => { setDatos((d) => ({ ...d, ...nuevo })); setFallo('') }

  // Cada pantalla empieza por arriba, y el lector de pantalla la anuncia.
  const subir = () => requestAnimationFrame(() => {
    voz.current?.focus({ preventScroll: true })
    const arriba = caja.current?.getBoundingClientRect().top ?? 0
    if (arriba < 0 || arriba > window.innerHeight / 2) window.scrollBy({ top: arriba - 90, behavior: 'instant' })
  })
  const ir = (n: number) => { setPaso(n); setAviso(''); hacer(n === 1 && busqueda === 'con precios' ? 'encontrado' : 'siguiente'); subir() }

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
    // Fechas nuevas, ruta nueva: lo que se quitó o se metió era para el viaje de antes.
    setDatos((d) => ({ ...d, sin: [], con: [] }))
    setMontado(true)
    setCalcula(Date.now())
    ir(0)
  }

  // Quitar o meter una parada vuelve a buscar la mejor ruta con esa condición.
  const probar = (sin: string[], con: string[]) => {
    if (planear(plan, encargar({ ...datos, sin, con }))?.viajes.length) { cambiar({ sin, con }); setCalcula(Date.now()); setAviso(plan.visitas ? 'Días recalculados.' : 'Ruta recalculada.') }
    else setAviso('Con ese cambio no sale ninguna ruta buena. Prueba con otra parada.')
  }
  const quitar = (id: string) => probar([...datos.sin, id], datos.con.filter((x) => x !== id))
  const meter = (id: string) => probar(datos.sin.filter((x) => x !== id), [...datos.con.filter((x) => x !== id), id])

  const compartir = async () => {
    const q = escribir(datos, viaje!.estilo)
    const url = `${window.location.origin}${window.location.pathname}?${q}#planificador`
    try {
      hacer('aplaude')
      if (navigator.share) await navigator.share({ title: `Nuestro viaje a ${destino}`, url })
      else { await navigator.clipboard.writeText(url); setAviso('Enlace copiado.') }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setAviso('No se ha podido copiar. Prueba otra vez.')
    }
  }

  if (!propuesta || !viaje) {
    return (
      <div className="plan" ref={caja}>
        <Presenta destino={destino} mascota={<Nube destino={destino} color={color} estado="fechas" gesto={gesto} />} voz={voz}>¿Qué días tienes? Dímelo y te monto el viaje entero.</Presenta>
        <form className="plan-hoja" onSubmit={montar} noValidate>
          <label className="plan-casilla">
            <span>Salgo de</span>
            <strong aria-hidden="true">{salidas.find(([iata]) => iata === datos.desde)![1]} <small>{datos.desde}</small><ChevronDown /></strong>
            <select value={datos.desde} onChange={(e) => cambiar({ desde: e.target.value })}>
              {salidas.filter(([iata]) => iata !== plan.aeropuerto.iata).map(([iata, nombre]) => <option value={iata} key={iata}>{nombre}</option>)}
            </select>
          </label>
          <div className="plan-fechas">
            <Fecha nombre="Ida" valor={datos.ida} minimo={minimo} alElegir={(ida) => { cambiar({ ida }); hacer('fechaelegida') }} />
            <Fecha nombre="Vuelta" valor={datos.vuelta} minimo={esFecha(datos.ida) ? sumar(datos.ida, 1) : minimo} alElegir={(vuelta) => { cambiar({ vuelta }); hacer('fechaelegida') }} />
          </div>
          <div className="plan-casilla plan-cuantos" role="group" aria-label="Cuántos vais">
            <span>Viajeros</span>
            <div>
              <button type="button" aria-label="Quitar una persona" disabled={datos.personas <= 1} onClick={() => cambiar({ personas: datos.personas - 1 })}>−</button>
              <output aria-live="polite">{datos.personas}</output>
              <button type="button" aria-label="Añadir una persona" disabled={datos.personas >= 8} onClick={() => cambiar({ personas: datos.personas + 1 })}>+</button>
            </div>
          </div>
          <details className="plan-afinar">
            <summary>Afinar, si quieres <ChevronDown aria-hidden="true" /></summary>
            <div className="plan-casilla" role="group" aria-label="Qué os gusta más">
              <span>Nos tira más</span>
              <div className="plan-gustos">
                {gustos.filter(([id]) => [...plan.paradas, ...(plan.visitas ?? [])].some((t) => t.gustos[id])).map(([id, nombre]) => (
                  <button type="button" key={id} aria-pressed={datos.gustos.includes(id)} onClick={() => cambiar({ gustos: datos.gustos.includes(id) ? datos.gustos.filter((g) => g !== id) : [...datos.gustos, id] })}>{nombre}</button>
                ))}
              </div>
            </div>
            <label className="plan-casilla plan-tope">
              <span>Como mucho, entre todos y sin vuelos (€)</span>
              <input type="text" inputMode="numeric" maxLength={6} placeholder="Sin tope" value={datos.presupuesto} onChange={(e) => cambiar({ presupuesto: e.target.value.replace(/\D/g, '') })} />
            </label>
          </details>
          <p className="plan-fallo" id="plan-fallo" role="alert">{fallo}</p>
          <button className="plan-boton" data-analytics-event="planner_build" data-analytics-label={destino}>Montar mi viaje <ArrowRight aria-hidden="true" /></button>
        </form>
      </div>
    )
  }

  const origen = salidas.find(([iata]) => iata === datos.desde)![1]
  const vuelos = enlacesVuelos({ ...datos, hasta: plan.aeropuerto.iata, vuelve: plan.vuelve?.iata })
  const { fechas, dias, aeropuerto } = elegirVuelos(vistos, datos, (v) => Boolean(planear(plan, encargar({ ...datos, ida: v.ida, vuelta: v.vuelta }))?.viajes.length))
  const otros = [dias, aeropuerto].filter((v) => v !== undefined)
  const ciudad = plan.visitas !== undefined
  const hayVuelo = Boolean(fechas || otros.length)
  const pose: EstadoNube = (['reposo', busqueda === 'en marcha' ? 'buscando' : busqueda === 'no' || hayVuelo ? 'reposo' : 'sinresultados', 'ruta', 'hoteles', 'salir'] as const)[paso]
  const titulo = (i: number) => (ciudad && i === 2 ? 'Días' : pasos[i])
  const frases = [
    propuesta.corto
      ? `Con ${euros(Number(datos.presupuesto))} no llego. Esto es lo mínimo que me sale.`
      : ciudad ? <>Hay {propuesta.comparadas > 1e6 ? 'más de un millón de' : <Cifra n={propuesta.comparadas} />} maneras de repartir {propuesta.noches === 1 ? 'tu noche' : `tus ${propuesta.noches} noches`}. Me quedo con {propuesta.viajes.length === 1 ? 'esta' : 'estas'}.</> : propuesta.comparadas > 1 ? <>He comparado <Cifra n={propuesta.comparadas} /> rutas para tus {propuesta.noches} noches. Me quedo con {propuesta.viajes.length === 1 ? 'esta' : 'estas'}.</> : `Con ${propuesta.noches} noches solo sale una ruta. Es esta.`,
    busqueda === 'en marcha' ? 'Estoy mirando a cuánto han visto otros viajeros este vuelo.'
      : fechas || otros.length ? 'He encontrado esto para tus fechas o cerca. Compruébalo antes de comprar.'
      : busqueda === 'no' ? 'Ahora, el avión. Te lo dejo buscado y ordenado por precio.' : 'Nadie ha buscado hace poco un vuelo que te sirva. Míralo aquí, ya va con tus fechas.',
    ciudad ? 'Tus días, mirando qué abre y qué queda cerca. Quita lo que no te guste y los rehago.' : 'Este es el orden que mejor te cuadra. Quita lo que no te guste y rehago la ruta.',
    ciudad ? 'Tu cama, con las noches ya puestas.' : 'Una cama en cada parada, con tus noches ya puestas.',
    'Y esto, antes de cerrar la maleta.',
  ]

  return (
    <div className="plan" ref={caja} data-piensa={calcula > 0 || (paso === 1 && busqueda === 'en marcha') || undefined}>
      <Presenta destino={destino} mascota={<Nube destino={destino} color={color} estado={pose} gesto={gesto} />} voz={voz}>{frases[paso]}</Presenta>
      <div className="plan-hoja">
        <p className="plan-resumen">
          <span>{corta(datos.ida)} – {corta(datos.vuelta)} · {cuantas(datos.personas, 'persona', 'personas')}</span>
          <button type="button" onClick={() => { setMontado(false); subir() }}>Cambiar</button>
        </p>
        <nav className="plan-pasos" aria-label="Partes del viaje">
          {pasos.map((nombre, i) => <button type="button" key={nombre} aria-current={paso === i ? 'step' : undefined} onClick={() => ir(i)}>{titulo(i)}</button>)}
        </nav>

        {paso === 0 && (
          <div className="plan-cara">
            <div className="plan-opciones" role="group" aria-label="Elige una opción">
              {propuesta.viajes.map((v) => (
                <button type="button" key={v.estilo} aria-pressed={v.estilo === viaje.estilo} onClick={() => setEstilo(v.estilo)}>
                  <span><strong>{nombres[v.estilo]}</strong><b>{v.estancias.some((e) => e.cama === 'especial') ? 'desde' : 'unos'} {redondo(v.gastos.total)}</b></span>
                  <small>{v.porque}</small>
                </button>
              ))}
            </div>
            <p className="plan-nota">{datos.personas === 1 ? 'Para ti' : `Para los ${datos.personas}`}, con camas, comidas, traslados y entradas. Sin vuelos y orientativo.</p>
          </div>
        )}

        {paso === 1 && (
          <div className="plan-cara">
            <h3>{origen} – {plan.aeropuerto.nombre}</h3>
            {plan.vuelve && <p>Y a la vuelta, desde {plan.vuelve.nombre}: así no deshaces el camino.</p>}
            <p>{mayuscula(conDia(datos.ida))} – {conDia(datos.vuelta)}.{plan.aterriza > 0 && ' Cuento con que llegas al día siguiente de salir.'}</p>
            {fechas && (
              <p className="plan-precio">
                <span>Visto desde</span> <strong>{euros(fechas.precio)}</strong>
                <small>{escalas(fechas)}, ida y vuelta, por persona. <a href={fechas.enlace} target="_blank" rel="noreferrer">Ver en Aviasales</a></small>
              </p>
            )}
            {otros.map((v) => (
              <p className="plan-precio plan-precio-otras" key={v.desde + v.ida + v.vuelta}>
                <span>{v.desde !== datos.desde && `Desde ${salidas.find(([iata]) => iata === v.desde)?.[1]}, `}{v.ida === datos.ida && v.vuelta === datos.vuelta ? 'En tus fechas' : `Del ${corta(v.ida)} al ${corta(v.vuelta)}`}</span> <strong>{euros(v.precio)}</strong>
                <small>{escalas(v)}, por persona{fechas && `, ${euros(fechas.precio - v.precio)} menos`}</small>
                <button type="button" onClick={() => { cambiar({ desde: v.desde, ida: v.ida, vuelta: v.vuelta }); hacer(fechas ? 'chollo' : 'encontrado') }}>Cambiar mi viaje a este</button>
              </p>
            ))}
            {(fechas || otros.length > 0) && <p className="plan-nota">Precios que encontraron otros viajeros en los últimos días. Pueden haber cambiado.</p>}
            {vuelos.sueltos?.map((url, i) => (
              <a className="plan-enlace" key={url} href={url} target="_blank" rel="noreferrer" data-analytics-event="planner_flights" data-analytics-label={i ? 'vuelta' : 'ida'}>
                <span><strong>{i ? `Vuelta desde ${plan.vuelve!.nombre}` : `Ida a ${plan.aeropuerto.nombre}`}</strong><small>{mayuscula(conDia(i ? datos.vuelta : datos.ida))}, por precio, en Skyscanner</small></span><ArrowUpRight aria-hidden="true" />
              </a>
            ))}
            {!vuelos.sueltos && <a className="plan-enlace" href={vuelos.fechas} target="_blank" rel="noreferrer" data-analytics-event="planner_flights" data-analytics-label="fechas">
              <span><strong>Los más baratos en tus fechas</strong><small>Precio de ahora mismo, en Skyscanner</small></span><ArrowUpRight aria-hidden="true" />
            </a>}
            {plan.sinAvion && (
              <a className="plan-enlace plan-enlace-otro" href={plan.sinAvion.url} target="_blank" rel="noreferrer" data-analytics-event="planner_flights" data-analytics-label="tren">
                <span><strong>{plan.sinAvion.titulo}</strong><small>{plan.sinAvion.texto}</small></span><ArrowUpRight aria-hidden="true" />
              </a>
            )}
            {!vuelos.sueltos && <a className="plan-enlace" href={vuelos.mes} target="_blank" rel="noreferrer" data-analytics-event="planner_flights" data-analytics-label="mes">
              <span><strong>¿Puedes mover un día?</strong><small>Mira qué días de {enMes(datos.ida)} salen más baratos</small></span><ArrowUpRight aria-hidden="true" />
            </a>}
          </div>
        )}

        {paso === 2 && (
          <div className="plan-cara">
            {propuesta.avisos.map((a) => <p className="plan-aviso" key={a}>{a}</p>)}
            {ciudad && (
              <ol className="plan-dias plan-dias-ciudad">
                {viaje.jornadas.map((j) => (
                  <li key={j.fecha}>
                    <time dateTime={j.fecha}>{conDia(j.fecha)}</time>
                    <div>
                      {j.traslado && j.fecha !== datos.vuelta && <small>{j.traslado}</small>}
                      {j.mitades?.map((m) => <p key={m.plan}><b>{m.cuando}</b> {m.plan}</p>)}
                      {j.traslado && j.fecha === datos.vuelta && <small>{j.traslado}</small>}
                    </div>
                  </li>
                ))}
              </ol>
            )}
            {ciudad && viaje.visitas!.length > 1 && (
              <details className="plan-parada">
                <summary><span><strong>Quitar algo</strong><small>Y pongo otra cosa en su lugar</small></span><ChevronDown aria-hidden="true" /></summary>
                <div className="plan-gustos plan-cambios">{viaje.visitas!.map((v) => <button type="button" key={v.id} onClick={() => quitar(v.id)} aria-label={`Quitar ${v.nombre}`}>{v.nombre} <X aria-hidden="true" /></button>)}</div>
              </details>
            )}
            {!ciudad && viaje.estancias.map(({ tramo, entra, sale, noches }, i) => (
              <details className="plan-parada" key={tramo.parada} open={i === 0}>
                <summary><span><strong>{tramo.nombre}</strong><small>{corta(entra)} – {corta(sale)} · {cuantas(noches, 'noche', 'noches')}</small></span><ChevronDown aria-hidden="true" /></summary>
                <ol className="plan-dias">
                  {viaje.jornadas.filter((j) => j.parada === tramo.parada).map((j) => (
                    <li key={j.fecha}>
                      <time dateTime={j.fecha}>{conDia(j.fecha)}</time>
                      <div>{j.traslado && <small>{j.traslado}</small>}<p>{j.plan}</p></div>
                    </li>
                  ))}
                </ol>
                {viaje.estancias.length > 1 && !tramo.fija && <button type="button" className="plan-quitar" onClick={() => quitar(tramo.parada)}>Quitar {tramo.nombre}</button>}
              </details>
            ))}
            {!ciudad && <p className="plan-nota">{mayuscula(conDia(datos.vuelta))}, de vuelta. {viaje.jornadas.at(-1)!.traslado}</p>}
            {viaje.fuera.length > 0 && (
              <details className="plan-parada">
                <summary><span><strong>Lo que se queda fuera</strong><small>{viaje.fuera.map((f) => f.nombre).join(', ')}</small></span><ChevronDown aria-hidden="true" /></summary>
                <ul className="plan-fuera">
                  {viaje.fuera.map((f) => (
                    <li key={f.parada}><strong>{f.nombre}</strong>{f.porque && <p>{f.porque}</p>}{f.cabe && <button type="button" className="plan-quitar" onClick={() => meter(f.parada)}>Meter {f.nombre}</button>}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}

        {paso === 3 && (
          <div className="plan-cara">
            <ul className="plan-camas">
              {viaje.estancias.map(({ tramo, entra, sale, noches, cama }) => {
                const { hotel, precio, busca } = tramo.camas[cama]
                return (
                  <li key={entra}>
                    <small>{tramo.nombre} · {cuantas(noches, 'noche', 'noches')}, del {corta(entra)} al {corta(sale)}</small>
                    <strong>{hotel ?? `Una habitación en ${tramo.nombre}`}</strong>
                    <p>{hotel && hoteles[tramo.parada]?.[hotel]} {camas[cama]}, {cama === 'especial' ? 'desde' : 'sobre'} {euros(precio)} la noche.</p>
                    <a href={enlaceBooking({ hotel, zona: busca ?? tramo.zona, entra, sale, personas: datos.personas })} target="_blank" rel="noreferrer" aria-label={`Ver ${hotel ?? tramo.nombre} en Booking con tus fechas`} data-analytics-event="planner_hotel" data-analytics-label={tramo.parada}>Ver precio en Booking <ArrowUpRight aria-hidden="true" /></a>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {paso === 4 && (
          <div className="plan-cara">
            <h3>Cuánto llevar, más o menos</h3>
            <dl className="plan-cuentas">
              {([['Dormir', viaje.gastos.dormir], ['Comer', viaje.gastos.comer], ['Moverse', viaje.gastos.moverse], ['Entradas y excursiones', viaje.gastos.entradas], ['En total', viaje.gastos.total]] as const).map(([que, cuanto]) => (
                <div key={que}><dt>{que}</dt><dd>{redondo(cuanto)}</dd></div>
              ))}
            </dl>
            <p className="plan-nota">{datos.personas === 1 ? 'Para ti' : `Para los ${datos.personas}`} y sin los vuelos. Son cuentas nuestras con precios medios: el de verdad lo ves al reservar.</p>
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
          ? <button type="button" className="plan-boton" onClick={() => ir(paso + 1)}>Seguir: {titulo(paso + 1)} <ArrowRight aria-hidden="true" /></button>
          : <button type="button" className="plan-boton" onClick={compartir}>Compartir el viaje <Share2 aria-hidden="true" /></button>}
        <p className="plan-nota" role="status">{aviso}</p>
      </div>
    </div>
  )
}

const escalas = (v: PrecioVuelo) => (v.escalas ? cuantas(v.escalas, 'escala', 'escalas') : 'Directo')

/** La pantalla del módulo: la nube proyectada y lo que va diciendo. */
function Presenta({ destino, mascota, voz, children }: { destino: string; mascota: ReactNode; voz: React.RefObject<HTMLParagraphElement | null>; children: ReactNode }) {
  return (
    <div className="plan-pantalla">
      <div className="plan-fija">
        <h2>Planifica tu viaje a {destino}</h2>
        <div className="plan-mascota" aria-hidden="true">{mascota}</div>
        <p className="plan-voz" ref={voz} tabIndex={-1}>{children}</p>
      </div>
    </div>
  )
}

/** La fecha la escribimos nosotros: cada navegador coloca la suya a su manera, y en el iPhone se salía de la casilla. */
function Fecha({ nombre, valor, minimo, alElegir }: { nombre: string; valor: string; minimo?: string; alElegir: (fecha: string) => void }) {
  const hay = esFecha(valor)
  return (
    <label className="plan-casilla">
      <span>{nombre}{hay && `, ${dia(valor)}`}</span>
      <strong className={hay ? undefined : 'plan-vacia'} aria-hidden="true">{hay ? corta(valor) : 'Elegir'}<CalendarDays /></strong>
      <input
        className="plan-encima" type="date" aria-label={nombre} aria-describedby="plan-fallo" value={valor} min={minimo}
        onChange={(e) => alElegir(e.target.value)}
        onClick={(e) => {
          // Con ratón, el calendario solo se abre desde su icono, que aquí no se ve.
          if (window.matchMedia('(pointer: fine)').matches) try { e.currentTarget.showPicker() } catch { /* ya está abierto o no se puede */ }
        }}
      />
    </label>
  )
}

/** Un número que sube hasta su valor. El lector de pantalla oye solo el final. */
function Cifra({ n }: { n: number }) {
  const cifra = useRef<HTMLSpanElement>(null)
  const texto = n.toLocaleString('es-ES')
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cuadro = 0
    const empieza = performance.now()
    const sube = (ahora: number) => {
      const t = Math.min(1, (ahora - empieza) / 900)
      if (cifra.current) cifra.current.textContent = Math.round(n * (1 - (1 - t) ** 3)).toLocaleString('es-ES')
      if (t < 1) cuadro = requestAnimationFrame(sube)
    }
    cuadro = requestAnimationFrame(sube)
    return () => { cancelAnimationFrame(cuadro); if (cifra.current) cifra.current.textContent = n.toLocaleString('es-ES') }
  }, [n])
  return <><span className="plan-oculto">{texto}</span><span className="plan-cifra" aria-hidden="true" ref={cifra}>{texto}</span></>
}
