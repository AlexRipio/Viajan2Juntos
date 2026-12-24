import type { MetadataRoute } from 'next'
import { siteUrl } from '@/src/data/siteSeo'

/* Rastreadores que entrenan modelos. Pueden leer los textos, pero no nuestras fotos: lo dice el aviso legal.
   Los que buscan y citan (Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot, PerplexityBot…) siguen la regla
   general, que se lo permite todo. Un robot solo lee su propio grupo, por eso aquí se repiten las rutas. */
const entrenamiento = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'meta-externalagent']
const sinInteres = ['/actualizar', '/api/', '/hotels/']
const fotosPropias = ['/about/', '/images/costa-rica/personal/']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: sinInteres },
      { userAgent: entrenamiento, allow: '/', disallow: [...sinInteres, ...fotosPropias] },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
