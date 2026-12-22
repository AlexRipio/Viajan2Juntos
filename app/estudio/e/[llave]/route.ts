import { accesoConfigurado, enlaceCorrecto, estudioCookie, nuevaSesion, SESION_SEGUNDOS } from '@/data/estudio-auth'
import { documento, paginaRevision, paginaSinEnlace } from '@/data/estudio-html'

export const dynamic = 'force-dynamic'

// El enlace privado es la propia dirección y no se cambia al entrar: así también
// vale si se copia de la barra, se guarda en la pantalla de inicio o caduca la sesión.
export async function GET(_request: Request, { params }: { params: Promise<{ llave: string }> }) {
  // Al mandarlo por un chat se le puede pegar un punto o un paréntesis al final.
  const llave = (await params).llave.slice(0, 43)
  if (!enlaceCorrecto(llave) || !accesoConfigurado()) return documento(paginaSinEnlace())
  const respuesta = documento(paginaRevision())
  respuesta.cookies.set(estudioCookie, nuevaSesion(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/estudio',
    maxAge: SESION_SEGUNDOS,
  })
  return respuesta
}
