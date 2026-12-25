'use client'

import { ChevronDown, Compass, Menu, ShieldCheck, Wifi, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState, type CSSProperties } from 'react'
import { colorDe } from './album/colores'
import { Dibujo } from './album/dibujos'
import { Logo } from './logo'
import { trips, type Trip } from '@/data/site'

type CountryGroup = { country: string; trips: Trip[] }
type ContinentGroup = { continent: Trip['continent']; countries: CountryGroup[] }

const continentOrder: Trip['continent'][] = ['América', 'Europa', 'Asia', 'África']

const travelNavigation: ContinentGroup[] = continentOrder
  .map((continent) => {
    const countries = new Map<string, Trip[]>()
    trips.filter((trip) => trip.continent === continent).forEach((trip) => {
      countries.set(trip.countryGroup, [...(countries.get(trip.countryGroup) ?? []), trip])
    })
    return {
      continent,
      countries: [...countries].map(([country, countryTrips]) => ({ country, trips: countryTrips })),
    }
  })
  .filter((group) => group.countries.length)

export function SiteHeader({
  overlay = false,
}: {
  overlay?: boolean
  showTripYears?: boolean
  showCostaRicaSections?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [tripsOpen, setTripsOpen] = useState(false)

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', close)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', close)
    }
  }, [open])

  const closeDrawer = () => setOpen(false)

  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <header className={`site-header ${overlay ? 'site-header-overlay' : ''}`}>
        <div className="nav-shell">
          <Logo light={overlay} />
          <div className="header-caption">Guías, rutas y trucos de Andrea & Alejandro</div>
          <button className="menu-toggle menu-toggle-visible" type="button" onClick={() => setOpen(true)} aria-label="Abrir menú">
            <Menu />
            <span>Menú</span>
          </button>
        </div>
      </header>

      <div className={`drawer-backdrop ${open ? 'open' : ''}`} onClick={closeDrawer} />
      <aside className={`nav-drawer ${open ? 'open' : ''}`} aria-hidden={!open} inert={!open} aria-label="Menú principal">
        <div className="drawer-head">
          <span>Explorar Viajan2Juntos</span>
          <button type="button" onClick={closeDrawer} aria-label="Cerrar menú"><X /></button>
        </div>

        <div className="drawer-scroll-area">
          <nav aria-label="Navegación principal">
            <Link className="drawer-main-link" href="/" onClick={closeDrawer}>Inicio</Link>

            <div className="drawer-main-row">
              <Link className="drawer-main-link" href="/viajes" onClick={closeDrawer}>Guías de viaje</Link>
              <button
                className="drawer-expand-button"
                type="button"
                onClick={() => setTripsOpen((value) => !value)}
                aria-expanded={tripsOpen}
                aria-controls="drawer-travel-tree"
                aria-label={tripsOpen ? 'Ocultar destinos' : 'Mostrar destinos'}
              >
                <ChevronDown className={tripsOpen ? 'rotated' : ''} />
              </button>
            </div>

            <div className={`drawer-travel-tree ${tripsOpen ? 'open' : ''}`} id="drawer-travel-tree">
              <Link className="drawer-all-trips" href="/viajes" onClick={closeDrawer}>
                <span>Ver el atlas completo</span><small>Todas las guías en una página</small>
              </Link>

              {travelNavigation.map((continent) => (
                <details className="drawer-continent" key={continent.continent}>
                  <summary>
                    <span>{continent.continent}</span>
                    <small>{continent.countries.length} {continent.countries.length === 1 ? 'país' : 'países'}</small>
                    <ChevronDown />
                  </summary>
                  <div className="drawer-continent-content">
                    {continent.countries.map((country) => (
                      <details className="drawer-country" key={country.country} open={country.trips.length === 1}>
                        <summary>
                          <span>{country.country}</span>
                          <small>{country.trips.length} {country.trips.length === 1 ? 'guía' : 'guías'}</small>
                          <ChevronDown />
                        </summary>
                        <div className="drawer-country-trips">
                          {country.trips.map((trip) => (
                            <Link href={`/viajes/${trip.slug}`} onClick={closeDrawer} key={trip.slug} style={{ '--fondo': colorDe(trip.slug) } as CSSProperties}>
                              <Dibujo slug={trip.slug} />
                              <span>
                                <strong>{trip.title}</strong>
                                <small>{trip.subtitle}</small>
                              </span>
                            </Link>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>
                </details>
              ))}
            </div>

            <Link className="drawer-main-link" href="/#mapa" onClick={closeDrawer}>Mapa del mundo</Link>
            <Link className="drawer-main-link" href="/nosotros" onClick={closeDrawer}>Conócenos</Link>
          </nav>

          <Link className="drawer-secondary-link" href="/seguro-de-viaje" onClick={closeDrawer}>
            <ShieldCheck />
            <span><strong>Seguro de viaje</strong><small>5% de descuento con IATI</small></span>
            <span aria-hidden="true">→</span>
          </Link>

          <a
            className="drawer-secondary-link drawer-holafly-link"
            href="https://holafly.sjv.io/c/7542907/3856277/24764"
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={closeDrawer}
            data-analytics-event="affiliate_click"
            data-analytics-label="holafly_navigation"
          >
            <Wifi />
            <span><strong>Internet de viaje</strong><small>Código 2JUNTOS · 5% de descuento</small></span>
            <span aria-hidden="true">→</span>
          </a>

          <div className="drawer-signoff"><Compass /> Dos personas, una brújula y muchas historias.</div>
        </div>
      </aside>
      <span id="contenido" tabIndex={-1} />
    </>
  )
}
