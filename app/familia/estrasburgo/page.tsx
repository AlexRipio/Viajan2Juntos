import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { StrasbourgGuide } from '@/components/strasbourg-guide'
import { familyCookieName, isValidFamilySession } from '@/data/family-auth'
import './viaje-capa.css'

export const metadata = { title: 'Estrasburgo · Zona Familia', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

export default async function Strasbourg() {
  const session = (await cookies()).get(familyCookieName)?.value
  if (!isValidFamilySession(session) || !process.env.FAMILY_STRASBOURG_PLAN) notFound()
  return <StrasbourgGuide plan={JSON.parse(process.env.FAMILY_STRASBOURG_PLAN)} timeline={JSON.parse(process.env.FAMILY_STRASBOURG_TIMELINE || '[]')} initialTime={new Date().getTime()} />
}
