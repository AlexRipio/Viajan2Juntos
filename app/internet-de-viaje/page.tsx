import type { Metadata } from 'next'
import { ArrowRight, Check, Clock3, Smartphone, Wifi } from 'lucide-react'
import { holaflyAffiliateUrl } from '@/components/holafly-affiliate-card'
import { JsonLd } from '@/components/json-ld'
import { Reveal } from '@/components/reveal'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { siteUrl } from '@/src/data/siteSeo'
import { grafo, idMarca, idWeb, metaPagina, migas, preguntas } from '@/src/lib/seo'

const titulo = 'Internet de viaje: eSIM de Holafly con 5% de descuento'

export const metadata: Metadata = metaPagina({
  titulo,
  descripcion: 'Qué es una eSIM, cómo se instala antes de viajar y cómo usar el código 2JUNTOS para tener un 5% de descuento en Holafly.',
  ruta: '/internet-de-viaje',
})

// Instalación y activación: centro de ayuda de Holafly, actualizado el 22/12/2026.
const faq = [
  { question: '¿Sirve para cualquier móvil?', answer: 'No. Tiene que ser compatible con eSIM y estar libre, sin bloqueo de tu operador. Compruébalo en la lista de Holafly antes de comprar.' },
  { question: '¿Cuándo la instalo?', answer: 'En casa, con wifi y unas horas antes de salir. Los días empiezan a contar cuando la activas en el destino, no cuando la compras.' },
  { question: '¿Puedo borrarla y volver a instalarla?', answer: 'No. El código solo se puede escanear una vez, así que no la borres del móvil hasta que termine el viaje.' },
  { question: '¿Pierdo mi número de siempre?', answer: 'No. Tu línea sigue en el móvil. Desactiva la itinerancia de datos de tu tarjeta habitual para que solo use la eSIM.' },
]

export default function TravelInternetPage() {
  const boton = (texto: string, sitio: string) => (
    <a className="button" href={holaflyAffiliateUrl} target="_blank" rel="sponsored noopener noreferrer" data-analytics-event="affiliate_click" data-analytics-label={`holafly_landing_${sitio}`}>
      {texto} <ArrowRight />
    </a>
  )
  return (
    <main className="album insurance-page">
      <JsonLd
        data={grafo(
          { '@type': 'WebPage', '@id': `${siteUrl}/internet-de-viaje#page`, url: `${siteUrl}/internet-de-viaje`, name: titulo, inLanguage: 'es-ES', isPartOf: { '@id': idWeb }, publisher: { '@id': idMarca } },
          migas(['Internet de viaje', '/internet-de-viaje']),
          preguntas(faq),
        )}
      />
      <SiteHeader />

      <section className="insurance-hero">
        <div className="section-shell insurance-hero-grid">
          <Reveal className="insurance-hero-copy">
            <span className="eyebrow insurance-hero-eyebrow"><Wifi /> Internet de viaje</span>
            <h1>Aterriza y <em>ya tienes datos.</em></h1>
            <p>En Costa Rica viajamos con una eSIM de Holafly y tuvimos 4G durante casi toda la ruta. Solo perdimos cobertura en los parques y en algún tramo de carretera.</p>
            <div className="insurance-hero-actions">
              {boton('Ver las eSIM de Holafly', 'hero')}
              <a className="insurance-text-link" href="#como-funciona">Cómo funciona <ArrowRight /></a>
            </div>
            <small className="insurance-disclosure">Enlaces de afiliado: Holafly nos da una pequeña comisión y a ti no te cuesta más.</small>
          </Reveal>
          <Reveal className="insurance-hero-card" delay={0.1}>
            <span>Tu código en Holafly</span>
            <strong className="codigo">2JUNTOS</strong>
            <p>Un 5% de descuento. Antes de pagar, comprueba que aparece en el resumen.</p>
          </Reveal>
        </div>
      </section>

      <section className="insurance-principles">
        <div className="section-shell">
          <Reveal className="insurance-section-heading">
            <span className="eyebrow">En dos palabras</span>
            <h2>Qué es una eSIM</h2>
            <p>Una tarjeta SIM que se instala con un código, sin plástico. Tu número sigue en el móvil y los datos van por la eSIM.</p>
          </Reveal>
          <div className="insurance-principles-grid">
            <Reveal><Smartphone /><span>01</span><h3>Mira tu móvil</h3><p>Tiene que ser compatible con eSIM y estar libre.</p></Reveal>
            <Reveal delay={0.05}><Clock3 /><span>02</span><h3>Cuenta los días</h3><p>Se compra por destino y por días, así que cógela para lo que dura el viaje.</p></Reveal>
            <Reveal delay={0.1}><Wifi /><span>03</span><h3>Lee tu plan</h3><p>La mayoría llevan datos ilimitados, pero no todos. Mira qué incluye el de tu destino.</p></Reveal>
          </div>
        </div>
      </section>

      <section className="insurance-how" id="como-funciona">
        <div className="section-shell insurance-how-grid">
          <Reveal>
            <span className="eyebrow eyebrow-light">En cuatro pasos</span>
            <h2>Cómo funciona</h2>
          </Reveal>
          <ol>
            <li><span>01</span><p>Elige destino y días en Holafly y escribe el código <strong>2JUNTOS</strong>.</p></li>
            <li><span>02</span><p>Te llega un código QR al correo. Ábrelo en otra pantalla para poder escanearlo.</p></li>
            <li><span>03</span><p>Instálala en casa, con wifi, unas horas antes de salir.</p></li>
            <li><span>04</span><p>Al llegar, activa la línea de Holafly y su itinerancia de datos.</p></li>
          </ol>
        </div>
      </section>

      <section className="insurance-faq">
        <div className="section-shell insurance-faq-grid">
          <Reveal><span className="eyebrow">Preguntas claras</span><h2>Antes de comprarla.</h2></Reveal>
          <div>{faq.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div>
        </div>
      </section>

      <section className="insurance-closing">
        <Reveal>
          <span>Un 5% menos con el código 2JUNTOS</span>
          <h2>¿A dónde te la llevas?</h2>
          {boton('Buscar tu destino en Holafly', 'final')}
          <small><Check /> La compra y la ayuda las lleva Holafly directamente.</small>
        </Reveal>
      </section>
      <SiteFooter />
    </main>
  )
}
