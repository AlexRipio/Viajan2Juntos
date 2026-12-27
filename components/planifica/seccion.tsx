import './planifica.css'
import { mapas } from './datos'
import { Planifica } from './planifica'

/** Entrada al planificador desde la portada. Solo ofrece las guías que ya lo tienen. */
export function SeccionPlanifica() {
  if (!mapas.length) return null
  return (
    <section className="planifica" id="planificador" aria-labelledby="planifica-titulo">
      <Planifica mapas={mapas} />
    </section>
  )
}
