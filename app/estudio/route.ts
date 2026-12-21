import { configuracionPendiente, haySesion } from '@/data/estudio-auth'
import { paginaAcceso, paginaRevision } from '@/data/estudio-html'

export const dynamic = 'force-dynamic'

// Es un documento propio, fuera del layout de la web, para que aquí no se
// carguen los scripts de publicidad ni de analítica del blog.
export async function GET(request: Request) {
  const error = new URL(request.url).searchParams.get('error')
  const html = (await haySesion()) ? paginaRevision() : paginaAcceso(error, configuracionPendiente())
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' },
  })
}
