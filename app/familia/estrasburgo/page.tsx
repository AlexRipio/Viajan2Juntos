import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { StrasbourgMap } from '@/components/strasbourg-map'
import './viaje.css'

const photos = [
  ['toulouse', 'Toulouse desde Saint-Sernin', 'Frédéric Neupont', 'CC0', 'Toulouse_-_vue_du_Vieux_Toulouse_depuis_St_Sernin_06.jpg'],
  ['estrasburgo', 'Catedral de Estrasburgo', 'Jonathan Martz', 'CC BY-SA 3.0', 'Strasbourg_Cathedral.jpg'],
  ['colmar', 'La colegiata de San Martín en Colmar', '--sinava--', 'CC BY 2.0', 'View_of_Église_Saint-Martin_(43833049001).jpg'],
  ['friburgo', 'Catedral de Friburgo', 'C. M.', 'CC BY-SA 4.0', 'Freiburg_im_Breisgau_Münster.jpg'],
  ['europa-park', 'Entrada de Europa-Park en Rust', 'Graf Umarov', 'CC BY-SA 4.0', 'Haupteingang_Europa-Park_Rust.jpg'],
]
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
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date())
  const current = plan.days.findIndex((_, i) => today === '2026-12-' + String(i + 3).padStart(2, '0'))
  return <main className="family-hub-page als-trip"><div className="family-hub-shell">
    <header className="family-hub-header"><Link href="/familia/viajes">← Zona Familia</Link></header>
    <section className="family-hub-intro"><div>
      <span className="eyebrow">3–9 de diciembre de 2026</span>
      <h1>Estrasburgo, Alsacia y Selva Negra</h1>
      <p>El plan de Andrea y Alejandro, día a día. Los horarios son los previstos para el viaje.</p>
    </div></section>
    <nav aria-label="Apartados del viaje" className="als-nav">{current >= 0 && <a href={'#dia-'+current}>Plan de hoy</a>}<a href="#mapa">Mapa</a><a href="#noches">Alojamientos</a><a href="#traslados">Coche y vuelos</a></nav>
    <StrasbourgMap timeline={JSON.parse(process.env.FAMILY_STRASBOURG_TIMELINE || '[]')} initialTime={Date.now()} />
    <section className="family-trip-selector" aria-label="Itinerario por días">
      {plan.days.map(([date, title, detail, index], i) => {
        const hotel = index === undefined ? undefined : plan.hotels[index]
        const photo = photos[i]
        return <article className="family-trip-choice" id={'dia-'+i} key={date}>
          {photo && <figure><img src={'/alsacia/'+photo[0]+'.jpg'} alt={photo[1]} loading="lazy"/><figcaption>{photo[1]} · <a href={'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(photo[4])} rel="noreferrer" target="_blank">{photo[2]} · {photo[3]}</a></figcaption></figure>}
          <div className="family-trip-choice-copy">
          <strong>{date} de diciembre</strong><h2>{title}</h2><p>{detail}</p>
          {hotel && <div><h3>Dormimos en {hotel[0]}</h3><p>{hotel[1]}</p>
            <a href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(hotel[1])} target="_blank" rel="noreferrer">Ver alojamiento en el mapa ↗</a></div>}
        </div></article>
      })}
    </section>
    <section id="noches" className="als-map"><h2>Dónde dormimos</h2>
      {plan.hotels.map(([name,address],i)=><p key={address}><strong>{['3–4','4–5','5–6','6–8','8–9'][i]} dic · {name}</strong><br/><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address)}>{address} ↗</a></p>)}
    </section>
    <section id="traslados" className="als-map"><h2>Vuelos y traslados</h2>
      <ul><li>3 dic · Madrid T4 19:40 → Toulouse 21:05</li><li>4 dic · Toulouse 18:45 → Estrasburgo 20:20</li><li>8 dic · Estrasburgo → Toulouse</li><li>9 dic · Toulouse 06:00 → Madrid</li></ul>
      <h3>Coche de alquiler</h3><p>{plan.notes}</p>
    </section>
  </div></main>
}
