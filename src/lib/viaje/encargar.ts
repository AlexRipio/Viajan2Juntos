import type { Encargo, Respuesta } from './motor'

let obrero: Worker | null | undefined
let turno = 0

/** Pide el viaje al hilo de las cuentas. Si el navegador no deja abrirlo, se hace aquí mismo. */
export function encargar(encargo: Encargo): Promise<Respuesta> {
  const aqui = async () => (await import('./motor')).montar(encargo)
  if (obrero === undefined) try { obrero = new Worker(new URL('./obrero.ts', import.meta.url), { type: 'module' }) } catch { obrero = null }
  const o = obrero
  if (!o) return aqui()
  const mio = ++turno
  return new Promise((resolver) => {
    const acaba = (r: Respuesta | Promise<Respuesta>) => { o.removeEventListener('message', llega); o.removeEventListener('error', falla); resolver(r) }
    const llega = ({ data }: MessageEvent<{ turno: number; respuesta: Respuesta }>) => { if (data.turno === mio) acaba(data.respuesta) }
    const falla = () => { obrero = null; acaba(aqui()) }
    o.addEventListener('message', llega)
    o.addEventListener('error', falla)
    o.postMessage({ turno: mio, encargo })
  })
}
