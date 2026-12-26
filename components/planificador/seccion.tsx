import './planificador.css'
import type { Guia } from '@/src/data/guias/tipos'
import { planes } from '@/src/data/planes'
import { Planificador } from './planificador'

/** Cierre de la guía: con unas fechas y un origen, monta vuelos, ruta y hoteles. */
export function SeccionPlanificador({ slug, destino, guia }: { slug: string; destino: string; guia: Guia }) {
  const plan = planes[slug]
  if (!plan) return null
  const hoteles = Object.fromEntries(guia.paradas.map((p) => [p.id, Object.fromEntries(p.dormir.map(([nombre, , texto]) => [nombre, texto]))]))

  return (
    <section className="planificador" id="planificador">
      <div className="section-shell">
        <h2>Tu viaje, montado</h2>
        {/* Hueco de la mascota: de momento, el icono de la marca. */}
        <Planificador destino={destino} plan={plan} hoteles={hoteles} mascota={<img src="/brand/icono-v2.svg" alt="" width="96" height="96" loading="lazy" />} />
      </div>
    </section>
  )
}
