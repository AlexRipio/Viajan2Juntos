import type { ImgHTMLAttributes } from 'react'
import type { TripImage } from '@/src/data/images'
import { fotosLocales } from '@/src/data/fotosLocales'

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { image: TripImage }

/* Sirve la copia optimizada de la foto si existe; si no, la original de siempre. */
export function Foto({ image, sizes = '(max-width: 760px) 92vw, 50vw', alt, ...resto }: Props) {
  const local = fotosLocales[image.id]
  if (!local) {
    // Commons sirve la misma foto en varios anchos: al móvil le basta con una mucho más ligera.
    const srcSet = image.url.includes('width=2600')
      ? [960, 1280, 1920].map((ancho) => `${image.url.replace('width=2600', `width=${ancho}`)} ${ancho}w`).join(', ')
      : undefined
    return <img src={image.url} srcSet={srcSet} sizes={srcSet && sizes} alt={alt ?? image.alt} decoding="async" {...resto} />
  }
  return (
    <img
      src={`/fotos/${image.id}-1600.webp`}
      srcSet={`/fotos/${image.id}-800.webp 800w, /fotos/${image.id}-1600.webp ${local[0]}w`}
      sizes={sizes}
      width={local[0]}
      height={local[1]}
      alt={alt ?? image.alt}
      decoding="async"
      {...resto}
    />
  )
}
