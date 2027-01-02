'use client'

import { ArrowRight, BookOpen, CalendarDays, Camera, ChevronLeft, CircleHelp, CloudSun, Compass, FileText, Hand, Home, IdCard, Lightbulb, Map, MapPin, PiggyBank, Plane, Route, ShieldCheck, Sparkles, Ticket, Utensils, type LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { FotoViaje } from '@/components/album/foto-viaje'
import { queHay, recorrido } from '@/src/data/guias/movil/recorrido'
import type { Capitulo } from '@/src/data/guias/movil/tipos'
import { cuidarFotos } from './cuidar-fotos'

type Props = {
  destino: string
  capitulos: Capitulo[]
  /** Fichas que se abren en su propia pantalla dentro de un paso. */
  grupos: { parte: string; siguiente: string; lista: { id: string; nombre: string }[] }[]
}

const iconos: Record<string, LucideIcon> = {
  cuando: CloudSun, clima: CloudSun, esencial: Compass, preparar: IdCard, presupuesto: PiggyBank, cuentas: Plane, seguro: ShieldCheck,
  rutas: CalendarDays, ruta: CalendarDays, itinerarios: CalendarDays, diario: BookOpen, paradas: MapPin, mapa: Map, 'mapa-ruta': Map, historia: Compass, empezar: Compass,
  moverse: Route, vuelta: Plane, trucos: Lightbulb, historias: BookOpen, experiencia: Hand, 'diario-visual': Camera, dudas: CircleHelp, planes: Ticket, 'donde-comer': Utensils, 'platos-carpetas': Utensils, restaurantes: MapPin, 'visitar-zonas': MapPin, fuentes: FileText,
}

const alPintar = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * La guía en el móvil: un menú fijo con los pasos del viaje y una pantalla para cada cosa.
 * Se entra de fuera adentro: portada, paso, apartado y, si lo hay, ficha. El contenido es el mismo de la página y sigue
 * en el HTML; aquí solo se decide qué parte se ve. Lo que manda es el ancla de la dirección, así que el gesto de volver
 * del teléfono y los enlaces directos funcionan solos. En pantallas anchas nada de esto se ve (guia.css).
 */
export function GuiaMovil({ destino, capitulos, grupos }: Props) {
  const [ancla, setAncla] = useState('')
  const cabeza = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLElement>(null)
  /** Altura a la que se dejó cada pantalla, para volver al mismo punto. */
  const alturas = useRef<Record<string, number>>({})
  const antes = useRef({ pantalla: '', ancla: '', dentroDe: [] as string[] })
  const pasos = useMemo(() => recorrido(capitulos), [capitulos])
  /** La ficha de un sitio suelto (#comer-en-…): se abre la pantalla en la que está y se baja hasta ella. */
  const sitio = useRef('')
  const conocidas = useMemo(() => new Set([...pasos.flatMap((p) => [p.id, ...p.partes.flatMap(({ id, alias = [] }) => [id, ...alias])]), ...grupos.flatMap(({ lista }) => lista.map(({ id }) => id))]), [pasos, grupos])

  const donde = useMemo(() => {
    const grupo = grupos.find(({ lista }) => lista.some(({ id }) => id === ancla))
    const n = grupo?.lista.findIndex(({ id }) => id === ancla) ?? -1
    const buscada = grupo?.parte ?? ancla
    const es = (p: Capitulo['partes'][number]) => p.id === buscada || p.alias?.includes(buscada)
    const indice = pasos.findIndex((c) => c.id === buscada || c.partes.some(es))
    if (indice < 0) return null
    const paso = pasos[indice]
    const parte = paso.partes.find(es)
    const ficha = grupo && { ...grupo.lista[n], siguiente: grupo.siguiente, despues: grupo.lista[n + 1] }
    // Un paso hecho solo de sitios, platos u hoteles los enseña del tirón; las dudas también van directas.
    const deSecciones = paso.partes.every(({ id }) => id !== 'paradas' && grupos.some((g) => g.parte === id))
    const directo = deSecciones || paso.partes.length === 1 || paso.id === 'preguntas'
    const primera = directo && (!parte || deSecciones || parte === paso.partes[0])
    const lista = !ficha && !directo && !parte
    const pantalla = ficha?.id ?? (primera || !parte ? paso.id : parte.id)
    const n2 = parte ? paso.partes.indexOf(parte) : 0
    return {
      paso, numero: indice + 1, parte, ficha, pantalla, lista,
      /** Título de la pantalla y de dónde cuelga. */
      titulo: ficha?.nombre ?? (primera || !parte ? paso.titulo : parte.nombre),
      padre: ficha && !deSecciones && !(primera && directo) ? parte!.id : pantalla === paso.id ? '' : paso.id,
      visibles: ficha ? [parte!.id] : lista ? [] : deSecciones ? paso.partes.map(({ id }) => id) : [(parte ?? paso.partes[0]).id],
      saltarA: deSecciones && !ficha && parte && paso.partes.length > 1 ? parte.id : '',
      otras: primera && !ficha && !deSecciones ? paso.partes.slice(1) : [],
      hermana: !ficha && !primera && parte ? paso.partes[n2 + 1] : undefined,
      despues: pasos[indice + 1],
    }
  }, [ancla, pasos, grupos])

  useEffect(() => {
    const bajar = () => {
      const ficha = document.getElementById(sitio.current)
      if (ficha && window.matchMedia('(max-width: 760px)').matches) window.scrollBy({ top: ficha.getBoundingClientRect().top - parseFloat(getComputedStyle(ficha).scrollMarginTop), behavior: 'instant' })
    }
    const mirar = () => {
      const pedida = decodeURIComponent(window.location.hash.slice(1))
      let caja = pedida && !conocidas.has(pedida) ? document.getElementById(pedida) : null
      sitio.current = caja ? pedida : ''
      while (caja && !conocidas.has(caja.id)) caja = caja.parentElement
      setAncla(caja?.id ?? pedida)
      // Cuando la pantalla ya está puesta; y otra vez, por si las fotos la han movido.
      if (sitio.current) { window.setTimeout(bajar, 60); window.setTimeout(bajar, 500) }
    }
    // Solo mientras la dirección y lo que se ve coinciden: al cambiar de pantalla, la página salta y esa altura no vale.
    const apuntar = () => { if (window.location.hash.slice(1) === antes.current.ancla) alturas.current[antes.current.pantalla] = window.scrollY }
    mirar()
    window.addEventListener('hashchange', mirar)
    window.addEventListener('scroll', apuntar, { passive: true })
    return () => { window.removeEventListener('hashchange', mirar); window.removeEventListener('scroll', apuntar) }
  }, [conocidas])

  useEffect(() => {
    const guia = cabeza.current?.closest<HTMLElement>('.guia-movil')
    return guia ? cuidarFotos(guia) : undefined
  }, [])

  alPintar(() => {
    const guia = cabeza.current?.closest<HTMLElement>('.guia-movil')
    if (!guia) return
    guia.toggleAttribute('data-capitulo', !!donde)
    guia.toggleAttribute('data-ficha', !!donde?.ficha)
    guia.toggleAttribute('data-varias', (donde?.visibles.length ?? 0) > 1)
    for (const { partes } of pasos) for (const { id } of partes) document.getElementById(id)?.toggleAttribute('data-vista', !!donde?.visibles.includes(id))
    for (const { lista } of grupos) for (const { id } of lista) document.getElementById(id)?.toggleAttribute('data-vista', id === donde?.ficha?.id)

    const pantalla = donde?.pantalla ?? ''
    const { pantalla: anterior, ancla: previa, dentroDe } = antes.current
    antes.current = { pantalla, ancla, dentroDe: donde ? [donde.padre, donde.paso.id, ''].filter((id) => id !== pantalla) : [] }
    if (!window.matchMedia('(max-width: 760px)').matches) return

    // El menú deja a la vista el paso en el que se está, sin mover la página.
    const tira = menu.current?.querySelector('ol')
    const aqui = tira?.querySelector<HTMLElement>('[aria-current]')
    if (tira) tira.scrollTo({ left: aqui ? aqui.offsetLeft - (tira.clientWidth - aqui.offsetWidth) / 2 : 0, behavior: 'instant' })

    if (pantalla === anterior && ancla === previa) return
    // Se vuelve al mismo punto al salir hacia fuera; al entrar o avanzar, se empieza por arriba.
    const vuelve = dentroDe.includes(pantalla)
    window.scrollTo({ top: vuelve ? alturas.current[pantalla] ?? 0 : 0, behavior: 'instant' })
    const meta = !vuelve && donde?.saltarA ? document.getElementById(donde.saltarA) : null
    if (meta) window.scrollBy({ top: meta.getBoundingClientRect().top - (menu.current?.offsetHeight ?? 0) - 16, behavior: 'instant' })
    if (pantalla) cabeza.current?.focus({ preventScroll: true })
  }, [ancla, donde, pasos, grupos])

  const irAPortada = useCallback((evento: React.MouseEvent) => {
    evento.preventDefault()
    window.history.pushState(window.history.state, '', window.location.pathname)
    setAncla('')
  }, [])

  const siguiente = donde && (donde.ficha?.despues
    ? { href: `#${donde.ficha.despues.id}`, rotulo: donde.ficha.siguiente, nombre: donde.ficha.despues.nombre }
    : donde.hermana
      ? { href: `#${donde.hermana.id}`, rotulo: `Sigue en ${donde.paso.titulo}`, nombre: donde.hermana.nombre }
      : donde.despues && { href: `#${donde.despues.id}`, rotulo: donde.despues.puente ?? 'Siguiente', nombre: donde.despues.titulo })
  const fases = [...new Set(pasos.map(({ fase }) => fase))]

  const apartados = (partes: Capitulo['partes']) => (
    <ul className="apartados">
      {partes.map(({ id, nombre }) => {
        const Icono = iconos[id] ?? Compass
        return (
          <li key={id}>
            <a href={`#${id}`}>
              <i><Icono aria-hidden="true" /></i>
              <span><strong>{nombre}</strong>{queHay[id] && <small>{queHay[id]}</small>}</span>
              <ArrowRight aria-hidden="true" />
            </a>
          </li>
        )
      })}
    </ul>
  )

  return (
    <>
      <nav className="menu-guia" aria-label={`Apartados de la guía de ${destino}`} ref={menu}>
        {donde && (donde.padre
          ? <a className="menu-volver" href={`#${donde.padre}`} aria-label="Volver al apartado anterior"><ChevronLeft aria-hidden="true" /></a>
          : <a className="menu-volver" href="#" onClick={irAPortada} aria-label={`Volver al inicio de ${destino}`}><Home aria-hidden="true" /></a>)}
        <ol>
          {pasos.map((p, n) => (
            <li key={p.id}><a href={`#${p.id}`} aria-current={p === donde?.paso ? 'true' : undefined}><b>{n + 1}</b> {p.corto}</a></li>
          ))}
        </ol>
      </nav>

      <nav className="puertas" aria-label={`Organiza tu viaje a ${destino}, paso a paso`}>
        <h2>Tu viaje, paso a paso</h2>
        <p>{pasos.length} pasos, en el orden en que se organiza un viaje. Toca uno para entrar.</p>
        {fases.map((fase) => (
          <section key={fase}>
            <h3>{fase}</h3>
            <ol>
              {pasos.map((c, n) => c.fase === fase && (
                <li key={c.id} value={n + 1}>
                  <a href={`#${c.id}`}>
                    {c.foto ? <FotoViaje image={c.foto} alt="" loading={n < 3 ? 'eager' : 'lazy'} sizes="33vw" /> : <i><Sparkles aria-hidden="true" /></i>}
                    <span><strong><b>{n + 1}</b> {c.titulo}</strong><small>{c.frase}</small></span>
                    <ArrowRight aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </nav>

      <div className="capitulo-cabeza" ref={cabeza} tabIndex={-1} role="group" aria-label={donde?.titulo}>
        {donde && (
          <>
            <p className="capitulo-donde">{donde.pantalla === donde.paso.id
              ? `Paso ${donde.numero} de ${pasos.length}`
              : <><a href={`#${donde.paso.id}`}>{donde.paso.titulo}</a>{donde.ficha && donde.padre !== donde.paso.id && <> / <a href={`#${donde.padre}`}>{donde.parte?.nombre}</a></>}</>}</p>
            <h2>{donde.titulo}</h2>
            {donde.pantalla === donde.paso.id && <p>{donde.paso.relato}</p>}
            {donde.lista && apartados(donde.paso.partes)}
          </>
        )}
      </div>

      {donde && (
        <div className="capitulo-pie">
          {donde.otras.length > 0 && apartados(donde.otras)}
          {siguiente
            ? <a className="capitulo-sigue" href={siguiente.href}><small>{siguiente.rotulo}</small><strong>{siguiente.nombre}</strong><ArrowRight aria-hidden="true" /></a>
            : <a className="capitulo-sigue" href="#" onClick={irAPortada}><small>Repasa lo que quieras</small><strong>Volver a {destino}</strong><ArrowRight aria-hidden="true" /></a>}
        </div>
      )}
    </>
  )
}
