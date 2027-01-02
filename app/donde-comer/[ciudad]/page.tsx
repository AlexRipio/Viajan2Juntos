import '../../viajes/guia.css'
import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import { ArrowDown, Map } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Carril } from '@/components/album/carril'
import { Foto } from '@/components/album/foto'
import { Portada } from '@/components/album/portada'
import { DondeComer } from '@/components/guia/mesas'
import { JsonLd } from '@/components/json-ld'
import { Reveal } from '@/components/reveal'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { dondeComer } from '@/src/data/dondeComer'
import { fotoPublica } from '@/src/data/fotosLocales'
import { articulo, grafo, metaPagina, migas } from '@/src/lib/seo'

export const dynamicParams = false
export const generateStaticParams = () => Object.keys(dondeComer).map((ciudad) => ({ ciudad }))

type Props = { params: Promise<{ ciudad: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ciudad } = await params
  const p = dondeComer[ciudad]
  if (!p) return {}
  return metaPagina({ titulo: p.titulo, descripcion: p.descripcion, ruta: `/donde-comer/${ciudad}`, imagen: { url: fotoPublica(p.foto), alt: p.foto.alt }, publicado: p.publicado, revisado: p.revisado })
}

/** Dónde comer en una ciudad que aún no tiene guía entera. */
export default async function DondeComerPage({ params }: Props) {
  const { ciudad } = await params
  const p = dondeComer[ciudad]
  if (!p) notFound()
  const ruta = `/donde-comer/${ciudad}`
  const sitios = p.mesas.grupos.flatMap((g) => g.sitios)

  return (
    <main className="album travel-journal-page destination-blog-guide" style={{ '--destino': p.color } as CSSProperties}>
      <JsonLd
        data={grafo(
          articulo({ titulo: p.titulo, descripcion: p.descripcion, ruta, publicado: p.publicado, revisado: p.revisado, imagenes: [fotoPublica(p.foto)], sobre: { '@type': 'Place', name: p.ciudad }, fuentes: p.fuentes.map(({ url }) => url) }),
          migas([`Dónde comer en ${p.ciudad}`, ruta]),
          { '@type': 'ItemList', name: `Dónde comer en ${p.ciudad}`, itemListElement: sitios.map(({ nombre, direccion }, i) => ({ '@type': 'ListItem', position: i + 1, name: nombre, description: direccion })) },
        )}
      />
      <SiteHeader overlay />
      <Portada slug={ciudad} titulo={p.ciudad} antes={<p className="nota">Dónde comer · {p.pais}</p>} foto={<Foto image={p.foto} sizes="100vw" fetchPriority="high" />}>
        <p className="portada-sub">{p.entradilla}</p>
        <div className="portada-botones"><a className="button" href="#donde-comer">Ver los sitios <ArrowDown size={20} /></a></div>
      </Portada>

      <DondeComer {...p.mesas} sitios={p.sitios} />

      <section id="consejos">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Antes de sentarte</span>
            <h2>Cuatro cosas que evitan sustos.</h2>
          </Reveal>
          <Carril className="honest-facts-grid" etiqueta={`Consejos para comer en ${p.ciudad}`}>
            {p.consejos.map(({ titulo, texto }) => <Reveal key={titulo}><h3>{titulo}</h3><p>{texto}</p></Reveal>)}
          </Carril>
        </div>
      </section>

      <section id="fuentes">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">De dónde sale</span>
            <h2>Fuentes, con su fecha.</h2>
            <p>Revisado el {p.revisado.split('-').reverse().join('/')}. Los precios se mueven: míralos otra vez antes de ir. Las fotos, en los <Link href="/creditos">créditos</Link>.</p>
          </Reveal>
          <details>
            <summary>Ver las {p.fuentes.length} fuentes</summary>
            <ul className="fuentes">{p.fuentes.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noreferrer">{x.nombre}</a><span>{x.que}</span><small>{x.fecha}</small></li>)}</ul>
          </details>
          <p className="mesas-botones"><Link href="/viajes"><Map aria-hidden="true" /> Ver todas las guías</Link></p>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
