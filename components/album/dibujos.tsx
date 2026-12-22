/* Láminas de los destinos: ilustraciones de portada y grabados de los siglos XVIII y XIX libres de derechos.
   La procedencia de cada una está en src/data/laminas.ts y se publica en /creditos. */
import { laminas } from '@/src/data/laminas'

export const rutaLamina = (slug: string, ancho: 360 | 720 | 1200) => `/album/laminas/${slug}-${ancho}.webp`

export function Dibujo({ slug, className = '', sizes = '(max-width: 760px) 60vw, 420px' }: { slug: string; className?: string; sizes?: string }) {
  const lamina = laminas[slug]
  if (!lamina) return null
  return (
    <span className={`dibujo dibujo-${slug} ${className}`} aria-hidden="true">
      <img
        className={`anima-${lamina.gesto}`}
        src={rutaLamina(slug, 720)}
        srcSet={([360, 720, 1200] as const).map((ancho) => `${rutaLamina(slug, ancho)} ${ancho}w`).join(', ')}
        sizes={sizes}
        width={lamina.medidas[0]}
        height={lamina.medidas[1]}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </span>
  )
}
