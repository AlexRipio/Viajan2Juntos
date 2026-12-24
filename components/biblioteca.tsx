'use client'

import { useState, type CSSProperties } from 'react'
import type { Trip } from '@/data/site'
import { aprenderColor, tapaDe } from './album/colores'
import { Dibujo } from './album/dibujos'
import { rutaCarrusel } from '@/src/data/carruseles'
import { BotonRevista } from './revista/boton-revista'
import { useCarruseles, useRevistas } from './revista/usar-carruseles'

const largo = (texto: string) => Math.max(...texto.split(' ').map((palabra) => palabra.length))

function Tomo({ slug, country, n, enlace, nuevo }: { slug: string; country: string; n: number; enlace?: string; nuevo?: boolean }) {
  const [, repintar] = useState(0)
  const { fondo, letra } = tapaDe(slug)
  const carrusel = useCarruseles().find((c) => c.slug === slug)
  return (
    <li style={{ '--fondo': fondo, '--letra': letra, '--n': n, '--l': largo(country), ...(carrusel && { '--r': 1.25 }) } as CSSProperties}>
      <BotonRevista slug={slug} enlace={enlace} vuela className="tomo" etiqueta={nuevo ? `Abrir la guía de ${country}, por visitar` : `Abrir la revista de ${country}`}>
        <span className="tomo-libro" data-libro aria-hidden="true">
          <span className="lomo"><b>{country}</b></span>
          <span className="tomo-tapa">
            {carrusel ? <img className="tapa-carrusel" src={rutaCarrusel(carrusel, 0)} alt="" onLoad={(evento) => { if (aprenderColor(slug, evento.currentTarget)) repintar((v) => v + 1) }} /> : <><b>{country}</b><Dibujo slug={slug} sizes="(max-width: 760px) 40vw, 200px" /></>}
          </span>
        </span>
      </BotonRevista>
    </li>
  )
}

/* Una pared con huecos de colores y los libros de cara: lo vivido y lo que está por vivir. */
export function Biblioteca({ trips }: { trips: Trip[] }) {
  const futuras = useRevistas().filter(({ visitado }) => !visitado)
  return (
    <div className="libreria">
      <h2>Hemos estado</h2>
      <ul className="balda">
        {trips.map((t, i) => <Tomo slug={t.slug} country={t.country} n={i} enlace={`/viajes/${t.slug}`} key={t.slug} />)}
      </ul>
      <h2>Por visitar</h2>
      <ul className="balda balda-futura">
        {futuras.map(({ slug, nombre, enlace }, i) => <Tomo slug={slug} country={nombre} n={i} enlace={enlace} nuevo key={slug} />)}
        <li className="balda-hueco"><p>Los que nos faltan. A la vuelta, suben de balda.</p></li>
      </ul>
    </div>
  )
}
