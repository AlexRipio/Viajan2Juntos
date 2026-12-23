'use client'

import { useEffect, useMemo, useState } from 'react'
import { trips } from '@/data/site'
import type { Carrusel } from '@/src/data/carruseles'
import { porVisitar } from '@/src/data/porVisitar'

let pedido: Promise<Carrusel[]> | undefined
const pedir = () => (pedido ??= fetch('/revistas').then((r) => (r.ok ? r.json() : [])).catch(() => []))

/* Una sola petición por visita, aunque lo pidan varias partes de la página. */
export function useCarruseles() {
  const [carruseles, setCarruseles] = useState<Carrusel[]>([])
  useEffect(() => {
    let viva = true
    void pedir().then((lista) => { if (viva) setCarruseles(lista) })
    return () => { viva = false }
  }, [])
  return carruseles
}

export type Revista = { slug: string; nombre: string; subtitulo: string; visitado: boolean; enlace?: string; carrusel?: Carrusel }

/* Todas las guías: los viajes hechos y los que faltan. Un carrusel nuevo sin viaje entra solo en «Por visitar». */
export function useRevistas(): Revista[] {
  const carruseles = useCarruseles()
  return useMemo(() => {
    const de = (slug: string) => carruseles.find((c) => c.slug === slug)
    const fijas = [
      ...trips.map((t) => ({ slug: t.slug, nombre: t.country, subtitulo: t.subtitle, visitado: true, enlace: `/viajes/${t.slug}`, carrusel: de(t.slug) })),
      ...porVisitar.map((d) => ({ slug: d.slug, nombre: d.country, subtitulo: d.subtitle, visitado: false, enlace: d.guia && `/viajes/${d.slug}`, carrusel: de(d.slug) })),
    ]
    const nuevas = carruseles
      .filter((c) => !fijas.some(({ slug }) => slug === c.slug))
      .map((c) => ({ slug: c.slug, nombre: c.nombre, subtitulo: c.subtitulo, visitado: false, carrusel: c }))
    return [...fijas, ...nuevas]
  }, [carruseles])
}
