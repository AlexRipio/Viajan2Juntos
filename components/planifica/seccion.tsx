import './planifica.css'
import { mapas } from './datos'
import { Planifica } from './planifica'

/** Explorador de guías de la portada. Solo ofrece las que ya tienen plan. */
export function SeccionPlanifica() {
  return mapas.length ? <Planifica mapas={mapas} /> : null
}
