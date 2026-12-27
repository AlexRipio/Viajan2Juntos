'use client'

import { useEffect, useMemo, useState } from 'react'
import { trips } from '@/data/site'
import type { Carrusel } from '@/src/data/carruseles'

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

export type Revista = { slug: string; nombre: string; subtitulo: string; zona?: string; enlace?: string; carrusel?: Carrusel }

/* Todas las guías juntas. Un carrusel nuevo sin guía en la web entra solo, al final. */
export function useRevistas(): Revista[] {
  const carruseles = useCarruseles()
  return useMemo(() => {
    const de = (slug: string) => carruseles.find((c) => c.slug === slug)
    const fijas = trips.map((t) => ({ slug: t.slug, nombre: t.country, subtitulo: t.subtitle, zona: t.continent, enlace: `/viajes/${t.slug}`, carrusel: de(t.slug) }))
    const nuevas = carruseles
      .filter((c) => !fijas.some(({ slug }) => slug === c.slug))
      .map((c) => ({ slug: c.slug, nombre: c.nombre, subtitulo: c.subtitulo, carrusel: c }))
    return [...fijas, ...nuevas]
  }, [carruseles])
}
