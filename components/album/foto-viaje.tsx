import { ProtectedImage } from '@/components/protected-image'
import type { TripImage } from '@/src/data/images'
import { Foto } from './foto'

type Props = {
  image: TripImage
  sizes?: string
  alt?: string
  loading?: 'lazy' | 'eager'
  fetchPriority?: 'high' | 'low' | 'auto'
}

export const esNuestra = (image: TripImage) => image.id.startsWith('personal-')

/* Las fotos de Andrea y Alejandro van protegidas; las de banco, con su copia optimizada. */
export function FotoViaje({ image, sizes, alt, ...resto }: Props) {
  return esNuestra(image)
    ? <ProtectedImage src={image.url} alt={alt ?? image.alt} decoding="async" {...resto} />
    : <Foto image={image} sizes={sizes} alt={alt} {...resto} />
}

/* Una foto a todo el ancho de la pantalla, sin marco, entre dos secciones. */
export function FranjaFoto({ image }: { image: TripImage }) {
  return (
    <figure className="franja-foto">
      <FotoViaje image={image} sizes="100vw" loading="lazy" />
      <figcaption>{image.location}</figcaption>
    </figure>
  )
}
