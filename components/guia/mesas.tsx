import { MapPin } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import type { Detalle, Guia } from '@/src/data/guias/tipos'
import { FichaSitio } from './ficha-sitio'
import { enId, puntosDe } from './lugares'
import { MapaSitios } from './mapa-sitios'
import { sitioEnMapa } from './parada'

type Sitios = { sitios?: Record<string, Detalle> }

const quePunto = (sitios: Record<string, Detalle>, nombre: string) => !!sitios[nombre]?.en

/** Restaurantes: un mapa con los sitios numerados y, al lado, la ficha de cada uno. */
export function DondeComer({ titulo, texto, grupos, nota, sitios = {} }: NonNullable<Guia['mesas']> & Sitios) {
  const todas = grupos.flatMap((grupo) => grupo.sitios.map((mesa) => ({ ...mesa, grupo: grupo.nombre })))
  const puntos = puntosDe(todas.map(({ nombre, grupo }) => ({ id: `comer-en-${enId(nombre)}`, nombre, grupo })), sitios)
  const numero = (nombre: string) => todas.findIndex((mesa) => mesa.nombre === nombre) + 1
  return (
    <section id="donde-comer">
      <div className="section-shell">
        <Reveal className="blog-section-heading">
          <span className="eyebrow">Dónde comer</span>
          <h2>{titulo}.</h2>
        </Reveal>
        <p className="mesas-texto">{texto}</p>
        <MapaSitios puntos={puntos} etiqueta={`Mapa: ${titulo}`}>
          {grupos.map((grupo) => (
            <div className="sitios-grupo" key={grupo.nombre}>
              <h3>{grupo.nombre}</h3>
              {grupo.sitios.length > 0 && <ul>
                {grupo.sitios.map(({ nombre, zona, foto, texto: cuenta, pide, direccion, precio, horario, llegar, mapa }) => (
                  <FichaSitio
                    key={nombre} id={`comer-en-${enId(nombre)}`} numero={numero(nombre)} nombre={nombre} zona={zona} foto={foto} texto={cuenta}
                    clave={pide ? { tipo: 'pide', texto: pide } : undefined} precio={precio} horario={horario} direccion={direccion} llegar={llegar} mapa={mapa} conPunto={quePunto(sitios, nombre)}
                  />
                ))}
              </ul>}
              {!!grupo.consejos?.length && (
                <div className="sitios-consejos">
                  <ul>
                    {grupo.consejos.map((c) => (
                      <li key={c.nombre}>
                        <h4>{c.nombre}</h4>
                        <small>{c.dato}</small>
                        <p>{c.texto}</p>
                        {c.zona && <p className="mesas-botones"><a href={sitioEnMapa('Comer', c.nombre, c.zona)} target="_blank" rel="noreferrer" aria-label={`${c.nombre}: ver en Google Maps`}><MapPin aria-hidden="true" /> Google Maps</a></p>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {grupo.nota && <p className="sitios-grupo-nota">{grupo.nota}</p>}
            </div>
          ))}
        </MapaSitios>
        <p className="mesas-nota">{nota}</p>
      </div>
    </section>
  )
}

/** Planes con su punto, lo que cuestan y el enlace oficial para reservar, si lo hay. */
export function PlanesReservas({ titulo, texto, planes, nota, sitios = {} }: NonNullable<Guia['reservas']> & Sitios) {
  const puntos = puntosDe(planes.map(({ nombre }) => ({ id: `plan-${enId(nombre)}`, nombre })), sitios)
  return (
    <section id="planes">
      <div className="section-shell">
        <Reveal className="blog-section-heading">
          <span className="eyebrow">Entradas</span>
          <h2>{titulo}.</h2>
        </Reveal>
        <p className="mesas-texto">{texto}</p>
        <MapaSitios puntos={puntos} etiqueta={`Mapa: ${titulo}`}>
          <ul>
            {planes.map(({ nombre, precio, texto: cuenta, enlace, mapa, foto }, n) => {
              const mas = sitios[nombre]
              return (
                <FichaSitio
                  key={nombre} id={`plan-${enId(nombre)}`} numero={n + 1} nombre={nombre} foto={foto} texto={cuenta} titulo="h3"
                  clave={mas?.mira ? { tipo: 'mira', texto: mas.mira } : undefined}
                  precio={precio} horario={mas?.horario} tiempo={mas?.tiempo} llegar={mas?.llegar} mapa={mas?.mapa ?? mapa} enlace={enlace} conPunto={quePunto(sitios, nombre)}
                />
              )
            })}
          </ul>
        </MapaSitios>
        <p className="mesas-nota">{nota}</p>
      </div>
    </section>
  )
}
