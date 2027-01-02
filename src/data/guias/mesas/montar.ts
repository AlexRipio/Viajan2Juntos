import type { Consejo, Detalle, Guia, Mesa, Parada } from '../tipos'

/** Lo comprobado de un restaurante. El nombre y el texto ya están en la parada: aquí solo va lo que falta. Sin `en`, su ficha sale sin punto. */
export type FichaMesa = Partial<Omit<Mesa, 'nombre'>> & Pick<Detalle, 'en'>

const sueltos = (p: Parada, sinFicha: (nombre: string) => boolean): Consejo[] =>
  p.comer.filter(([nombre]) => sinFicha(nombre)).map(([nombre, dato, texto]) => ({ nombre, dato, texto, zona: p.buscar }))

/** Para una guía con sus restaurantes ya escritos: añade al final lo de comer que solo estaba en las paradas. */
export function conConsejos(guia: Guia & { mesas: NonNullable<Guia['mesas']> }, nombre: string): Guia {
  const puestos = new Set(guia.mesas.grupos.flatMap(({ sitios }) => sitios.map((s) => s.nombre)))
  const consejos = guia.paradas.flatMap((p) => [
    ...sueltos(p, (n) => !puestos.has(n)),
    ...(p.comerMas ? [{ nombre: p.nombre, dato: 'para comer cerca', texto: p.comerMas }] : []),
  ])
  return { ...guia, mesas: { ...guia.mesas, grupos: [...guia.mesas.grupos, { nombre, sitios: [], consejos }] } }
}

/** Saca la sección «Restaurantes» de los restaurantes de cada parada. Lo que no tiene ficha sale debajo, como consejo. */
export function conMesas(guia: Guia, cabeza: { titulo: string; texto: string; nota: string }, fichas: Record<string, FichaMesa>): Guia {
  const grupos = guia.paradas.flatMap((p) => {
    const sitios = p.comer.flatMap(([nombre, dato, texto]) => {
      const { en: _, ...ficha } = fichas[nombre] ?? {}
      return fichas[nombre] ? [{ nombre, zona: dato, texto, mapa: `${nombre}, ${p.buscar}`, ...ficha }] : []
    })
    const consejos = sueltos(p, (nombre) => !fichas[nombre])
    return sitios.length || consejos.length ? [{ nombre: p.nombre, sitios, consejos, nota: p.comerMas }] : []
  })
  const puestos = new Set(grupos.flatMap(({ sitios }) => sitios.map(({ nombre }) => nombre)))
  for (const nombre of Object.keys(fichas)) {
    if (!puestos.has(nombre)) throw new Error(`Dónde comer: «${nombre}» no está en ninguna parada`)
    if (guia.sitios?.[nombre]) throw new Error(`Dónde comer: «${nombre}» ya es un sitio que ver`)
  }
  return { ...guia, mesas: { ...cabeza, grupos }, sitios: { ...guia.sitios, ...Object.fromEntries(Object.entries(fichas).map(([nombre, { en }]) => [nombre, { en }])) } }
}
