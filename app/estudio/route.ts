import { haySesion } from '@/data/estudio-auth'
import { documento, paginaRevision, paginaSinEnlace } from '@/data/estudio-html'

export const dynamic = 'force-dynamic'

// Es un documento propio, fuera del layout de la web, para que aquí no se
// carguen los scripts de publicidad ni de analítica del blog.
export async function GET() {
  return documento((await haySesion()) ? paginaRevision() : paginaSinEnlace())
}
