'use client'

import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import world from 'world-atlas/countries-110m.json'
import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { MapPin, Maximize2, Minus, Plus, X } from 'lucide-react'
import Link from 'next/link'
import { colorDe } from './album/colores'
import { useZoomMapa } from './mapa-zoom'
import { trips } from '@/data/site'

type CountryFeature = GeoJSON.Feature<GeoJSON.Geometry, { name?: string }> & { id?: string | number }

export function WorldTravelMap() {
  const [activeCountryId, setActiveCountryId] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const zoom = useZoomMapa()
  const zoomGrande = useZoomMapa(expanded)

  const countries = useMemo(
    () =>
      feature(
        world as unknown as Parameters<typeof feature>[0],
        (world as unknown as { objects: { countries: Parameters<typeof feature>[1] } }).objects.countries,
      ) as unknown as GeoJSON.FeatureCollection<GeoJSON.Geometry, { name?: string }>,
    [],
  )

  const countryGroups = useMemo(() => {
    const grouped = new Map<string, {
      id: string
      name: string
      accent: string
      coordinates: [number, number]
      trips: typeof trips
    }>()

    trips.forEach((trip) => {
      const current = grouped.get(trip.mapId)
      if (current) {
        const total = current.trips.length
        current.coordinates = [
          (current.coordinates[0] * total + trip.mapCoordinates[0]) / (total + 1),
          (current.coordinates[1] * total + trip.mapCoordinates[1]) / (total + 1),
        ]
        current.trips.push(trip)
        return
      }

      grouped.set(trip.mapId, {
        id: trip.mapId,
        name: trip.countryGroup,
        accent: trip.accent,
        coordinates: trip.mapCoordinates,
        trips: [trip],
      })
    })

    return Array.from(grouped.values())
  }, [])

  const countryById = useMemo(
    () => new Map(countryGroups.map((country) => [country.id, country])),
    [countryGroups],
  )
  const projection = useMemo(
    () => geoNaturalEarth1().fitExtent([[18, 18], [982, 512]], countries),
    [countries],
  )
  const path = useMemo(() => geoPath(projection), [projection])
  const activeCountry = activeCountryId ? countryById.get(activeCountryId) : undefined

  useEffect(() => {
    if (!expanded) return
    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [expanded])

  const renderMap = (isExpanded = false) => {
    const { mapa, nivel, acercar, alejar } = isExpanded ? zoomGrande : zoom
    return (
    <div className={`world-map-canvas ${isExpanded ? 'world-map-canvas-expanded' : ''}`}>
      <div className="mapa-marco">
      <svg ref={mapa} role="group" aria-label="Mapa del mundo con nuestras guías por país" viewBox="0 0 1000 530">
        <defs>
          <pattern id={isExpanded ? 'map-dots-expanded' : 'map-dots'} width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="currentColor" opacity=".13" />
          </pattern>
        </defs>
        <rect width="1000" height="530" rx={isExpanded ? 18 : 30} fill={`url(#${isExpanded ? 'map-dots-expanded' : 'map-dots'})`} />
        <g>
          {countries.features.map((country, index) => {
            const countryFeature = country as CountryFeature
            const id = String(countryFeature.id ?? '')
            const group = countryById.get(id)
            return (
              <path
                className={`world-country ${group ? 'visited' : ''} ${activeCountryId === id ? 'selected' : ''}`}
                d={path(country) ?? undefined}
                style={group && { fill: colorDe(group.trips[0].slug) }}
                key={`${id}-${index}`}
                onClick={() => group && setActiveCountryId(id)}
                onKeyDown={(event) => {
                  if (group && (event.key === 'Enter' || event.key === ' ')) setActiveCountryId(id)
                }}
                role={group ? 'button' : undefined}
                tabIndex={group ? 0 : undefined}
                aria-label={group ? `Abrir ${group.name}, ${group.trips.length} ${group.trips.length === 1 ? 'guía' : 'guías'}` : undefined}
              />
            )
          })}
        </g>
        <g className="mapa-rutas" aria-hidden="true">
          {countryGroups.map((country, index) => {
            const desde = projection([-3.7, 40.4])
            const hasta = projection(country.coordinates)
            if (!desde || !hasta || country.id === '724') return null
            const alto = Math.min(desde[1], hasta[1]) - Math.abs(hasta[0] - desde[0]) * 0.22 - 14
            const d = `M${desde[0]} ${desde[1]}Q${(desde[0] + hasta[0]) / 2} ${alto} ${hasta[0]} ${hasta[1]}`
            return (
              <g key={country.id} style={{ '--n': index } as CSSProperties}>
                <path className="ruta" d={d} pathLength={100} />
                <path className="ruta-avion" d="M-13-3-8 0l-5 3h4L0 2l-3 8h3l6-8c5 0 9-1 9-2s-4-2-9-2L0-10h-3l3 8-9-1Z" style={{ offsetPath: `path('${d}')` } as CSSProperties} />
              </g>
            )
          })}
        </g>
        <g className="travel-map-markers" aria-label="Países con guía">
          {countryGroups.map((country) => {
            const point = projection(country.coordinates)
            if (!point) return null
            const selected = activeCountryId === country.id
            return (
              <g
                className={`travel-map-marker country-cluster ${selected ? 'selected' : ''}`}
                key={country.id}
                transform={`translate(${point[0]} ${point[1]})`}
                onClick={() => setActiveCountryId(country.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') setActiveCountryId(country.id)
                }}
                role="button"
                tabIndex={0}
                aria-label={`Abrir ${country.name}, ${country.trips.length} ${country.trips.length === 1 ? 'guía' : 'guías'}`}
              >
                <g className="marca">
                <circle className="marca-dedo" r="20" />
                <circle className="marker-wave" r={selected ? 20 : 15} style={{ fill: colorDe(country.trips[0].slug) }} />
                <circle className="marker-core" r={country.trips.length > 1 ? 10 : 8} style={{ fill: colorDe(country.trips[0].slug) }} />
                {country.trips.length > 1 && (
                  <text className="marker-number marker-count" textAnchor="middle" y="4">{country.trips.length}</text>
                )}
                </g>
              </g>
            )
          })}
        </g>
      </svg>
        <div className="mapa-botones">
          <button type="button" className="redondo" onClick={acercar} disabled={nivel === 'cerca'} aria-label="Acercar el mapa"><Plus /></button>
          <button type="button" className="redondo" onClick={alejar} disabled={nivel === 'lejos'} aria-label="Alejar el mapa"><Minus /></button>
        </div>
      </div>

      {activeCountry && (
        <div className="map-active-card map-country-card" style={{ '--fondo': colorDe(activeCountry.trips[0].slug) } as CSSProperties}>
          <button className="map-card-close" onClick={() => setActiveCountryId(null)} type="button" aria-label="Cerrar información">
            <X size={17} />
          </button>
          <span><MapPin size={15} /> Guías de viaje</span>
          <strong>{activeCountry.name}</strong>
          <small>{activeCountry.trips.length} {activeCountry.trips.length === 1 ? 'guía' : 'guías para elegir'}</small>
          <div className="map-country-links">
            {activeCountry.trips.map((trip) => (
              <Link href={`/viajes/${trip.slug}`} key={trip.slug}>
                <span>{trip.title}</span>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
    )
  }

  return (
    <div className="world-map-card">
      <div className="world-map-toolbar">
        <div>
          <span className="eyebrow">Nuestro mundo</span>
          <h3>Explora el mapa sin perderte entre etiquetas</h3>
          <p>{countryGroups.length} países · {trips.length} guías</p>
        </div>
        <button className="map-expand-button" onClick={() => setExpanded(true)} type="button">
          <Maximize2 size={18} /> Ampliar mapa
        </button>
      </div>

      {renderMap()}

      <p className="map-note">
        Acércalo con dos dedos o con los botones y toca un país en color. Si hay varias guías, eliges en la tarjeta.
      </p>

      {expanded && createPortal(
        <div className="world-map-modal" role="dialog" aria-modal="true" aria-label="Mapa de guías ampliado">
          <div className="world-map-modal-panel">
            <div className="world-map-modal-head">
              <div>
                <span className="eyebrow">Atlas Viajan2Juntos</span>
                <strong>El mundo, con espacio para explorarlo</strong>
              </div>
              <button onClick={() => setExpanded(false)} type="button" aria-label="Cerrar mapa ampliado">
                <X size={22} />
              </button>
            </div>
            {renderMap(true)}
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
