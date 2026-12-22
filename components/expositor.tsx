'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { rutaCarrusel } from '@/src/data/carruseles'
import { aprenderColor, colorDe, tapaDe } from './album/colores'
import { Dibujo } from './album/dibujos'
import { BotonRevista } from './revista/boton-revista'
import { useRevistas, type Revista } from './revista/usar-carruseles'

const FILTROS = [
  { id: 'todas', nombre: 'Todas', vale: () => true },
  { id: 'hechas', nombre: 'Hemos estado', vale: (r: Revista) => r.visitado },
  { id: 'faltan', nombre: 'Por visitar', vale: (r: Revista) => !r.visitado },
] as const

const CARAS_MAX = 8 // con más caras habría que encoger las portadas: antes se añade otro piso
const PISOS_DE_INICIO = 2
const REPISA = 54 // alto del cartel de cada revista, en píxeles
const AIRE = 1.12 // separación entre caras, en anchos de portada
const LEJOS = 4.6 // distancia de quien mira, en anchos de portada
const RIGIDEZ = 46
const FRENO = 9.5

const limitar = (valor: number, min: number, max: number) => Math.max(min, Math.min(max, valor))
const vuelta = (n: number, caras: number) => ((n % caras) + caras) % caras

/** Radio del expositor y ancho que ocupa a la vista, los dos en anchos de portada. */
function planta(caras: number) {
  const radio = AIRE / 2 / Math.tan(Math.PI / Math.max(caras, 3))
  let medio = 0
  for (let a = 0; a < Math.PI / 2; a += 0.04) {
    const x = Math.sin(a) * radio + Math.cos(a) / 2
    const z = Math.cos(a) * radio - Math.sin(a) / 2 - radio
    medio = Math.max(medio, (x * LEJOS) / (LEJOS - z))
  }
  return { radio, ancho: medio * 2 }
}

function Portada({ revista, alAprender }: { revista: Revista; alAprender: () => void }) {
  const { slug, nombre, carrusel } = revista
  const [falla, setFalla] = useState(false)
  if (carrusel && !falla) {
    return (
      <img
        className="tapa-carrusel"
        src={rutaCarrusel(carrusel, 0)}
        alt=""
        width={1080}
        height={1350}
        loading="lazy"
        decoding="async"
        draggable={false}
        onLoad={(evento) => { if (aprenderColor(slug, evento.currentTarget)) alAprender() }}
        onError={() => setFalla(true)}
      />
    )
  }
  return <><b style={{ '--l': Math.max(...nombre.split(' ').map((p) => p.length)) } as CSSProperties}>{nombre}</b><Dibujo slug={slug} sizes="260px" /></>
}

/* Un expositor de revistas como los de los aeropuertos: se empuja con el dedo, gira y se coge la que apetezca.
   Cada cara se coloca por separado, sin escenas 3D anidadas, que en Safari fallan. */
