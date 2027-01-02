import type { Detalle, Guia, Mesa } from '../tipos'

/** Lo comprobado de un restaurante. El nombre y el texto ya están en la parada: aquí solo va lo que falta. Sin `en`, su ficha sale sin punto. */
export type FichaMesa = Partial<Omit<Mesa, 'nombre'>> & Pick<Detalle, 'en'>

/** Saca la sección «Dónde comer» de los restaurantes de cada parada. Los consejos que no son un sitio se quedan en su parada. */
export function conMesas(guia: Guia, cabeza: { titulo: string; texto: string; nota: string }, fichas: Record<string, FichaMesa>): Guia {
  const grupos = guia.paradas.flatMap((p) => {
    const sitios = p.comer.flatMap(([nombre, dato, texto]) => {
      const { en: _, ...ficha } = fichas[nombre] ?? {}
      return fichas[nombre] ? [{ nombre, zona: dato, texto, mapa: `${nombre}, ${p.buscar}`, ...ficha }] : []
    })
    return sitios.length ? [{ nombre: p.nombre, sitios, nota: p.comerMas }] : []
  })
  const puestos = new Set(grupos.flatMap(({ sitios }) => sitios.map(({ nombre }) => nombre)))
  for (const nombre of Object.keys(fichas)) {
    if (!puestos.has(nombre)) throw new Error(`Dónde comer: «${nombre}» no está en ninguna parada`)
    if (guia.sitios?.[nombre]) throw new Error(`Dónde comer: «${nombre}» ya es un sitio que ver`)
  }
  return { ...guia, mesas: { ...cabeza, grupos }, sitios: { ...guia.sitios, ...Object.fromEntries(Object.entries(fichas).map(([nombre, { en }]) => [nombre, { en }])) } }
}
