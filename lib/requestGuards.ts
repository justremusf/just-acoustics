import 'server-only'
import { createHash } from 'node:crypto'
import { neon } from '@neondatabase/serverless'

// Shared guards for the public POST endpoints: a body size cap and a simple fixed-window rate limit.

export class BodyTooLargeError extends Error {}

/** Reads a JSON body, refusing anything larger than maxBytes (by header and by actual length). */
export async function readJsonLimited(req: Request, maxBytes: number): Promise<unknown> {
  const declared = Number(req.headers.get('content-length') || 0)
  if (declared > maxBytes) throw new BodyTooLargeError('Request body too large')
  const text = await req.text()
  if (Buffer.byteLength(text) > maxBytes) throw new BodyTooLargeError('Request body too large')
  return JSON.parse(text)
}

/** The visitor's IP. On Vercel the first x-forwarded-for entry is set by the platform. */
export function clientIp(req: Request) {
  return (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown'
}

/**
 * Counts one attempt for (scope, key) in a fixed window and says whether it is still within the limit.
 * Uses the ja_order_rate_limits table (pruned by the reconcile job). Keys are hashed, never stored raw.
 * When the database is unavailable it allows the request, so a database outage never blocks real leads.
 */
export async function withinRateLimit(scope: string, key: string, limit: number, windowMinutes: number) {
  if (!process.env.DATABASE_URL) return true
  const window = Math.floor(Date.now() / (windowMinutes * 60_000))
  const hashed = createHash('sha256').update(key.trim().toLowerCase()).digest('hex').slice(0, 32)
  const bucket = `${scope}:${windowMinutes}:${window}:${hashed}`
  try {
    const db = neon(process.env.DATABASE_URL)
    const rows = await db`INSERT INTO ja_order_rate_limits (bucket) VALUES (${bucket})
      ON CONFLICT (bucket) DO UPDATE SET attempts = ja_order_rate_limits.attempts + 1 RETURNING attempts`
    return Number(rows[0]?.attempts ?? 1) <= limit
  } catch {
    return true
  }
}

const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24}$/

/** A single plain email address, or null. */
export function singleEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const email = value.trim()
  return email.length <= 254 && EMAIL.test(email) ? email : null
}
