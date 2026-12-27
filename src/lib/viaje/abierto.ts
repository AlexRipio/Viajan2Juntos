import type { Precio } from '../../data/planes/tipos'
import { sumar, type Estilo, type Gastos } from '../planear'
import { destinosDe, precios, verCerca, type Destino } from './datos'
import { km, reloj, sol, vuelo, type Suelo, type Traslado } from './geo'
import { clases, encaje, repartirDias, ritmos, type Clase, type Hueco, type Interes, type Jornada } from './jornadas'
import { aeropuertos, traer, type FilaAeropuerto } from './lugares'
import { mejorRuta, type Base, type Ruta } from './ruta'
import type { Lugar, Pedido, Punto } from './tipos'
import { nombresEstilo, NoSale, type Bloque, type Cambios, type Dia, type Vista } from './vista'

/* Un viaje a donde no hay guía nuestra: la ruta y los días se calculan con datos abiertos, y lo que es una estimación se dice. */

const mes = (fecha: string) => new Intl.DateTimeFormat('es-ES', { month: 'long', timeZone: 'UTC' }).format(new Date(fecha))
const lista = (cosas: string[]) => (cosas.length < 2 ? cosas.join('') : `${cosas.slice(0, -1).join(', ')} y ${cosas.at(-1)}`)
export const nombreClase: Record<Clase, string> = {
  museo: 'Museo', templo: 'Templo', monumento: 'Monumento', ruinas: 'Yacimiento', plaza: 'Calle o plaza', mirador: 'Mirador', parque: 'Parque', naturaleza: 'Naturaleza',
  playa: 'Playa', mercado: 'Mercado', ocio: 'Para pasarlo bien', barrio: 'Barrio', puente: 'Puente', pueblo: 'Excursión',
}

// ── Aeropuerto y vuelo ──

/** Aeropuertos grandes que casi solo tienen vuelos nacionales o cortos: no sirven para llegar de lejos. */
const cortos = new Set('ITM LGA DMK DCA MDW GMP CGH SDU AEP SHA SAW CIA ORY LIN NLU YTZ DAL HOU SZB TSA PLU JCI HLP CNF BMA DWC'.split(' '))

/** El aeropuerto que mejor sirve: el grande más cercano a lo que más interesa, sin alejarse por ahorrarse uno pequeño. */
export function pistaPara(pistas: FilaAeropuerto[], bases: { en: Punto; valor: number }[], evita: string, origen: Punto) {
  const nota = (a: FilaAeropuerto) => bases.reduce((s, b) => s + b.valor ** 2 / (1 + (km([a[1], a[2]], b.en) + (a[4] ? 0 : 90)) / 70), 0) * (a[0] === 'RBA' || (cortos.has(a[0]) && km([a[1], a[2]], origen) > 2500) ? 0.25 : 1)
  return pistas.filter((a) => a[0] !== evita && bases.some((b) => km([a[1], a[2]], b.en) < 400)).map((a) => ({ a, n: nota(a) })).sort((x, y) => y.n - x.n).map((x) => x.a)
}

// ── Clima ──

type Clima = { grados: number; lluvia: number; tipo: 'sol' | 'lluvia' | 'frio' }
const MESES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
/** Media de 25 años de ese mes en ese punto, de la NASA. Si no contesta a tiempo, el viaje sale igual. */
async function climaDe([lat, lon]: Punto, fecha: string): Promise<Clima | undefined> {
  const url = `https://power.larc.nasa.gov/api/temporal/climatology/point?${new URLSearchParams({ parameters: 'T2M,PRECTOTCORR', community: 'RE', longitude: lon.toFixed(1), latitude: lat.toFixed(1), format: 'JSON' })}`
  const espera = new Promise<undefined>((r) => setTimeout(() => r(undefined), 3500))
  const pide = traer<{ properties: { parameter: Record<'T2M' | 'PRECTOTCORR', Record<string, number>> } }>(url).then(({ properties: { parameter: p } }): Clima | undefined => {
    const m = MESES[Number(fecha.slice(5, 7)) - 1]
    const [grados, dia] = [p.T2M[m], p.PRECTOTCORR[m]]
    if (!(grados > -90) || !(dia >= 0)) return
    const lluvia = dia * 30
    return { grados: Math.round(grados), lluvia: Math.round(lluvia / 5) * 5, tipo: lluvia > 140 ? 'lluvia' : grados < 8 ? 'frio' : 'sol' }
  }).catch(() => undefined)
  return Promise.race([pide, espera])
}

