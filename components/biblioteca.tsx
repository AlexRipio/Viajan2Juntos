'use client'

import type { CSSProperties } from 'react'
import type { Trip } from '@/data/site'
import { porVisitar } from '@/src/data/porVisitar'
import { tapaDe } from './album/colores'
import { Dibujo } from './album/dibujos'
import { rutaCarrusel } from '@/src/data/carruseles'
import { BotonRevista } from './revista/boton-revista'
import { useCarruseles } from './revista/usar-carruseles'

const largo = (texto: string) => Math.max(...texto.split(' ').map((palabra) => palabra.length))

function Tomo({ slug, country, n, enlace, nuevo }: { slug: string; country: string; n: number; enlace?: string; nuevo?: boolean }) {
  const { fondo, letra } = tapaDe(slug)
  const carrusel = useCarruseles().find((c) => c.slug === slug)
  return (
    <li style={{ '--fondo': fondo, '--letra': letra, '--n': n, '--l': largo(country), ...(carrusel && { '--r': 1.25 }) } as CSSProperties}>
      <BotonRevista slug={slug} enlace={enlace} vuela className="tomo" etiqueta={nuevo ? `Abrir la guía de ${country}, por visitar` : `Abrir la revista de ${country}`}>
        <span className="tomo-libro" data-libro aria-hidden="true">
          <span className="lomo"><b>{country}</b></span>
          <span className="tomo-tapa">
            {carrusel ? <img className="tapa-carrusel" src={rutaCarrusel(carrusel, 0)} alt="" /> : <><b>{country}</b><Dibujo slug={slug} sizes="(max-width: 760px) 40vw, 200px" /></>}
          </span>
        </span>
      </BotonRevista>
    </li>
  )
}

/* Una pared con huecos de colores y los libros de cara: lo vivido y lo que está por vivir. */
export function Biblioteca({ trips }: { trips: Trip[] }) {
  return (
    <div className="libreria">
      <h2>Hemos estado</h2>
      <ul className="balda">
        {trips.map((t, i) => <Tomo slug={t.slug} country={t.country} n={i} enlace={`/viajes/${t.slug}`} key={t.slug} />)}
      </ul>
      <h2>Por visitar</h2>
      <ul className="balda balda-futura">
        {porVisitar.map((d, i) => <Tomo slug={d.slug} country={d.country} n={i} nuevo key={d.slug} />)}
        <li className="balda-hueco"><p>Los que nos faltan. A la vuelta, suben de balda.</p></li>
      </ul>
    </div>
  )
}
