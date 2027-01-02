import { CalendarDays, Coins, IdCard, type LucideIcon, Plane, Star, Sun, Ticket, TrainFront } from 'lucide-react'

const iconos: [RegExp, LucideIcon][] = [
  [/tiempo/i, CalendarDays], [/época/i, Sun], [/moneda/i, Coins], [/papeles/i, IdCard], [/aeropuerto|llegar/i, Plane], [/moverse/i, TrainFront], [/reserva/i, Ticket],
]

/** Lo principal en grande y, tras el primer punto, punto y coma o dos puntos, el detalle en pequeño. */
const partir = (valor: string) => {
  const [, grande, resto = ''] = valor.match(/^(.+?)(?:[.;:] (.+))?$/)!
  return { grande, detalle: resto && resto[0].toUpperCase() + resto.slice(1) }
}

/** Los cuatro datos con los que se decide un viaje, en una sola tira. */
export function DatosClave({ datos }: { datos: [etiqueta: string, valor: string][] }) {
  return (
    <dl className="section-shell datos-clave">
      {datos.map(([etiqueta, valor]) => {
        const Icono = iconos.find(([es]) => es.test(etiqueta))?.[1] ?? Star
        const { grande, detalle } = partir(valor)
        return (
          <div key={etiqueta}>
            <dt><Icono aria-hidden="true" />{etiqueta}</dt>
            <dd><strong>{grande}</strong>{detalle && <span>{detalle}</span>}</dd>
          </div>
        )
      })}
    </dl>
  )
}
