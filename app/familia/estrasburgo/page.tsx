import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { BedDouble, CalendarDays, ChevronDown, ChevronRight, Plane } from 'lucide-react'
import { StrasbourgMap } from '@/components/strasbourg-map'
import './viaje-capa.css'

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
  const tonight = plan.days[current]?.[3]
  return <main className="als-guide"><div className="als-wrap">
    <header className="als-head"><Link href="/familia/viajes">← Zona Familia</Link><span>Andrea y Alejandro</span></header>
    <div className="als-cover"><div><h1>Estrasburgo <em>y la Selva Negra</em></h1><p>Del 3 al 9 de diciembre de 2026 · Alsacia y Alemania</p></div><img src="/alsacia/estrasburgo.jpg" alt="La catedral de Estrasburgo" /></div>
    <StrasbourgMap timeline={JSON.parse(process.env.FAMILY_STRASBOURG_TIMELINE || '[]')} initialTime={Date.now()} />
    {tonight !== undefined && <a className="als-tonight" href="#noches"><BedDouble aria-hidden="true"/><span>Esta noche dormimos en <strong>{plan.hotels[tonight][0]}</strong></span><ChevronRight aria-hidden="true"/></a>}
    <nav className="als-nav" aria-label="Apartados del viaje"><a href="#dias"><CalendarDays/>Día a día</a><a href="#noches"><BedDouble/>Hoteles</a><a href="#traslados"><Plane/>Vuelos</a></nav>
    <section id="dias"><h2>El viaje, día a día</h2>
      {plan.days.map(([date,title,detail,index],i) => {
        const hotel = index === undefined ? undefined : plan.hotels[index]
        const photo = photos[i]
        return <details key={date} className="als-day" open={i===current}><summary>
          <span className="als-date"><small>DIC</small>{3+i}</span><span><small>{i===current?'Hoy · ':''}{date.split(' ')[0]}</small><strong>{title}</strong></span><ChevronDown/></summary>
          <div className="als-story">{photo && <figure><img src={'/alsacia/'+photo[0]+'.jpg'} alt={photo[1]} loading="lazy"/><figcaption><a href={'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(photo[4])}>{photo[2]} · {photo[3]}</a></figcaption></figure>}
          <div><p>{detail}</p>{hotel && <p><strong>Alojamiento</strong><br/>{hotel[0]}<br/><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(hotel[1])}>{hotel[1]} ↗</a></p>}</div></div></details>
      })}
    </section>
    <section id="noches"><h2>Dónde dormimos</h2>{plan.hotels.map(([name,address],i)=><article className="als-row" key={address}><b>{['3–4','4–5','5–6','6–8','8–9'][i]} dic</b><div><strong>{name}</strong><br/><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address)}>{address} ↗</a></div></article>)}</section>
    <section id="traslados"><h2>Vuelos y traslados</h2><ul><li>3 dic · Madrid T4 19:40 → Toulouse 21:05</li><li>4 dic · Toulouse 18:45 → Estrasburgo 20:20</li><li>8 dic · Estrasburgo → Toulouse</li><li>9 dic · Toulouse 06:00 → Madrid</li></ul><h3>Coche de alquiler</h3><p>{plan.notes}</p></section>
    <a className="als-back" href="#mapa">Volver a dónde estamos ↑</a>
  </div></main>
}
