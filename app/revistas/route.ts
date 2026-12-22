import { haySesion } from '@/data/estudio-auth'
import { conAlmacen, json } from '@/data/estudio-http'
import { listarPiezas } from '@/data/estudio-store'
import { carruselesPublicos, comoCarruseles } from '@/data/revistas'

/** Carruseles que se hojean como revista: los publicados, o todos para quien tiene sesión en /estudio. */
export async function GET() {
  if (await haySesion()) return conAlmacen(async () => json(comoCarruseles(await listarPiezas())))
  // Si la base falla, la web enseña las revistas de siempre.
  return json(await carruselesPublicos().catch(() => []))
}
