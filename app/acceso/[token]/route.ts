import { NextResponse } from 'next/server'
import {
  familyCookieName,
  isValidFamilyAccessToken,
} from '@/data/family-auth'

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const origin = new URL(request.url).origin

  if (!isValidFamilyAccessToken(token)) {
    return new NextResponse(null, {
      status: 404,
      headers: { 'X-Robots-Tag': 'noindex, nofollow, noarchive' },
    })
  }

  const destination = new URL(request.url).searchParams.get('viaje') === 'estrasburgo'
    ? '/familia/estrasburgo' : '/familia/viajes'
  const response = NextResponse.redirect(new URL(destination, origin), 303)
  response.headers.set('Cache-Control', 'private, no-store')
  response.headers.set('Referrer-Policy', 'no-referrer')
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
  // Keep the already validated private token in an HttpOnly cookie. This makes
  // link access independent from AUTH_SECRET while preserving password-based
  // sessions when that environment variable is configured.
  response.cookies.set(familyCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    // Allow this cookie on the top-level GET following an external invitation.
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })
  return response
}
