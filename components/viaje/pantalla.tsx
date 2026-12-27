'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { salidas } from '@/components/planificador/salidas'
import { esFecha, cuantas } from '@/src/lib/planear'
import { buscar as buscarSitio, lugarDe } from '@/src/lib/viaje/datos'
import type { DeGuia } from '@/src/lib/viaje/de-guia'
import { escribir, leer, sinCambios } from '@/src/lib/viaje/direccion'
import { encargar } from '@/src/lib/viaje/encargar'
import { hoy, salidaInicial } from '@/src/lib/viaje/fechas'
import { aeropuertos, dePais, paises, type FilaAeropuerto, type FilaPais } from '@/src/lib/viaje/lugares'
import type { Lugar, Pedido } from '@/src/lib/viaje/tipos'
import type { Cambios, Vista } from '@/src/lib/viaje/vista'
import { Globo, type Sitio } from './globo'
import { Nube, type EstadoNube } from './nube'
import type { Nube3D } from './nube3d/nube3d'
import { Pedir } from './pedir'
import { Viaje } from './viaje'

const vacio: Pedido = { desde: 'MAD', ida: '', dias: 7, personas: 2, ritmo: 'normal', gustos: [], presupuesto: '' }
const MADRID: Sitio = [40.47, -3.56]
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms))

export function Pantalla({ guias, deGuia }: { guias: Lugar[]; deGuia: Record<string, DeGuia> }) {
  const [pedido, setPedido] = useState<Pedido>(vacio)
  const [cambios, setCambios] = useState<Cambios>(sinCambios)
  const [vista, setVista] = useState<Vista>()
  const [estado, setEstado] = useState<EstadoNube>('reposo')
  const [minimo, setMinimo] = useState<string>()
  const [fallo, setFallo] = useState('')
  const [pistas, setPistas] = useState<FilaAeropuerto[]>([])
  const nube = useRef<Nube3D | null>(null)
  const vez = useRef(0)
  const alListar = useCallback((n: Nube3D | null) => { nube.current = n }, [])

  /** Hace las cuentas. Mientras, la nube vuela; si no sale, se queda en la pregunta y dice por qué. */
  const calcular = useCallback(async (p: Pedido, c: Cambios, primera: boolean) => {
    const mia = ++vez.current
    setEstado('calculando'); setFallo('')
    const [r] = await Promise.all([encargar({ pedido: p, cambios: c, guia: p.lugar!.tipo === 'guia' ? deGuia[p.lugar!.id] : undefined }), espera(primera ? 1100 : 350)])
    if (mia !== vez.current) return false
    if ('fallo' in r) { setEstado('sinresultados'); setFallo(r.fallo); return false }
    setVista(r.vista); setCambios(c); setEstado('listo')
    if (primera) window.scrollTo({ top: 0 })
    return true
  }, [deGuia])

  /** Monta lo que diga la dirección: un enlace compartido, la portada o el botón de atrás. */
  const abrir = useCallback(async () => {
    const { a, pedido: suyo, cambios: c } = leer(window.location.search)
    const filas = await paises().catch((): FilaPais[] => [])
    const pais = filas.find((f) => f[0] === (a.startsWith('pais:') ? a.slice(5) : a.split(':')[0]))
    const lugar = guias.find((g) => g.id === a) ?? (a.startsWith('pais:') ? pais && dePais(pais) : a.includes(':') ? await lugarDe(a, pais?.[1], pais?.[2]).catch(() => undefined) : undefined)
    const p: Pedido = { ...vacio, ida: salidaInicial(), ...suyo, lugar }
    setPedido(p)
    if (lugar && window.location.search.includes('ida=')) await calcular(p, c, true)
    else { vez.current++; setVista(undefined); setEstado('reposo') }
  }, [guias, calcular])

  useEffect(() => {
    setMinimo(hoy())
    aeropuertos().then(setPistas).catch(() => {})
    void abrir()
    window.addEventListener('popstate', abrir)
    return () => window.removeEventListener('popstate', abrir)
  }, [abrir])

  const cambiar = useCallback((nuevo: Partial<Pedido>) => {
    setPedido((p) => ({ ...p, ...nuevo })); setFallo(''); setEstado('reposo')
    if (nuevo.lugar) nube.current?.gesto('destino')
  }, [])
  const tocar = useCallback((num: number) => {
    paises().then((filas) => { const fila = filas.find((f) => f[1] === num); if (fila) cambiar({ lugar: dePais(fila) }) }).catch(() => {})
  }, [cambiar])
  const buscar = useCallback(async (texto: string) => {
    nube.current?.escribe()
    const filas = await paises()
    const de = (cc: string) => filas.find((f) => f[0] === cc)
    return buscarSitio(texto, (cc) => de(cc)?.[1], (cc) => de(cc)?.[2])
  }, [])

  const montar = async () => {
    const mal = !pedido.lugar ? 'Dime primero adónde quieres ir.' : !esFecha(pedido.ida) ? 'Dime qué día sales.' : pedido.ida < hoy() ? 'Ese día ya ha pasado. Elige otra fecha.' : ''
    if (mal) { setFallo(mal); setEstado('sinresultados'); return }
    if (await calcular(pedido, sinCambios, true)) history.pushState(null, '', escribir(pedido, sinCambios))
  }
  const retocar = async (nuevo: Partial<Cambios>) => {
    const c = { ...cambios, ...nuevo }
    if (await calcular(pedido, c, false)) history.replaceState(null, '', escribir(pedido, c))
  }
  const volver = () => { vez.current++; setVista(undefined); setEstado('reposo'); history.pushState(null, '', window.location.pathname); window.scrollTo({ top: 0 }) }

  const desde = useMemo((): Sitio => { const a = pistas.find((f) => f[0] === pedido.desde); return a ? [a[1], a[2]] : MADRID }, [pistas, pedido.desde])
  const { lugar } = pedido
  const color = lugar?.color ?? '#8a3a1c'
  const dice = estado === 'calculando' ? (vista ? 'Lo rehago…' : `Buscando la mejor ruta${lugar ? ` por ${lugar.nombre}` : ''}…`)
    : fallo ? fallo
      : vista ? `He comparado ${vista.comparadas.toLocaleString('es-ES')} ${vista.guia ? 'rutas' : 'combinaciones'} y me quedo con esta.`
        : lugar?.tipo === 'guia' ? `De ${lugar.nombre} tenemos guía. Te lo monto con ella.`
          : lugar ? `${cuantas(pedido.dias, 'día', 'días')} en ${lugar.nombre}. ¿Lo monto?` : ''

  return (
    <section className="vj" id="contenido" data-vista={vista ? 'viaje' : 'pedir'} data-estado={estado} style={{ '--destino': color } as CSSProperties}>
      {!vista && <Globo desde={desde} hasta={lugar?.en} pais={lugar?.num} alTocar={tocar} />}
      <div className="vj-nube">
        <Nube estado={estado} color={color} dias={pedido.dias} clima={vista?.clima?.tipo} alListar={alListar} />
        <p role="status" data-mal={fallo ? '' : undefined}>{dice}</p>
      </div>
      {vista
        ? <Viaje vista={vista} pedido={pedido} origen={salidas.find(([iata]) => iata === pedido.desde)![1]} cambios={cambios} ocupado={estado === 'calculando'} retocar={retocar} volver={volver} alSenalar={(x, y) => nube.current?.senala(x, y)} />
        : <Pedir pedido={pedido} cambiar={cambiar} guias={guias} minimo={minimo} buscar={buscar} montar={montar} ocupado={estado === 'calculando'} mal={!!fallo && !!lugar} />}
    </section>
  )
}
