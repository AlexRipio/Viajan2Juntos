import '../guia.css'
import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import {
  ArrowDown,
  ArrowRight,
  Backpack,
  BookOpen,
  CalendarDays,
  Camera,
  Car,
  CloudRain,
  Coffee,
  Plane,
  ShieldCheck,
  Wifi,
  WalletCards,
} from 'lucide-react'
import Link from 'next/link'
import { FotoViaje, FranjaFoto } from '@/components/album/foto-viaje'
import { GaleriaFotos } from '@/components/album/galeria-fotos'
import { Portada } from '@/components/album/portada'
import { colorDe, papelDe } from '@/components/album/colores'
import { AdSpace } from '@/components/ad-space'
import { CostaRicaRouteProvider } from '@/components/costa-rica-route-context'
import { CostaRicaExperienceGuide } from '@/components/costa-rica-experience-guide'
import { conMapa, Estantes, gruposDeEstantes } from '@/components/guia/estantes'
import { LugaresZona, puntosDeTodo } from '@/components/guia/lugares'
import { MapaTodo } from '@/components/guia/mapa-todo'
import { camasDeEstantes, DondeDormir } from '@/components/guia/dormir'
import { DondeComer } from '@/components/guia/mesas'
import { FichaParada } from '@/components/guia/parada'
import { GuiaMovil } from '@/components/guia/guia-movil'
import { BotonRevista } from '@/components/revista/boton-revista'
import { JsonLd } from '@/components/json-ld'
import { IatiContextualText, IatiEditorialCard } from '@/components/iati-affiliate'
import { LivingStatement } from '@/components/living-statement'
import { GoogleRouteCard } from '@/components/google-route-card'
import { holaflyAffiliateUrl } from '@/components/holafly-affiliate-card'
import { Carril } from '@/components/album/carril'
import { SeccionPlanificador } from '@/components/planificador/seccion'
import { Reveal } from '@/components/reveal'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { TripSectionNav } from '@/components/trip-section-nav'
import { TravelAutoCarousel } from '@/components/travel-auto-carousel'
import { TripItineraryPlanner } from '@/components/trip-itinerary-planner'
import { TripTimeline } from '@/components/trip-timeline'
import { TripUpdateSignup } from '@/components/trip-update-signup'
import { costaRicaGuides } from '@/src/data/costaRicaGuides'
import { costaRicaExperienceFaq } from '@/src/data/costaRicaExperience'
import { fotosBanco } from '@/src/data/fotosGuia'
import { menuDeGuia } from '@/src/data/guias/menu'
import { extrasCostaRica, mesasDeCostaRica, paradasCostaRica as paradas } from '@/src/data/guias/costa-rica'
import { mesasCostaRica } from '@/src/data/guias/mesas/costa-rica'
import { costaRicaMovil } from '@/src/data/guias/movil/costa-rica'
import { sitiosCostaRica } from '@/src/data/guias/sitios/costa-rica'
import { images } from '@/src/data/images'
import { initialTripData } from '@/src/data/tripData'
import { fotoPublica } from '@/src/data/fotosLocales'
import { contentUpdatedAt, siteLaunchedAt, siteUrl } from '@/src/data/siteSeo'
import { articulo, grafo, metaPagina, migas, preguntas } from '@/src/lib/seo'

const titulo = 'Costa Rica por libre: rutas de 10, 15 y 20 días'
const descripcion = 'Guía de Costa Rica por libre con itinerarios de 10, 15 y 20 días, mapa, lugares, coche, presupuesto, maleta y consejos prácticos.'
const ruta = '/viajes/costa-rica-2026'

export const metadata: Metadata = metaPagina({
  titulo,
  descripcion,
  ruta,
  imagen: { url: fotoPublica(fotosBanco.arenalPrado), alt: fotosBanco.arenalPrado.alt },
  publicado: siteLaunchedAt,
  revisado: contentUpdatedAt,
})

const gallery = [
  images.personalSantaTeresaBeach,
  images.personalMonkeyManuelAntonio,
  images.personalManuelAntonioSunset,
  images.personalMariposaPool,
  images.personalExtremoPark,
  images.personalAtardecerSantaTeresa,
  images.personalSenderismoMonteverde,
  images.personalIslaTortuga,
]

/** Las listas que ya tiene el móvil: cada sitio con su foto y su punto, y los platos. */
const fichasDe = (id: string) => costaRicaMovil.estantes.flatMap((e) => (e.id === id && 'carpetas' in e ? e.carpetas.flatMap(({ lista }) => lista) : []))
const sitios = { ...conMapa(fichasDe('visitar-zonas'), sitiosCostaRica), ...Object.fromEntries(Object.entries(mesasCostaRica).map(([nombre, { en }]) => [nombre, { en }])) }
const platos = fichasDe('platos-carpetas')

