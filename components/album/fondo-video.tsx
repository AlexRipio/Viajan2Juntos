'use client'

import { Pause, Play } from 'lucide-react'
import { motion, type MotionValue } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

type Video = { desktop: string; mobile: string; poster: string }

/*
 * Vídeo de fondo a toda la franja. Siempre se pinta primero la imagen fija; el vídeo se descarga solo
 * al acercarse a la pantalla y nunca con ahorro de datos o movimiento reducido.
 */
export function FondoVideo({ video, y, prioridad = false }: { video: Video; y?: MotionValue<string>; prioridad?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [permitido, setPermitido] = useState(false)
  const [listo, setListo] = useState(false)
  const [pausado, setPausado] = useState(false)

  useEffect(() => {
    const conexion = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const calma = window.matchMedia('(prefers-reduced-motion: reduce)')
    const decidir = () => setPermitido(!calma.matches && !conexion?.saveData)
    decidir()
    calma.addEventListener('change', decidir)
    return () => calma.removeEventListener('change', decidir)
  }, [])

  useEffect(() => {
    const elemento = ref.current
    if (!elemento || !permitido) return
    if (pausado) { elemento.pause(); return }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) void elemento.play().catch(() => undefined)
        else elemento.pause()
      },
      { threshold: 0.1 },
    )
    observador.observe(elemento)
    return () => observador.disconnect()
  }, [permitido, pausado])

  const base = video.poster.replace(/\.jpg$/, '')
  return (
    <>
      <div className="viaje-ventana" aria-hidden="true">
        <motion.div className="viaje-media" style={y && { y }}>
          <img
            src={`${base}-1600.webp`}
            srcSet={`${base}-800.webp 800w, ${base}-1600.webp 1600w`}
            sizes="100vw"
            width={1600}
            height={900}
            alt=""
            loading={prioridad ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
          />
          {permitido && (
            <video ref={ref} className={listo ? 'se-ve' : ''} muted loop playsInline preload="none" onPlaying={() => setListo(true)}>
              <source media="(max-width: 760px)" src={video.mobile} type="video/mp4" />
              <source src={video.desktop} type="video/mp4" />
            </video>
          )}
        </motion.div>
      </div>
      {permitido && (
        <button type="button" className="fondo-pausa" onClick={() => setPausado((valor) => !valor)} aria-label={pausado ? 'Reproducir el vídeo' : 'Pausar el vídeo'}>
          {pausado ? <Play /> : <Pause />}
        </button>
      )}
    </>
  )
}
