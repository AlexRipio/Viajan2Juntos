import type { CSSProperties, ReactNode } from 'react'
import { Dibujo } from './dibujos'
import { colorDe } from './colores'

/* El titular se dibuja letra a letra; los lectores de pantalla y buscadores leen el texto entero. */
export function Titular({ texto, className = '' }: { texto: string; className?: string }) {
  let orden = 0
  return (
    <h1 className={`titular ${className}`}>
      <span className="solo-lectores">{texto}</span>
      <span aria-hidden="true">
        {texto.split(' ').map((palabra, i) => (
          <span className="titular-palabra" key={i}>
            {[...palabra].map((letra, j) => <i style={{ '--orden': orden++ } as CSSProperties} key={j}>{letra}</i>)}
          </span>
        ))}
      </span>
    </h1>
  )
}

/* Portada de álbum: color plano, titular enorme, ilustración y, si la hay, la foto del viaje. */
export function Portada({ slug, titulo, foto, children, antes }: {
  slug: string
  titulo: string
  foto?: ReactNode
  antes?: ReactNode
  children?: ReactNode
}) {
  return (
    <section className="portada" style={{ '--fondo': colorDe(slug) } as CSSProperties}>
      <div className="portada-texto">
        {antes}
        <Titular texto={titulo} className={titulo.length > 16 ? 'titular-largo' : ''} />
        {children}
      </div>
      <div className="portada-lamina">
        {foto && <div className="portada-foto">{foto}</div>}
        <Dibujo slug={slug} />
      </div>
    </section>
  )
}
