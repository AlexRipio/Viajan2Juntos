'use client'

import { useEffect, useState } from 'react'
import { rutaCarrusel, type Carrusel } from '@/src/data/carruseles'

let pedido: Promise<Carrusel[]> | undefined

/* Si la portada no llega, el destino conserva su tapa de siempre en vez de quedarse en blanco. */
const conPortada = async (lista: Carrusel[]) => {
  const llegan = await Promise.all(lista.map((c) => new Promise<boolean>((listo) => {
    const img = new Image()
    img.onload = () => listo(true)
    img.onerror = () => listo(false)
    img.src = rutaCarrusel(c, 0)
  })))
  return lista.filter((_, i) => llegan[i])
}
const pedir = () => (pedido ??= fetch('/revistas').then((r) => (r.ok ? r.json() : [])).then(conPortada).catch(() => []))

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
