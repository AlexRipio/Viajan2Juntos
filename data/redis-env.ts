const TERMINACIONES = [
  ['KV_REST_API_URL', 'KV_REST_API_TOKEN'],
  ['UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN'],
] as const

/**
 * Credenciales de Redis. Vercel añade un prefijo a los nombres cuando ya existen
 * los de una base anterior, así que la que lleva prefijo es la más reciente.
 */
export function credencialesRedis() {
  const candidatas = TERMINACIONES.flatMap(([finUrl, finToken]) =>
    Object.keys(process.env)
      .filter((nombre) => nombre.endsWith(finUrl))
      .map((nombre) => {
        const prefijo = nombre.slice(0, -finUrl.length)
        return { prefijo, url: process.env[nombre], token: process.env[prefijo + finToken] }
      }),
  ).filter(({ url, token }) => url && token)
  const elegida = candidatas.find(({ prefijo }) => prefijo) ?? candidatas[0]
  return elegida ? { url: elegida.url as string, token: elegida.token as string } : null
}
