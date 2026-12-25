'use client'

import { useEffect, useRef } from 'react'

const MINIMO = 1750 // lo que tarda en montarse el logo
const MAXIMO = 3400 // con mala conexión no se espera más al planeta
const SALIDA = 1500 // telón, logo y titular

const raiz = () => document.documentElement

/* Va antes de pintar nada: decide si toca intro, y así no hay parpadeo. Sale en cada entrada y en cada recarga, pero no al volver
   a la portada desde otra página de la web, ni al ir a una sección concreta (#). `/?intro` la fuerza. */
const decide = `try{var n=performance.getEntriesByType('navigation')[0],t=n?n.type:'navigate',d=document.referrer,dentro=d&&new URL(d).origin===location.origin;if((location.search.indexOf('intro')>0||!location.hash&&(t==='reload'||t!=='back_forward'&&!dentro))&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.intro='entra';localStorage.removeItem('v2j-intro')}catch(e){}`

/** Telón de entrada: se dibuja el logo, sube a su sitio de la cabecera y detrás aparece el planeta. */
export function Intro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: decide }} />
      <div className="intro" aria-hidden="true">
        <i /><i /><i />
        <svg className="intro-logo" viewBox="305 367 615 438">
          <path d="M305.68 471.13L436.63 471.13C442.72 471.13 449.95 476.75 454.70 485.19L541.65 639.49L628.53 483.03C632.49 475.89 640.38 471.13 648.24 471.13L799.70 471.13C866.13 471.13 918.56 514.25 918.56 573.38C918.56 628.04 892.25 664.68 812.98 691.58L708.67 726.98L919.09 726.98C913.51 760.90 887.59 804.35 855.38 804.35L508.33 804.35C526.16 761.55 620.35 700.08 661.33 678.05L744.37 633.42C775.25 616.82 807.32 598.78 807.32 576.38C807.32 561.92 795.69 550.07 781.89 550.07L724.75 550.07C718.31 550.07 711.92 554.01 708.78 559.92L665.23 641.91C662.19 647.63 657.49 652.54 653.47 654.18C610.06 671.92 506.67 745.12 481.81 784.47L305.68 471.13Z" />
          <circle cx="695.14" cy="411.15" r="43.3" />
          <circle cx="805.04" cy="411.15" r="43.3" />
        </svg>
        <p>Viajan<b>2</b>Juntos</p>
      </div>
    </>
  )
}

/** Levanta el telón cuando el planeta está listo, y avisa para que entre girando. Tocar, deslizar o teclear lo adelanta. */
export function useIntro(planetaListo: boolean, alSalir: () => void) {
  const listo = useRef(planetaListo)
  const sal = useRef<() => void>(() => {})
  const aviso = useRef(alSalir)
  aviso.current = alSalir

  useEffect(() => {
    if (raiz().dataset.intro !== 'entra') return
    const inicio = performance.now()
    const relojes: number[] = []
    const gestos = ['pointerdown', 'wheel', 'keydown'] as const
    const suelta = () => gestos.forEach((gesto) => window.removeEventListener(gesto, adelanta))
    const levanta = () => {
      if (raiz().dataset.intro !== 'entra') return
      suelta()
      window.scrollTo({ top: 0, behavior: 'instant' }) // al recargar a media página, el telón se abre igualmente sobre el planeta
      const de = document.querySelector('.intro-logo')?.getBoundingClientRect()
      const a = document.querySelector('.site-header .logo-mark')?.getBoundingClientRect()
      if (de && a) {
        // El logo de la cabecera va encajado en su caja: se iguala la altura visible.
        const escala = Math.min(a.width / de.width, a.height / de.height)
        raiz().style.setProperty('--intro-x', `${a.x + a.width / 2 - de.x - de.width / 2}px`)
        raiz().style.setProperty('--intro-y', `${a.y + a.height / 2 - de.y - de.height / 2}px`)
        raiz().style.setProperty('--intro-escala', String(escala))
      }
      raiz().dataset.intro = 'sale'
      aviso.current()
      relojes.push(window.setTimeout(() => { delete raiz().dataset.intro }, SALIDA))
    }
    const adelanta = () => levanta()
    sal.current = () => relojes.push(window.setTimeout(levanta, Math.max(0, MINIMO - (performance.now() - inicio))))
    relojes.push(window.setTimeout(levanta, MAXIMO))
    gestos.forEach((gesto) => window.addEventListener(gesto, adelanta, { passive: true }))
    if (listo.current) sal.current()
    return () => { suelta(); relojes.forEach(clearTimeout); sal.current = () => {}; delete raiz().dataset.intro }
  }, [])

  useEffect(() => {
    listo.current = planetaListo
    if (planetaListo) sal.current()
  }, [planetaListo])
}
