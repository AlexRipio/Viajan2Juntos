import type { Metadata } from 'next'
import { ArrowLeft, ArrowUpRight, BedDouble, Binoculars, MapPinned, Utensils } from 'lucide-react'
import Link from 'next/link'
import { CostaRicaPlacesMap } from '@/components/costa-rica-places-map'
import { FotoHotel } from '@/components/album/foto-hotel'
import { FotoViaje } from '@/components/album/foto-viaje'
import { Carril } from '@/components/album/carril'
import { Reveal } from '@/components/reveal'
import { SiteFooter } from '@/components/site-footer'
import { TripSectionNav } from '@/components/trip-section-nav'
import { SiteHeader } from '@/components/site-header'
import { fotosBanco } from '@/src/data/fotosGuia'
import { images, type TripImage } from '@/src/data/images'
import { costaRicaPlaceCategories, costaRicaSavedPlaces } from '@/src/data/costaRicaSavedPlaces'
import { JsonLd } from '@/components/json-ld'
import { grafo, metaPagina, migas } from '@/src/lib/seo'

export const metadata: Metadata = metaPagina({
  titulo: 'Dónde dormir y comer en Costa Rica: lugares recomendados',
  descripcion: 'Alojamientos, sodas, restaurantes y lugares guardados por Viajan2Juntos para preparar una ruta por Costa Rica.',
  ruta: '/viajes/costa-rica-2026/lugares-recomendados',
})

const categoryIcons = {
  Dormir: BedDouble,
  Comer: Utensils,
  'Ver y hacer': Binoculars,
}

/* Si el sitio no tiene foto propia se enseñan las de su zona, por turnos, y el pie dice qué lugar es. */
const f = fotosBanco
const fotosDeZona: Array<[string, TripImage[]]> = [
  ['fortuna', [f.arenalTarde, f.fortunaPoza, f.arenalPrado, f.fortunaPuente, f.fortunaTermas, f.arenalReflejo, f.fortunaRana, f.arenalAmanecer, f.fortunaPerezoso]],
  ['bijagua', [f.rioCeleste]],
  ['monteverde', [f.monteverdeMirador, f.monteverdePuenteRojo, f.monteverdeColibri, f.monteverdePasarela, f.monteverdePuenteVerde, f.monteverdeAtardecer, f.monteverdeSelvatura]],
  ['santa teresa', [f.santaTeresaMonte, f.santaTeresaSurf, images.santaTeresa, f.santaTeresaColumpio]],
  ['nicoya', [f.montezumaCosta]],
  ['manuel antonio', [f.manuelAntonioVista, f.manuelAntonioRocas, f.manuelAntonioPlaya, f.manuelAntonioCapuchino, f.manuelAntonioAire, f.manuelAntonioOrilla, f.manuelAntonioBahia, f.manuelAntonioPunta]],
  ['uvita', [f.uvitaAtardecer]],
  ['osa', [images.corcovadoSirena]],
  ['puerto viejo', [f.puertoViejoAire, f.puertoViejoColumpio, f.cahuitaPerezoso, f.manzanilloPlaya, images.puntaUva, f.puertoViejoCosta, f.cahuitaTucan, images.cahuita, f.manzanilloRefugio]],
  ['caribe norte', [f.tortugueroPlaya]],
  ['alajuela', [f.poasCrater, f.laPazCascada, images.poasNubes, images.poasPanoramica]],
  ['bajos del toro', [f.laPazCascada]],
]

const fotoPorSitio = new Map<(typeof costaRicaSavedPlaces)[number], TripImage>()
const turno = new Map<string, number>()
for (const place of costaRicaSavedPlaces) {
  // Las que se enlazan de la web del hotel también llevan foto de zona, por si fallan.
  if (place.image?.startsWith('/')) continue
  const zona = place.zone.toLowerCase()
  const encontrada = fotosDeZona.find(([nombre]) => zona.includes(nombre))
  if (!encontrada) continue
  const [nombre, fotos] = encontrada
  const vez = turno.get(nombre) ?? 0
  fotoPorSitio.set(place, fotos[vez % fotos.length])
  turno.set(nombre, vez + 1)
}

/* Dormir y comer se reparten por zonas, en el orden de la lista: dentro de cada una van primero los que probamos. */
const nombresDeZona: Array<[string, string]> = [
  ['fortuna', 'La Fortuna'],
  ['monteverde', 'Monteverde'],
  ['santa teresa', 'Santa Teresa'],
  ['manuel antonio', 'Manuel Antonio y Quepos'],
  ['puerto viejo', 'Puerto Viejo'],
  ['alajuela', 'Alajuela y Bajos del Toro'],
  ['bajos del toro', 'Alajuela y Bajos del Toro'],
]

function porZonas(places: typeof costaRicaSavedPlaces) {
  const zonas = new Map<string, typeof costaRicaSavedPlaces>()
  for (const place of places) {
    const nombre = nombresDeZona.find(([clave]) => place.zone.toLowerCase().includes(clave))?.[1] ?? place.zone
    zonas.set(nombre, [...(zonas.get(nombre) ?? []), place])
  }
  // Si casi todas las zonas tienen un solo sitio, repartirlos solo estorba.
  return zonas.size > places.length / 2 ? [['', places] as const] : [...zonas]
}

