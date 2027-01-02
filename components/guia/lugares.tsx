import type { Detalle } from '@/src/data/guias/tipos'
import { FichaSitio } from './ficha-sitio'
import { MapaSitios, type PuntoSitio } from './mapa-sitios'

export const enId = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')

/** Los que tienen punto comprobado, con el número que llevan en su lista: si falta uno, los demás no cambian de número. */
export const puntosDe = (lista: { id: string; nombre: string; grupo?: string }[], sitios: Record<string, Detalle>): PuntoSitio[] =>
  lista.flatMap((s, n) => {
    const en = sitios[s.nombre]?.en
    return en ? [{ ...s, en, numero: n + 1 }] : []
  })

/** Lo que hay que ver en una zona, con su mapa y una ficha por sitio. `antes` distingue las dos veces que sale en la página. */
export function LugaresZona({ zona, lugares, sitios, antes }: { zona: string; lugares: { titulo: string; texto: string }[]; sitios: Record<string, Detalle>; antes: string }) {
  const id = (titulo: string) => `${antes}-${enId(titulo)}`
  const puntos = puntosDe(lugares.map(({ titulo }) => ({ id: id(titulo), nombre: titulo })), sitios)
  return (
    <MapaSitios puntos={puntos} etiqueta={`Mapa de lo que hay que ver en ${zona}`} clase="sitios-zona">
      <ul>
        {lugares.map(({ titulo, texto }, n) => {
          const d = sitios[titulo] ?? {}
          return (
            <FichaSitio
              key={titulo} id={id(titulo)} numero={n + 1} nombre={titulo} foto={d.foto} texto={d.texto ?? texto}
              clave={d.mira ? { tipo: 'mira', texto: d.mira } : undefined}
              precio={d.precio} horario={d.horario} tiempo={d.tiempo} llegar={d.llegar} mapa={d.mapa ?? `${titulo}, ${zona}`} conPunto={!!d.en}
            />
          )
        })}
      </ul>
    </MapaSitios>
  )
}
