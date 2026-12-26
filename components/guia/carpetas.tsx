import { ArrowRight, BedDouble, MapPin } from 'lucide-react'
import type { ReactNode } from 'react'
import { FotoViaje } from '@/components/album/foto-viaje'
import { enMapa } from '@/src/data/guias'
import type { GuiaMovil } from '@/src/data/guias/movil/tipos'
import type { Guia, Parada, Sitio } from '@/src/data/guias/tipos'
import type { TripImage } from '@/src/data/images'
import { sitioEnMapa } from './parada'

type Carpeta = { id: string; nombre: string; cuenta: string; foto: TripImage; dentro: ReactNode }

/** Una estantería de carpetas con foto. Al tocar una se abre en su propia pantalla (components/guia/guia-movil.tsx). */
function Estanteria({ id, etiqueta, carpetas }: { id: string; etiqueta: string; carpetas: Carpeta[] }) {
  return (
    <div className="solo-guia-movil" id={id} role="region" aria-label={etiqueta}>
      <ul className="carpetas">
        {carpetas.map((c) => (
          <li key={c.id}>
            <a href={`#${c.id}`}>
              <FotoViaje image={c.foto} alt="" loading="lazy" sizes="66vw" />
              <span><strong>{c.nombre}</strong><small>{c.cuenta}</small></span>
            </a>
          </li>
        ))}
      </ul>
      {carpetas.map((c) => (
        <article className="ficha-guia" id={c.id} key={c.id}>
          <h3>{c.nombre}</h3>
          {c.dentro}
        </article>
      ))}
    </div>
  )
}

const cuantos = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`
const fotoDe = (parada: Parada) => (parada.foto ?? parada.fotoMovil)!

const Mapa = ({ href, nombre }: { href: string; nombre: string }) => (
  <a className="boton-mapa" href={href} target="_blank" rel="noreferrer" aria-label={`${nombre}: ver en Google Maps`}><MapPin aria-hidden="true" /> Google Maps</a>
)

function Sitios({ parada, sitios, tipo, booking = {} }: { parada: Parada; sitios: Sitio[]; tipo: 'Dormir' | 'Comer'; booking?: Record<string, string> }) {
  return (
    <ul className="fichas-sitios">
      {sitios.map(([nombre, dato, texto]) => (
        <li key={nombre}>
          <h4>{nombre}</h4>
          <small>{dato}</small>
          <p>{texto}</p>
          <p className="ficha-botones">
            {booking[nombre] && (
              <a className="boton-booking" href={`https://www.booking.com/hotel/lk/${booking[nombre]}.html`} target="_blank" rel="noreferrer" aria-label={`${nombre}: fotos y precios en Booking`}>
                <BedDouble aria-hidden="true" /> Fotos y precios en Booking
              </a>
            )}
            <Mapa href={sitioEnMapa(tipo, nombre, parada.buscar)} nombre={nombre} />
          </p>
        </li>
      ))}
    </ul>
  )
}

export function Carpetas({ guia, movil }: { guia: Guia; movil: GuiaMovil }) {
  const comer = guia.paradas.filter((p) => !movil.sinRestaurantes.includes(p.id))
  return (
    <>
      <Estanteria
        id="visitar-zonas"
        etiqueta="Qué visitar, por zonas"
        carpetas={movil.visitar.map((z) => ({
          id: z.id, nombre: z.nombre, foto: z.foto, cuenta: cuantos(z.lugares.length, 'sitio', 'sitios'),
          dentro: (
            <>
              <ul className="fichas-fotos">
                {z.lugares.map((l) => (
                  <li key={l.nombre}>
                    <FotoViaje image={l.foto} loading="lazy" sizes="66vw" />
                    <h4>{l.nombre}</h4>
                    <small>{l.dato}</small>
                    <p>{l.texto}</p>
                    <p className="ficha-botones"><Mapa href={enMapa(l.mapa)} nombre={l.nombre} /></p>
                  </li>
                ))}
              </ul>
              <p className="ficha-mas">
                {z.paradas.map((id) => <a href={`#${id}`} key={id}>Todo sobre {guia.paradas.find((p) => p.id === id)?.nombre} <ArrowRight aria-hidden="true" /></a>)}
              </p>
            </>
          ),
        }))}
      />
      <Estanteria
        id="dormir-zonas"
        etiqueta="Dónde dormir, por zonas"
        carpetas={guia.paradas.map((p) => ({
          id: `dormir-${p.id}`, nombre: p.nombre, foto: fotoDe(p), cuenta: cuantos(p.dormir.length, 'alojamiento', 'alojamientos'),
          dentro: (
            <>
              <figure><FotoViaje image={fotoDe(p)} loading="lazy" sizes="66vw" /><figcaption>La zona: {fotoDe(p).location}</figcaption></figure>
              <Sitios parada={p} sitios={p.dormir} tipo="Dormir" booking={movil.booking} />
              {p.dormirMas && <p className="ficha-nota">{p.dormirMas}</p>}
            </>
          ),
        }))}
      />
      <Estanteria
        id="platos-carpetas"
        etiqueta="Platos típicos"
        carpetas={movil.platos.map((c) => ({
          id: c.id, nombre: c.nombre, foto: c.platos[0].foto, cuenta: cuantos(c.platos.length, 'plato', 'platos'),
          dentro: (
            <ul className="fichas-fotos">
              {c.platos.map(({ nombre, foto, aviso }) => {
                const plato = guia.platos.find((p) => p.nombre === nombre)!
                return (
                  <li key={nombre}>
                    <FotoViaje image={foto} loading="lazy" sizes="66vw" />
                    {aviso && <em>{aviso}</em>}
                    <h4>{nombre}</h4>
                    {plato.precio && <small>{plato.precio}</small>}
                    <p>{plato.texto}</p>
                  </li>
                )
              })}
            </ul>
          ),
        }))}
      />
      <Estanteria
        id="restaurantes"
        etiqueta="Dónde comer, por zonas"
        carpetas={comer.map((p) => ({
          id: `restaurantes-${p.id}`, nombre: p.nombre, foto: fotoDe(p), cuenta: cuantos(p.comer.length, 'sitio', 'sitios'),
          dentro: (
            <>
              <Sitios parada={p} sitios={p.comer} tipo="Comer" />
              {p.comerMas && <p className="ficha-nota">{p.comerMas}</p>}
            </>
          ),
        }))}
      />
    </>
  )
}

/** Las pantallas que cuelgan de cada paso, en el orden en que se pasan con «Siguiente». */
export const gruposDeFichas = (guia: Guia, movil: GuiaMovil) => [
  { parte: 'paradas', volver: 'Las paradas', siguiente: 'Siguiente parada', lista: guia.paradas.map(({ id, nombre }) => ({ id, nombre })) },
  { parte: 'visitar-zonas', volver: 'Qué visitar', siguiente: 'Siguiente zona', lista: movil.visitar.map(({ id, nombre }) => ({ id, nombre })) },
  { parte: 'dormir-zonas', volver: 'Dónde dormir', siguiente: 'Dormir en', lista: guia.paradas.map(({ id, nombre }) => ({ id: `dormir-${id}`, nombre })) },
  { parte: 'platos-carpetas', volver: 'Qué comer', siguiente: 'Más platos', lista: movil.platos.map(({ id, nombre }) => ({ id, nombre })) },
  { parte: 'restaurantes', volver: 'Restaurantes', siguiente: 'Comer en', lista: guia.paradas.filter((p) => !movil.sinRestaurantes.includes(p.id)).map(({ id, nombre }) => ({ id: `restaurantes-${id}`, nombre })) },
]
