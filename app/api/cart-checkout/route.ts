import { NextRequest, NextResponse, after } from 'next/server'
import { getShopItemBySlug } from '@/sanity/lib/queries'
import { checkoutSchema, priceOrderItem, type OrderItem } from '@/lib/orders/validation'
import { findRequest, publicOrder, queueEmails, requestHash, saveOrder } from '@/lib/orders/store'
import { flushEmails } from '@/lib/orders/emails'
import type { ShopItem } from '@/lib/types'
import { clientIp, readJsonLimited, withinRateLimit } from '@/lib/requestGuards'
import { getPostHogServer } from '@/lib/posthog-server'
import { emitPostHogLog, flushPostHogLogs } from '@/lib/posthog-logs'

const NO_STORE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: NO_STORE })
}

// Saves the order (idempotent per requestId), queues the emails and returns the private order link.
export async function POST(req: NextRequest) {
  const parsed = checkoutSchema.safeParse(await readJsonLimited(req, 64_000).catch(() => null))
  if (!parsed.success) return fail('Please check your details and try again.', 400)
  const { requestId, customer } = parsed.data

  let order = await findRequest(requestId).catch(() => undefined)
  let newlyPlaced = false
  // A retry of the same checkout must come from the same customer before the private order link is returned.
  if (order && order.customer?.email?.toLowerCase() !== customer.email.toLowerCase()) return fail('This checkout has changed. Please refresh and try again.', 409)
  if (!order) {
    // New orders send emails to the address given, so limit how many one visitor or one address can create.
    if (!(await withinRateLimit('checkout-ip', clientIp(req), 10, 60)) || !(await withinRateLimit('checkout-email', customer.email, 5, 60))) {
      return fail('Too many orders in a short time. Please wait a little or WhatsApp us.', 429)
    }
    let items: OrderItem[]
    try {
      items = await Promise.all(
        parsed.data.items.map(async (input) => {
          const source = (await getShopItemBySlug(input.slug)) as ShopItem | null
          if (!source) throw new Error('A product in your cart is no longer available. Please remove it and try again.')
          return priceOrderItem(source, input)
        }),
      )
    } catch (error) {
      return fail(error instanceof Error ? error.message : 'Please check your cart and try again.', 400)
    }
    try {
      order = await saveOrder(requestId, requestHash({ customer, items }), customer, items)
      newlyPlaced = true
    } catch (error) {
      const changed = error instanceof Error && error.message.startsWith('This checkout has changed')
      if (!changed) console.error('Order could not be saved. Check DATABASE_URL and the ja_orders table.')
      if (!changed) {
        emitPostHogLog('error', 'order_save_failed', { item_count: items.length })
        after(flushPostHogLogs)
      }
      return changed ? fail(error.message, 409) : fail("We couldn't save your order just now. Please try again in a moment. Do not pay until your order is saved.", 503)
    }
  }

  const saved = order
  // The browser's PostHog ids arrive via tracing headers; with none there is no one to attribute the event to, so skip it.
  const phDistinctId = req.headers.get('x-posthog-distinct-id')
  const phSessionId = req.headers.get('x-posthog-session-id')
  if (newlyPlaced) {
    // No customer details or request body: only the order reference and totals.
    emitPostHogLog('info', 'order_saved', {
      order_reference: saved.reference,
      item_count: saved.items.length,
      total: saved.total_cents / 100,
      ...(phDistinctId ? { posthogDistinctId: phDistinctId } : {}),
      ...(phSessionId ? { sessionId: phSessionId } : {}),
    })
    after(flushPostHogLogs)
  }
  if (newlyPlaced && phDistinctId) {
    after(async () => {
      try {
        const posthog = getPostHogServer()
        if (!posthog) return
        posthog.capture({
          distinctId: phDistinctId,
          event: 'order_placed',
          properties: {
            order_reference: saved.reference,
            item_count: saved.items.length,
            subtotal: saved.subtotal_cents / 100,
            delivery: saved.delivery_cents / 100,
            total: saved.total_cents / 100,
            currency: 'SGD',
            ...(phSessionId ? { $session_id: phSessionId } : {}),
          },
        })
        await posthog.flush().catch(() => {})
      } catch {
        // Analytics must never fail the order.
      }
    })
  }
  after(async () => {
    try {
      await queueEmails(saved)
      await flushEmails(saved.id)
    } catch {
      console.error('Order emails could not be sent yet; the reconcile job will retry.')
    }
  })

  return NextResponse.json(
    { ...publicOrder(saved), paymentReference: saved.reference, orderUrl: `/orders/access/${saved.token}` },
    { headers: NO_STORE },
  )
}
