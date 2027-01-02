import type { GuiaMovil } from '@/src/data/guias/movil/tipos'
import type { Detalle, Guia } from '@/src/data/guias/tipos'
import { FichaSitio } from './ficha-sitio'
import { MapaSitios, type PuntoSitio } from './mapa-sitios'
import type { PuntoTodo } from './mapa-todo'

export const enId = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')

/** Los que tienen punto comprobado, con el número que llevan en su lista: si falta uno, los demás no cambian de número. */
export const puntosDe = (lista: { id: string; nombre: string; grupo?: string }[], sitios: Record<string, Detalle>): PuntoSitio[] =>
  lista.flatMap((s, n) => {
    const en = sitios[s.nombre]?.en
    return en ? [{ ...s, en, numero: n + 1 }] : []
  })

/** Completa cada sitio con la foto y la búsqueda de mapa que ya tiene en la guía de móvil. Un sitio puede llevar dos nombres, el de la parada y el del móvil, si comparten ficha. */
export function conFotos(guia: Guia, movil?: GuiaMovil): Guia {
  const { sitios } = guia
  if (!sitios || !movil) return guia
  const extra = new Map(movil.visitar.flatMap((z) => z.lugares).flatMap(({ nombre, foto, mapa }) => (sitios[nombre] ? [[sitios[nombre], { foto, mapa }] as const] : [])))
  return { ...guia, sitios: Object.fromEntries(Object.entries(sitios).map(([nombre, d]) => [nombre, { ...extra.get(d), ...d }])) }
}

/** Lo que hay que ver y dónde comer, con el punto comprobado de cada sitio y el enlace a su ficha. */
export const puntosDeTodo = ({ paradas, mesas, sitios = {} }: { paradas: { nombre: string; ver: { titulo: string; texto: string }[] }[]; mesas?: Guia['mesas']; sitios?: Record<string, Detalle> }): PuntoTodo[] => [
  ...paradas.flatMap((p) => p.ver.map(({ titulo, texto }) => ({ ...sitios[titulo], tipo: 'ver' as const, id: `ver-${enId(titulo)}`, nombre: titulo, zona: p.nombre, texto: sitios[titulo]?.texto ?? texto }))),
  ...(mesas?.grupos ?? []).flatMap((g) => g.sitios.map(({ nombre, zona, texto, pide, precio, horario, foto }) => ({ en: sitios[nombre]?.en, tipo: 'comer' as const, id: `comer-en-${enId(nombre)}`, nombre, zona, texto: pide ?? texto, precio, horario, foto }))),
].flatMap(({ en, tipo, id, nombre, zona, texto, precio, horario, foto }) => (en ? [{ en, tipo, id, nombre, zona, texto, precio, horario, foto }] : []))

/** Lo que hay que ver en una zona, con su mapa y una ficha por sitio. `antes` distingue las dos veces que sale en la página. */
export function LugaresZona({ zona, lugares, sitios, antes }: { zona: string; lugares: { titulo: string; texto: string }[]; sitios: Record<string, Detalle>; antes: string }) {
  const id = (titulo: string) => `${antes}-${enId(titulo)}`
  const puntos = puntosDe(lugares.map(({ titulo }) => ({ id: id(titulo), nombre: titulo })), sitios)
  return (
    <MapaSitios puntos={puntos} etiqueta={`Mapa de lo que hay que ver en ${zona}`} clase="sitios-zona">
      <ul>
        {lugares.map(({ titulo, texto }, n) => {
          const d = sitios[titulo]
          return (
            <FichaSitio
              key={titulo} id={id(titulo)} numero={n + 1} nombre={titulo} foto={d?.foto} texto={d?.texto ?? texto}
              clave={d?.mira ? { tipo: 'mira', texto: d.mira } : undefined}
              precio={d?.precio} horario={d?.horario} tiempo={d?.tiempo} llegar={d?.llegar} mapa={d && (d.mapa ?? `${titulo}, ${zona}`)} conPunto={!!d?.en}
            />
          )
        })}
      </ul>
    </MapaSitios>
  )
}
