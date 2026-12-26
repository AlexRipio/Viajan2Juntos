'use client'

import { useState, type ReactNode } from 'react'

/** En la guía de móvil enseña una cara cada vez. En pantallas anchas salen todas seguidas, sin botones. */
export function Pestanas({ etiqueta, caras }: { etiqueta: string; caras: { nombre: string; dentro: ReactNode }[] }) {
  const [cara, setCara] = useState(0)
  return (
    <>
      <div className="pestanas" role="group" aria-label={etiqueta}>
        {caras.map(({ nombre }, n) => (
          <button type="button" key={nombre} aria-pressed={n === cara} onClick={() => setCara(n)}>{nombre}</button>
        ))}
      </div>
      {caras.map(({ nombre, dentro }, n) => <div className="cara-guia" data-oculta={n !== cara || undefined} key={nombre}>{dentro}</div>)}
    </>
  )
}
