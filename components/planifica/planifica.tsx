'use client'

import { ArrowRight, Minus, Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { Dibujo } from '@/components/album/dibujos'
import type { GestoNube } from '@/components/mascota/nube-viva'
import { salidas } from '@/components/planificador/salidas'
import type { Mapa } from './datos'
import { MapaVivo } from './mapa-vivo'
import { Nube } from './nube'

/* Los textos fijos, juntos, para cambiarlos sin tocar lo demás. */
const textos = {
  cintillo: 'Las rutas de nuestras guías',
  titular: <>Estira los días y mira <em>hasta dónde llegas.</em></>,
  saludo: (rutas: number) => (rutas < 20 ? 'Esta es la ruta que mejor te encaja. Mueve los días y la cambio.' : `He comparado ${rutas.toLocaleString('es-ES', { useGrouping: 'always' })} rutas y me quedo con esta. Mueve los días y la cambio.`),
  boton: 'Montar mi viaje',
  despues: 'Te llevas la ruta día a día, los vuelos buscados y una cama en cada parada.',
  despuesCiudad: 'Te llevas las visitas repartidas por días, los vuelos buscados y dónde dormir.',
}

const DIAS_DE_INICIO = 14
const formato = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', timeZone: 'UTC' })
const iso = (d: Date) => d.toISOString().slice(0, 10)
const mas = (fecha: string, dias: number) => iso(new Date(Date.parse(fecha) + dias * 86_400_000))
const valida = (fecha: string) => /^\d{4}-\d{2}-\d{2}$/.test(fecha) && !Number.isNaN(Date.parse(fecha))
const hoy = () => { const d = new Date(); return iso(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))) }

const lista = (cosas: string[]) => (cosas.length < 2 ? cosas.join('') : `${cosas.slice(0, -1).join(', ')} ${/^h?[ií]/i.test(cosas.at(-1)!) ? 'e' : 'y'} ${cosas.at(-1)}`)

/** Un sábado de aquí a dos meses: algo sensato con lo que empezar. */
function salidaInicial() {
  const d = new Date(Date.parse(hoy()) + 60 * 86_400_000)
  return mas(iso(d), (6 - d.getUTCDay() + 7) % 7)
}

function rutaDe(mapa: Mapa, dias: number, ida: string) {
  const noches = dias - 1 - mapa.aterriza
  const mitad = valida(ida) ? Number(mas(ida, mapa.aterriza + Math.floor(noches / 2)).slice(5, 7)) - 1 : 1
  const i = dias - mapa.dias[0]
  // En una ciudad, el día de la semana cambia lo que está abierto.
  const fila = mapa.ciudad ? mitad * 7 + (valida(ida) ? new Date(ida).getUTCDay() : 6) : mitad
  return { ruta: mapa.rutas[mapa.cual[fila][i]], aviso: mapa.avisos[mitad], comparadas: mapa.comparadas[fila][i] }
}

/** En el móvil los destinos van en una tira: el elegido se queda a la vista. */
function centrar(ficha: HTMLElement) {
  const tira = ficha.parentElement!
  const [a, b] = [ficha.getBoundingClientRect(), tira.getBoundingClientRect()]
  const calma = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  tira.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior: calma ? 'auto' : 'smooth' })
}