// ── Qué ver alrededor de una base ──

const mayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
function intereses(vistos: Awaited<ReturnType<typeof verCerca>>, cerca: Destino[], base: Base, noches: number, sin: string[]): Interes[] {
  const nota = (v: (typeof vistos)[number]) => Math.log(v.wikis) + (v.citado ? 1.1 : 0) - (v.clase === 'puente' ? 1.4 : 0) - km(base.en, v.en) / 60
  const orden = vistos.sort((a, b) => nota(b) - nota(a))
  // El mismo sitio sale a veces dos veces, como edificio y como museo: se queda el más conocido.
  const unicos = orden.filter((v, i) => !orden.slice(0, i).some((o) => km(o.en, v.en) < 0.05) && v.nombre !== base.nombre).slice(0, 34 + Math.min(20, noches * 4))
  const [alto, bajo] = [unicos[0] ? nota(unicos[0]) : 1, unicos.length > 8 ? nota(unicos.at(-1)!) : 0]
  const ver = unicos.map((v, i): Interes => ({ id: `s${v.qid}`, nombre: mayuscula(v.nombre), que: nombreClase[v.clase], en: v.en, clase: v.clase, valor: 2.2 + 7.8 * ((nota(v) - bajo) / Math.max(0.5, alto - bajo)), puesto: i + 1, citado: v.citado }))
  // Con tres noches o más, también los pueblos y ciudades a tiro de una excursión.
  const salidas = noches < 3 ? [] : cerca.filter((d) => { const lejos = km(base.en, d.en); return !d.zona && lejos > 13 && lejos < 75 && d.tierra === base.tierra && d.valor >= 3.4 })
    .map((d) => ({ d, n: d.valor - km(base.en, d.en) / 45 })).sort((a, b) => b.n - a.n).slice(0, Math.min(5, noches - 1))
    .map(({ d }, i): Interes => ({ id: `b${d.qid}`, nombre: d.nombre, que: nombreClase.pueblo, en: d.en, clase: 'pueblo', valor: 5.5 + d.valor * 0.8, puesto: i + 1, citado: true }))
  return [...ver, ...salidas].filter((s) => !sin.includes(s.id))
}

/** Lo que hay que ver, abriendo el círculo hasta que haya para llenar los días. */
async function aLaRedonda(en: Punto, noches: number) {
  for (const radio of [13, 28, 55]) { const vistos = await verCerca(en, radio); if (vistos.length >= 5 * noches + 4) return vistos }
  return verCerca(en, 95)
}

/** Si cerca del centro hay poco y lo demás queda desperdigado, se va en coche. */
function hayQueConducir(sitios: Interes[], centro: Punto) {
  return sitios.filter((s) => s.clase !== 'pueblo' && km(s.en, centro) < 7).length < 8
}

const pasos = { andando: 'andando', transporte: 'en transporte público', coche: 'en coche' }
const dura = (m: number) => (m < 60 ? `${Math.max(5, Math.round(m / 5) * 5)} min` : `${Math.floor(m / 60)} h${m % 60 >= 10 ? ` ${Math.round((m % 60) / 10) * 10} min` : ''}`)

function motivo({ sitio, llega, sale, tramo }: Jornada['paradas'][number], { pone }: Hueco, donde: string, pedido: Pedido, calor: boolean): string {
  if (sitio.clase === 'mirador' && pone && sale >= pone - 45 && llega <= pone + 10) return `A esta hora por la luz: el sol se pone a las ${reloj(pone)}.`
  if (sitio.clase === 'pueblo') return `A ${Math.round(tramo.km)} km. De lo más interesante cerca de ${donde}.`
  if (sitio.puesto <= 5) return `Entre lo más conocido de ${donde}.`
  const gusto = pedido.gustos.find((g) => (clases[sitio.clase].gustos[g] ?? 0) >= 0.7)
  if (gusto) return `Porque has pedido ${gusto}.`
  if (sitio.clase === 'mercado' && llega < 13 * 60) return 'Por la mañana, que es cuando tiene vida.'
  if (calor && !clases[sitio.clase].dentro && (sale <= 13 * 60 || llega >= 17 * 60)) return 'Fuera de las horas de más calor.'
  if (tramo.medio === 'andando' && tramo.min <= 12) return `Te pilla a ${dura(tramo.min)} de lo anterior.`
  return sitio.citado ? 'Lo recomienda la guía libre Wikivoyage.' : 'Encaja en el recorrido del día.'
}

