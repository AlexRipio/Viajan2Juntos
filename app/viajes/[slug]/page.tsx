import '../guia.css'
import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import { ArrowDown, BookOpen, Map, NotebookPen, X } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AdSpace } from '@/components/ad-space'
import { Carril } from '@/components/album/carril'
import { colorDe, papelDe } from '@/components/album/colores'
import { Dibujo } from '@/components/album/dibujos'
import { Foto } from '@/components/album/foto'
import { FotoViaje, FranjaFoto } from '@/components/album/foto-viaje'
import { GaleriaFotos } from '@/components/album/galeria-fotos'
import { Portada } from '@/components/album/portada'
import { Carpetas, gruposDeFichas } from '@/components/guia/carpetas'
import { GuiaMovil } from '@/components/guia/guia-movil'
import { FichaParada } from '@/components/guia/parada'
import { conFotos, enId } from '@/components/guia/lugares'
import { MapaTodo, type PuntoTodo } from '@/components/guia/mapa-todo'
import { DondeComer, PlanesReservas } from '@/components/guia/mesas'
import { Pestanas } from '@/components/guia/pestanas'
import { IatiContextualText, IatiEditorialCard } from '@/components/iati-affiliate'
import { JsonLd } from '@/components/json-ld'
import { LivingStatement } from '@/components/living-statement'
import { MapaRuta, type PuntoRuta } from '@/components/mapa-ruta'
import { SeccionPlanificador } from '@/components/planificador/seccion'
import { Reveal } from '@/components/reveal'
import { BotonRevista } from '@/components/revista/boton-revista'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { TripSectionNav } from '@/components/trip-section-nav'
import { trips } from '@/data/site'
import { fotoPublica } from '@/src/data/fotosLocales'
import { fotosViajes } from '@/src/data/fotosViajes'
import { guias } from '@/src/data/guias'
import { guiasMovil } from '@/src/data/guias/movil'
import type { Apunte, Guia } from '@/src/data/guias/tipos'
import { siteLaunchedAt, siteUrl } from '@/src/data/siteSeo'
import { articulo, grafo, metaPagina, migas, preguntas } from '@/src/lib/seo'

/** Costa Rica y Albania tienen página propia. */
const conPagina = trips.filter(({ slug }) => slug in guias)

export function generateStaticParams() {
  return conPagina.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const trip = conPagina.find((item) => item.slug === slug)
  if (!trip) return {}
  const guia = guias[slug]

  return metaPagina({
    titulo: guia.titulo,
    descripcion: guia.descripcion,
    ruta: `/viajes/${slug}`,
    imagen: { url: fotoPublica(trip.image), alt: trip.image.alt },
    ...(!trip.available && { robots: { index: false, follow: true } }),
    publicado: siteLaunchedAt,
    revisado: guia.revisado,
  })
}

/** Lo que hay que ver y dónde comer, con el punto comprobado de cada sitio y el enlace a su ficha. */
const puntosDeTodo = ({ paradas, mesas, sitios = {} }: Guia): PuntoTodo[] => [
  ...paradas.flatMap((p) => p.ver.map(({ titulo, texto }) => ({ ...sitios[titulo], tipo: 'ver' as const, id: `ver-${enId(titulo)}`, nombre: titulo, zona: p.nombre, texto: sitios[titulo]?.texto ?? texto }))),
  ...(mesas?.grupos ?? []).flatMap((g) => g.sitios.map(({ nombre, zona, pide, precio, horario, foto }) => ({ en: sitios[nombre]?.en, tipo: 'comer' as const, id: `comer-en-${enId(nombre)}`, nombre, zona, texto: pide, precio, horario, foto }))),
].flatMap(({ en, tipo, id, nombre, zona, texto, precio, horario, foto }) => (en ? [{ en, tipo, id, nombre, zona, texto, precio, horario, foto }] : []))

/** Guías con paradas lejos unas de otras: el mapa enseña también la línea de la ruta. */
const deComarca = new Set(['italia-2025', 'sri-lanka-2025', 'filipinas-2024', 'asturias-luarca'])

const fechaCorta = (fecha: string) => fecha.split('-').reverse().join('/')

function Apuntes({ lista, slug, etiqueta }: { lista: Apunte[]; slug: string; etiqueta: string }) {
  return (
    <Carril className="honest-facts-grid" etiqueta={etiqueta}>
      {lista.map(({ titulo, texto }) => (
        <Reveal key={titulo}><h3>{titulo}</h3><p><IatiContextualText text={texto} slug={slug} /></p></Reveal>
      ))}
    </Carril>
  )
}

