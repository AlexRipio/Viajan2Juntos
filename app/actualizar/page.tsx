import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { EditorLogin } from '@/components/editor-login'
import { LiveEditor } from '@/components/live-editor'
import { editorCookieName, isValidEditorSession } from '@/data/editor-auth'
import { getLiveState } from '@/data/live-state'
import { siteUrl } from '@/src/data/siteSeo'

export const metadata: Metadata = {
  title: 'Actualizar viaje',
  description: 'Panel privado de actualización del viaje.',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

export default async function UpdateTripPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const store = await cookies()
  const session = isValidEditorSession(store.get(editorCookieName)?.value)
  if (session) {
    const token = process.env.FAMILY_ACCESS_TOKEN ?? ''
    const parentAccessUrl = token
      ? `${siteUrl}/familia/acceso/${token}`
      : `${siteUrl}/familia`
    return <LiveEditor initialState={await getLiveState()} parentAccessUrl={parentAccessUrl} />
  }

  const params = await searchParams
  return <EditorLogin error={Boolean(params.error)} />
}
