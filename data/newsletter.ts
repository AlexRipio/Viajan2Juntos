import { Redis } from '@upstash/redis'
import { credencialesRedis } from '@/data/redis-env'

const subscribersKey = 'viajan2juntos:subscribers:v1'
const subscriberPrefix = 'viajan2juntos:subscriber:'

export type NewsletterSource = 'costa-rica-packing' | 'costa-rica-updates'
type PendingPackingItem = { id: string; text: string; category: string }

function redis() {
  const credenciales = credencialesRedis()
  if (!credenciales) return null
  return new Redis(credenciales)
}

export async function saveSubscriber(
  email: string,
  source: NewsletterSource,
  details: { pendingItems?: PendingPackingItem[]; skippedCount?: number; packedCount?: number } = {},
) {
  const normalizedEmail = email.trim().toLowerCase()
  const client = redis()
  if (!client) return { saved: false, email: normalizedEmail }

  const now = new Date().toISOString()
  await client.sadd(subscribersKey, normalizedEmail)
  await client.hset(`${subscriberPrefix}${normalizedEmail}`, {
    email: normalizedEmail,
    source,
    pendingItems: JSON.stringify(details.pendingItems || []),
    skippedCount: String(details.skippedCount || 0),
    packedCount: String(details.packedCount || 0),
    updatedAt: now,
  })

  return { saved: true, email: normalizedEmail }
}