export function Planifica({ mapas }: { mapas: Mapa[] }) {
  const [slug, setSlug] = useState(mapas[0].slug)
  const mapa = mapas.find((m) => m.slug === slug)!
  const [min, max] = mapa.dias
  const [pedidos, setDias] = useState(DIAS_DE_INICIO)
  const dias = Math.min(max, Math.max(min, pedidos))
  const [desde, setDesde] = useState('MAD')
  const [ida, setIda] = useState('')
  const [minimo, setMinimo] = useState<string>()
  const [frase, setFrase] = useState('')
  const [gesto, setGesto] = useState<{ nombre: GestoNube; vez: number }>({ nombre: 'saluda', vez: 0 })
  const nube = useRef<{ mirar: (x?: number, y?: number) => void } | null>(null)

  const alListar = useCallback((viva: { mirar: (x?: number, y?: number) => void }) => { nube.current = viva }, [])

  // La fecha de hoy solo se sabe en el navegador: la página está hecha de antes.
  useEffect(() => { setMinimo(hoy()); setIda(salidaInicial()) }, [])
  const hacer = useCallback((nombre: GestoNube) => setGesto(({ vez }) => ({ nombre, vez: vez + 1 })), [])

  const { ruta, aviso, comparadas } = rutaDe(mapa, dias, ida)

  /** La nube cuenta qué ha cambiado en la ruta. */
  const contar = (nuevos: { mapa?: Mapa; dias?: number; ida?: string }) => {
    const m = nuevos.mapa ?? mapa
    const d = Math.min(m.dias[1], Math.max(m.dias[0], nuevos.dias ?? dias))
    const luego = rutaDe(m, d, nuevos.ida ?? ida)
    if (m === mapa && luego.ruta === ruta && luego.aviso === aviso) return
    if (m !== mapa) { hacer('siguiente'); return setFrase(m.ciudad ? `${m.nombre}, ${d} días. Cada color es un día.` : `${m.nombre}, ${d} días. Esta sería la ruta.`) }
    if (nuevos.ida) { hacer('fechaelegida'); return setFrase(luego.aviso ?? `Saliendo el ${formato.format(new Date(nuevos.ida))}, con ${d} días te queda así.`) }
    const nombre = (id: string) => m.paradas[id].nombre
    const entra = luego.ruta.filter(([id]) => !ruta.some(([r]) => r === id)).map(([id]) => nombre(id))
    const sale = ruta.filter(([id]) => !luego.ruta.some(([r]) => r === id)).map(([id]) => nombre(id))
    const crece = luego.ruta.find(([id, n]) => n > (ruta.find(([r]) => r === id)?.[1] ?? n))
    if (entra.length) setFrase(`Con ${d} días ya ${entra.length > 1 ? 'caben' : 'cabe'} ${lista(entra)}.`)
    else if (sale.length) setFrase(`Con ${d} días, ${lista(sale)} se ${sale.length > 1 ? 'quedan' : 'queda'} para otra vez.`)
    else if (m.ciudad) setFrase(`Con ${d} días, las mismas visitas repartidas de otra manera.`)
    else if (crece) setFrase(`Con ${d} días, ${crece[1]} noches en ${nombre(crece[0])}.`)
    else setFrase(`Con ${d} días, una noche menos y las mismas paradas.`)
  }
  const cambiarDestino = (m: Mapa) => {
    // Si allí no caben tantos días, se empieza a medias para que quede hilo que estirar.
    const nuevo = dias >= m.dias[0] && dias <= m.dias[1] ? dias : Math.round((m.dias[0] + m.dias[1]) / 2)
    contar({ mapa: m, dias: nuevo })
    setDias(nuevo)
    setSlug(m.slug)
  }
  const cambiarDias = (d: number) => {
    const nuevo = Math.min(max, Math.max(min, d))
    if (nuevo === dias) return
    contar({ dias: nuevo })
    setDias(nuevo)
  }
  const seguir = useCallback((donde: { x: number; y: number } | null) => { nube.current?.mirar(donde?.x, donde?.y) }, [])
  const origen = salidas.find(([iata]) => iata === desde)![1]

  return (
    <div className="section-shell pv">
      <div className="pv-titulo">
        <span className="eyebrow">{textos.cintillo}</span>
        <h2 id="planifica-titulo">{textos.titular}</h2>
        {mapas.length > 1 && (
          <div className="pv-destinos" role="radiogroup" aria-label="Adónde vas">
            {mapas.map((m) => (
              <label key={m.slug}>
                <input type="radio" name="pv-destino" value={m.slug} checked={m.slug === slug} onChange={(e) => { cambiarDestino(m); centrar(e.currentTarget.parentElement!) }} />
                <Dibujo slug={m.slug} sizes="84px" />
                <span>{m.nombre}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="pv-nube">
        <div><Nube slug={mapa.slug} nombre={mapa.nombre} dias={dias} gesto={gesto} alListar={alListar} /></div>
        <p aria-live="polite"><span key={frase}>{frase || textos.saludo(comparadas)}</span></p>
      </div>

      <div className="pv-tablero">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={mapa.slug} initial={{ opacity: 0, scale: 0.94, rotate: 1.5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.14 } }} transition={{ type: 'spring', duration: 0.5, bounce: 0.25 }}>
            <MapaVivo mapa={mapa} ruta={ruta} alVolar={seguir} />
          </motion.div>
        </AnimatePresence>
      </div>

      <form className="pv-mandos" action="/planifica" method="get" onSubmit={() => hacer('aplaude')}>
        <label className="pv-dias" htmlFor="pv-dias">Tengo <output htmlFor="pv-dias" key={dias}>{dias}</output> días</label>
        <div className="pv-regla">
          <button type="button" className="redondo" aria-label="Un día menos" disabled={dias <= min} onClick={() => cambiarDias(dias - 1)}><Minus /></button>
          <input id="pv-dias" type="range" min={min} max={max} value={dias} onChange={(e) => cambiarDias(Number(e.target.value))} style={{ '--p': (dias - min) / (max - min) } as CSSProperties} />
          <button type="button" className="redondo" aria-label="Un día más" disabled={dias >= max} onClick={() => cambiarDias(dias + 1)}><Plus /></button>
        </div>

        <p className="pv-frase">
          Salgo de{' '}
          <Hueco texto={origen}>
            <select name="desde" aria-label="Desde dónde sales" value={desde} onChange={(e) => setDesde(e.target.value)}>
              {salidas.map(([iata, nombre]) => <option value={iata} key={iata}>{nombre}</option>)}
            </select>
          </Hueco>{' '}
          el{' '}
          <Hueco texto={valida(ida) ? formato.format(new Date(ida)) : 'día que quieras'}>
            <CampoFecha name="ida" aria-label="Qué día sales" required value={ida} min={minimo} onChange={(e) => { setIda(e.target.value); if (valida(e.target.value)) contar({ ida: e.target.value }) }} />
          </Hueco>{' '}
          hacia{' '}
          <strong>{mapa.nombre}</strong>.
        </p>
        <input type="hidden" name="a" value={mapa.slug} />
        <input type="hidden" name="dias" value={dias} />
        <input type="hidden" name="personas" value="2" />
        <button className="button" data-analytics-event="planner_home_start" data-analytics-label={mapa.nombre}>{textos.boton} <ArrowRight aria-hidden="true" /></button>
        <p className="pv-despues">{mapa.ciudad ? textos.despuesCiudad : textos.despues}</p>
      </form>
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
