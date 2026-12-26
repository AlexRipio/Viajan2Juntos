import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import type { NextConfig } from 'next'

// Cambia cuando cambia la app de revisión: las pestañas que se quedan abiertas lo notan y se ponen al día.
const versionEstudio = createHash('sha256')
for (const archivo of readdirSync('public/estudio').sort()) versionEstudio.update(readFileSync(`public/estudio/${archivo}`))

const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: { VERSION_ESTUDIO: versionEstudio.digest('hex').slice(0, 12) },
  // El reconocedor de voz es un binario: se copia tal cual junto a su modelo.
  serverExternalPackages: ['sherpa-onnx-node'],
  outputFileTracingIncludes: {
    '/estudio/transcribir': ['./modelo-voz/*', './node_modules/sherpa-onnx-node/*', './node_modules/sherpa-onnx-linux-x64/*'],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
      // Las fotos se guardan una semana en el móvil: al volver a una pantalla ya están puestas.
      {
        source: '/fotos/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      // Zona privada: ni buscadores, ni terceros, ni marcos de otras webs.
      {
        source: '/estudio/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive, nosnippet, noimageindex' },
          { key: 'Referrer-Policy', value: 'same-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          // El micrófono solo se abre aquí, para las notas de voz.
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=()' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'none'",
              "script-src 'self'",
              "style-src 'self'",
              "img-src 'self'",
              "font-src 'self'",
              "connect-src 'self'",
              // Para guardarla en la pantalla de inicio y recibir avisos.
              "manifest-src 'self'",
              "worker-src 'self'",
              // La web nueva se ve en un marco, servida desde aquí mismo.
              "frame-src 'self'",
              "form-action 'self'",
              "base-uri 'none'",
              "frame-ancestors 'none'",
            ].join('; '),
          },
        ],
      },
    ]
  },
  turbopack: {
    root: process.cwd(),
  },
}

export default nextConfig
