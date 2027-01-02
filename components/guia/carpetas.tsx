import { ArrowRight, BedDouble, MapPin } from 'lucide-react'
import type { ReactNode } from 'react'
import { FotoViaje } from '@/components/album/foto-viaje'
import { enMapa } from '@/src/data/guias'
import type { Ficha, GuiaMovil } from '@/src/data/guias/movil/tipos'
import type { Guia, Parada } from '@/src/data/guias/tipos'
import type { TripImage } from '@/src/data/images'
import { LugaresZona } from './lugares'
import { sitioEnMapa } from './parada'

type Seccion = { id: string; nombre: string; cuenta: string; foto: TripImage; dentro: ReactNode }

/** Secciones con foto. Al tocar una se entra en su propia pantalla (components/guia/guia-movil.tsx). */
export function Estanteria({ id, etiqueta, carpetas }: { id: string; etiqueta: string; carpetas: Seccion[] }) {
  return (
    <div className="solo-guia-movil" id={id} role="region" aria-label={etiqueta}>
      <h3 className="secciones-titulo">{etiqueta}</h3>
      <ul className="secciones">
        {carpetas.map((c) => (
          <li key={c.id}>
            <a href={`#${c.id}`}>
              <FotoViaje image={c.foto} alt="" loading="lazy" sizes="66vw" />
              <span><strong>{c.nombre}</strong><small>{c.cuenta}</small></span>
              <ArrowRight aria-hidden="true" />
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

export const cuantos = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`
const fotoDe = (parada: Parada) => (parada.fotoMovil ?? parada.foto)!

export const FotoZona = ({ foto }: { foto: TripImage }) => (
  <figure><FotoViaje image={foto} loading="lazy" sizes="66vw" /><figcaption>La zona: {foto.location}</figcaption></figure>
)

const Mapa = ({ href, nombre }: { href: string; nombre: string }) => (
  <a className="boton-mapa" href={href} target="_blank" rel="noreferrer" aria-label={`${nombre}: ver en Google Maps`}><MapPin aria-hidden="true" /> Google Maps</a>
)

/** Lista de sitios o de platos. Con `fotos`, cada uno abre con la suya; quien no la tiene va solo con texto. */
export function Fichas({ lista, fotos }: { lista: Ficha[]; fotos?: boolean }) {
  return (
    <ul className={fotos ? 'fichas-fotos' : 'fichas-sitios'}>
      {lista.map(({ nombre, foto, aviso, dato, texto, mapa, booking = [] }) => (
        <li key={nombre}>
          {foto && <FotoViaje image={foto} loading="lazy" sizes="66vw" />}
          {foto && aviso && <em>{aviso}</em>}
          <h4>{nombre}</h4>
          {dato && <small>{dato}</small>}
          <p>{texto}</p>
          {(mapa || booking.length > 0) && (
            <p className="ficha-botones">
              {booking.map((b) => (
                <a className="boton-booking" href={b.href} target="_blank" rel="noreferrer" aria-label={`${nombre}: ${b.texto}`} key={b.href}><BedDouble aria-hidden="true" /> {b.texto}</a>
              ))}
              {mapa && <Mapa href={mapa} nombre={nombre} />}
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}

const conCama = (guia: Guia) => guia.paradas.filter((p) => p.dormir.length)
/** Con «Dónde comer», los restaurantes ya tienen su ficha allí. */
const conMesa = (guia: Guia, movil: GuiaMovil) => guia.mesas ? [] : guia.paradas.filter((p) => !movil.sinRestaurantes.includes(p.id))

export function Carpetas({ guia, movil }: { guia: Guia; movil: GuiaMovil }) {
  return (
    <>
      <Estanteria
        id="visitar-zonas"
        etiqueta="Qué visitar, por zonas"
        carpetas={movil.visitar.map((z) => ({
          id: z.id, nombre: z.nombre, foto: z.foto, cuenta: cuantos(z.lugares.length, 'sitio', 'sitios'),
          dentro: (
            <>
              {!z.lugares.some(({ foto }) => foto) && <FotoZona foto={z.foto} />}
              {guia.sitios
                ? <LugaresZona zona={z.nombre} lugares={z.lugares.map(({ nombre, texto }) => ({ titulo: nombre, texto }))} sitios={guia.sitios} antes="visita" />
                : <Fichas fotos lista={z.lugares.map((l) => ({ ...l, mapa: enMapa(l.mapa) }))} />}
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
        carpetas={conCama(guia).map((p) => ({
          id: `dormir-${p.id}`, nombre: p.nombre, foto: fotoDe(p), cuenta: cuantos(p.dormir.length, 'opción', 'opciones'),
          dentro: (
            <>
              <FotoZona foto={fotoDe(p)} />
              <Fichas lista={p.dormir.map(([nombre, dato, texto]) => ({ nombre, dato, texto, mapa: sitioEnMapa('Dormir', nombre, p.buscar), booking: movil.booking[nombre] }))} />
              {p.dormirMas && <p className="ficha-nota">{p.dormirMas}</p>}
            </>
          ),
        }))}
      />
      <Estanteria
        id="platos-carpetas"
        etiqueta="Platos típicos"
        carpetas={movil.platos.map((c) => ({
          id: c.id, nombre: c.nombre, foto: c.platos.find(({ foto }) => foto)!.foto!, cuenta: cuantos(c.platos.length, 'plato', 'platos'),
          dentro: (
            <Fichas
              fotos
              lista={c.platos.map(({ nombre, foto, aviso }) => {
                const { texto, precio } = guia.platos.find((p) => p.nombre === nombre)!
                return { nombre, foto, aviso, texto, dato: precio }
              })}
            />
          ),
        }))}
      />
      {!guia.mesas && <Estanteria
        id="restaurantes"
        etiqueta="Dónde probarlos"
        carpetas={conMesa(guia, movil).map((p) => ({
          id: `restaurantes-${p.id}`, nombre: p.nombre, foto: fotoDe(p), cuenta: cuantos(p.comer.length, 'sitio', 'sitios'),
          dentro: (
            <>
              <Fichas lista={p.comer.map(([nombre, dato, texto]) => ({ nombre, dato, texto, mapa: sitioEnMapa('Comer', nombre, p.buscar) }))} />
              {p.comerMas && <p className="ficha-nota">{p.comerMas}</p>}
            </>
          ),
        }))}
      />}
    </>
  )
}

/** Las pantallas que cuelgan de cada paso, en el orden en que se pasan con «Siguiente». */
export const gruposDeFichas = (guia: Guia, movil: GuiaMovil) => [
  { parte: 'paradas', siguiente: 'Siguiente parada', lista: guia.paradas.map(({ id, nombre }) => ({ id, nombre })) },
  { parte: 'visitar-zonas', siguiente: 'Siguiente zona', lista: movil.visitar.map(({ id, nombre }) => ({ id, nombre })) },
  { parte: 'dormir-zonas', siguiente: 'Dormir en', lista: conCama(guia).map(({ id, nombre }) => ({ id: `dormir-${id}`, nombre })) },
  { parte: 'platos-carpetas', siguiente: 'Más platos', lista: movil.platos.map(({ id, nombre }) => ({ id, nombre })) },
  { parte: 'restaurantes', siguiente: 'Comer en', lista: conMesa(guia, movil).map(({ id, nombre }) => ({ id: `restaurantes-${id}`, nombre })) },
]