export function Expositor() {
  const todas = useRevistas()
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number]['id']>('todas')
  const [frente, setFrente] = useState(0)
  const [, repintar] = useState(0)
  const escena = useRef<HTMLDivElement>(null)
  const motor = useRef<{ ir: (cara: number) => void; empujar: (pasos: number) => void } | null>(null)

  const revistas = todas.filter(FILTROS.find(({ id }) => id === filtro)!.vale)
  const pisos = revistas.length <= CARAS_MAX ? 1 : Math.max(PISOS_DE_INICIO, Math.ceil(revistas.length / CARAS_MAX))
  const caras = Math.max(3, Math.ceil(revistas.length / pisos))
  const delante = revistas.slice(frente * pisos, (frente + 1) * pisos)
  const huecos = caras * pisos - revistas.length

  useEffect(() => {
    const nodo = escena.current
    if (!nodo) return
    const piezas = [...nodo.querySelectorAll<HTMLElement>('.expositor-pieza')]
    const calma = window.matchMedia('(prefers-reduced-motion: reduce)')
    const { radio, ancho } = planta(caras)
    let w = 0
    let h = 0
    let posicion = calma.matches ? 0 : -caras * 0.75 // entra girando
    let destino = 0
    let velocidad = 0
    let cuadro = 0
    let antes = 0
    let visible = false
    let tocado = false
    let espera = 0
    let ultima = -1

    const colocar = () => {
      const paso = (Math.PI * 2) / caras
      const vaiven = limitar(velocidad * -1.5, -9, 9)
      for (const pieza of piezas) {
        const angulo = (Number(pieza.dataset.cara) - posicion) * paso
        const cerca = Math.cos(angulo)
        const y = (Number(pieza.dataset.piso) - (pisos - 1) / 2) * (h + REPISA)
        pieza.style.transform = `translate(-50%, -50%) perspective(${w * LEJOS}px) translate3d(${Math.sin(angulo) * radio * w}px, ${y}px, ${(cerca - 1) * radio * w}px) rotateY(${angulo}rad)`
        // De canto o de espaldas no se ve, pero sigue ahí para el teclado.
        const seVe = cerca > (caras < 5 ? 0.2 : 0.12)
        pieza.style.opacity = seVe ? '1' : '0'
        pieza.style.pointerEvents = seVe ? '' : 'none'
        pieza.style.zIndex = String(Math.round(cerca * 100) + 100)
        pieza.style.setProperty('--sombra', String(limitar((1 - cerca) * 0.75, 0, 0.6)))
        pieza.style.setProperty('--vaiven', `${vaiven}deg`)
      }
      const cara = vuelta(Math.round(posicion), caras)
      if (cara !== ultima) setFrente((ultima = cara))
    }

    const medir = () => {
      const { clientWidth, clientHeight } = nodo
      w = Math.floor(Math.min(clientWidth / ancho, ((clientHeight - 44) / pisos - REPISA) / 1.25, 290))
      h = w * 1.25
      nodo.style.setProperty('--w', `${w}px`)
      nodo.style.setProperty('--cuerpo', `${Math.min(ancho * w * 0.86, clientWidth)}px`)
      nodo.style.setProperty('--alto', `${pisos * (h + REPISA)}px`)
      colocar()
    }

    const avanzar = (ahora: number) => {
      const dt = limitar((ahora - antes) / 1000, 0.004, 0.032)
      antes = ahora
      velocidad += ((destino - posicion) * RIGIDEZ - velocidad * FRENO) * dt
      posicion += velocidad * dt
      const llega = Math.abs(destino - posicion) < 0.002 && Math.abs(velocidad) < 0.02
      if (llega) { posicion = destino; velocidad = 0 }
      colocar()
      cuadro = llega || !visible ? 0 : requestAnimationFrame(avanzar)
    }
    const arrancar = () => {
      if (calma.matches) { posicion = destino; velocidad = 0; return colocar() }
      if (cuadro || !visible) return
      antes = performance.now()
      cuadro = requestAnimationFrame(avanzar)
    }

    motor.current = {
      ir: (cara) => {
        tocado = true
        const base = Math.round(destino)
        let salto = vuelta(cara - base, caras)
        if (salto > caras / 2) salto -= caras
        destino = base + salto
        arrancar()
      },
      empujar: (pasos) => { tocado = true; destino = Math.round(destino) + pasos; arrancar() },
    }

    /* El scroll también lo mueve un poco, hasta que alguien lo coge. */
    let previo = window.scrollY
    const alRodar = () => {
      const dy = window.scrollY - previo
      previo = window.scrollY
      if (!visible || tocado || calma.matches || document.querySelector('dialog.revista[open]')) return
      destino += (dy / window.innerHeight) * 1.6
      window.clearTimeout(espera)
      espera = window.setTimeout(() => { if (!dedo) { destino = Math.round(destino); arrancar() } }, 160)
      arrancar()
    }

    /* ---------- Dedo y ratón ---------- */
    let dedo: { id: number; x: number; y: number; desde: number; arrastra: boolean; marcas: [number, number][] } | null = null
    let arrastrado = false
    const alPulsar = (evento: PointerEvent) => {
      arrastrado = false
      if (evento.button || dedo) return
      dedo = { id: evento.pointerId, x: evento.clientX, y: evento.clientY, desde: posicion, arrastra: false, marcas: [] }
    }
    const alMover = (evento: PointerEvent) => {
      if (!dedo || evento.pointerId !== dedo.id) return
      const dx = evento.clientX - dedo.x
      if (!dedo.arrastra) {
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(evento.clientY - dedo.y)) return
        dedo.arrastra = arrastrado = tocado = true
        dedo.x = evento.clientX
        dedo.desde = posicion
        nodo.setPointerCapture(dedo.id)
        cancelAnimationFrame(cuadro)
        cuadro = 0
        return
      }
      const previa = posicion
      posicion = destino = dedo.desde - dx / (w * AIRE)
      velocidad = limitar((posicion - previa) * 40, -6, 6)
      dedo.marcas.push([evento.timeStamp, posicion])
      if (dedo.marcas.length > 5) dedo.marcas.shift()
      colocar()
    }
    const alSoltar = (evento: PointerEvent) => {
      if (!dedo || evento.pointerId !== dedo.id) return
      const { arrastra, marcas, desde } = dedo
      dedo = null
      if (!arrastra) return
      const [t0, p0] = marcas[0] ?? [0, 0]
      const [t1, p1] = marcas.at(-1) ?? [0, 0]
      velocidad = t1 > t0 && evento.timeStamp - t1 < 80 ? limitar(((p1 - p0) / (t1 - t0)) * 1000, -14, 14) : 0
      // Con un empujón fuerte da más vueltas; con un gesto corto pasa al menos una cara.
      const lanzado = posicion + velocidad * 0.32
      destino = Math.round(lanzado)
      if (destino === Math.round(desde) && Math.abs(lanzado - desde) > 0.18) destino += Math.sign(lanzado - desde)
      arrancar()
    }
    const alPinchar = (evento: MouseEvent) => {
      if (!arrastrado) return
      evento.preventDefault()
      evento.stopPropagation()
    }
    const alEnfocar = (evento: FocusEvent) => {
      const pieza = (evento.target as HTMLElement).closest<HTMLElement>('.expositor-pieza')
      if (pieza && (evento.target as HTMLElement).matches(':focus-visible')) motor.current?.ir(Number(pieza.dataset.cara))
    }

    const mira = new IntersectionObserver(([entrada]) => {
      visible = entrada.isIntersecting
      if (visible) { previo = window.scrollY; arrancar() }
    }, { threshold: 0.12 })
    const vigia = new ResizeObserver(medir)
    mira.observe(nodo)
    vigia.observe(nodo)
    medir()
    window.addEventListener('scroll', alRodar, { passive: true })
    nodo.addEventListener('pointerdown', alPulsar)
    nodo.addEventListener('pointermove', alMover)
    nodo.addEventListener('pointerup', alSoltar)
    nodo.addEventListener('pointercancel', alSoltar)
    nodo.addEventListener('click', alPinchar, true)
    nodo.addEventListener('focusin', alEnfocar)
    return () => {
      cancelAnimationFrame(cuadro)
      window.clearTimeout(espera)
      mira.disconnect()
      vigia.disconnect()
      window.removeEventListener('scroll', alRodar)
      nodo.removeEventListener('pointerdown', alPulsar)
      nodo.removeEventListener('pointermove', alMover)
      nodo.removeEventListener('pointerup', alSoltar)
      nodo.removeEventListener('pointercancel', alSoltar)
      nodo.removeEventListener('click', alPinchar, true)
      nodo.removeEventListener('focusin', alEnfocar)
      motor.current = null
    }
  }, [caras, pisos, filtro, revistas.length])

  const alAprender = useCallback(() => repintar((n) => n + 1), [])
  const conLaminas = revistas.some(({ carrusel }) => carrusel)

  return (
    <section className="expositor" aria-labelledby="expositor-titulo" style={{ '--fondo': colorDe(delante[0]?.slug ?? '') } as CSSProperties}>
      <div className="expositor-texto">
        <span className="eyebrow eyebrow-light">Para hojear</span>
        <h2 id="expositor-titulo">Nuestras <em>revistas.</em></h2>
        <p>Gira el expositor y coge la que quieras.{conLaminas && ' Dentro, cada destino en láminas: vuelos, dónde dormir, lo que no te puedes perder y cuánto cuesta.'}</p>
        <div className="filtros" role="group" aria-label="Qué revistas ver">
          {FILTROS.map(({ id, nombre, vale }) => (
            <button type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)} key={id}>{nombre} <span>{todas.filter(vale).length}</span></button>
          ))}
        </div>
      </div>
      <div className="expositor-mueble">
        <div className="expositor-escena" ref={escena}>
          <span className="expositor-cuerpo" aria-hidden="true" />
          <ul aria-label="Revistas">
            {revistas.map((revista, i) => {
              const { slug, nombre, visitado } = revista
              return (
                <li className="expositor-pieza" data-cara={Math.floor(i / pisos)} data-piso={i % pisos} style={{ '--tapa': tapaDe(slug).fondo, '--letra': tapaDe(slug).letra } as CSSProperties} key={slug}>
                  <BotonRevista
                    slug={slug}
                    vuela
                    className="expositor-revista"
                    enlace={visitado ? `/viajes/${slug}` : undefined}
                    etiqueta={`${nombre}. ${visitado ? 'Hemos estado' : 'Por visitar'}. Abrir la revista`}
                  >
                    <span className="expositor-tapa" data-libro><Portada revista={revista} alAprender={alAprender} /></span>
                    <span className={`expositor-cartel ${visitado ? '' : 'es-futuro'}`}><strong>{nombre}</strong><small>{visitado ? 'Hemos estado' : 'Por visitar'}</small></span>
                  </BotonRevista>
                </li>
              )
            })}
          </ul>
          {Array.from({ length: huecos }, (_, i) => {
            const n = revistas.length + i
            return (
              <div className="expositor-pieza es-hueco" data-cara={Math.floor(n / pisos)} data-piso={n % pisos} aria-hidden="true" key={`hueco-${n}`}>
                <span className="expositor-tapa">Hueco para la próxima</span>
                <span className="expositor-cartel" />
              </div>
            )
          })}
        </div>
        <div className="expositor-mandos">
          <button type="button" className="redondo" onClick={() => motor.current?.empujar(-1)} aria-label="Girar hacia la izquierda"><ArrowLeft /></button>
          <Link className="button button-crema" href="/viajes">Ver la biblioteca</Link>
          <button type="button" className="redondo" onClick={() => motor.current?.empujar(1)} aria-label="Girar hacia la derecha"><ArrowRight /></button>
        </div>
      </div>
    </section>
  )
}
