'use client'

import { ArrowLeft, ArrowRight, ArrowUpRight, Bed, MapPin, Plus, Share2, SlidersHorizontal, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { IATI_AFFILIATE_URL } from '@/src/lib/iati'
import { cuantas, elegirVuelos, enlaceBooking, enlacesVuelos, entre, type Estilo, type PrecioVuelo } from '@/src/lib/planear'
import { fotosDe } from '@/src/lib/viaje/fotos'
import type { Pedido } from '@/src/lib/viaje/tipos'
import type { Bloque, Cambios, Etapa, Foto, Vista } from '@/src/lib/viaje/vista'
import { Mapa } from './mapa'

const formato = (o: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', ...o }); return (fecha: string) => f.format(new Date(fecha)) }
const corta = formato({ day: 'numeric', month: 'short' }), larga = formato({ weekday: 'long', day: 'numeric', month: 'long' }), semana = formato({ weekday: 'short' }), numero = formato({ day: 'numeric' })
const euros = (n: number) => `${Math.round(n).toLocaleString('es-ES', { useGrouping: true })} €`
const partidas = [['dormir', 'Dormir'], ['comer', 'Comer'], ['moverse', 'Moverse'], ['entradas', 'Entradas']] as const
const enMapa = (b: Bloque, zona: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.nombre}, ${zona}`)}`

type Props = {
  vista: Vista
  pedido: Pedido
  origen: string
  cambios: Cambios
  ocupado: boolean
  retocar: (nuevo: Partial<Cambios>) => void
  volver: () => void
  alSenalar: (x?: number, y?: number) => void
}

/** El viaje ya montado: el mapa a un lado y, al otro, la ruta, los días y las cuentas. */
export function Viaje({ vista, pedido, origen, cambios, ocupado, retocar, volver, alSenalar }: Props) {
  const [dia, setDia] = useState<number | null>(null)
  const [marcado, setMarcado] = useState<string>()
  const [fotos, setFotos] = useState(new Map<number, Foto>())
  const [copiado, setCopiado] = useState(false)
  const barra = useRef<HTMLDivElement>(null)
  const actual = dia !== null && dia < vista.dias.length ? dia : null
  const jornada = actual === null ? undefined : vista.dias[actual]

  // Solo las fotos de lo que se está viendo.
  const pide = useMemo(() => (jornada ? jornada.bloques : vista.etapas).flatMap(({ qid, nombre }) => (qid ? [{ qid, nombre }] : [])), [jornada, vista])
  useEffect(() => {
    let fuera = false
    if (pide.length) fotosDe(pide).then((f) => { if (!fuera) setFotos(f) }).catch(() => {})
    return () => { fuera = true }
  }, [pide])

  const ir = (d: number | null, desdeAbajo = false) => {
    setDia(d); setMarcado(undefined); alSenalar()
    const boton = barra.current?.querySelector<HTMLElement>(`[data-dia="${d ?? 'ruta'}"]`)
    if (barra.current && boton) barra.current.scrollTo({ left: boton.offsetLeft - barra.current.clientWidth / 2 + boton.clientWidth / 2, behavior: 'smooth' })
    if (desdeAbajo && barra.current) window.scrollTo({ top: barra.current.getBoundingClientRect().top + window.scrollY - Number.parseFloat(getComputedStyle(barra.current).top || '0') })
  }
  const marcar = (id: string, x: number, y: number) => {
    const etapa = vista.etapas.findIndex((e) => e.id === id)
    if (actual === null && etapa >= 0) { ir(Math.max(0, vista.dias.findIndex((d) => d.etapa === etapa && (etapa === 0 || d.fecha > vista.etapas[etapa].entra || d.bloques.length > 0)))); return }
    setMarcado(id); alSenalar(x, y)
    document.getElementById(`vj-${id}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }
  const quitar = (id: string) => retocar({ sin: [...cambios.sin, id], con: cambios.con.filter((x) => x !== id) })
  const meter = (id: string) => retocar({ con: [...cambios.con, id], sin: cambios.sin.filter((x) => x !== id) })
  const compartir = async () => {
    const datos = { title: `${vista.titulo}, ${cuantas(pedido.dias, 'día', 'días')}`, url: window.location.href }
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) await navigator.share(datos)
      else { await navigator.clipboard.writeText(datos.url); setCopiado(true); setTimeout(() => setCopiado(false), 2500) }
    } catch { /* lo ha cerrado sin compartir */ }
  }
  const tocados = cambios.sin.length + cambios.con.length

  return (
    <div className="vj-viaje" aria-busy={ocupado}>
      <Mapa vista={vista} dia={actual} marcado={marcado} alMarcar={marcar} />
      <div className="vj-panel">
        <header className="vj-cabeza">
          <h1>{vista.titulo}, <span>{cuantas(pedido.dias, 'día', 'días')}</span></h1>
          <p>Del {corta(vista.ida)} al {corta(vista.vuelta)}, desde {origen}, {cuantas(pedido.personas, 'viajero', 'viajeros')}.</p>
          <div className="vj-acciones">
            <button type="button" onClick={volver}><SlidersHorizontal aria-hidden="true" />Cambiar</button>
            <button type="button" onClick={compartir}><Share2 aria-hidden="true" /><span aria-live="polite">{copiado ? 'Enlace copiado' : 'Compartir'}</span></button>
            {tocados > 0 && <button type="button" onClick={() => retocar({ sin: [], con: [] })}><X aria-hidden="true" />Deshacer cambios</button>}
          </div>
        </header>

        <nav className="vj-dias" ref={barra} aria-label="Días del viaje">
          <button type="button" data-dia="ruta" aria-pressed={actual === null} onClick={() => ir(null)}>La ruta</button>
          {vista.dias.map((d, i) => (
            <button type="button" data-dia={i} key={d.fecha} aria-pressed={actual === i} aria-label={larga(d.fecha)} onClick={() => ir(i)} data-cambia={i > 0 && vista.dias[i - 1].etapa !== d.etapa ? '' : undefined}>
              <small>{semana(d.fecha)}</small>{numero(d.fecha)}
            </button>
          ))}
        </nav>

        {!jornada && (
          <section className="vj-tramo" aria-label="La ruta">
            <p className="vj-sello">
              {vista.guia
                ? <>Sale de nuestra guía de {vista.titulo}, con sus sitios y sus trucos, no de una respuesta genérica. <Link href={`/viajes/${vista.guia}`}>Abrir la guía</Link></>
                : <>De aquí todavía no tenemos guía. La ruta está calculada con datos abiertos, y en cada cosa te decimos por qué está. <Link href="/creditos">De dónde salen</Link></>}
            </p>
            <ol className="vj-etapas">
              {vista.etapas.map((e, i) => (
                <EtapaRuta key={e.id} n={i + 1} etapa={e} foto={e.foto ?? fotos.get(e.qid!)} traslado={vista.dias.find((d) => d.etapa === i && d.traslado)?.traslado} personas={pedido.personas} quitar={quitar} ver={() => ir(vista.dias.findIndex((d) => d.etapa === i), true)} />
              ))}
            </ol>
            {vista.avisos.map((a) => <p className="vj-aviso" key={a}>{a}</p>)}
          </section>
        )}

        {jornada && (
          <section className="vj-tramo" key={jornada.fecha} aria-label={larga(jornada.fecha)}>
            <h2>{larga(jornada.fecha)} <small>{vista.etapas[jornada.etapa].nombre}</small></h2>
            {jornada.traslado && <p className="vj-traslado">{jornada.traslado} {jornada.enlace && <a href={jornada.enlace} target="_blank" rel="noreferrer">Ver el camino</a>}</p>}
            <ol className="vj-horas">
              {jornada.bloques.map((b) => {
                const orden = b.en ? jornada.bloques.filter((x) => x.en).indexOf(b) + 1 : 0
                const foto = b.qid ? fotos.get(b.qid) : undefined
                return (
                  <li key={b.id} id={`vj-${b.id}`} data-marcado={marcado === b.id ? '' : undefined} data-suelto={b.cuando ? undefined : ''}>
                    {b.cuando && <div className="vj-hora">{orden > 0 && <span aria-hidden="true">{orden}</span>}<time>{b.cuando}</time>{b.camino && <small>{b.camino}</small>}</div>}
                    <article>
                      {foto && <Retrato foto={foto} />}
                      <h3>{b.nombre}</h3>
                      {b.texto && b.texto !== b.nombre && <p>{b.texto}</p>}
                      {b.porque && <p className="vj-porque">{b.porque}</p>}
                      {(b.en || b.quitar) && (
                        <div className="vj-mini">
                          {b.en && <a href={enMapa(b, vista.etapas[jornada.etapa].nombre)} target="_blank" rel="noreferrer"><MapPin aria-hidden="true" />Maps</a>}
                          {foto?.wiki && <a href={foto.wiki} target="_blank" rel="noreferrer">Qué es</a>}
                          {b.quitar && <button type="button" onClick={() => quitar(b.id)} aria-label={`Quitar ${b.nombre}`}><X aria-hidden="true" />Quitar</button>}
                        </div>
                      )}
                    </article>
                  </li>
                )
              })}
            </ol>
            {jornada.nota && <p className="vj-nota">{jornada.nota}</p>}
            <div className="vj-pasa">
              <button type="button" onClick={() => ir(actual ? actual - 1 : null, true)}><ArrowLeft aria-hidden="true" />{actual ? 'Día anterior' : 'La ruta'}</button>
              {actual! < vista.dias.length - 1 && <button type="button" onClick={() => ir(actual! + 1, true)}>Día siguiente<ArrowRight aria-hidden="true" /></button>}
            </div>
          </section>
        )}

        <Cuentas vista={vista} pedido={pedido} elegir={(estilo) => retocar({ estilo })} />
        <Vuelos vista={vista} pedido={pedido} origen={origen} />

        {vista.fuera.length > 0 && (
          <section className="vj-parte">
            <h2>Se queda fuera</h2>
            <ul className="vj-fuera">
              {vista.fuera.map((f) => (
                <li key={f.id}>
                  <div><strong>{f.nombre}</strong><p>{f.porque}</p></div>
                  {f.cabe && <button type="button" onClick={() => meter(f.id)} aria-label={`Meter ${f.nombre}`}><Plus aria-hidden="true" />Meter</button>}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="vj-parte">
          <h2>Antes de ir</h2>
          <dl className="vj-papeles">
            {vista.papeles.map((p) => <div key={p.titulo}><dt>{p.titulo}</dt><dd>{p.texto} {p.enlace && <a href={p.enlace[1]} target="_blank" rel="noreferrer">{p.enlace[0]}</a>}</dd></div>)}
            <div><dt>Seguro</dt><dd>Compara qué cubre antes de contratar. <a href={IATI_AFFILIATE_URL} target="_blank" rel="sponsored noreferrer" data-analytics-event="planner_insurance">Mirar en IATI</a> (enlace de afiliado: si contratas desde ahí, nos llevamos una comisión).</dd></div>
          </dl>
        </section>
      </div>
    </div>
  )
}

function Retrato({ foto }: { foto: Foto }) {
  return (
    <figure className="vj-foto">
      <img src={foto.src} alt={foto.alt} loading="lazy" decoding="async" onError={(e) => { e.currentTarget.closest('figure')!.hidden = true }} />
      {foto.ficha && <figcaption><a href={foto.ficha} target="_blank" rel="noreferrer">Foto: {foto.autor}{foto.licencia && `, ${foto.licencia}`}</a></figcaption>}
    </figure>
  )
}

function EtapaRuta({ n, etapa, foto, traslado, personas, quitar, ver }: { n: number; etapa: Etapa; foto?: Foto; traslado?: string; personas: number; quitar: (id: string) => void; ver: () => void }) {
  const { cama, entra, sale } = etapa
  return (
    <li>
      {traslado && <p className="vj-traslado">{traslado}</p>}
      <article>
        {foto && <Retrato foto={foto} />}
        <h2><span aria-hidden="true">{n}</span>{etapa.nombre}</h2>
        <p>{cuantas(etapa.noches, 'noche', 'noches')}, del {corta(entra)} al {corta(sale)}.</p>
        <a className="vj-cama" href={enlaceBooking({ hotel: cama.hotel, zona: cama.zona, entra, sale, personas })} target="_blank" rel="noreferrer" data-analytics-event="planner_hotel" data-analytics-label={etapa.nombre}>
          <Bed aria-hidden="true" /><span><strong>{cama.hotel ?? `Dormir en ${etapa.nombre}`}</strong><small>Unos {euros(cama.precio)} la noche, la doble. Ver en Booking</small></span><ArrowUpRight aria-hidden="true" />
        </a>
        <div className="vj-mini">
          <button type="button" onClick={ver}>Ver los días<ArrowRight aria-hidden="true" /></button>
          {etapa.quitar && <button type="button" onClick={() => quitar(etapa.id)} aria-label={`Quitar ${etapa.nombre} de la ruta`}><X aria-hidden="true" />Quitar</button>}
        </div>
      </article>
    </li>
  )
}

function Cuentas({ vista: { opciones, opcion, corto, guia }, pedido, elegir }: { vista: Vista; pedido: Pedido; elegir: (e: Estilo) => void }) {
  const { gastos } = opcion
  return (
    <section className="vj-parte vj-cuentas">
      <h2>Cuánto cuesta</h2>
      <div className="vj-estilos" role="group" aria-label="Cómo quieres viajar">
        {opciones.map((o) => <button type="button" key={o.id} aria-pressed={o.id === opcion.id} onClick={() => elegir(o.id)}><span>{o.nombre}</span><strong>{euros(o.gastos.total)}</strong></button>)}
      </div>
      {corto && <p className="vj-aviso">Con {euros(Number(pedido.presupuesto))} no llega ni para la más barata. Prueba con menos días.</p>}
      <p>{opcion.porque}</p>
      <div className="vj-barra" aria-hidden="true">{partidas.map(([k]) => <i key={k} style={{ flexGrow: gastos[k] }} />)}</div>
      <dl className="vj-partidas">{partidas.map(([k, nombre]) => <div key={k}><dt>{nombre}</dt><dd>{euros(gastos[k])}</dd></div>)}</dl>
      <p className="vj-nota">{pedido.personas === 1 ? 'Para ti' : `Entre los ${pedido.personas}`} y sin vuelos. {guia ? 'Precios medios de nuestra guía, orientativos.' : 'Es una estimación nuestra según lo cara que es la vida allí (Banco Mundial), no precios reales.'}</p>
    </section>
  )
}

function Vuelos({ vista: { pista, vuelve, ida, vuelta, titulo }, pedido: { desde, personas }, origen }: { vista: Vista; pedido: Pedido; origen: string }) {
  const [vistos, setVistos] = useState<PrecioVuelo[]>([])
  const hasta = pista?.iata
  useEffect(() => {
    setVistos([])
    if (!hasta || vuelve || hasta === desde) return
    const corte = new AbortController()
    fetch(`/api/vuelos?${new URLSearchParams({ desde, hasta, ida, vuelta })}`, { signal: corte.signal }).then((r): Promise<{ vistos?: PrecioVuelo[] }> => r.json()).then((d) => setVistos(d.vistos ?? [])).catch(() => {})
    return () => corte.abort()
  }, [desde, hasta, vuelve, ida, vuelta])
  if (!pista || hasta === desde) return null
  const { fechas } = elegirVuelos(vistos, { desde, ida, vuelta }, (v) => entre(v.ida, v.vuelta) === entre(ida, vuelta))
  const v = enlacesVuelos({ desde, hasta: pista.iata, vuelve: vuelve?.iata, ida, vuelta, personas })
  const fila = (href: string, uno: string, dos: string, que: string) => (
    <a className="vj-vuelo" href={href} target="_blank" rel="noreferrer" data-analytics-event="planner_flights" data-analytics-label={que}><span><strong>{uno}</strong><small>{dos}</small></span><ArrowUpRight aria-hidden="true" /></a>
  )
  return (
    <section className="vj-parte">
      <h2>El vuelo</h2>
      {vuelve && <p>Llegas a {pista.nombre} y vuelves desde {vuelve.nombre}, para no deshacer el camino.</p>}
      {fechas && fila(fechas.enlace, `${euros(fechas.precio)} por persona`, `Visto hace poco en Aviasales, ida y vuelta. Puede haber cambiado.`, 'aviasales')}
      {v.sueltos
        ? <>{fila(v.sueltos[0], `${origen} a ${pista.nombre} (${pista.iata})`, `${corta(ida)}, en Skyscanner`, 'ida')}{fila(v.sueltos[1], `${vuelve!.nombre} (${vuelve!.iata}) a ${origen}`, `${corta(vuelta)}, en Skyscanner`, 'vuelta')}</>
        : <>{fila(v.fechas, `${origen} a ${pista.nombre} (${pista.iata})`, `Del ${corta(ida)} al ${corta(vuelta)}, el más barato primero en Skyscanner`, 'fechas')}{fila(v.mes, '¿Puedes mover un día?', `Mira qué fechas salen mejor para ir a ${titulo}`, 'mes')}</>}
    </section>
  )
}
