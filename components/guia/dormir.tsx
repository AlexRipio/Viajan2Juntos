import { BedDouble, MapPin } from 'lucide-react'
import { FotoViaje } from '@/components/album/foto-viaje'
import { Reveal } from '@/components/reveal'
import type { Estante, Ficha, GuiaMovil } from '@/src/data/guias/movil/tipos'
import type { Guia } from '@/src/data/guias/tipos'
import { sitioEnMapa } from './parada'

type Zona = { nombre: string; lista: Ficha[]; nota?: string }

/** Los alojamientos de cada parada, con sus enlaces. */
export const camasDeGuia = (guia: Guia, movil?: GuiaMovil): Zona[] => guia.paradas.filter((p) => p.dormir.length || p.dormirMas).map((p) => ({
  nombre: p.nombre,
  lista: p.dormir.map(([nombre, dato, texto]) => ({ nombre, dato, texto, mapa: sitioEnMapa('Dormir', nombre, p.buscar), booking: movil?.booking[nombre] })),
  nota: p.dormirMas,
}))

/** Lo mismo, para Costa Rica y Albania, que los tienen en sus estantes del móvil. */
export const camasDeEstantes = (estantes: Estante[]): Zona[] => estantes.flatMap((e) => (e.id === 'dormir-zonas' && 'carpetas' in e ? e.carpetas : []))

/** Dónde dormir, en ordenador. En el móvil, lo mismo sale por carpetas (carpetas.tsx). */
export function DondeDormir({ zonas, texto }: { zonas: Zona[]; texto: string }) {
  return (
    <section id="donde-dormir">
      <div className="section-shell">
        <Reveal className="blog-section-heading">
          <span className="eyebrow">Zona a zona</span>
          <h2>Dónde dormir.</h2>
        </Reveal>
        <p className="mesas-texto">{texto}</p>
        {zonas.map(({ nombre: zona, lista, nota }) => (
          <div className="camas" key={zona}>
            <h3>{zona}</h3>
            <ul>
              {lista.map(({ nombre, foto, aviso, dato, texto: cuenta, mapa, booking = [] }) => (
                <li key={nombre}>
                  {foto && <figure><FotoViaje image={foto} loading="lazy" sizes="380px" />{aviso && <figcaption>{aviso}</figcaption>}</figure>}
                  <div>
                    <h4>{nombre}</h4>
                    {dato && <small>{dato}</small>}
                    <p>{cuenta}</p>
                    <p className="mesas-botones">
                      {booking.map((b) => <a href={b.href} target="_blank" rel="noreferrer" aria-label={`${nombre}: ${b.texto}`} key={b.href}><BedDouble aria-hidden="true" /> {b.texto}</a>)}
                      {mapa && <a href={mapa} target="_blank" rel="noreferrer" aria-label={`${nombre}: ver en Google Maps`}><MapPin aria-hidden="true" /> Google Maps</a>}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            {nota && <p className="sitios-grupo-nota">{nota}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}
