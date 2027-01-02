import { ExternalLink, MapPin } from 'lucide-react'
import { FotoViaje } from '@/components/album/foto-viaje'
import { Reveal } from '@/components/reveal'
import { enMapa } from '@/src/data/guias'
import type { Guia } from '@/src/data/guias/tipos'

const enId = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').toLowerCase().replace(/[^a-z0-9]+/g, '-')

const Mapa = ({ nombre, mapa }: { nombre: string; mapa: string }) => (
  <a href={enMapa(mapa)} target="_blank" rel="noreferrer" aria-label={`${nombre}: ver en Google Maps`}><MapPin aria-hidden="true" /> Ver en el mapa</a>
)

/** Dónde comer: cada sitio con su dirección, qué pedir, precio, horario y mapa. */
export function DondeComer({ titulo, texto, grupos, nota }: NonNullable<Guia['mesas']>) {
  return (
    <section id="donde-comer">
      <div className="section-shell">
        <Reveal className="blog-section-heading">
          <span className="eyebrow">A comer</span>
          <h2>{titulo}.</h2>
        </Reveal>
        <p className="mesas-texto">{texto}</p>
        {grupos.map((grupo) => (
          <div className="mesas-grupo" key={grupo.nombre}>
            <h3>{grupo.nombre}</h3>
            <ul className="mesas">
              {grupo.sitios.map(({ nombre, zona, foto, texto: cuenta, pide, direccion, precio, horario, llegar, mapa }) => (
                <li id={`comer-en-${enId(nombre)}`} key={nombre}>
                  {foto && <FotoViaje image={foto} loading="lazy" sizes="(max-width: 760px) 92vw, 560px" />}
                  <div>
                    <h4>{nombre}</h4>
                    <small>{zona}</small>
                    <p>{cuenta}</p>
                    <dl>
                      <div><dt>Qué pedir</dt><dd>{pide}</dd></div>
                      <div><dt>Precio</dt><dd>{precio}</dd></div>
                      <div><dt>Dirección</dt><dd>{direccion}</dd></div>
                      <div><dt>Horario</dt><dd>{horario}</dd></div>
                      <div><dt>Cómo llegar</dt><dd>{llegar}</dd></div>
                    </dl>
                    <p className="mesas-botones"><Mapa nombre={nombre} mapa={mapa} /></p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="mesas-nota">{nota}</p>
      </div>
    </section>
  )
}

/** Planes con lo que cuestan y el enlace oficial para reservar, si lo hay. */
export function PlanesReservas({ titulo, texto, planes, nota }: NonNullable<Guia['reservas']>) {
  return (
    <section id="planes">
      <div className="section-shell">
        <Reveal className="blog-section-heading">
          <span className="eyebrow">Entradas</span>
          <h2>{titulo}.</h2>
        </Reveal>
        <p className="mesas-texto">{texto}</p>
        <ul className="mesas">
          {planes.map(({ nombre, precio, texto: cuenta, enlace, mapa, foto }) => (
            <li id={`plan-${enId(nombre)}`} key={nombre}>
              <FotoViaje image={foto} loading="lazy" sizes="(max-width: 760px) 92vw, 560px" />
              <div>
                <h3>{nombre}</h3>
                <small>{precio}</small>
                <p>{cuenta}</p>
                <p className="mesas-botones">
                  {enlace && <a className="mesas-reserva" href={enlace[1]} target="_blank" rel="noreferrer" aria-label={`${nombre}: ${enlace[0]}`}><ExternalLink aria-hidden="true" /> {enlace[0]}</a>}
                  <Mapa nombre={nombre} mapa={mapa} />
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mesas-nota">{nota}</p>
      </div>
    </section>
  )
}