// ── Cuentas ──

/** Precios de España en 2026 para una habitación doble y para comer, por persona y día. Se escalan con el nivel de precios de cada país. */
const camas: Record<Precio, number> = { barato: 50, medio: 95, especial: 190 }
const comidas: Record<Precio, number> = { barato: 22, medio: 42, especial: 75 }
const entradas: Partial<Record<Clase, number>> = { museo: 12, monumento: 8, ruinas: 10, templo: 4, ocio: 16, mirador: 4, naturaleza: 4 }
const nivelDe: Record<Estilo, Precio> = { barato: 'barato', equilibrado: 'medio', comodo: 'especial' }
const cinco = (n: number) => Math.max(5, Math.round(n / 5) * 5)

function gastosDe(estilo: Estilo, k: number, personas: number, noches: number, dias: number, traslados: Traslado[], sitios: Interes[], enCoche: boolean): Gastos {
  const nivel = nivelDe[estilo]
  const coches = Math.ceil(personas / 4)
  const moverse = traslados.reduce((s, t) => s + (t.medio === 'avión' ? 85 * personas : t.medio === 'tren' ? (8 + t.km * 0.13) * k * personas : t.medio === 'barco' ? (12 + t.km * 0.35) * k * personas : estilo === 'barato' ? t.km * 0.09 * k * personas : t.km * 0.16 * coches * k), 0)
    + dias * (enCoche ? 42 * k * coches : (estilo === 'comodo' ? 12 : 6) * k * personas)
  const g = {
    dormir: cinco(camas[nivel] * k) * noches * Math.ceil(personas / 2),
    comer: comidas[nivel] * k * personas * dias,
    moverse,
    entradas: personas * k * sitios.reduce((s, x) => s + (entradas[x.clase] ?? 0), 0),
  }
  return { ...g, total: g.dormir + g.comer + g.moverse + g.entradas }
}

// ── El viaje ──

/** Las bases posibles, sin repetir dos casi juntas. */
function candidatas(destinos: Destino[], sin: string[]): Base[] {
  const elegidas: Destino[] = []
  for (const d of destinos) {
    if (d.zona || d.valor < 2.5 || sin.includes(`b${d.qid}`)) continue
    if (!elegidas.some((e) => e.tierra === d.tierra && km(e.en, d.en) < 28)) elegidas.push(d)
    if (elegidas.length >= 40) break
  }
  return elegidas.map(aBase)
}
/** Países donde las ciudades grandes se unen antes en tren de alta velocidad que por carretera. */
const rapidos = new Set('ES FR IT DE BE NL JP KR CN TW'.split(' '))
const aBase = (d: Destino): Base => ({ id: `b${d.qid}`, nombre: d.nombre, que: '', en: d.en, valor: d.valor, gustos: { playa: d.playa, naturaleza: d.naturaleza, cultura: d.cultura }, tierra: d.tierra, tz: d.tz, tren: d.valor >= 5 && rapidos.has(d.cc) })

function deZona(lugar: Lugar, destinos: Destino[]) {
  const qid = Number(lugar.id.split(':')[1])
  const suyos = destinos.filter((d) => d.padres.includes(qid))
  if (suyos.filter((d) => !d.zona).length >= 3) return suyos
  // Hay regiones que no son una división oficial: vale lo que cae cerca, según lo grandes que son.
  const area = destinos.find((d) => d.qid === qid)?.area ?? 0
  const radio = Math.max(45, Math.sqrt(area / Math.PI) * 1.2)
  return destinos.filter((d) => km(d.en, lugar.en) < radio)
}

