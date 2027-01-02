import '../guia.css'
import './albania.css'
import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { ArrowDown, ArrowRight, Backpack, BookOpen, Car, HeartPulse, IdCard, ShieldCheck, WalletCards, Wifi } from 'lucide-react'
import Link from 'next/link'
import { AdSpace } from '@/components/ad-space'
import { Billetes, CuentaTotal } from '@/components/albania/billetes'
import { Clima } from '@/components/albania/clima'
import { Dias } from '@/components/albania/dias'
import { Frases } from '@/components/albania/frases'
import { Conversor, Presupuesto } from '@/components/albania/presupuesto'
import { Carril } from '@/components/album/carril'
import { colorDe, papelDe } from '@/components/album/colores'
import { FotoViaje, FranjaFoto } from '@/components/album/foto-viaje'
import { GaleriaFotos } from '@/components/album/galeria-fotos'
import { Portada } from '@/components/album/portada'
import { conMapa, Estantes, gruposDeEstantes } from '@/components/guia/estantes'
import { LugaresZona, puntosDeTodo } from '@/components/guia/lugares'
import { MapaTodo } from '@/components/guia/mapa-todo'
import { camasDeEstantes, DondeDormir } from '@/components/guia/dormir'
import { DondeComer } from '@/components/guia/mesas'
import { GuiaMovil } from '@/components/guia/guia-movil'
import { holaflyAffiliateUrl } from '@/components/holafly-affiliate-card'
import { IatiEditorialCard } from '@/components/iati-affiliate'
import { JsonLd } from '@/components/json-ld'
import { LivingStatement } from '@/components/living-statement'
import { SeccionPlanificador } from '@/components/planificador/seccion'
import { Reveal } from '@/components/reveal'
import { BotonRevista } from '@/components/revista/boton-revista'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { TripSectionNav } from '@/components/trip-section-nav'
import { TripUpdateSignup } from '@/components/trip-update-signup'
import { cuentas, dudas, extras, fuentes, paradas, platos, publicada, vueltas } from '@/src/data/albania'
import { fotosAlbania as f } from '@/src/data/fotosAlbania'
import { fotoPublica } from '@/src/data/fotosLocales'
import { menuDeGuia } from '@/src/data/guias/menu'
import { mesasAlbania, puntosMesasAlbania } from '@/src/data/guias/mesas/albania'
import { sitiosAlbania } from '@/src/data/guias/sitios/albania'
import { albaniaMovil } from '@/src/data/guias/movil/albania'
import { siteUrl } from '@/src/data/siteSeo'
import { articulo, grafo, metaPagina, migas, preguntas } from '@/src/lib/seo'

const ruta = '/viajes/albania'
const titulo = 'Una semana en Albania: ruta, mapa y presupuesto'
const descripcion = 'Guía para preparar una semana en Albania desde Madrid: Ksamil, Butrint, Gjirokastër y el Ojo Azul, con ruta día a día, mapa, precios, clima y consejos.'

export const metadata: Metadata = metaPagina({
  titulo,
  descripcion,
  ruta,
  imagen: { url: fotoPublica(f.islotes), alt: f.islotes.alt },
  publicado: publicada,
  revisado: publicada,
})

const secciones = menuDeGuia({
  guia: 'empezar', cuando: 'clima', preparar: 'preparar', precios: 'cuentas', seguro: 'seguro', ver: 'paradas', extras: 'extras',
  dias: 'ruta', mapa: 'mapa', dormir: 'donde-dormir', moverse: 'vuelta', comer: 'donde-comer', platos: 'comer', trucos: 'dinero-frases', dudas: 'dudas', planificador: 'planificador',
}, { trucos: 'Lek y palabras' })

/** Los sitios de «Qué visitar», con su foto y su búsqueda en el mapa. */
const fichas = albaniaMovil.estantes.flatMap((e) => (e.id === 'visitar-zonas' && 'carpetas' in e ? e.carpetas.flatMap(({ lista }) => lista) : []))

const sitios = { ...conMapa(fichas, sitiosAlbania), ...puntosMesasAlbania }
const comoLugares = (lista: { nombre: string; texto: string }[]) => lista.map(({ nombre, texto }) => ({ titulo: nombre, texto }))

