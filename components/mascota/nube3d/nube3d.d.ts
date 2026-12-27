export type Nube3D = {
  estado(cual: 'reposo' | 'calculando' | 'listo' | 'sinresultados'): void
  gesto(cual: string): void
  escribe(): void
  mirar(x: number, y: number): void
  senala(x?: number, y?: number): void
  color(hex: string): void
  /** Cambia de color y se moldea en algo de allí. */
  destino(nombre: string, hex: string): void
  transforma(forma: string, quedarse?: boolean): void
  dias(total: number): void
  clima(cual: 'sol' | 'lluvia' | 'frio' | ''): void
  destruir(): void
}
export function crearNube3D(lienzo: HTMLCanvasElement, opciones?: { color?: string; alFallar?: () => void }): Nube3D | null
