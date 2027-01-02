import { ArrowRight, BedDouble, Lightbulb, Navigation, Utensils } from 'lucide-react'
import Link from 'next/link'
import { FotoViaje } from '@/components/album/foto-viaje'
import { enMapa } from '@/src/data/guias'
import type { Detalle, Parada, Sitio } from '@/src/data/guias/tipos'
import type { TripImage } from '@/src/data/images'
import { LugaresZona } from './lugares'
import { Pestanas } from './pestanas'

/** Lo que es una zona, un puesto suelto o un consejo no se puede buscar por su nombre en el mapa. */
const sinFicha = /^(zona|junto|en el|tu pensión|los puestos|el kottu|las carinderias|mercado nocturno|hostal|hotel de|apartamento|barras|puestos|desayuno|la fuente|borgo|città|veronetta|san zeno|cittadella|pueblo|madfouna|plaza)/i

/** Dónde se abre un sitio en Google Maps: por su nombre o, si es una zona o un consejo, por lo que se busca allí. */
export const sitioEnMapa = (tipo: 'Dormir' | 'Comer', nombre: string, zona: string) =>
  enMapa(sinFicha.test(nombre) ? `${tipo === 'Dormir' ? 'hoteles' : 'restaurantes'} ${nombre.replace(/^zona /i, '')} ${zona}` : `${nombre} ${zona}`)

function Sitios({ titulo, icono, sitios, mas, zona }: { titulo: 'Dormir' | 'Comer'; icono: React.ReactNode; sitios: Sitio[]; mas?: string; zona: string }) {
  return (
    <div className="parada-sitios">
      <h4>{icono} {titulo}</h4>
      <ul>
        {sitios.map(([nombre, dato, texto]) => (
          <li key={nombre}>
            <a href={sitioEnMapa(titulo, nombre, zona)} target="_blank" rel="noreferrer" aria-label={`${nombre}: ver en Google Maps`}>{nombre}</a>
            <small>{dato}</small>
            <p>{texto}</p>
          </li>
        ))}
      </ul>
      {mas && <p className="parada-mas">{mas}</p>}
    </div>
  )
}

const FotoParada = ({ image, clase }: { image: TripImage; clase?: string }) => (
  <figure className={clase}>
    <FotoViaje image={image} loading="lazy" sizes="(max-width: 760px) 66vw, 1180px" />
    <figcaption>{image.location}</figcaption>
  </figure>
)

/** `mas` lleva a la página propia de la parada, si la tiene. */
export function FichaParada({ parada, numero, sitios, mas }: { parada: Parada; numero: number; sitios?: Record<string, Detalle>; mas?: { texto: string; href: string } }) {
  const marca = parada.aparte ? '+' : numero
  const caras = [
    {
      nombre: 'Ver',
      dentro: (
        <>
          <p className="parada-texto">{parada.texto}</p>
          {sitios
            ? <LugaresZona zona={parada.nombre} lugares={parada.ver} sitios={sitios} antes="ver" />
            : <div className="parada-ver">{parada.ver.map((v) => <div key={v.titulo}><h4>{v.titulo}</h4><p>{v.texto}</p></div>)}</div>}
          <div className="parada-truco">
            <Lightbulb aria-hidden="true" />
            <div><h4>El truco</h4><p>{parada.truco}</p></div>
          </div>
          <p className="parada-llegar"><Navigation aria-hidden="true" /><span><strong>Cómo llegar.</strong> {parada.llegar}</span></p>
        </>
      ),
    },
    ...(parada.dormir.length || parada.dormirMas ? [{
      nombre: 'Dormir',
      dentro: <Sitios titulo="Dormir" icono={<BedDouble aria-hidden="true" />} sitios={parada.dormir} mas={parada.dormirMas} zona={parada.buscar} />,
    }] : []),
    ...(parada.comer.length || parada.comerMas ? [{
      nombre: 'Comer',
      dentro: <Sitios titulo="Comer" icono={<Utensils aria-hidden="true" />} sitios={parada.comer} mas={parada.comerMas} zona={parada.buscar} />,
    }] : []),
  ]

  return (
    <article className="parada" id={parada.id}>
      {parada.foto && <FotoParada image={parada.foto} clase={parada.fotoMovil && 'parada-solo-ancho'} />}
      {parada.fotoMovil && <FotoParada image={parada.fotoMovil} clase="parada-solo-movil" />}
      <div className="parada-cuerpo">
        <header className="parada-cabeza">
          <b aria-hidden="true">{marca}</b>
          <h3>{parada.nombre}</h3>
          <p>{parada.tiempo}</p>
        </header>
        <div className="parada-caras"><Pestanas etiqueta={`Qué quieres saber de ${parada.nombre}`} caras={caras} /></div>
        {mas && <p className="parada-pagina"><Link className="button" href={mas.href}>{mas.texto} <ArrowRight aria-hidden="true" size={18} /></Link></p>}
      </div>
    </article>
  )
}
