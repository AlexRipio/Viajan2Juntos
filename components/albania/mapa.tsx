import { MapaRuta } from '@/components/mapa-ruta'
import { puntos } from '@/src/data/albania'

/* Ksamil y Butrint están a 4 km: se apartan un poco para que ninguno tape al otro. */
const separa: Record<string, [number, number]> = { ksamil: [33, 27], butrint: [5, 7] }
/* Se abre sobre el sur, donde está casi todo: con el aeropuerto dentro, los puntos se pisan. */
const encuadre = puntos.filter((p) => !p.extra).slice(1).map((p) => p.id)

export function MapaAlbania() {
  return <MapaRuta puntos={puntos} destino="Albania" inicial="ksamil" encuadre={encuadre} separa={separa} />
}
