export type EstadoNube = 'reposo' | 'fechas' | 'buscando' | 'ruta' | 'hoteles' | 'salir' | 'sinresultados'
export type GestoNube = 'saluda' | 'fechaelegida' | 'siguiente' | 'encontrado' | 'chollo' | 'aplaude' | 'adios'
export function crearNube(canvas: HTMLCanvasElement, opciones?: { base?: string }): {
  estado(nombre: EstadoNube): void
  gesto(nombre: GestoNube): void
  /** Hacia dónde mira, en coordenadas de la ventana. */
  mirar(x?: number, y?: number): void
  destruir(): void
}
