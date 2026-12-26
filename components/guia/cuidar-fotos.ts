const vacia = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
const esperas = [600, 2500]

/**
 * Vigila las fotos de la guía. Mientras una carga se ve su hueco animado (guia.css); si falla, lo intenta dos veces más
 * y, si no hay manera, deja un dibujo en lugar del icono de foto rota. Al volver la conexión, prueba otra vez.
 */
export function cuidarFotos(guia: HTMLElement) {
  const relojes = new Set<number>()
  const intentos = new WeakMap<HTMLImageElement, number>()
  const rotas = new Map<HTMLImageElement, { src: string; srcset: string }>()

  const lista = (foto: HTMLImageElement) => { if (!rotas.has(foto)) foto.dataset.foto = 'lista' }
  const pedir = (foto: HTMLImageElement, src: string, srcset: string) => { foto.srcset = srcset; foto.src = src }

  const falla = (foto: HTMLImageElement) => {
    if (rotas.has(foto)) return
    const n = intentos.get(foto) ?? 0
    const { src, srcset } = foto
    if (n < esperas.length) {
      intentos.set(foto, n + 1)
      const reloj = window.setTimeout(() => { relojes.delete(reloj); if (foto.isConnected) pedir(foto, src, srcset) }, esperas[n])
      relojes.add(reloj)
      return
    }
    rotas.set(foto, { src, srcset })
    foto.dataset.foto = 'rota'
    pedir(foto, vacia, '')
  }

  const alCargar = ({ target }: Event) => { if (target instanceof HTMLImageElement) lista(target) }
  const alFallar = ({ target }: Event) => { if (target instanceof HTMLImageElement) falla(target) }
  const alVolver = () => {
    for (const [foto, { src, srcset }] of rotas) {
      rotas.delete(foto)
      intentos.delete(foto)
      delete foto.dataset.foto
      if (foto.isConnected) pedir(foto, src, srcset)
    }
  }

  // Las que ya habían terminado antes de que arrancara la página.
  for (const foto of guia.querySelectorAll('img')) {
    if (!foto.complete || !foto.currentSrc) continue
    if (foto.naturalWidth) lista(foto)
    else falla(foto)
  }
  // Con la portada ya puesta, adelanta las fotos de las demás pantallas para que estén al entrar.
  const adelantar = () => {
    const red = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (red?.saveData || !window.matchMedia('(max-width: 760px)').matches) return
    for (const foto of guia.querySelectorAll<HTMLImageElement>('.puertas img, .paradas-indice img')) {
      foto.fetchPriority = 'low'
      foto.loading = 'eager'
    }
  }
  if (document.readyState === 'complete') adelantar()
  else window.addEventListener('load', adelantar, { once: true })

  // Los avisos de las fotos no suben por la página: se recogen al bajar.
  guia.addEventListener('load', alCargar, true)
  guia.addEventListener('error', alFallar, true)
  window.addEventListener('online', alVolver)
  return () => {
    relojes.forEach((reloj) => window.clearTimeout(reloj))
    guia.removeEventListener('load', alCargar, true)
    guia.removeEventListener('error', alFallar, true)
    window.removeEventListener('online', alVolver)
    window.removeEventListener('load', adelantar)
  }
}
