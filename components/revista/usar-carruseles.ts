'use client'

import { useEffect, useState } from 'react'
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
