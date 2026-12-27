import { montar, type Encargo } from './motor'

/* Las cuentas van en otro hilo: mientras tanto, la nube y el globo no se paran. */
self.onmessage = async ({ data: { turno, encargo } }: MessageEvent<{ turno: number; encargo: Encargo }>) => {
  self.postMessage({ turno, respuesta: await montar(encargo) })
}
