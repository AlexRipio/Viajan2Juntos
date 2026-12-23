'use client'

import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type SyntheticEvent } from 'react'
import { createPortal } from 'react-dom'
import { colorDe, tapaDe } from '@/components/album/colores'
import { trips } from '@/data/site'
import type { Carrusel } from '@/src/data/carruseles'
import { porVisitar } from '@/src/data/porVisitar'
import { crearLibro, type EstadoLibro, type Libro, type Pagina } from './libro'
import { crearPaginas } from './paginas'

/* Las tres letras de la revista tienen que estar listas antes de medir las líneas. */
const letras = () => Promise.race([
  Promise.all(['900 40px Londrina', '700 24px Caveat', '480 17px Shantell', '600 18px Shantell'].map((f) => document.fonts.load(f))).catch(() => undefined),
  new Promise((listo) => window.setTimeout(listo, 2500)),
])

const parar = (evento: SyntheticEvent) => evento.stopPropagation()

export type Origen = { x: number; y: number; alto: number }

export default function RevistaAbierta({ slug, desde, carrusel, alCerrar }: { slug: string; desde?: Origen; carrusel?: Carrusel; alCerrar: () => void }) {
  const visitado = trips.find((trip) => trip.slug === slug)
  const futuro = porVisitar.find((d) => d.slug === slug)
  const viaje = visitado ?? futuro
  const detalle = visitado ? 'Ver el viaje en detalle' : futuro?.guia && 'Ver la guía completa'
  const nombre = viaje?.country ?? carrusel?.nombre
  const mesa = useRef<HTMLDivElement>(null)
  const dialogo = useRef<HTMLDialogElement>(null)
  const hueco = useRef<HTMLDivElement>(null)
  const libro = useRef<Libro | null>(null)
  const cerrar = useRef(alCerrar)
  cerrar.current = alCerrar
  const [paginas, setPaginas] = useState<Pagina[]>([])
  const [estado, setEstado] = useState<EstadoLibro>({ visibles: [0], avance: 0, primera: true, final: false })
  const [tocado, setTocado] = useState(false)
  const [posada, setPosada] = useState(false)

  /* Mientras está abierta, la web de detrás no se mueve y el botón «atrás» del móvil la cierra. */
  useEffect(() => {
    const raiz = document.documentElement
    const antes = { overflow: raiz.style.overflow, paddingRight: raiz.style.paddingRight }
    raiz.style.paddingRight = `${window.innerWidth - raiz.clientWidth}px`
    raiz.style.overflow = 'hidden'
    dialogo.current?.showModal()
    dialogo.current?.focus({ preventScroll: true })
    if (!window.history.state?.revista) window.history.pushState({ ...window.history.state, revista: true }, '')
    const atras = () => cerrar.current()
    window.addEventListener('popstate', atras)
    // En el iPhone, deslizar desde el borde es «atrás» y cerraría la revista: aquí pasa página.
    const borde = (evento: TouchEvent) => {
      const { clientX } = evento.touches[0]
      if ((clientX < 28 || clientX > window.innerWidth - 28) && !(evento.target as Element).closest('a, button')) evento.preventDefault()
    }
    const nodo = dialogo.current
    nodo?.addEventListener('touchstart', borde, { passive: false })
    return () => {
      nodo?.removeEventListener('touchstart', borde)
      window.removeEventListener('popstate', atras)
      Object.assign(raiz.style, antes)
    }
  }, [])

  useEffect(() => {
    let viva = true
    let aviso = 0
    void letras().then(() => {
      if (!viva || !hueco.current) return
      const hojas = crearPaginas(slug, (n) => libro.current?.refrescar(n), carrusel)
      libro.current = crearLibro(hueco.current, {
        paginas: hojas,
        alCambiar: setEstado,
        alPosarse: () => navigator.vibrate?.(6), // solo Android; el iPhone no lo permite en la web
      })
      // La revista sale del sitio exacto de la estantería donde estaba.
      const caja = hueco.current.getBoundingClientRect()
      if (desde && mesa.current) {
        const pon = (k: string, v: string) => mesa.current!.style.setProperty(k, v)
        pon('--dx', `${desde.x - (caja.left + caja.width / 2)}px`)
        pon('--dy', `${desde.y - (caja.top + caja.height / 2)}px`)
        pon('--k', String(desde.alto / caja.height))
        // El lomo solo se ve mientras el libro gira al salir; de frente queda de canto.
        const lomo = document.createElement('span')
        lomo.className = 'libro-lomo'
        lomo.ariaHidden = 'true'
        lomo.textContent = nombre ?? ''
        hueco.current.prepend(lomo)
      }
      setPaginas(hojas)
      aviso = window.setTimeout(() => libro.current?.asomar(), desde ? 1250 : 750)
    })
    return () => {
      viva = false
      window.clearTimeout(aviso)
      libro.current?.destruir()
      libro.current = null
    }
  }, [slug, desde, nombre, carrusel])

  const salir = useCallback(() => {
    if (window.history.state?.revista) window.history.back()
    else cerrar.current()
  }, [])
  /** Si ya estamos en esa guía, el botón solo tiene que cerrar la revista. */
  const alDetalle = (evento: SyntheticEvent) => { if (window.location.pathname === `/viajes/${slug}`) { evento.preventDefault(); salir() } }
  const pasar = (n: number) => { setTocado(true); libro.current?.pasar(n) }

  if (!nombre) return null
  const { visibles, avance, primera, final } = estado
  const numero = visibles.map((n) => n + 1).join('-')

  return createPortal(
    <dialog
      className="revista"
      tabIndex={-1}
      ref={dialogo}
      aria-label={`Revista de ${viaje?.title ?? nombre}`}
      style={{ '--fondo': colorDe(slug), '--tapa': tapaDe(slug).fondo, '--letra': tapaDe(slug).letra, ...(carrusel && { '--r': 1.25 }) } as CSSProperties}
      // En React, los gestos de un portal suben a quien lo abrió: sin esto, pasar página movía también el expositor.
      onPointerDown={parar}
      onPointerMove={parar}
      onPointerUp={parar}
      onPointerCancel={parar}
      onClick={parar}
      onCancel={(evento) => { evento.preventDefault(); salir() }}
      onKeyDown={(evento) => {
        const mover = { ArrowLeft: () => pasar(-1), ArrowRight: () => pasar(1), Home: () => libro.current?.irAlPrincipio(), End: () => libro.current?.irAlFinal() }[evento.key]
        if (mover) { evento.preventDefault(); mover() }
      }}
    >
      <div className="revista-alto">
        {detalle ? !final && <Link className="button" href={`/viajes/${slug}`} onClick={alDetalle}>{detalle}</Link> : <span className="revista-aviso">Por visitar</span>}
        <button type="button" className="redondo" onClick={salir} aria-label="Cerrar la revista"><X /></button>
      </div>
      <div
        className={`revista-mesa ${!paginas.length ? 'aun-no' : posada ? '' : desde ? 'sale-del-estante' : 'sale'}`}
        ref={mesa}
        onPointerDown={() => setTocado(true)}
        onAnimationEnd={(evento) => {
          // Ya de frente no hace falta el 3D de la salida, que en Safari da fallos al pasar página.
          if (evento.target !== mesa.current) return
          hueco.current?.querySelector('.libro-lomo')?.remove()
          setPosada(true)
        }}
      >
        <div className="libro" ref={hueco} />
        {!paginas.length && <p className="revista-espera" role="status">Abriendo la revista…</p>}
      </div>
      <div className="revista-bajo">
        <button type="button" className="redondo" onClick={() => pasar(-1)} aria-disabled={primera} aria-label="Página anterior"><ArrowLeft /></button>
        {final && detalle ? (
          <Link className="button revista-guia" href={`/viajes/${slug}`} onClick={alDetalle}>Ver el detalle <ArrowRight size={20} /></Link>
        ) : (
          <div className="revista-marcha">
            <span aria-hidden="true">{primera && !tocado ? 'Desliza para abrirla' : `${numero} / ${paginas.length || 1}`}</span>
            {carrusel?.precios && <small>Precios vistos el {carrusel.precios}</small>}
            <i aria-hidden="true"><b style={{ transform: `scaleX(${avance})` }} /></i>
          </div>
        )}
        <button type="button" className="redondo" onClick={() => pasar(1)} aria-disabled={final} aria-label="Página siguiente"><ArrowRight /></button>
      </div>
      <p className="solo-lectores" aria-live="polite">
        {visibles.map((n) => paginas[n] && `Página ${n + 1} de ${paginas.length}. ${paginas[n].texto}`).filter(Boolean).join(' ')}
      </p>
    </dialog>,
    document.querySelector('.album') ?? document.body,
  )
}
