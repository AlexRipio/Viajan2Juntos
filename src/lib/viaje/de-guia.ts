import { planes } from '../../data/planes'
import { cuantas, planear, sumar } from '../planear'
import type { Pedido, Punto } from './tipos'
import { nombresEstilo, NoSale, type Bloque, type Cambios, type Foto, type Vista } from './vista'

/** Lo que hace falta de cada guía y no está en su plan. Lo prepara el servidor. */
export type DeGuia = { donde: Record<string, Punto>; pista?: Punto; fotos: Record<string, Foto> }

/** El viaje de una guía nuestra: manda su plan escrito a mano. */
export function deGuia(slug: string, nombre: string, pedido: Pedido, { sin, con, estilo }: Cambios, { donde, pista, fotos }: DeGuia): Vista {
  const plan = planes[slug]
  const [min, max] = plan.noches
  const noches = pedido.dias - 1 - plan.aterriza
  const base = 1 + plan.aterriza
  if (noches < min) throw new NoSale(`Para ${nombre} hacen falta al menos ${cuantas(min + base, 'día', 'días')}, contando los de viaje.`)
  if (noches > max) throw new NoSale(`Nuestra guía de ${nombre} llega hasta ${max + base} días. Prueba con ${max + base} o menos.`)
  const vuelta = sumar(pedido.ida, pedido.dias - 1)
  const propuesta = planear(plan, { ida: pedido.ida, vuelta, personas: pedido.personas, gustos: pedido.gustos, presupuesto: Number(pedido.presupuesto) || undefined, sin, con })
  if (!propuesta?.viajes.length) throw new NoSale('Con esos cambios no sale ninguna ruta buena. Prueba a volver a meter alguna parada.')

  // El ritmo elige entre las tres propuestas de la guía si todavía no se ha elegido otra.
  const viaje = propuesta.viajes.find((v) => v.estilo === estilo) ?? propuesta.viajes.find((v) => v.estilo === 'equilibrado') ?? propuesta.viajes[0]
  const opciones = propuesta.viajes.map((v) => ({ id: v.estilo, nombre: nombresEstilo[v.estilo], porque: v.porque, gastos: v.gastos }))
  const ciudad = plan.visitas !== undefined
  const centro = (id: string): Punto => donde[id] ?? pista ?? [0, 0]
  const deVisitas = viaje.visitas?.flatMap(({ id }) => (donde[id] ? [donde[id]] : [])) ?? []
  const mediaCiudad: Punto | undefined = deVisitas.length ? [mediana(deVisitas.map((p) => p[0])), mediana(deVisitas.map((p) => p[1]))] : undefined
  const llegada = sumar(pedido.ida, plan.aterriza)

  return {
    titulo: nombre, guia: slug, vuelve: plan.vuelve, ida: pedido.ida, vuelta, aterriza: plan.aterriza,
    pista: pista && { ...plan.aeropuerto, en: pista },
    etapas: viaje.estancias.map(({ tramo, entra, sale, noches, cama }) => ({
      id: tramo.parada, foto: fotos[tramo.parada], nombre: tramo.nombre, en: ciudad ? mediaCiudad ?? centro(tramo.parada) : centro(tramo.parada), entra, sale, noches,
      cama: { nivel: cama, hotel: tramo.camas[cama].hotel, zona: tramo.camas[cama].busca ?? tramo.zona, precio: tramo.camas[cama].precio },
      quitar: !ciudad && !tramo.fija && viaje.estancias.length > 1 ? true : undefined,
    })),
    dias: viaje.jornadas.map((j) => ({
      fecha: j.fecha,
      etapa: Math.max(0, viaje.estancias.findLastIndex((e) => e.entra <= j.fecha)),
      traslado: j.traslado,
      bloques: j.mitades
        ? j.mitades.map((m): Bloque => {
          const v = plan.visitas!.find((x) => x.plan === m.plan) ?? plan.visitas!.find((x) => x.siguen?.includes(m.plan))
          return { id: v?.id ?? m.plan, cuando: m.cuando, nombre: v?.nombre ?? m.plan, texto: m.plan, en: v && donde[v.id], quitar: v ? true : undefined }
        })
        : j.plan ? [{ id: `${j.fecha}`, cuando: '', nombre: j.plan }] : [],
    })).filter((d) => d.fecha >= llegada || d.bloques.length > 0),
    opciones, opcion: opciones.find((o) => o.id === viaje.estilo)!, corto: propuesta.corto, avisos: propuesta.avisos, comparadas: propuesta.comparadas,
    fuera: viaje.fuera.map((f) => ({ id: f.parada, nombre: f.nombre, porque: f.porque, cabe: f.cabe })),
    papeles: plan.papeles,
  }
}
const mediana = (n: number[]) => [...n].sort((a, b) => a - b)[Math.floor(n.length / 2)]
