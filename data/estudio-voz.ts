/**
 * Transcripción con AI Gateway de Vercel. En producción se identifica con el
 * token OIDC que Vercel añade a cada petición, así que no hace falta otra clave.
 * El audio pasa de largo: no se escribe en Redis ni en los registros.
 */
const PUERTA = process.env.AI_GATEWAY_URL || 'https://ai-gateway.vercel.sh'
const MODELO = 'openai/gpt-transcribe'

export const MAX_AUDIO = 4 * 1024 * 1024
export const TIPOS_AUDIO = ['audio/mp4', 'audio/webm', 'audio/ogg']

/** Fallo de la transcripción, con un motivo que se puede enseñar a quien ha entrado. */
export class FalloVoz extends Error {}

async function motivo(respuesta: Response) {
  const cuerpo = (await respuesta.json().catch(() => null)) as { error?: { type?: unknown; message?: unknown } } | null
  console.error('Transcripción:', respuesta.status, String(cuerpo?.error?.message ?? '').slice(0, 300))
  return `${respuesta.status} ${String(cuerpo?.error?.type ?? '').replace(/[^\w-]/g, '').slice(0, 60)}`.trim()
}

export async function transcribir(request: Request, audio: Buffer, tipo: string) {
  const oidc = request.headers.get('x-vercel-oidc-token') || process.env.VERCEL_OIDC_TOKEN
  const clave = process.env.AI_GATEWAY_API_KEY
  const credencial = clave || oidc
  if (!credencial) throw new FalloVoz('sin credencial')

  const respuesta = await fetch(`${PUERTA}/v4/ai/transcription-model`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${credencial}`,
      'ai-gateway-auth-method': clave ? 'api-key' : 'oidc',
      'ai-gateway-protocol-version': '0.0.1',
      'ai-transcription-model-specification-version': '4',
      'ai-model-id': MODELO,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      audio: audio.toString('base64'),
      mediaType: tipo,
      providerOptions: { openai: { languages: ['es'] } },
    }),
    signal: AbortSignal.timeout(45_000),
  })
  if (!respuesta.ok) throw new FalloVoz(await motivo(respuesta))
  const { text } = (await respuesta.json()) as { text?: unknown }
  return typeof text === 'string' ? text.trim() : ''
}
