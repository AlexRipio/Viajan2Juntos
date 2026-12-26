import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import type { Estante } from '@/src/data/guias/movil/tipos'
import { cuantos, Estanteria, Fichas, FotoZona } from './carpetas'

/** Lo mismo que `Carpetas`, para las guías que tienen página propia: Costa Rica y Albania. */
export function Estantes({ estantes }: { estantes: Estante[] }) {
  return estantes.map((e) => 'carpetas' in e ? (
    <Estanteria
      key={e.id}
      id={e.id}
      etiqueta={e.etiqueta}
      carpetas={e.carpetas.map((c) => {
        const conFotos = c.lista.some(({ foto }) => foto)
        return {
          id: c.id, nombre: c.nombre, foto: c.foto, cuenta: cuantos(c.lista.length, c.uno, c.varios),
          dentro: (
            <>
              {!conFotos && <FotoZona foto={c.foto} />}
              <Fichas fotos={conFotos} lista={c.lista} />
              {c.nota && <p className="ficha-nota">{c.nota}</p>}
              {c.mas && <p className="ficha-mas"><Link href={c.mas.href}>{c.mas.texto} <ArrowRight aria-hidden="true" /></Link></p>}
            </>
          ),
        }
      })}
    />
  ) : (
    <div className="solo-guia-movil" id={e.id} role="region" aria-label={e.etiqueta} key={e.id}>
      <div className="ficha-guia" data-vista="">
        <Fichas lista={e.lista} />
        {e.nota && <p className="ficha-nota">{e.nota}</p>}
      </div>
    </div>
  ))
}

export const gruposDeEstantes = (estantes: Estante[]) => estantes.flatMap((e) => 'carpetas' in e
  ? [{ parte: e.id, volver: e.etiqueta, siguiente: e.siguiente, lista: e.carpetas.map(({ id, nombre }) => ({ id, nombre })) }]
  : [])
