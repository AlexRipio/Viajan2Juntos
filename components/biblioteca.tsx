import type { CSSProperties } from 'react'
import type { Trip } from '@/data/site'
import { porVisitar } from '@/src/data/porVisitar'
import { colorDe } from './album/colores'
import { Dibujo } from './album/dibujos'
import { BotonRevista } from './revista/boton-revista'

const altos = [92, 100, 85, 96, 89]

function Tomo({ slug, country, n, enlace, nuevo }: { slug: string; country: string; n: number; enlace?: string; nuevo?: boolean }) {
  return (
    <li className={nuevo ? 'por-visitar' : ''} style={{ '--fondo': colorDe(slug), '--n': n, '--l': country.length, '--alto': `${altos[n % 5]}%` } as CSSProperties}>
      <BotonRevista slug={slug} enlace={enlace} vuela className="tomo" etiqueta={nuevo ? `Abrir la guía de ${country}, por visitar` : `Abrir la revista de ${country}`}>
        <span className="tomo-libro" data-libro aria-hidden="true">
          <span className="lomo"><b>{country}</b></span>
          <span className="tomo-tapa"><b>{country}</b><Dibujo slug={slug} sizes="180px" /></span>
        </span>
      </BotonRevista>
    </li>
  )
}

/* Una librería con dos zonas: lo vivido y lo que está por vivir. */
export function Biblioteca({ trips }: { trips: Trip[] }) {
  return (
    <div className="libreria">
      <h2>Hemos estado</h2>
      <ul className="balda">
        {trips.map((t, i) => <Tomo slug={t.slug} country={t.country} n={i} enlace={`/viajes/${t.slug}`} key={t.slug} />)}
      </ul>
      <h2>Por visitar</h2>
      <ul className="balda balda-futura">
        {porVisitar.map((d, i) => <Tomo slug={d.slug} country={d.country} n={i + 1} nuevo key={d.slug} />)}
        <li className="balda-hueco"><p>Aquí van los sitios a los que aún no hemos ido, con datos y fuentes. Las historias, a la vuelta.</p></li>
      </ul>
    </div>
  )
}