export default async function GuiaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const trip = conPagina.find((item) => item.slug === slug)
  if (!trip) notFound()
  const movil = guiasMovil[slug]
  const guia = conFotos(guias[slug], movil)
  const ruta = `/viajes/${slug}`
  const fotos = fotosViajes[slug]
  const indice = trips.indexOf(trip)
  const previous = trips[(indice - 1 + trips.length) % trips.length]
  const next = trips[(indice + 1) % trips.length]
  const puntos: PuntoRuta[] = guia.paradas.map((p) => ({ id: p.id, nombre: p.nombre, corto: p.tiempo, en: p.en, texto: p.texto, foto: p.foto, extra: p.aparte }))

  return (
    <main className={`album travel-journal-page destination-blog-guide ${movil ? 'guia-movil' : ''}`} style={{ '--destino': colorDe(slug), '--papel-guia': papelDe(slug) } as CSSProperties}>
      <JsonLd
        data={grafo(
          articulo({
            titulo: guia.titulo,
            descripcion: guia.descripcion,
            ruta,
            publicado: siteLaunchedAt,
            revisado: guia.revisado,
            imagenes: [fotoPublica(trip.image), fotoPublica(fotos.franja)],
            sobre: { '@type': 'Place', name: trip.title },
            fuentes: guia.fuentes.map(({ url }) => url),
          }),
          migas(['Viajes', '/viajes'], [trip.title, ruta]),
          {
            '@type': 'ItemList',
            name: `Qué ver en ${trip.title}`,
            itemListElement: guia.paradas.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.nombre, url: `${siteUrl}${ruta}#${p.id}` })),
          },
          ...(guia.mesas ? [{
            '@type': 'ItemList',
            name: guia.mesas.titulo,
            itemListElement: guia.mesas.grupos.flatMap(({ sitios }) => sitios).map(({ nombre, direccion }, i) => {
              const en = guia.sitios?.[nombre]?.en
              return { '@type': 'ListItem', position: i + 1, name: nombre, description: direccion, ...(en && { item: { '@type': 'FoodEstablishment', name: nombre, address: direccion, url: `${siteUrl}${ruta}#comer-en-${enId(nombre)}`, geo: { '@type': 'GeoCoordinates', latitude: en[0], longitude: en[1] } } }) }
            }),
          }] : []),
          preguntas(guia.dudas.map(({ pregunta, respuesta }) => ({ question: pregunta, answer: respuesta }))),
        )}
      />
      <SiteHeader overlay />

      <Portada
        slug={slug}
        titulo={trip.title}
        antes={<p className="nota">{trip.territory}</p>}
        foto={<Foto image={trip.image} sizes="100vw" fetchPriority="high" />}
      >
        <p className="portada-sub">{guia.entradilla}</p>
        <div className="portada-botones">
          <a className="button" href="#rutas">Ver las rutas <ArrowDown size={20} /></a>
          <BotonRevista slug={slug} className="button button-crema">Hojear la revista <BookOpen size={20} /></BotonRevista>
        </div>
      </Portada>

      {movil && <GuiaMovil destino={trip.title} capitulos={movil.capitulos} grupos={gruposDeFichas(guia, movil)} />}

      <TripSectionNav
        ariaLabel={`Secciones de la guía de ${trip.title}`}
        items={[
          { href: '#historia', label: 'La guía' },
          ...(guia.mesas ? [{ href: '#donde-comer', label: 'Dónde comer' }] : []),
          ...(guia.reservas ? [{ href: '#planes', label: 'Reservas' }] : []),
          { href: '#rutas', label: 'Día a día' },
          { href: '#mapa', label: 'Mapa' },
          { href: '#paradas', label: 'Ver, dormir y comer' },
          { href: '#platos', label: 'Platos' },
          { href: '#trucos', label: 'Trucos' },
          { href: '#moverse', label: 'Moverse' },
          { href: '#cuando', label: 'Cuándo ir' },
          { href: '#presupuesto', label: 'Precios' },
          { href: '#preparar', label: 'Preparar' },
          { href: '#seguro', label: 'Seguro' },
          { href: '#dudas', label: 'Dudas' },
        ]}
      />

      <section className="blog-intro-section" id="historia">
        <div className="section-shell blog-intro-grid">
          <Reveal className="blog-intro-title">
            <span className="eyebrow">Antes de empezar</span>
            <h2>{trip.subtitle}.</h2>
          </Reveal>
          <Reveal className="blog-intro-copy" delay={0.1}>
            {guia.intro.map((p) => <p key={p}>{p}</p>)}
            <p><small>Precios y requisitos revisados el {fechaCorta(guia.revisado)}. Al final tienes de dónde sale cada dato.</small></p>
          </Reveal>
        </div>
        <div className="section-shell journal-facts">
          {guia.datos.map(([etiqueta, valor]) => <div key={etiqueta}><small>{etiqueta}</small><strong>{valor}</strong></div>)}
        </div>
      </section>

      <FranjaFoto image={fotos.franja} />

      {guia.mesas && <DondeComer {...guia.mesas} sitios={guia.sitios} />}
      {guia.reservas && <PlanesReservas {...guia.reservas} sitios={guia.sitios} />}

      <section id="rutas">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Día a día</span>
            <h2>Rutas para copiar y cambiar.</h2>
          </Reveal>
          <div className="rutas-dias">
            <Pestanas
              etiqueta="Elige una ruta"
              caras={guia.rutas.map((r) => ({
                nombre: r.nombre.split(',')[0],
                dentro: (
                  <article className="ruta-dias">
                    <h3>{r.nombre}</h3>
                    <p>{r.para}</p>
                    <dl>{r.dias.map(([cuando, plan]) => <div key={cuando}><dt>{cuando}</dt><dd>{plan}</dd></div>)}</dl>
                  </article>
                ),
              }))}
            />
          </div>
        </div>
      </section>

      <section id="mapa">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Toca un punto</span>
            <h2>{guia.sitios ? 'Todo, en un mapa.' : 'Así queda en el mapa.'}</h2>
          </Reveal>
          {guia.sitios
            ? <MapaTodo puntos={puntosDeTodo(guia)} destino={trip.title} ruta={deComarca.has(slug) ? guia.paradas.filter((p) => !p.aparte).map((p) => p.en) : undefined} />
            : <MapaRuta puntos={puntos} destino={trip.title} nota={`La línea une las paradas en el orden de la guía. No es el recorrido exacto.${guia.paradas.some((p) => p.aparte) ? ' Lo que lleva un más queda fuera de la ruta principal.' : ''}`} />}
        </div>
      </section>

      <section className="living-statement-section" aria-label="La idea del viaje">
        <Reveal className="section-shell"><LivingStatement {...guia.lema} /></Reveal>
      </section>

      <section id="paradas">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Parada a parada</span>
            <h2>Qué ver, dónde dormir y dónde comer.</h2>
            <p>Los precios son por noche, para dos, si no dice otra cosa. Toca un nombre y se abre en Google Maps, con las opiniones de quien ha pasado por allí.</p>
          </Reveal>
          <nav aria-label="Paradas de la guía">
            <ul className="paradas-indice">{guia.paradas.map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`}>
                  {movil && (p.fotoMovil ?? p.foto) && <FotoViaje image={(p.fotoMovil ?? p.foto)!} alt="" loading="lazy" sizes="66vw" />}
                  <span>{p.nombre}</span>
                  {movil && <small>{p.tiempo}</small>}
                </a>
              </li>
            ))}</ul>
          </nav>
          <div className="paradas">
            {guia.paradas.map((p, i) => <FichaParada parada={p} numero={i + 1} sitios={guia.sitios} key={p.id} />)}
          </div>
        </div>
      </section>

      {movil && <Carpetas guia={guia} movil={movil} />}

      <GaleriaFotos forma="doble" fotos={fotos.doble} etiqueta={`Dos fotos de ${trip.title}`} />

      <section id="platos">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">A la mesa</span>
            <h2>Lo que hay que probar.</h2>
          </Reveal>
          <Carril className="honest-facts-grid carta" etiqueta={`Platos típicos de ${trip.title}`}>
            {guia.platos.map((p) => <Reveal key={p.nombre}><h3>{p.nombre}</h3><p>{p.texto}</p>{p.precio && <strong>{p.precio}</strong>}</Reveal>)}
          </Carril>
        </div>
      </section>

      <section id="trucos">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Fuera de lo típico</span>
            <h2>Trucos que casi nadie cuenta.</h2>
          </Reveal>
          <Apuntes lista={guia.trucos} slug={slug} etiqueta={`Trucos para ${trip.title}`} />
        </div>
      </section>

      <section id="historias">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow"><NotebookPen aria-hidden="true" /> Más que una lista</span>
            <h2>Historias que se vienen contigo.</h2>
          </Reveal>
          <Apuntes lista={guia.historias} slug={slug} etiqueta={`Historias de ${trip.title}`} />
        </div>
      </section>

      <div className="section-shell"><AdSpace /></div>

      <section id="moverse">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Transporte</span>
            <h2>Cómo moverse.</h2>
          </Reveal>
          <Apuntes lista={guia.moverse} slug={slug} etiqueta={`Cómo moverse por ${trip.title}`} />
        </div>
      </section>

      <section id="cuando">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">El tiempo</span>
            <h2>Cuándo ir.</h2>
          </Reveal>
          <Apuntes lista={guia.cuando} slug={slug} etiqueta={`Cuándo viajar a ${trip.title}`} />
        </div>
      </section>

      <section id="presupuesto">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Dinero</span>
            <h2>Cuánto cuesta.</h2>
          </Reveal>
          <table className="cuentas">
            <caption className="solo-lectores">Precios orientativos en {trip.title}</caption>
            <tbody>{guia.presupuesto.filas.map(([que, cuanto]) => <tr key={que}><th scope="row">{que}</th><td>{cuanto}</td></tr>)}</tbody>
          </table>
          <p className="cuentas-nota">{guia.presupuesto.nota}</p>
        </div>
      </section>

      <section id="preparar">
        <div className="section-shell dos-bloques">
          <div>
            <Reveal className="blog-section-heading">
              <span className="eyebrow">Antes de salir</span>
              <h2>Déjalo listo en casa.</h2>
            </Reveal>
            <Apuntes lista={guia.preparar} slug={slug} etiqueta="Preparar el viaje" />
          </div>
          <div>
            <Reveal className="blog-section-heading"><h2>Esto, mejor no.</h2></Reveal>
            <ul className="evitar">{guia.evitar.map((e) => <li key={e}><X aria-hidden="true" /><span>{e}</span></li>)}</ul>
          </div>
        </div>
      </section>

      <IatiEditorialCard slug={slug} scope={trip.scope} destination={trip.title} />

      <section className="journal-gallery" id="fotos">
        <div className="section-shell">
          <Reveal className="journal-section-heading">
            <span className="eyebrow">Fotos</span>
            <h2>{trip.title}, en imágenes.</h2>
            <p>Toca una para verla en grande. La autoría está en los <Link href="/creditos">créditos</Link>.</p>
          </Reveal>
        </div>
        <GaleriaFotos forma="mosaico" fotos={fotos.galeria} etiqueta={`Fotos de ${trip.title}`} />
      </section>

      <section className="blog-faq-section" id="dudas">
        <div className="section-shell blog-faq-grid">
          <Reveal>
            <span className="eyebrow">Dudas</span>
            <h2>Lo que todo el mundo pregunta.</h2>
          </Reveal>
          <div>{guia.dudas.map(({ pregunta, respuesta }) => <details key={pregunta}><summary>{pregunta}</summary><p>{respuesta}</p></details>)}</div>
        </div>
      </section>

      <section id="fuentes">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">De dónde sale</span>
            <h2>Fuentes, con su fecha.</h2>
            <p>Avisos oficiales y guías de otros viajeros. Los precios se mueven: antes de pagar, míralos otra vez.</p>
          </Reveal>
          <details>
            <summary>Ver las {guia.fuentes.length} fuentes</summary>
            <ul className="fuentes">
              {guia.fuentes.map((x) => (
                <li key={x.url}>
                  <a href={x.url} target="_blank" rel="noreferrer">{x.nombre}</a>
                  <span>{x.que}</span>
                  <small>{x.oficial ? 'Oficial · ' : ''}{x.fecha}</small>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </section>

      <FranjaFoto image={fotos.cierre} />

      <SeccionPlanificador slug={slug} destino={trip.title} guia={guia} />

      <nav className="journal-neighbours section-shell" aria-label="Otras guías">
        <Link href={`/viajes/${previous.slug}`} style={{ '--fondo': colorDe(previous.slug) } as CSSProperties}><Dibujo slug={previous.slug} /><span><small>Guía anterior</small>{previous.title}</span></Link>
        <Link href="/viajes"><Map /><span><small>Ver el atlas</small>Todas las guías</span></Link>
        <Link href={`/viajes/${next.slug}`} style={{ '--fondo': colorDe(next.slug) } as CSSProperties}><Dibujo slug={next.slug} /><span><small>Siguiente guía</small>{next.title}</span></Link>
      </nav>
      <SiteFooter />
    </main>
  )
}