function FotoDelSitio({ place }: { place: (typeof costaRicaSavedPlaces)[number] }) {
  const foto = fotoPorSitio.get(place)
  const deZona = foto ? (
    <span className="saved-place-image">
      <FotoViaje image={foto} loading="lazy" sizes="(max-width: 760px) 92vw, 34vw" />
      <small>{foto.location}</small>
    </span>
  ) : null
  return place.image ? <FotoHotel src={place.image} alt={place.name} reserva={deZona} /> : deZona
}

export default function CostaRicaSavedPlacesPage() {
  return (
    <main className="album saved-places-page">
      <JsonLd data={grafo(migas(['Viajes', '/viajes'], ['Costa Rica', '/viajes/costa-rica-2026'], ['Lugares recomendados', '/viajes/costa-rica-2026/lugares-recomendados']))} />
      <SiteHeader />
      <section className="saved-places-hero">
        <Reveal className="section-shell saved-places-hero-grid">
          <div className="saved-places-hero-copy">
            <Link href="/viajes/costa-rica-2026"><ArrowLeft /> Volver a Costa Rica</Link>
            <span className="eyebrow">Nuestra lista de Costa Rica</span>
            <h1>Sitios que merece la pena guardar.</h1>
            <p>Primero están los alojamientos y restaurantes que probamos nosotros. Después, otros sitios que tenemos apuntados y que revisaríamos antes de una próxima ruta.</p>
          </div>
          <div className="saved-places-hero-card">
            <MapPinned />
            <strong>{costaRicaSavedPlaces.length}</strong>
            <span>sitios reunidos en el mapa</span>
            <p>Cuando añadamos un alojamiento, una soda o una parada nueva, aparecerá también en el mapa de la guía.</p>
          </div>
        </Reveal>
      </section>

      <TripSectionNav
        ariaLabel="Categorías de lugares recomendados"
        items={[
          { href: '#mapa-completo', label: 'Mapa completo' },
          ...costaRicaPlaceCategories.map((category) => ({ href: `#${category.toLowerCase().replaceAll(' ', '-').replace('y-', '')}`, label: category })),
        ]}
      />

      <section className="saved-places-map-section section-shell" id="mapa-completo">
        <Reveal className="saved-places-map-intro">
          <span className="eyebrow">Todos juntos, de un vistazo</span>
          <h2>Ubica los destinos.</h2>
          <p>Explora el mapa libremente, encuentra tu ubicación y abre cualquier parada en Google Maps cuando quieras llegar hasta ella.</p>
        </Reveal>
        <CostaRicaPlacesMap showListLink={false} />
      </section>

      <section className="saved-places-content section-shell">
        {costaRicaPlaceCategories.map((category) => {
          const Icon = categoryIcons[category]
          const places = costaRicaSavedPlaces.filter((place) => place.category === category)
          const id = category.toLowerCase().replaceAll(' ', '-').replace('y-', '')
          return (
            <div className="saved-places-group" id={id} key={category}>
              <Reveal className="saved-places-heading">
                <Icon />
                <div><span className="eyebrow">{places.length} lugares</span><h2>{category}</h2></div>
              </Reveal>
              {porZonas(places).map(([zona, sitios]) => (
                <div className="saved-places-zona" key={zona || category}>
                  {zona && <h3 className="saved-places-zona-nombre">{zona} <span>{sitios.length === 1 ? '1 sitio' : `${sitios.length} sitios`}</span></h3>}
                  <Carril className="saved-places-grid" etiqueta={zona ? `${category} en ${zona}` : category}>
                    {sitios.map((place, index) => (
                      <Reveal delay={(index % 3) * 0.04} key={`${place.category}-${place.name}`}>
                        <a className="saved-place-card saved-place-card-with-image" href={place.mapUrl} target="_blank" rel="noopener noreferrer">
                          <FotoDelSitio place={place} />
                          <span className="saved-place-body">
                            <span className="saved-place-meta"><span className={`saved-place-status status-${place.status.toLowerCase().replaceAll(' ', '-')}`}>{place.status}</span><small>{place.zone}</small></span>
                            {zona ? <h4 className="saved-place-nombre">{place.name}</h4> : <h3>{place.name}</h3>}
                            <p>{place.note}</p>
                            <strong>Ver ficha en Google Maps <ArrowUpRight /></strong>
                          </span>
                        </a>
                      </Reveal>
                    ))}
                  </Carril>
                </div>
              ))}
            </div>
          )
        })}
      </section>

      <section className="saved-places-note">
        <Reveal className="section-shell">
          <MapPinned />
          <h2>Antes de reservar, échales un vistazo.</h2>
          <p>Comprueba las reseñas recientes, la ubicación, los horarios y el precio final. Si pone “guardado para valorar”, significa que todavía no lo hemos probado nosotros.</p>
          <Link className="button button-light" href="/viajes/costa-rica-2026">Seguir con la guía <ArrowUpRight /></Link>
        </Reveal>
      </section>
      <SiteFooter />
    </main>
  )
}