export async function abierto(pedido: Pedido, { sin, con, estilo }: Cambios): Promise<Vista> {
  const lugar = pedido.lugar!
  const [destinos, pistas, niveles] = await Promise.all([destinosDe(lugar.cc!).catch((e: Error): Destino[] => { if (/: 404$/.test(e.message)) return []; throw e }), aeropuertos(), precios().catch((): Record<string, number> => ({}))])
  const origen = pistas.find((a) => a[0] === pedido.desde)!
  const suya = lugar.tipo === 'ciudad' ? destinos.find((d) => d.qid === Number(lugar.id.split(':')[1])) : undefined
  // Un país diminuto, sin más pueblos que él mismo, se trata como una ciudad.
  const una = lugar.tipo === 'ciudad' || !destinos.length
  const todas = una
    ? [suya ? aBase(suya) : { id: `b${lugar.id.split(':')[1]}`, nombre: lugar.nombre, que: '', en: lugar.en, valor: 6, gustos: {} } satisfies Base]
    : candidatas(lugar.tipo === 'zona' ? deZona(lugar, destinos) : destinos, sin)
  if (!todas.length) throw new NoSale(`Aún no sé lo bastante de ${lugar.nombre} para montarte una ruta. Prueba con una ciudad de allí.`)

  // Ir y volver.
  const posibles = pistaPara(pistas, todas.slice(0, 10), pedido.desde, [origen[1], origen[2]])
  const pista = posibles[0]
  // Cómo se llama en español la ciudad de un aeropuerto: la mayor que tiene al lado.
  const ciudadDe = (a: FilaAeropuerto) => destinos.find((d) => !d.zona && d.valor >= 5 && km(d.en, [a[1], a[2]]) < 28)?.nombre ?? a[5].split(',')[0]
  const suelo = (en: Punto, tren = true): Suelo => ({ en, tren, tierra: destinos.reduce((m, d) => { const x = km(d.en, en); return x < m.x ? { x, t: d.tierra } : m }, { x: Infinity, t: undefined as number | undefined }).t })
  const enPista: Punto = pista ? [pista[1], pista[2]] : todas[0].en
  const cercaDeCasa = km([origen[1], origen[2]], todas[0].en) < 330 && todas[0].tierra !== undefined && origen[3] === lugar.cc
  const llegaPor: Punto = cercaDeCasa ? [origen[1], origen[2]] : enPista
  const ruta1 = vuelo([origen[1], origen[2]], enPista)
  const aterriza = cercaDeCasa ? 0 : ruta1.aterriza
  const noches = pedido.dias - 1 - aterriza
// Cuanto más lejos, más días hacen falta para que el vuelo compense.
  const minimas = cercaDeCasa || ruta1.horas < 8 ? 1 : ruta1.horas < 18 ? 3 : 5
  if (noches < minimas) throw new NoSale(`${lugar.nombre} está a unas ${Math.round(ruta1.horas)} h de viaje. Con ${pedido.dias} días no da: prueba con ${minimas + 1 + aterriza} o más.`)
  const llegada = sumar(pedido.ida, aterriza), vuelta = sumar(pedido.ida, pedido.dias - 1)

  // Las que se miran a fondo: las que más valen sin quedar en la otra punta.
  const otras = una || cercaDeCasa || noches < 5 ? [] : posibles.slice(1).filter((a) => a[4] && !cortos.has(a[0]) && km([a[1], a[2]], enPista) > 150).slice(0, 5)
  const mejores = todas.map((b) => ({ b, n: b.valor * (pedido.gustos.length ? 0.6 + 0.7 * Math.max(...pedido.gustos.map((g) => b.gustos[g] ?? 0)) : 1) - km(b.en, llegaPor) / (110 + noches * 22) + (con.includes(b.id) ? 100 : 0) }))
    .sort((x, y) => y.n - x.n).slice(0, 14).map((x) => x.b)
  const ruta: Ruta | null = mejorRuta(mejores, { llegada: suelo(llegaPor), salidas: otras.map((a) => suelo([a[1], a[2]])), noches, ritmo: pedido.ritmo, gustos: pedido.gustos, con: con.filter((c) => mejores.some((b) => b.id === c)) })
  if (!ruta) throw new NoSale('Con esos cambios no sale ninguna ruta buena. Prueba a volver a meter alguna parada.')

  const regreso = ruta.salida ? otras[ruta.salida - 1] : pista
  const vuelvePor: Punto = ruta.salida ? [regreso[1], regreso[2]] : llegaPor

  const clima = await climaDe(ruta.etapas[0].base.en, sumar(llegada, Math.floor(noches / 2)))
  const calor = (clima?.grados ?? 0) >= 25
  const { abre, cierra } = ritmos[pedido.ritmo]

  let dia = 0
  const partes = await Promise.all(ruta.etapas.map(async ({ base, noches: n, horas }, i) => {
    const primero = dia
    dia += n
    const ultima = i === ruta.etapas.length - 1
    const sitios = intereses(await aLaRedonda(base.en, n), destinos, base, n, sin)
    const enCoche = hayQueConducir(sitios, base.en)
    const huecos = Array.from({ length: n + (ultima ? 1 : 0) }, (_, d): Hueco => {
      const fecha = sumar(llegada, primero + d)
      const pone = sol(base.en, fecha, base.tz)?.pone
      // El primer día se cuenta con llegar a mediodía; al cambiar de base, con salir a las 9:30.
      const desde = d ? abre : i ? Math.max(abre, 9.5 * 60 + horas * 60 + 45) : cercaDeCasa ? Math.max(abre, 9 * 60 + horas * 60 + 45) : 16 * 60 + Math.max(0, horas - 1) * 60
      return { fecha, desde, hasta: ultima && d === n ? (ruta.vuelta.horas > 2 ? desde : 12.75 * 60) : cierra, pone }
    })
    const utiles = huecos.map((h) => (h.hasta - h.desde >= 45 ? h : { ...h, hasta: h.desde }))
    const reparto = repartirDias(sitios, { centro: base.en, huecos: utiles, ritmo: pedido.ritmo, gustos: pedido.gustos, calor, enCoche, con, vueltas: Math.max(250, Math.round(1100 / ruta.etapas.length)) })
    return { base, primero, reparto, enCoche }
  }))

  const vistos = partes.flatMap((p) => p.reparto.jornadas.flatMap((j) => j.paradas.map((x) => x.sitio)))
  const traslados: Traslado[] = [...ruta.etapas, ruta.vuelta]
  const k = Math.max(0.3, niveles[lugar.cc!] ?? 1)
  const opciones = (['barato', 'equilibrado', 'comodo'] as const).map((id) => ({
    id, nombre: nombresEstilo[id],
    porque: { barato: 'Camas sencillas, menú del día y transporte público.', equilibrado: 'Hotel de precio medio y comer bien sin pasarse.', comodo: 'Hoteles especiales y sin mirar la carta.' }[id],
    gastos: gastosDe(id, k, pedido.personas, noches, noches + 1, traslados, vistos, partes.some((p) => p.enCoche)),
  }))
  const tope = Number(pedido.presupuesto) || Infinity
  const caben = opciones.filter((o) => o.gastos.total <= tope)
  const opcion = caben.find((o) => o.id === estilo) ?? caben.at(-1) ?? opciones[0]

  const dias: Dia[] = partes.flatMap(({ base, reparto }, i) => reparto.jornadas.map((j, d): Dia => {
    const previa = i ? ruta.etapas[i - 1].base : undefined
    const ultimo = i === partes.length - 1 && d === ruta.etapas[i].noches
    const va = ultimo ? ruta.vuelta : ruta.etapas[i]
    const desdeDonde = previa ? `De ${previa.nombre}` : cercaDeCasa ? 'De casa' : `Del aeropuerto de ${pista && ciudadDe(pista)}`
    const texto = ultimo
      ? `De vuelta: ${como(va)}${cercaDeCasa ? '' : ` hasta el aeropuerto de ${regreso && ciudadDe(regreso)}`}.`
      : d === 0 ? `${desdeDonde} a ${base.nombre}: ${como(va)}.` : undefined
    const a = ultimo ? base.en : previa?.en ?? llegaPor, b = ultimo ? vuelvePor : base.en
    return {
      fecha: j.hueco.fecha, etapa: i, traslado: texto,
      enlace: texto && va.medio !== 'avión' ? `https://www.google.com/maps/dir/?api=1&origin=${a.join(',')}&destination=${b.join(',')}` : undefined,
      bloques: j.paradas.map((p): Bloque => ({
        id: p.sitio.id, cuando: reloj(p.llega), nombre: p.sitio.nombre, texto: `${p.sitio.que}. ${p.sitio.clase === 'pueblo' ? 'Medio día' : `Cuenta ${dura(p.sale - p.llega)}`}.`,
        en: p.sitio.en, qid: Number(p.sitio.id.slice(1)), clase: p.sitio.clase, camino: `${dura(p.tramo.min)} ${pasos[p.tramo.medio]}`, porque: motivo(p, j.hueco, base.nombre, pedido, calor), quitar: true,
      })),
      nota: !j.paradas.length ? (ultimo ? undefined : d === 0 ? 'Con el viaje, este día queda para instalarte y dar una vuelta.' : 'Día libre: con lo que tengo apuntado ya has visto lo principal de esta zona.') : j.come !== undefined ? `Para a comer sobre las ${reloj(j.come)}.` : undefined,
    }
  }))

  const reparadas = partes.reduce((s, p) => s + p.reparto.probadas, 0) + ruta.comparadas
  const fueraDeRuta = una ? [] : ruta.fuera.slice(0, 6).map(({ base, porque }) => ({ id: base.id, nombre: base.nombre, porque, cabe: true }))
  const quitados = sin.flatMap((id) => { const d = destinos.find((x) => `b${x.qid}` === id); return d ? [{ id, nombre: d.nombre, porque: 'Lo has quitado tú.', cabe: true }] : [] })
  const sinVer = partes.flatMap((p) => p.reparto.fuera.slice(0, una ? 8 : 2)).sort((a, b) => b.valor * encaje(b.clase, pedido.gustos) - a.valor * encaje(a.clase, pedido.gustos)).slice(0, 8)
    .map((s) => ({ id: s.id, nombre: s.nombre, porque: `${s.que}. No cabe a este ritmo.`, cabe: true }))

  return {
    titulo: lugar.nombre, ida: pedido.ida, vuelta, aterriza,
    pista: cercaDeCasa || !pista ? undefined : { iata: pista[0], nombre: ciudadDe(pista), en: enPista },
    vuelve: ruta.salida ? { iata: regreso[0], nombre: ciudadDe(regreso) } : undefined,
    etapas: ruta.etapas.map(({ base, noches: n }, i) => ({
      id: base.id, qid: Number(base.id.slice(1)), nombre: base.nombre, en: base.en, noches: n, entra: sumar(llegada, partes[i].primero), sale: sumar(llegada, partes[i].primero + n),
      cama: { nivel: nivelDe[opcion.id], zona: `${base.nombre}, ${lugar.tipo === 'pais' ? lugar.nombre : lugar.que}`, precio: cinco(camas[nivelDe[opcion.id]] * k) },
      quitar: ruta.etapas.length > 1 ? true : undefined,
    })),
    dias, opciones, opcion, corto: !caben.length, clima, comparadas: reparadas,
    avisos: [
      ...(clima ? [`En ${mes(sumar(llegada, Math.floor(noches / 2)))}, ${ruta.etapas[0].base.nombre} está a unos ${clima.grados} °C de media, con ${clima.lluvia} mm de lluvia en el mes. ${clima.tipo === 'lluvia' ? 'Llueve bastante: deja un plan a cubierto para cada día.' : clima.tipo === 'frio' ? 'Hace frío: lleva abrigo de verdad.' : calor ? 'Hace calor: lo de aire libre va por la mañana o al final de la tarde.' : 'Buen mes para andar.'}`] : []),
      ...(partes.some((p) => p.enCoche) ? [`Por ${lista([...new Set(partes.filter((p) => p.enCoche).map((p) => p.base.nombre))])} las cosas quedan lejos unas de otras: cuento con coche.`] : []),
    ],
    fuera: [...quitados, ...fueraDeRuta, ...sinVer].filter((f, i, t) => t.findIndex((x) => x.id === f.id) === i),
    papeles: [
      { titulo: 'Documentos y visado', texto: 'Mira qué piden para entrar con tu nacionalidad.', enlace: ['Recomendaciones del Ministerio de Exteriores', 'https://www.exteriores.gob.es/es/ServiciosAlCiudadano/Paginas/Recomendaciones-de-viaje.aspx'] },
      { titulo: 'Horarios y entradas', texto: 'Las horas del plan son nuestras, para que todo encaje. Antes de ir, comprueba en la web de cada sitio qué día cierra y si pide reserva.' },
    ],
  }
}

const como = ({ horas, km: d, medio }: Traslado) => `unas ${horas < 1 ? dura(horas * 60) : `${horas.toLocaleString('es-ES', { maximumFractionDigits: horas < 5 ? 1 : 0 })} h`} ${medio === 'carretera' ? `por carretera (${Math.round(d)} km)` : medio === 'barco' ? 'en barco, con las esperas' : medio === 'tren' ? 'en tren rápido, si hay directo' : 'en avión, puerta a puerta'}`
