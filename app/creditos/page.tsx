import type { Metadata } from 'next'
import { ExternalLink } from 'lucide-react'
import { LegalDocument } from '@/components/legal-document'
import { Foto } from '@/components/album/foto'
import { fotosAlbania } from '@/src/data/fotosAlbania'
import { fotosBanco } from '@/src/data/fotosGuia'
import { fotosDestino } from '@/src/data/fotosViajes'
import { images } from '@/src/data/images'
import { laminas } from '@/src/data/laminas'
import { metaPagina } from '@/src/lib/seo'

export const metadata: Metadata = metaPagina({
  titulo: 'Créditos de imágenes',
  descripcion: 'Autoría, licencia y fuente de las imágenes utilizadas en Viajan2Juntos.',
  ruta: '/creditos',
})

const personalImages = Object.values(images).filter((image) => image.id.startsWith('personal-'))
const creditedImages = [...Object.values(images), ...Object.values(fotosBanco), ...Object.values(fotosDestino), ...Object.values(fotosAlbania)].filter(
  (image) => !image.id.startsWith('hotel-') && !image.id.startsWith('personal-'),
)

export default function CreditsPage() {
  return (
    <LegalDocument
      eyebrow="Autoría y licencias"
      title="Créditos de imágenes"
      intro="Agradecemos y atribuimos el trabajo de quienes han publicado imágenes con licencias que permiten reutilizarlas."
    >
      <section>
        <h2>Fotografías propias</h2>
        <p>Estas imágenes fueron tomadas durante nuestro viaje y pertenecen a Andrea y Alejandro. Se publican para acompañar las guías de Viajan2Juntos y no se autoriza su copia, redistribución, edición, entrenamiento de modelos ni uso comercial sin permiso escrito.</p>
        <div className="image-credit-list">
          {personalImages.map((image) => (
            <article key={image.id}>
              <img src={image.url} alt="" loading="lazy" draggable={false} />
              <div>
                <h3>{image.alt}</h3>
                <p><strong>Autor:</strong> {image.author}</p>
                <p><strong>Licencia:</strong> {image.license}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>Imágenes de las guías</h2>
        <p>Las fotografías personales de Andrea y Alejandro pertenecen a sus autores. Las siguientes imágenes proceden de fuentes abiertas y se utilizan respetando la atribución y la licencia indicada en su página original.</p>
        <div className="image-credit-list">
          {creditedImages.map((image) => (
            <article key={image.id}>
              <Foto image={image} alt="" loading="lazy" sizes="240px" />
              <div>
                <h3>{image.alt}</h3>
                <p><strong>Autor:</strong> {image.author}</p>
                <p><strong>Licencia:</strong> {image.license}</p>
                <a href={image.source} target="_blank" rel="license noreferrer">Consultar archivo, autoría y licencia <ExternalLink /></a>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>Ilustraciones de los destinos</h2>
        <p>Las portadas modernas son ilustraciones generadas con inteligencia artificial para Viajan2Juntos, y se indica en cada una. El resto son grabados y litografías originales de los siglos XVIII y XIX, en dominio público o cedidos con licencia CC0, que hemos recortado y ajustado de color.</p>
        <div className="image-credit-list">
          {Object.entries(laminas).map(([slug, lamina]) => (
            <article key={slug}>
              <img src={`/album/laminas/${slug}-360.webp`} alt="" loading="lazy" width={lamina.medidas[0]} height={lamina.medidas[1]} />
              <div>
                <h3>{lamina.nombre}</h3>
                <p><strong>Obra:</strong> {lamina.obra}, {lamina.fecha}</p>
                {lamina.fuente && <a href={lamina.fuente} target="_blank" rel="noreferrer">Consultar el original <ExternalLink /></a>}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>Modelos 3D del planeta</h2>
        <p>Los hemos adaptado y pintado para Viajan2Juntos. La NASA no patrocina ni respalda esta web.</p>
        <ul>
          <li><strong>Avión:</strong> Boeing 747SP del observatorio SOFIA, NASA 3D Resources, sin derechos de autor. <a href="https://github.com/nasa/NASA-3D-Resources" target="_blank" rel="noreferrer">Consultar el original <ExternalLink /></a></li>
          <li><strong>Elefantes, camellos, cabras, pavo real, cocodrilo, halcón y gaviotas:</strong> Wildfire Games, del juego 0 A.D., licencia Creative Commons Atribución-CompartirIgual 3.0. Hemos simplificado los modelos, cambiado los colores y preparado sus movimientos; los archivos adaptados se comparten con la misma licencia. <a href="https://www.wildfiregames.com/" target="_blank" rel="noreferrer">Consultar el autor <ExternalLink /></a> <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">Ver la licencia <ExternalLink /></a></li>
          <li><strong>El resto de animales:</strong> Quaternius, licencia CC0 1.0. <a href="https://quaternius.com" target="_blank" rel="noreferrer">Consultar el autor <ExternalLink /></a></li>
        </ul>
      </section>
      <section>
        <h2>Planificador de viajes</h2>
        <p>Los destinos con guía salen de nuestras guías. El resto se calcula con datos abiertos, que hemos filtrado y ordenado:</p>
        <ul>
          <li><strong>Qué ver y dónde está:</strong> Wikidata, licencia CC0 1.0. <a href="https://www.wikidata.org/wiki/Wikidata:Licensing" target="_blank" rel="noreferrer">Ver la licencia <ExternalLink /></a></li>
          <li><strong>Qué destinos y sitios se recomiendan:</strong> colaboradores de Wikivoyage en inglés, licencia Creative Commons Atribución-CompartirIgual 4.0. No copiamos sus textos: contamos qué lugares citan. <a href="https://en.wikivoyage.org" target="_blank" rel="noreferrer">Consultar la guía <ExternalLink /></a> <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noreferrer">Ver la licencia <ExternalLink /></a></li>
          <li><strong>Mapas:</strong> © colaboradores de OpenStreetMap, licencia Open Database License (ODbL). También los planos de las ciudades de la portada. <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">Ver la licencia <ExternalLink /></a></li>
          <li><strong>Fronteras:</strong> Natural Earth, dominio público. <a href="https://www.naturalearthdata.com" target="_blank" rel="noreferrer">Consultar <ExternalLink /></a></li>
          <li><strong>Aeropuertos:</strong> OurAirports, dominio público. <a href="https://ourairports.com/data/" target="_blank" rel="noreferrer">Consultar <ExternalLink /></a></li>
          <li><strong>Clima:</strong> proyecto POWER de la NASA. La NASA no patrocina ni respalda esta web. <a href="https://power.larc.nasa.gov" target="_blank" rel="noreferrer">Consultar <ExternalLink /></a></li>
          <li><strong>Nivel de precios de cada país:</strong> Banco Mundial, licencia CC BY 4.0. Los importes del viaje son una estimación nuestra. <a href="https://data.worldbank.org/indicator/PA.NUS.PPP" target="_blank" rel="noreferrer">Consultar <ExternalLink /></a></li>
          <li><strong>Fotos:</strong> Wikimedia Commons, con el autor y la licencia en cada una.</li>
        </ul>
      </section>
      <section>
        <h2>Imágenes de alojamientos</h2>
        <p>Las tarjetas públicas de alojamientos utilizan imágenes oficiales del propio hotel o de sus plataformas de reserva, se muestran como referencia editorial del establecimiento y pertenecen a sus respectivos titulares. No usamos fotografías genéricas para representar hoteles. Si un titular desea solicitar una corrección o retirada puede escribir a <a href="mailto:hola@viajan2juntos.es">hola@viajan2juntos.es</a>.</p>
      </section>
    </LegalDocument>
  )
}