const tripSectionNavItems = menuDeGuia({
  guia: 'empezar', cuando: 'cuando', preparar: 'preparar', precios: 'presupuesto', seguro: 'seguro', ver: 'destinos', extras: 'extras',
  dias: 'itinerarios', mapa: 'mapa-ruta', dormir: 'donde-dormir', moverse: 'coche', comer: 'donde-comer', platos: 'platos', trucos: 'experiencia', dudas: 'dudas-experiencia', planificador: 'planificador',
}, { trucos: 'Lo aprendido' })

export default function CostaRicaPage() {
  const trip = initialTripData

  return (
    <main className="album costa-rica-public costa-rica-blog guia-movil" style={{ '--destino': colorDe('costa-rica-2026'), '--papel-guia': papelDe('costa-rica-2026') } as CSSProperties}>
      <JsonLd
        data={grafo(
          articulo({
            titulo,
            descripcion,
            ruta,
            publicado: siteLaunchedAt,
            revisado: contentUpdatedAt,
            imagenes: [fotosBanco.arenalPrado, images.personalSantaTeresaBeach, images.personalMonkeyManuelAntonio].map(fotoPublica),
            sobre: { '@type': 'Country', name: 'Costa Rica' },
          }),
          migas(['Viajes', '/viajes'], ['Costa Rica', ruta]),
          {
            '@type': 'ItemList',
            name: 'Lugares de la ruta por Costa Rica',
            itemListElement: costaRicaGuides.map((guide, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: guide.title,
              url: `${siteUrl}${ruta}/${guide.slug}`,
            })),
          },
          preguntas(costaRicaExperienceFaq),
        )}
      />
      <SiteHeader overlay showTripYears={false} showCostaRicaSections />

      <Portada
        slug="costa-rica-2026"
        titulo="Costa Rica"
        antes={<p className="nota">Nuestra guía para viajar por libre</p>}
        foto={<FotoViaje image={fotosBanco.arenalPrado} sizes="100vw" fetchPriority="high" />}
      >
        <p className="portada-sub">Lo que vimos, lo que aprendimos y la ruta que volveríamos a hacer.</p>
        <div className="portada-botones">
          <a className="button" href="#empezar">Empezar a preparar <ArrowDown size={20} /></a>
          <BotonRevista slug="costa-rica-2026" className="button button-crema">Hojear la revista <BookOpen size={20} /></BotonRevista>
        </div>
        <ul className="portada-datos">
          <li><strong>15–20</strong> días ideales</li>
          <li><strong>4×4</strong> recomendado</li>
          <li><strong>$$$</strong> no es barato</li>
        </ul>
      </Portada>

      <GuiaMovil destino="Costa Rica" capitulos={costaRicaMovil.capitulos} grupos={gruposDeEstantes(costaRicaMovil.estantes)} />

      <TripSectionNav ariaLabel="Secciones de la guía de Costa Rica" items={tripSectionNavItems} />

      <section className="trip-intro-section blog-intro-section" id="empezar">
        <div className="section-shell blog-intro-grid">
          <Reveal className="blog-intro-title">
            <span className="eyebrow">De Andrea y Alejandro</span>
            <h2>Ojalá hubiéramos encontrado una guía así antes de ir.</h2>
          </Reveal>
          <Reveal className="blog-intro-copy" delay={0.1}>
            <p>
              Costa Rica parece pequeño en el mapa, pero <strong>las carreteras cambian todos los cálculos</strong>.
              Entre un volcán y una playa pueden irse muchas horas, y querer verlo todo es la forma más rápida de
              pasarse el viaje dentro del coche.
            </p>
            <p>
              Esta no es una lista de “imprescindibles” escrita desde un escritorio. Ya hemos hecho la ruta completa y
              aquí contamos <strong>qué salió bien, qué fue prescindible, cuánto pagamos y qué cambiaríamos</strong>.
              Cada recomendación personal está separada de los datos que pueden cambiar.
            </p>
            <div className="personal-note">
              <strong>Nuestra idea:</strong> ayudarte a montar tu propio viaje, no convencerte de que copies el nuestro.
            </div>
          </Reveal>
        </div>
      </section>

      <FranjaFoto image={fotosBanco.manuelAntonioAire} />

      <section className="prepare-guide-section" id="cuando">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">El tiempo</span>
            <h2>Cuándo ir.</h2>
          </Reveal>
          <Carril className="prepare-article-grid" etiqueta="Cuándo viajar a Costa Rica">
            <Reveal className="prepare-article">
              <CalendarDays />
              <span>Cuándo ir</span>
              <h3>No hay una única temporada para todo el país.</h3>
              <p>
                En el Pacífico, la época más seca suele ir de diciembre a marzo; el Caribe tiene otro patrón y puede
                funcionar mejor en septiembre y octubre. <strong>Elige la fecha según las zonas</strong>, no según una tabla genérica.
              </p>
              <a href="https://www.visitcostarica.com/planning-your-trip/climate" target="_blank" rel="noreferrer">Clima oficial por regiones <ArrowRight /></a>
            </Reveal>
            <Reveal className="prepare-article">
              <CloudRain />
              <span>Si llueve</span>
              <h3>La lluvia no nos paró</h3>
              <p>Nos mojamos en senderos y cataratas. Chubasquero, muda seca y flexibilidad funcionaron mejor que esperar un día perfecto.</p>
            </Reveal>
          </Carril>
        </div>
      </section>

      <section className="prepare-guide-section" id="preparar">
        <div className="section-shell">
          <Reveal className="prepare-guide-heading">
            <span className="eyebrow">Preparar Costa Rica por libre</span>
            <h2>¿Qué necesitas saber antes de comprar los vuelos?</h2>
            <p>Respuestas directas, con lo importante en negrita y sin esconder la información útil entre párrafos eternos.</p>
          </Reveal>

          <Carril className="prepare-article-grid" etiqueta="Preparar el viaje">
            <Reveal className="prepare-article">
              <BookOpen />
              <span>Qué reservar</span>
              <h3>Parques y ferris antes; playas y tardes libres después.</h3>
              <p>
                En nuestra visita, Místico, Extremo Park y el bosque nuboso exigían o aconsejaban compra online.
                Reserva lo que tenga cupo y <strong>mantén flexibles las playas y actividades que dependen del clima</strong>.
                {' '}Para una ruta con surf, tirolinas y senderismo, también llevaríamos el <IatiContextualText text="seguro de viaje" slug="costa-rica-2026" /> resuelto antes de salir.
              </p>
              <a href="https://serviciosenlinea.sinac.go.cr/" target="_blank" rel="noreferrer">Entradas oficiales SINAC <ArrowRight /></a>
            </Reveal>
          <Reveal className="prepare-article prepare-connectivity-card">
            <Wifi />
            <span>Internet y eSIM</span>
            <h3>Llegar con datos hace el primer día mucho más fácil.</h3>
            <p>
              La usamos para Waze, reservas y avisar al alojamiento. Nosotros fuimos con{' '}
              <a href={holaflyAffiliateUrl} target="_blank" rel="sponsored noopener noreferrer">Holafly</a>:
              con el código <strong>2JUNTOS</strong> tienes un <strong>5% de descuento</strong>.
            </p>
            <a href={holaflyAffiliateUrl} target="_blank" rel="sponsored noopener noreferrer">Ver eSIM para Costa Rica <ArrowRight /></a>
            <small className="affiliate-disclosure">Enlace de afiliación · puede generarnos una comisión sin coste extra para ti.</small>
          </Reveal>
            <Reveal className="prepare-article prepare-packing-link">
              <Backpack />
              <span>Qué llevar</span>
              <h3>Una maleta para lluvia, montaña y playa.</h3>
              <p>Hemos separado la lista completa para que puedas abrirla mientras preparas el equipaje y no mezclarla con la ruta.</p>
              <Link href="/viajes/costa-rica-2026/maleta">Abrir la guía de equipaje <ArrowRight /></Link>
            </Reveal>
          </Carril>
        </div>
      </section>

      <section className="prepare-guide-section" id="presupuesto">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Dinero</span>
            <h2>Cuánto cuesta.</h2>
          </Reveal>
          <Carril className="prepare-article-grid" etiqueta="Cuánto cuesta Costa Rica">
            <Reveal className="prepare-article">
              <WalletCards />
              <span>Cuánto cuesta</span>
              <h3>Presupuesto medio-alto, incluso viajando por libre.</h3>
              <p>
                Lo que más pesó fue coche, alojamiento y actividades. Comer en <strong>sodas locales</strong>, cocinar alguna
                cena y elegir experiencias por su valor real —no por acumular tours— nos ayudó a equilibrarlo.
              </p>
            </Reveal>
            <Reveal className="prepare-article">
              <WalletCards />
              <span>Efectivo</span>
              <h3>El efectivo sigue haciendo falta</h3>
              <p>Pagamos casi todo con tarjeta, pero sodas, souvenirs y un hotel exigieron cash. Con 400 USD fuimos tranquilos.</p>
            </Reveal>
          <Reveal className="prepare-article">
            <Coffee />
              <span>Qué comer</span>
              <h3>Casados, gallo pinto y cocina caribeña.</h3>
              <p>
                El casado de una soda solía rondar 8–10 USD y era un plato completo. Pedimos agua filtrada y cocinamos
                alguna noche; en las zonas turísticas <strong>comparar antes de sentarse</strong> marcó diferencia.
              </p>
            </Reveal>
          </Carril>
        </div>
      </section>

      <IatiEditorialCard slug="costa-rica-2026" scope="internacional" destination="Costa Rica" variant="dark" />

      <section id="destinos">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Parada a parada</span>
            <h2>Qué visitar.</h2>
            <p>Cada sitio con su ficha y su número en el mapa. Al final de cada parada tienes su guía completa.</p>
          </Reveal>
          <nav aria-label="Paradas de la guía">
            <ul className="paradas-indice">{paradas.map((p) => <li key={p.id}><a href={`#${p.id}`}><span>{p.nombre}</span></a></li>)}</ul>
          </nav>
          <div className="paradas">
            {paradas.map((p, i) => <FichaParada parada={p} numero={i + 1} sitios={sitios} mas={{ texto: `La guía completa de ${p.nombre}`, href: `${ruta}/${p.slug}` }} key={p.id} />)}
          </div>
        </div>
      </section>

      <Estantes estantes={costaRicaMovil.estantes} sitios={sitiosCostaRica} />

      <GaleriaFotos fotos={[fotosBanco.fortunaPoza, fotosBanco.manzanilloPlaya]} forma="doble" etiqueta="La Fortuna y el Caribe Sur" />

      <section className="extra-stops-section" id="extras">
        <div className="section-shell">
          <Reveal className="extra-stops-heading">
            <span className="eyebrow">Más allá de nuestra ruta</span>
            <h2>Cinco sitios más.<br /><em>Para cuando te sobren días.</em></h2>
            <p>
              Aparecen una y otra vez en las rutas de otros viajeros. Hemos contrastado accesos y horarios con la
              información oficial de los parques.
            </p>
          </Reveal>
          <LugaresZona zona="Costa Rica" lugares={extrasCostaRica} sitios={sitios} antes="ver" />
          <Reveal className="extra-stops-note">
            <strong>Una ruta no mejora por tener más puntos.</strong>
            <p>Corcovado o Tortuguero pueden ser lo mejor del viaje, pero solo si les das tiempo. Para incluirlos, quitaríamos otra etapa antes de encadenar más horas de coche.</p>
          </Reveal>
        </div>
      </section>

      <CostaRicaRouteProvider>

      <section className="route-options-section" id="itinerarios">
        <div className="section-shell">
          <Reveal className="route-options-heading">
            <span className="eyebrow">Tres viajes posibles</span>
            <h2>¿Tienes 10, 15 o 20 días?</h2>
            <p>No hemos comprimido la misma ruta. Cada opción elimina desvíos para que el viaje siga teniendo sentido.</p>
          </Reveal>
          <TripItineraryPlanner />
        </div>
      </section>

      <section className="itinerary-section" id="diario">
        <div className="section-shell itinerary-grid">
          <Reveal className="itinerary-heading">
            <span className="eyebrow">Nuestro viaje</span>
            <h2>La ruta original, día a día.</h2>
            <p>No es la única forma de hacerlo. Es la nuestra, contada para que puedas quedarte con lo que te sirva.</p>
          </Reveal>
          <Reveal><TripTimeline days={trip.days} /></Reveal>
        </div>
      </section>

      <section id="mapa-ruta">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Toca un punto</span>
            <h2>Todo, en un mapa.</h2>
            <p>La línea une las seis paradas en el orden de la ruta. No es el recorrido exacto.</p>
          </Reveal>
          <MapaTodo puntos={puntosDeTodo({ paradas: [...paradas, { nombre: 'Si te sobran días', ver: extrasCostaRica }], mesas: mesasDeCostaRica, sitios })} destino="Costa Rica" ruta={paradas.map(({ en }) => en)} />
          <GoogleRouteCard />
        </div>
      </section>

      </CostaRicaRouteProvider>

      <section className="living-statement-section costa-guide-statement" aria-label="La idea principal de la guía">
        <Reveal className="section-shell">
          <LivingStatement
            before="Costa Rica se disfruta mejor cuando eliges"
            accent="menos lugares"
            after="y les das mucho más tiempo."
          />
        </Reveal>
      </section>

      <DondeDormir zonas={camasDeEstantes(costaRicaMovil.estantes)} texto="El primero de cada zona es donde dormimos nosotros. Debajo, alternativas de más y de menos precio, por noche y para dos si no dice otra cosa." />

      <section className="prepare-guide-section" id="coche">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">Transporte</span>
            <h2>Cómo moverse.</h2>
          </Reveal>
          <Carril className="prepare-article-grid" etiqueta="Cómo moverse por Costa Rica">
            <Reveal className="prepare-article">
              <Car />
              <span>Cómo moverse</span>
              <h3>El coche da libertad, pero también marca el ritmo.</h3>
              <p>
                Para nuestra ruta, alquilar coche compensó rotundamente. El Suzuki Jimny 4×4 nos dio libertad en montaña,
                accesos secundarios y caminos de tierra. <strong>Usamos Waze</strong> y evitamos los trayectos nocturnos largos.
              </p>
            </Reveal>
            <Reveal className="prepare-article">
              <Car />
              <span>Navegador</span>
              <h3>Waze nos salvó tiempo</h3>
              <p>En carreteras de un carril, un accidente puede bloquear la ruta. Waze reflejó mejor los atascos que Google Maps durante nuestro viaje.</p>
            </Reveal>
            <Reveal className="prepare-article">
              <ShieldCheck />
              <span>Qué coche</span>
              <h3>El 4×4 nos dio tranquilidad</h3>
              <p>No fue necesario en cada carretera, pero sí muy útil en baches, accesos de tierra y el regreso nocturno desde Montezuma.</p>
            </Reveal>
          </Carril>
        </div>
      </section>

      <FranjaFoto image={fotosBanco.monteverdeAtardecer} />

      <div className="section-shell"><AdSpace /></div>

      <DondeComer {...mesasDeCostaRica} sitios={sitios} />

      <section id="platos">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow">A la mesa</span>
            <h2>Lo que hay que probar.</h2>
          </Reveal>
          <Carril className="honest-facts-grid carta" etiqueta="Platos típicos de Costa Rica">
            {platos.map((p) => <Reveal key={p.nombre}><h3>{p.nombre}</h3><p>{p.texto}</p>{p.dato && <strong>{p.dato}</strong>}</Reveal>)}
          </Carril>
        </div>
      </section>

      <CostaRicaExperienceGuide />

      <section className="media-journal-section" id="diario-visual">
        <div className="section-shell">
          <Reveal className="blog-section-heading">
            <span className="eyebrow eyebrow-light">Diario visual</span>
            <h2>Hay lugares que se cuentan mejor con imágenes.</h2>
            <p>Una pausa visual entre carreteras, bosque y costa.</p>
          </Reveal>
        </div>
        <GaleriaFotos fotos={gallery} forma="retratos" etiqueta="Nuestro diario visual de Costa Rica" />
      </section>

      <FranjaFoto image={fotosBanco.puertoViejoBarco} />

      <section className="travel-carousel-section travel-gallery-final" id="galeria-fotos" aria-label="Galería de fotos de Costa Rica">
        <div className="section-shell">
          <Reveal className="split-heading gallery-heading">
            <div><span className="eyebrow">Galería de fotos</span><h2>Así cambia el paisaje durante la ruta.</h2></div>
            <Camera size={34} />
          </Reveal>
          <TravelAutoCarousel />
        </div>
      </section>

      <section className="blog-faq-section" id="dudas-experiencia">
        <div className="section-shell blog-faq-grid">
          <Reveal>
            <span className="eyebrow">Después de volver</span>
            <h2>Lo que nos preocupaba antes de viajar y ahora podemos responder.</h2>
            <p>Son respuestas desde nuestra experiencia. Salud, visados, normas de parques y condiciones de acceso deben comprobarse de nuevo antes de viajar.</p>
          </Reveal>
          <div>
            {costaRicaExperienceFaq.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>
                  {item.answer}
                  {item.question === '¿Tuvimos cobertura?' && (
                    <> Si quieres probarla, <a href={holaflyAffiliateUrl} target="_blank" rel="sponsored noopener noreferrer">Holafly aplica el código 2JUNTOS</a> con un 5% de descuento.</>
                  )}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className="section-shell"><AdSpace compact /></div>

      <SeccionPlanificador slug="costa-rica-2026" destino="Costa Rica" />

      

      <section className="trip-closing">
        <Reveal>
          <span>HASTA LA PRÓXIMA RUTA</span>
          <h2>Gracias por acompañarnos hasta aquí.</h2>
          <Link className="button button-light" href="/viajes">Todas las guías <ArrowRight size={17} /></Link>
          <TripUpdateSignup />
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  )
}
