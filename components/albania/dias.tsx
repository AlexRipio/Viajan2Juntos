'use client'

import { useEffect, useRef, useState } from 'react'
import { FotoViaje } from '@/components/album/foto-viaje'
import { dias } from '@/src/data/albania'

/* La semana, día a día: la foto llena la pantalla y cambia cuando llega la tarjeta de ese día. */
export function Dias() {
  const lista = useRef<HTMLOListElement>(null)
  const [va, setVa] = useState(0)
  /** Las fotos se piden según se avanza, con una de adelanto. */
  const [hasta, setHasta] = useState(0)

  useEffect(() => {
    const tarjetas = [...(lista.current?.children ?? [])] as HTMLElement[]
    const ojo = new IntersectionObserver(
      (entradas) => {
        // Al volver de golpe hacia arriba ninguna tarjeta cruza la línea: se empieza por la primera.
        if (tarjetas[0].getBoundingClientRect().top > window.innerHeight * 0.75) setVa(0)
        entradas.forEach((e) => {
          if (!e.isIntersecting) return
          const n = tarjetas.indexOf(e.target as HTMLElement)
          setVa(n)
          setHasta((antes) => Math.max(antes, n + 1))
        })
      },
      { rootMargin: '-75% 0px -24% 0px' },
    )
    tarjetas.forEach((t) => ojo.observe(t))
    return () => ojo.disconnect()
  }, [])

  return (
    <div className="dias">
      <div className="dias-fondo" aria-hidden="true">
        {dias.map(({ dia, foto }, n) => n <= hasta && (
          <div className={n === va ? 'se-ve' : ''} key={dia}><FotoViaje image={foto} alt="" sizes="100vw" loading="lazy" /></div>
        ))}
        <span className="dias-lugar" key={va}>{dias[va].foto.location}</span>
      </div>
      <ol ref={lista}>
        {dias.map(({ dia, titulo, texto, dato, foto }, n) => (
          <li key={dia}>
            <article className="dia" data-activo={n === va || undefined}>
              {/* En el móvil no hay foto de fondo: cada día lleva la suya */}
              <div className="dia-foto"><FotoViaje image={foto} sizes="92vw" loading="lazy" /></div>
              <span className="dia-numero" aria-hidden="true">{n + 1}</span>
              <span className="nota">{dia} de mayo</span>
              <h3>{titulo}</h3>
              <p>{texto}</p>
              <p className="dia-dato">{dato}</p>
            </article>
          </li>
        ))}
      </ol>
    </div>
  )
}