export default function AlbaniaPage() {
  return (
    <main className="album albania guia-movil" style={{ '--destino': colorDe('albania'), '--papel-guia': papelDe('albania') } as CSSProperties}>
      <JsonLd
        data={grafo(
          articulo({
            titulo,
            descripcion,
            ruta,
            publicado: publicada,
            revisado: publicada,
            imagenes: [f.islotes, f.bazar, f.ojoAzul].map(fotoPublica),
            sobre: { '@type': 'Country', name: 'Albania' },
            fuentes: fuentes.map((fuente) => fuente.url),
          }),
          migas(['Viajes', '/viajes'], ['Albania', ruta]),
          {
            '@type': 'ItemList',
            name: 'Qué ver en el sur de Albania',
            itemListElement: paradas.map((parada, i) => ({ '@type': 'ListItem', position: i + 1, name: parada.nombre, url: `${siteUrl}${ruta}#${parada.id}` })),
          },
          preguntas(dudas.map(({ pregunta, respuesta }) => ({ question: pregunta, answer: respuesta }))),
        )}
      />
      <SiteHeader overlay showTripYears={false} />

      <Portada
        slug="albania"
        titulo="Albania"
        antes={<p className="nota">Una semana por libre</p>}
        foto={<FotoViaje image={f.islotes} sizes="100vw" fetchPriority="high" />}
      >
        <p className="portada-sub">Una semana en Ksamil, con vuelos directos desde Madrid, por {cuentas.total} € por persona.</p>
        <div className="portada-botones">
          <a className="button" href="#ruta">Ver la ruta <ArrowDown size={20} /></a>
          <BotonRevista slug="albania" className="button button-crema">Hojear la revista <BookOpen size={20} /></BotonRevista>
        </div>
        <ul className="portada-datos">
          <li><strong>7</strong> noches</li>
          <li><strong>3 h 15</strong> de vuelo</li>
          <li><strong>Mayo</strong> de 2027</li>
        </ul>
      </Portada>

      <GuiaMovil destino="Albania" capitulos={albaniaMovil.capitulos} grupos={gruposDeEstantes(albaniaMovil.estantes)} />

      <TripSectionNav ariaLabel="Secciones de la guía de Albania" items={secciones} />

      <section className="blog-intro-section" id="empezar">
        <div className="section-shell blog-intro-grid">
          <Reveal className="blog-intro-title">
            <span className="eyebrow">Antes de empezar</span>
            <h2>Playa barata, ruinas y muy poca prisa.</h2>
          </Reveal>
          <Reveal className="blog-intro-copy" delay={0.1}>
            <p>
              Albania se puede hacer en una semana y sin gastar mucho, pero hay que cuadrar bien los autobuses. Aquí tienes
              la <strong>ruta, los precios, los horarios y los papeles</strong>, cada cosa con su fuente.
            </p>
            <p>
              La idea es sencilla: dormir toda la semana en <strong>Ksamil</strong>, junto al mar, y salir desde ahí a ver
              ruinas, un manantial y una ciudad de piedra.
            </p>
            <div className="personal-note">
              <strong>Cómo leerla:</strong> los precios llevan la fecha en que se miraron. Si algo no está
              confirmado, pone NO VERIFICADO.
            </div>
          </Reveal>
        </div>
      </section>

      <FranjaFoto image={f.palomas} />

      <section id="clima">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Cuándo ir</span>
            <h2>En mayo hay sol. El mar todavía está fresco.</h2>
            <p>Toca un mes para ver lo que suele hacer en Sarandë, al lado de Ksamil.</p>
          </Reveal>
          <Clima />
        </div>
      </section>

      <section className="prepare-guide-section" id="preparar">
        <div className="section-shell">
          <Reveal className="prepare-guide-heading">
            <span className="eyebrow">Antes de comprar</span>
            <h2>Papeles, dinero y móvil.</h2>
          </Reveal>
          <Carril className="prepare-article-grid" etiqueta="Preparar el viaje">
            <Reveal className="prepare-article">
              <IdCard /><span>Documentos</span>
              <h3>Con el DNI entras. Lleva también el pasaporte.</h3>
              <p>Sin visado para menos de tres meses. El DNI necesita <strong>tres meses de validez</strong>, y si alguna vez lo denunciaste como perdido no te sirve.</p>
              <a href={fuentes[0].url} target="_blank" rel="noreferrer">Aviso de Exteriores <ArrowRight /></a>
            </Reveal>
            <Reveal className="prepare-article">
              <HeartPulse /><span>Salud</span>
              <h3>La tarjeta sanitaria europea no vale.</h3>
              <p>No hay convenio con España, así que <strong>el seguro médico es cosa tuya</strong>. No piden ninguna vacuna y recomiendan beber agua embotellada.</p>
            </Reveal>
            <Reveal className="prepare-article">
              <WalletCards /><span>Dinero</span>
              <h3>Lek en el bolsillo.</h3>
              <p>Cambia en casas autorizadas: los cajeros cobran comisión. Un euro son unos <strong>89 lek</strong>. Si llevas más de 10.000 €, hay que declararlo.</p>
            </Reveal>
            <Reveal className="prepare-article">
              <Wifi /><span>Internet</span>
              <h3>Fuera del roaming gratis de la UE.</h3>
              <p>
                Mira la tarifa de tu operador o lleva una eSIM. Nosotros usamos{' '}
                <a href={holaflyAffiliateUrl} target="_blank" rel="sponsored noopener noreferrer">Holafly</a>, que tiene una
                para Albania: con el código <strong>2JUNTOS</strong> hay un 5% de descuento.
              </p>
              <small className="affiliate-disclosure">Enlace de afiliación: podemos recibir una comisión sin que pagues más.</small>
            </Reveal>
            <Reveal className="prepare-article">
              <Car /><span>Coche</span>
              <h3>Permiso internacional y cero alcohol.</h3>
              <p>Piden el <strong>permiso internacional</strong> además del español. Con una multa pueden retenerte pasaporte y carné unos diez días. En temporada baja, alquilar sale por 15–25 € al día.</p>
            </Reveal>
            <Reveal className="prepare-article">
              <ShieldCheck /><span>Seguridad</span>
              <h3>Tranquilo, con el ojo en la mochila.</h3>
              <p>Exteriores habla de un país seguro en líneas generales, con hurtos en zonas turísticas y <strong>protestas en Tirana</strong> desde octubre de 2026. Emergencias: <strong>112</strong>.</p>
            </Reveal>
            <Reveal className="prepare-article">
              <Backpack /><span>Maleta</span>
              <h3>Bañador, chaqueta y suela que agarre.</h3>
              <p>En mayo la máxima media es de 23 °C y refresca al caer el sol. Mete <strong>calzado con agarre</strong> para Gjirokastër y Butrint.</p>
            </Reveal>
          </Carril>
        </div>
      </section>

      <section id="cuentas">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Precios vistos el {cuentas.vistos}</span>
            <h2>{cuentas.total} € y ya tienes avión y cama.</h2>
          </Reveal>
          <Billetes />
          <Reveal><CuentaTotal /></Reveal>
          <p className="cuentas-nota">Los precios cambian cada día. El alojamiento es Vila Baka, en Booking: 140 € las siete noches para dos personas. No incluye comidas ni traslados.</p>
        </div>
      </section>

      <section id="presupuesto">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Haz tu cuenta</span>
            <h2>¿Cuánto te va a costar de verdad?</h2>
            <p>Los {cuentas.total} € son el avión y la cama. Suma aquí lo demás.</p>
          </Reveal>
          <Presupuesto />
        </div>
      </section>

      <IatiEditorialCard slug="albania" scope="internacional" destination="Albania" variant="dark" />

      <section className="extra-stops-section" id="paradas">
        <div className="section-shell">
          <Reveal className="extra-stops-heading">
            <span className="eyebrow">Qué visitar</span>
            <h2>Cinco sitios para una semana.</h2>
          </Reveal>
          <LugaresZona zona="el sur de Albania" lugares={comoLugares(paradas)} sitios={sitios} antes="ver" />
          <p className="cuentas-nota">De dónde sale: {paradas.map((p, i) => <span key={p.id} id={p.id}>{i > 0 && ', '}<a href={p.fuente} target="_blank" rel="noreferrer">{p.nombre}</a></span>)}.</p>
        </div>
      </section>

      <Estantes estantes={albaniaMovil.estantes} sitios={sitiosAlbania} />

      <GaleriaFotos fotos={[f.busto, f.sarandaMar]} forma="doble" etiqueta="Butrint y Sarandë" />

      <section id="extras">
        <div className="section-shell">
          <Reveal className="extra-stops-heading">
            <span className="eyebrow">Si tienes más días</span>
            <h2>Más Albania, si te quedas.</h2>
          </Reveal>
          <LugaresZona zona="Albania" lugares={comoLugares(extras)} sitios={sitios} antes="ver" />
        </div>
      </section>

      <section className="living-statement-section" aria-label="La idea de la ruta">
        <Reveal className="section-shell">
          <LivingStatement before="Una sola cama, cinco sitios" accent="muy distintos" after="y ninguna maleta que rehacer." />
        </Reveal>
      </section>

      <section className="dias-seccion" id="ruta">
        <div className="section-shell dias-titulo">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Del 5 al 12 de mayo de 2027</span>
            <h2>La semana, día a día.</h2>
          </Reveal>
        </div>
        <Dias />
      </section>

      <section id="mapa">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Toca un punto</span>
            <h2>Todo, en un mapa.</h2>
          </Reveal>
          <MapaTodo puntos={puntosDeTodo({ paradas: [{ nombre: 'Sur de Albania', ver: comoLugares(paradas) }, { nombre: 'Si tienes más días', ver: comoLugares(extras) }], mesas: mesasAlbania, sitios })} destino="Albania" />
        </div>
      </section>

      <DondeDormir zonas={camasDeEstantes(albaniaMovil.estantes)} texto="La base es Ksamil. Los precios se mueven mucho en verano: míralos con tus fechas." />

      <section id="vuelta">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Cuidado con la vuelta</span>
            <h2>El avión sale a las 12:05 y Ksamil está a 262 km.</h2>
            <p>El primer autobús del miércoles llegaría al aeropuerto a las 11:35. Hay que marcharse el martes, y hay dos maneras.</p>
          </Reveal>
          <div className="vueltas">
            {vueltas.map((v) => (
              <Reveal className="vuelta" key={v.titulo}>
                <span className="nota">{v.lema}</span>
                <h3>{v.titulo}</h3>
                <ol>{v.pasos.map(([hora, que]) => <li key={hora + que}><b>{hora}</b><span>{que}</span></li>)}</ol>
                <p><strong>A favor.</strong> {v.bueno}</p>
                <p><strong>En contra.</strong> {v.malo}</p>
              </Reveal>
            ))}
          </div>
          <p className="cuentas-nota">Horarios vistos el 23/12/2026 en Gjirafa Travel. Los de mayo pueden cambiar: míralos antes de comprar el vuelo.</p>
        </div>
      </section>

      <div className="section-shell"><AdSpace /></div>

      <DondeComer {...mesasAlbania} sitios={sitios} />

      <section id="comer">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Comer</span>
            <h2>Seis cosas para pedir en la mesa.</h2>
          </Reveal>
          <Carril className="honest-facts-grid carta" etiqueta="Platos albaneses">
            {platos.map((p) => <Reveal key={p.nombre}><h3>{p.nombre}</h3><p>{p.texto}</p><strong>{p.precio}</strong></Reveal>)}
          </Carril>
        </div>
      </section>

      <FranjaFoto image={f.castillo} />

      <section id="dinero-frases">
        <div className="section-shell lek-y-frases">
          <Reveal>
            <span className="eyebrow">Dinero</span>
            <h2>¿Cuánto es eso en euros?</h2>
            <Conversor />
          </Reveal>
          <Reveal delay={0.1}>
            <span className="eyebrow">Ocho palabras</span>
            <h2>Adivina y dale la vuelta.</h2>
            <Frases />
          </Reveal>
        </div>
      </section>

      <GaleriaFotos fotos={[f.sombrillas, f.calle, f.barca, f.saranda, f.tejados, f.columnas, f.pulebardha, f.berat]} forma="mosaico" etiqueta="Fotos de Albania" />

      <section className="blog-faq-section" id="dudas">
        <div className="section-shell blog-faq-grid">
          <Reveal>
            <span className="eyebrow">Dudas</span>
            <h2>Lo que preguntarías antes de ir.</h2>
          </Reveal>
          <div>
            {dudas.map(({ pregunta, respuesta }) => <details key={pregunta}><summary>{pregunta}</summary><p>{respuesta}</p></details>)}
          </div>
        </div>
      </section>

      <section id="fuentes">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">De dónde sale todo</span>
            <h2>Nuestras fuentes, con su fecha.</h2>
          </Reveal>
          <details>
            <summary>Ver las {fuentes.length} fuentes</summary>
            <ul className="fuentes">
            {fuentes.map((x) => (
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

      <SeccionPlanificador slug="albania" destino="Albania" />

      

      <section className="trip-closing">
        <Reveal>
          <span>Hasta la próxima ruta</span>
          <h2>Buen viaje. Y date un baño en Ksamil.</h2>
          <Link className="button button-light" href="/viajes">Ver todas las guías <ArrowRight size={17} /></Link>
          <TripUpdateSignup />
        </Reveal>
      </section>
      <SiteFooter />
    </main>
  )
}
