import { esAutomatizacion } from '@/data/estudio-auth'
import { conAlmacen, cuerpoJson, json, noEncontrado, texto } from '@/data/estudio-http'
import { avisarPronto } from '@/data/estudio-reparto'
import { esVideo, guardarVideos, idValido, type IdeaDeVideo, type Videos } from '@/data/estudio-store'

/** El aviso espera a que acabe la tanda de cambios. */
export const maxDuration = 120

const objeto = (valor: unknown) => (valor && typeof valor === 'object' ? (valor as Record<string, unknown>) : {})
const MAX_IDEAS = 30

/** Sube la lista de ideas de vídeos para valorar. Sustituye a la anterior y conserva lo que se haya dicho de cada una. */
export async function PUT(request: Request) {
  if (!esAutomatizacion(request)) return noEncontrado()
  const cuerpo = await cuerpoJson(request)
  const pregunta = objeto(cuerpo?.pregunta)
  const ideas = (Array.isArray(cuerpo?.ideas) ? cuerpo.ideas : []).slice(0, MAX_IDEAS).map((una: unknown): IdeaDeVideo => {
    const idea = objeto(una)
    return {
      id: texto(idea.id, 60), titulo: texto(idea.titulo, 80), gancho: texto(idea.gancho, 300), se_ve: texto(idea.se_ve, 600),
      duracion: texto(idea.duracion, 40), edicion: texto(idea.edicion, 400), hace_falta: texto(idea.hace_falta, 400), grabar: idea.grabar === 'si',
    }
  })
  const guia = objeto(cuerpo?.guia)
  const puntos = (Array.isArray(guia.puntos) ? guia.puntos : []).slice(0, 10).map((punto: unknown) => texto(punto, 300)).filter(Boolean)
  const videos: Omit<Videos, 'subida'> = {
    titulo: texto(cuerpo?.titulo, 80),
    entrada: texto(cuerpo?.entrada, 600),
    pregunta: { id: texto(pregunta.id, 60), titulo: texto(pregunta.titulo, 80), texto: texto(pregunta.texto, 300), ayuda: texto(pregunta.ayuda, 600) },
    ideas,
    guia: puntos.length ? { titulo: texto(guia.titulo, 80), puntos } : null,
  }
  const ids = [videos.pregunta.id, ...ideas.map(({ id }) => id)]
  const completas = videos.titulo && videos.pregunta.texto && ideas.length && ideas.every(({ titulo, gancho }) => titulo && gancho)
  if (!completas || new Set(ids).size !== ids.length || !ids.every((id) => esVideo(id) && idValido(id))) return json({ error: 'Lista no válida' }, 400)
  return conAlmacen(async () => {
    await guardarVideos(videos)
    avisarPronto()
    return json({ ideas: ideas.length })
  })
}
