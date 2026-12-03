import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { familyCookieName, isValidFamilySession } from '@/data/family-auth'

export const metadata = { title: 'Estrasburgo · Zona Familia', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

type Plan = {
  days: [string, string, string, number?][]
  hotels: [string, string][]
  notes: string
}

export default async function Strasbourg() {
  const session = (await cookies()).get(familyCookieName)?.value
  if (!isValidFamilySession(session) || !process.env.FAMILY_STRASBOURG_PLAN) notFound()
  const plan: Plan = JSON.parse(process.env.FAMILY_STRASBOURG_PLAN)
  return <main className="family-hub-page"><div className="family-hub-shell">
    <header className="family-hub-header"><Link href="/familia/viajes">← Zona Familia</Link></header>
    <section className="family-hub-intro"><div>
      <span className="eyebrow">3–9 de diciembre de 2026</span>
      <h1>Estrasburgo, Alsacia y Selva Negra</h1>
      <p>El plan de Andrea y Alejandro, día a día. Los horarios son los previstos para el viaje.</p>
    </div></section>
    <section className="family-trip-selector" aria-label="Itinerario por días">
      {plan.days.map(([date, title, detail, index]) => {
        const hotel = index === undefined ? undefined : plan.hotels[index]
        return <article className="family-trip-choice" key={date}><div className="family-trip-choice-copy">
          <strong>{date} de diciembre</strong><h2>{title}</h2><p>{detail}</p>
          {hotel && <div><h3>Dormimos en {hotel[0]}</h3><p>{hotel[1]}</p>
            <a href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(hotel[1])} target="_blank" rel="noreferrer">Ver alojamiento en el mapa ↗</a></div>}
        </div></article>
      })}
    </section>
    <section className="family-trip-choice"><div className="family-trip-choice-copy"><h2>Coche y traslados</h2><p>{plan.notes}</p></div></section>
  </div></main>
}
