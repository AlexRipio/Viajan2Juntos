'use client'

import { ArrowRight, BookOpen, Globe, Minus, Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { Dibujo } from '@/components/album/dibujos'
import type { GestoNube } from '@/components/mascota/nube-viva'
import { salidas } from '@/components/planificador/salidas'
import type { Mapa } from './datos'
import type { Gusto } from '@/src/data/planes/tipos'
import { sumar } from '@/src/lib/planear'
import { hoy, salidaInicial } from '@/src/lib/viaje/fechas'
import { HAY, medir, type Busca, type Hallazgo } from './explorar'
import { MapaVivo } from './mapa-vivo'
import { Nube } from './nube'

/* Los textos fijos, juntos, para cambiarlos sin tocar lo demás. */
const textos = {
  cintillo: 'Exploramos las guías por ti',
  titular: <>¿Qué viaje te pide <em>el cuerpo?</em></>,
  intro: (n: number) => `Di cuántos días tienes y qué te apetece. La nube abre nuestras ${n} guías, una por una, y te propone el viaje que mejor te encaja.`,
  saludo: 'Cuéntame qué buscas y miro en nuestras guías. O toca una y te enseño su ruta.',
  explorar: 'Explorar nuestras guías',
  otraVez: 'Explorar otra vez',
  montar: 'Montar este viaje',
  despues: 'Te llevas la ruta día a día, los vuelos buscados y una cama en cada parada.',
  despuesCiudad: 'Te llevas las visitas repartidas por días, los vuelos buscados y dónde dormir.',
}

const DIAS: [min: number, max: number] = [3, 21]
const TOPES: [tope: number, nombre: string][] = [[500, 'Hasta 500 €'], [1000, 'Hasta 1.000 €'], [2000, 'Hasta 2.000 €'], [Infinity, 'Me da igual']]
const GUSTOS: [Gusto, string][] = [['playa', 'Playa'], ['naturaleza', 'Naturaleza'], ['cultura', 'Cultura']]
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
/** Lo que tarda en mirar cada guía. */
const PASO = 380

const formato = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const valida = (fecha: string) => /^\d{4}-\d{2}-\d{2}$/.test(fecha) && !Number.isNaN(Date.parse(fecha))
const euros = (n: number) => `${n.toLocaleString('es-ES', { useGrouping: 'always' })} €`
const lista = (cosas: string[]) => (cosas.length < 2 ? cosas.join('') : `${cosas.slice(0, -1).join(', ')} ${/^h?[ií]/i.test(cosas.at(-1)!) ? 'e' : 'y'} ${cosas.at(-1)}`)
const minuscula = (t: string) => t[0].toLowerCase() + t.slice(1)
const enCalma = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** El segundo sábado de ese mes; si ya está encima, el del año que viene. */
function sabadoDe(mes: number) {
  const ano = Number(hoy().slice(0, 4))
  const de = (a: number) => { const d = new Date(Date.UTC(a, mes, 8)); return sumar(d.toISOString().slice(0, 10), (6 - d.getUTCDay() + 7) % 7) }
  return de(ano) < sumar(hoy(), 14) ? de(ano + 1) : de(ano)
}

function rutaDe(mapa: Mapa, dias: number, ida: string) {
  const noches = dias - 1 - mapa.aterriza
  const mitad = valida(ida) ? Number(sumar(ida, mapa.aterriza + Math.floor(noches / 2)).slice(5, 7)) - 1 : 1
  const i = dias - mapa.dias[0]
  // En una ciudad, el día de la semana cambia lo que está abierto.
  const fila = mapa.ciudad ? mitad * 7 + (valida(ida) ? new Date(ida).getUTCDay() : 6) : mitad
  return { ruta: mapa.rutas[mapa.cual[fila][i]], aviso: mapa.avisos[mitad] }
}
const caben = (m: Mapa, dias: number) => Math.min(m.dias[1], Math.max(m.dias[0], dias))

type Fase = 'pide' | 'explora' | 'sale'

export function Planifica({ mapas }: { mapas: Mapa[] }) {
  const [busca, setBusca] = useState<Busca>({ dias: 8, mes: 3, gustos: [], tope: Infinity })
  const [fase, setFase] = useState<Fase>('pide')
  /** Las guías ya medidas, de mejor a peor, y cuántas se han abierto ya. */
  const [hallados, setHallados] = useState<Hallazgo[]>([])
  const [vistas, setVistas] = useState(0)
  const [slug, setSlug] = useState('')
  const [desde, setDesde] = useState('MAD')
  const [ida, setIda] = useState('')
  const [minimo, setMinimo] = useState<string>()
  const [frase, setFrase] = useState('')
  const [gesto, setGesto] = useState<{ nombre: GestoNube; vez: number }>({ nombre: 'saluda', vez: 0 })
  const nube = useRef<{ mirar: (x?: number, y?: number) => void } | null>(null)
  const escena = useRef<HTMLDivElement>(null)
  const alListar = useCallback((viva: { mirar: (x?: number, y?: number) => void }) => { nube.current = viva }, [])
  const hacer = useCallback((nombre: GestoNube) => setGesto(({ vez }) => ({ nombre, vez: vez + 1 })), [])
  const seguir = useCallback((donde: { x: number; y: number } | null) => { nube.current?.mirar(donde?.x, donde?.y) }, [])

  // La fecha de hoy solo se sabe en el navegador: la página está hecha de antes.
  useEffect(() => {
    const mes = Number(salidaInicial().slice(5, 7)) - 1
    setMinimo(hoy())
    setIda(sabadoDe(mes))
    setBusca((b) => ({ ...b, mes }))
  }, [])

  const mapa = mapas.find((m) => m.slug === slug)
  const dias = mapa ? caben(mapa, busca.dias) : busca.dias
  const { ruta, aviso } = mapa ? rutaDe(mapa, dias, ida) : { ruta: undefined, aviso: undefined }

  const elegir = (m: Mapa, dice: string) => {
    setSlug(m.slug); setFrase(dice); setFase('sale')
    setBusca((b) => ({ ...b, dias: caben(m, b.dias) }))
  }

  /** Lo que dice la nube al acabar: por qué esa, o qué le falta si ninguna lo cumple todo. */
  const contarHallazgo = useCallback((h: Hallazgo, m: Mapa) => {
    const d = caben(m, busca.dias)
    const trae = busca.gustos.filter((g) => m.gustos[g][busca.mes] >= HAY)
    if (h.peros.length) return `Ninguna lo cumple todo. La que más se acerca es ${m.nombre}. El pero: ${h.peros[0].startsWith('Unos') ? `sale por ${minuscula(h.peros[0])} por persona` : minuscula(h.peros[0])}.`
    return `Me quedo con ${m.nombre}: ${d} días${trae.length ? ` con ${lista(trae)}` : ''}, y unos ${euros(h.precio)} por persona sin vuelos.`
  }, [busca])

  // Va abriendo las guías de una en una y, al acabar, enseña la que gana.
  useEffect(() => {
    if (fase !== 'explora') return
    if (vistas >= mapas.length) {
      const reloj = setTimeout(() => {
        const mejor = mapas.find((m) => m.slug === hallados[0].slug)!
        setSlug(mejor.slug); setFrase(contarHallazgo(hallados[0], mejor)); setFase('sale')
        setBusca((b) => ({ ...b, dias: caben(mejor, b.dias) }))
      }, 900)
      return () => clearTimeout(reloj)
    }
    const caja = escena.current?.querySelectorAll('.pv-guia')[vistas]?.getBoundingClientRect()
    if (caja) nube.current?.mirar(caja.left + caja.width / 2, caja.top + caja.height / 2)
    const reloj = setTimeout(() => setVistas((v) => v + 1), PASO)
    return () => clearTimeout(reloj)
  }, [fase, vistas, mapas, hallados, contarHallazgo])

  const explorar = () => {
    const orden = mapas.map((m) => medir(m, busca)).sort((a, b) => b.puntos - a.puntos)
    setHallados(orden); setSlug(''); setFrase('')
    setVistas(enCalma() ? mapas.length : 0)
    setFase('explora')
    // En el móvil las guías están más abajo que el botón.
    const caja = escena.current?.getBoundingClientRect()
    if (caja && (caja.top < 0 || caja.top > window.innerHeight * 0.35)) window.scrollBy({ top: caja.top - 84, behavior: enCalma() ? 'auto' : 'smooth' })
  }

  /** Cambiar lo que se busca deja sin valor lo encontrado: se vuelve a las guías. */
  const cambiar = (nuevo: Partial<Busca>) => {
    setBusca((b) => ({ ...b, ...nuevo }))
    if (nuevo.mes !== undefined) setIda(sabadoDe(nuevo.mes))
    if (fase !== 'pide') { setFase('pide'); setSlug(''); setFrase('') }
    hacer('fechaelegida')
  }

  /** Con el viaje delante, los días estiran o recogen su hilo mientras quepan. */
  const cambiarDias = (d: number) => {
    const nuevo = Math.min(DIAS[1], Math.max(DIAS[0], d))
    if (nuevo === busca.dias) return
    if (fase !== 'sale' || !mapa || !ruta || nuevo !== caben(mapa, nuevo)) return cambiar({ dias: nuevo })
    setBusca((b) => ({ ...b, dias: nuevo }))
    const luego = rutaDe(mapa, nuevo, ida).ruta
    if (luego === ruta) return
    const nombre = (id: string) => mapa.paradas[id].nombre
    const entra = luego.filter(([id]) => !ruta.some(([r]) => r === id)).map(([id]) => nombre(id))
    const sale = ruta.filter(([id]) => !luego.some(([r]) => r === id)).map(([id]) => nombre(id))
    const crece = luego.find(([id, n]) => n > (ruta.find(([r]) => r === id)?.[1] ?? n))
    if (entra.length) setFrase(`Con ${nuevo} días ya ${entra.length > 1 ? 'caben' : 'cabe'} ${lista(entra)}.`)
    else if (sale.length) setFrase(`Con ${nuevo} días, ${lista(sale)} se ${sale.length > 1 ? 'quedan' : 'queda'} para otra vez.`)
    else if (mapa.ciudad) setFrase(`Con ${nuevo} días, las mismas visitas repartidas de otra manera.`)
    else if (crece) setFrase(`Con ${nuevo} días, ${crece[1]} noches en ${nombre(crece[0])}.`)
    else setFrase(`Con ${nuevo} días, una noche menos y las mismas paradas.`)
  }

  const abierta = fase === 'explora' ? mapas[vistas] : undefined
  const dice = fase === 'explora' ? (abierta ? `Abro la de ${abierta.nombre}… (${vistas + 1} de ${mapas.length})` : 'Ya las tengo todas. Me quedo con…') : frase || textos.saludo
  const otras = hallados.filter((h) => h.slug !== slug && !h.peros.length).slice(0, 2)
  const origen = salidas.find(([iata]) => iata === desde)![1]
  const p = (busca.dias - DIAS[0]) / (DIAS[1] - DIAS[0])

  return (
    <div className="section-shell pv" data-fase={fase}>
      <div className="pv-titulo">
        <span className="eyebrow">{textos.cintillo}</span>
        <h2 id="planifica-titulo">{textos.titular}</h2>
        <p>{textos.intro(mapas.length)}</p>
      </div>

      <form className="pv-mandos" onSubmit={(e) => { e.preventDefault(); explorar() }}>
        <div className="pv-dias">
          <label htmlFor="pv-dias">Tengo <output htmlFor="pv-dias" key={busca.dias}>{busca.dias}</output> días en</label>{' '}
          <Hueco texto={MESES[busca.mes]}>
            <select aria-label="En qué mes" value={busca.mes} onChange={(e) => cambiar({ mes: Number(e.target.value) })}>
              {MESES.map((nombre, i) => <option value={i} key={nombre}>{nombre}</option>)}
            </select>
          </Hueco>
        </div>
        <div className="pv-regla">
          <button type="button" className="redondo" aria-label="Un día menos" disabled={busca.dias <= DIAS[0]} onClick={() => cambiarDias(busca.dias - 1)}><Minus /></button>
          <input id="pv-dias" type="range" min={DIAS[0]} max={DIAS[1]} value={busca.dias} onChange={(e) => cambiarDias(Number(e.target.value))} style={{ '--p': p } as CSSProperties} />
          <button type="button" className="redondo" aria-label="Un día más" disabled={busca.dias >= DIAS[1]} onClick={() => cambiarDias(busca.dias + 1)}><Plus /></button>
        </div>
        <fieldset className="pv-fichas">
          <legend>Me apetece</legend>
          {GUSTOS.map(([g, nombre]) => (
            <label key={g}><input type="checkbox" checked={busca.gustos.includes(g)} onChange={(e) => cambiar({ gustos: e.target.checked ? [...busca.gustos, g] : busca.gustos.filter((x) => x !== g) })} /><span>{nombre}</span></label>
          ))}
        </fieldset>
        <fieldset className="pv-fichas">
          <legend>Quiero gastar <small>por persona, sin vuelos</small></legend>
          {TOPES.map(([tope, nombre]) => (
            <label key={nombre}><input type="radio" name="pv-tope" checked={busca.tope === tope} onChange={() => cambiar({ tope })} /><span>{nombre}</span></label>
          ))}
        </fieldset>
        <button className={fase === 'sale' ? 'button button-crema' : 'button'} disabled={fase === 'explora'} data-analytics-event="planner_home_explore">
          <BookOpen aria-hidden="true" /> {fase === 'sale' ? textos.otraVez : textos.explorar}
        </button>
      </form>

      <div className="pv-escena" ref={escena}>
        <div className="pv-nube">
          <div><Nube slug={slug} nombre={mapa?.nombre ?? ''} dias={dias} busca={fase === 'explora'} gesto={gesto} alListar={alListar} /></div>
          <p aria-live={fase === 'explora' ? 'off' : 'polite'}><span key={frase || fase}>{dice}</span></p>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {mapa && ruta ? (
            <motion.div className="pv-tablero" key={mapa.slug} initial={{ opacity: 0, scale: 0.94, rotate: 1.5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.14 } }} transition={{ type: 'spring', duration: 0.5, bounce: 0.25 }}>
              <MapaVivo mapa={mapa} ruta={ruta} alVolar={seguir} />
            </motion.div>
          ) : (
            <motion.ul className="pv-guias" key="guias" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.14 } }}>
              {mapas.map((m, i) => {
                const h = fase === 'explora' && i < vistas ? hallados.find((x) => x.slug === m.slug) : undefined
                return (
                  <li key={m.slug}>
                    <button type="button" className="pv-guia" disabled={fase === 'explora'} data-mira={m === abierta || undefined} data-visto={h && (h.peros.length ? 'no' : 'si')} onClick={() => elegir(m, m.ciudad ? `${m.nombre}, ${caben(m, busca.dias)} días. Cada color es un día.` : `${m.nombre}, ${caben(m, busca.dias)} días. Esta sería la ruta.`)}>
                      <Dibujo slug={m.slug} sizes="120px" />
                      <strong>{m.nombre}</strong>
                      {h && <small>{h.peros[0] ?? 'Encaja'}</small>}
                    </button>
                  </li>
                )
              })}
              <li><a className="pv-guia pv-mundo" href="/planifica"><Globe aria-hidden="true" /><strong>Otro destino</strong><small>Vale cualquiera</small></a></li>
            </motion.ul>
          )}
        </AnimatePresence>

        {mapa && fase === 'sale' && (
          <form className="pv-sale" action="/planifica" method="get" onSubmit={() => hacer('aplaude')}>
            {aviso && <p className="pv-aviso">{aviso}</p>}
            <p className="pv-frase">
              Salgo de{' '}
              <Hueco texto={origen}>
                <select name="desde" aria-label="Desde dónde sales" value={desde} onChange={(e) => setDesde(e.target.value)}>
                  {salidas.map(([iata, nombre]) => <option value={iata} key={iata}>{nombre}</option>)}
                </select>
              </Hueco>{' '}
              el{' '}
              <Hueco texto={valida(ida) ? formato.format(new Date(ida)) : 'día que quieras'}>
                <CampoFecha name="ida" aria-label="Qué día sales" required value={ida} min={minimo} onChange={(e) => setIda(e.target.value)} />
              </Hueco>.
            </p>
            <input type="hidden" name="a" value={mapa.slug} />
            <input type="hidden" name="dias" value={dias} />
            <input type="hidden" name="personas" value="2" />
            {busca.gustos.length > 0 && <input type="hidden" name="gustos" value={busca.gustos.join()} />}
            {Number.isFinite(busca.tope) && <input type="hidden" name="tope" value={busca.tope * 2} />}
            <button className="button" data-analytics-event="planner_home_start" data-analytics-label={mapa.nombre}>{textos.montar} <ArrowRight aria-hidden="true" /></button>
            <p className="pv-despues">{mapa.ciudad ? textos.despuesCiudad : textos.despues}</p>
            <div className="pv-otras">
              {otras.length > 0 && <span>{otras.length > 1 ? 'También encajan' : 'También encaja'}</span>}
              {otras.map((h) => {
                const m = mapas.find((x) => x.slug === h.slug)!
                return <button type="button" key={h.slug} onClick={() => elegir(m, contarHallazgo(h, m))}>{m.nombre}</button>
              })}
              <button type="button" onClick={() => { setFase('pide'); setSlug(''); setFrase('') }}>Ver todas las guías</button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

/** Una palabra de la frase que se puede cambiar: se ve el texto y encima, transparente, está el control del sistema. */
function Hueco({ texto, children }: { texto: string; children: ReactNode }) {
  return <span className="pv-hueco"><span aria-hidden="true">{texto}</span>{children}</span>
}

function CampoFecha(props: ComponentProps<'input'>) {
  return <input type="date" {...props} onClick={(e) => { try { e.currentTarget.showPicker() } catch { /* el navegador ya abre el suyo */ } }} />
}
