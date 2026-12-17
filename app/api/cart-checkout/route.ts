import { DELIVERY_CENTS } from '@/lib/paymentCopy'
import { NextRequest, NextResponse, after } from 'next/server'
import { getShopItemBySlug } from '@/sanity/lib/queries'
import { checkoutSchema, priceOrderItem, type OrderItem } from '@/lib/orders/validation'
import { findRequest, publicOrder, queueEmails, requestHash, saveOrder } from '@/lib/orders/store'
import { flushEmails } from '@/lib/orders/emails'
import type { ShopItem } from '@/lib/types'
import { clientIp, readJsonLimited, withinRateLimit } from '@/lib/requestGuards'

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
  // A retry of the same checkout must come from the same customer before the private order link is returned.
  if (order && order.customer?.email?.toLowerCase() !== customer.email.toLowerCase()) return fail('This checkout has changed. Please refresh and try again.', 409)
  if (!order) {
    // Older tabs showed a different fee. Preserve retries of previously saved orders.
    if (parsed.data.deliveryCents !== DELIVERY_CENTS) {
      return fail('The delivery fee has changed. Refresh this page to review the new total before paying.', 409)
    }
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
    } catch (error) {
      const changed = error instanceof Error && error.message.startsWith('This checkout has changed')
      if (!changed) console.error('Order could not be saved. Check DATABASE_URL and the ja_orders table.')
      return changed ? fail(error.message, 409) : fail("We couldn't save your order just now. Please try again in a moment. Do not pay until your order is saved.", 503)
    }
  }

  const saved = order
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
