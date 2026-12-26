'use client'

import { useState, type ReactNode } from 'react'

/** En el móvil enseña una cara de la ficha cada vez. En pantallas anchas salen todas seguidas, sin botones. */
export function Pestanas({ etiqueta, caras }: { etiqueta: string; caras: { nombre: string; icono: ReactNode; dentro: ReactNode }[] }) {
  const [cara, setCara] = useState(0)
  return (
    <>
      <div className="pestanas" role="group" aria-label={etiqueta}>
        {caras.map(({ nombre, icono }, n) => (
          <button type="button" key={nombre} aria-pressed={n === cara} onClick={() => setCara(n)}>{icono} {nombre}</button>
        ))}
      </div>
      {caras.map(({ nombre, dentro }, n) => <div className="parada-cara" data-oculta={n !== cara || undefined} key={nombre}>{dentro}</div>)}
    </>
  )
}
