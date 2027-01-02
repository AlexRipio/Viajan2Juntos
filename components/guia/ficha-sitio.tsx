import { Clock3, ExternalLink, Hourglass, LocateFixed, MapPin, Navigation, Star, TramFront, Utensils, Wallet, type LucideIcon } from 'lucide-react'
import { FotoViaje } from '@/components/album/foto-viaje'
import { enMapa, hastaAlli } from '@/src/data/guias/enlaces'
import type { TripImage } from '@/src/data/images'

export type DatosSitio = {
  id: string
  numero: number
  nombre: string
  zona?: string
  foto?: TripImage
  texto: string
  /** Lo que no hay que perderse, en una caja aparte. */
  clave?: { tipo: 'pide' | 'mira'; texto: string }
  precio?: string
  horario?: string
  tiempo?: string
  direccion?: string
  llegar?: string
  /** Cómo se busca en Google Maps. Sin esto no es un sitio, sino un consejo, y no lleva botones. */
  mapa?: string
  enlace?: [texto: string, url: string]
  /** Tiene punto en el mapa de al lado. */
  conPunto: boolean
  titulo?: 'h3' | 'h4'
}

/** El importe y su signo no se separan al cambiar de línea. */
const junto = (texto: string) => texto.replace(/ €/g, '\u00a0€')

const Dato = ({ icono: Icono, nombre, valor, ancho }: { icono: LucideIcon; nombre: string; valor?: string; ancho?: boolean }) => valor
  ? <div data-ancho={ancho || undefined}><dt><Icono aria-hidden="true" /> {nombre}</dt><dd>{junto(valor)}</dd></div>
  : null

/** La ficha de un sitio, igual para comer que para visitar: qué es, qué no perderse, los datos y cómo ir. */
export function FichaSitio({ id, numero, nombre, zona, foto, texto, clave, precio, horario, tiempo, direccion, llegar, mapa, enlace, conPunto, titulo: Titulo = 'h4' }: DatosSitio) {
  return (
    <li className="sitio" id={id} tabIndex={-1}>
      {foto && <FotoViaje image={foto} loading="lazy" sizes="(max-width: 760px) 92vw, 620px" />}
      <div className="sitio-cuerpo">
        <header>
          <b className="sitio-numero" aria-hidden="true">{numero}</b>
          <div><Titulo>{nombre}</Titulo>{zona && <small>{zona}</small>}</div>
        </header>
        <p>{junto(texto)}</p>
        {clave && (
          <p className="sitio-clave">
            {clave.tipo === 'pide' ? <Utensils aria-hidden="true" /> : <Star aria-hidden="true" />}
            <span><strong>{clave.tipo === 'pide' ? 'Qué pedir' : 'No te pierdas'}</strong> {junto(clave.texto)}</span>
          </p>
        )}
        <dl>
          <Dato icono={Wallet} nombre="Precio" valor={precio} />
          <Dato icono={Clock3} nombre="Horario" valor={horario} />
          <Dato icono={Hourglass} nombre="Cuánto tiempo" valor={tiempo} />
          <Dato icono={MapPin} nombre="Dirección" valor={direccion} />
          <Dato icono={TramFront} nombre="Cómo llegar" valor={llegar} ancho={!direccion} />
        </dl>
        {mapa && <p className="sitio-botones">
          {enlace && <a className="sitio-principal" href={enlace[1]} target="_blank" rel="noreferrer" aria-label={`${nombre}: ${enlace[0]}`}><ExternalLink aria-hidden="true" /> {enlace[0]}</a>}
          <a className={enlace ? undefined : 'sitio-principal'} href={hastaAlli(mapa)} target="_blank" rel="noreferrer" aria-label={`Ir a ${nombre} con Google Maps`}><Navigation aria-hidden="true" /> Ir hasta allí</a>
          <a href={enMapa(mapa)} target="_blank" rel="noreferrer" aria-label={`${nombre}: ver su ficha en Google Maps`}><MapPin aria-hidden="true" /> Google Maps</a>
          {conPunto && <button type="button" data-centrar={id} aria-label={`Ver ${nombre} en el mapa de la página`}><LocateFixed aria-hidden="true" /> Su punto</button>}
        </p>}
      </div>
    </li>
  )
}
