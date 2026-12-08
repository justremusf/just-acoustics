import Link from 'next/link'

const SPECS: Array<{ label: string; value: string }> = [
  { label: 'Sizes', value: '600 × 600, 1200 × 600 and 1800 × 600 mm. Custom sizes and shapes on request.' },
  { label: 'Thickness', value: '50 mm (NRC 1.00) is our standard. 25 mm (NRC 0.80) costs less: ask us.' },
  { label: 'Fabric', value: '39 colours, wrapped with a straight or bevelled edge. Logos, artwork and photos can be printed on the panels.' },
  { label: 'Safety', value: 'Fire safe and formaldehyde safe.' },
  { label: 'Where they go', value: 'On walls, flat to the ceiling, hung as clouds, or freestanding.' },
  { label: 'Lead time', value: 'Made to order, usually 4 to 6 weeks. Most installs take a few hours to two days. 1-year warranty on defects.' },
]

const PRICES: Array<{ label: string; value: string; note: string }> = [
  { label: 'Supplied and installed', value: 'From S$185 per panel', note: '50 mm, standard fixings included. About S$255 per m².' },
  { label: 'Supply only', value: 'From S$120 per panel', note: '50 mm. For contractors, designers and self-installers.' },
  { label: 'Quoted separately', value: 'Case by case', note: 'Scaffold for high ceilings, night or Sunday work, and custom sizes.' },
]

/** Spec and price block for /acoustic-panels-singapore. Every figure is already published on the pricing page or in the shop. */
export default function PanelsGuide() {
  return (
    <section className="home-shell page-hero-shell" aria-labelledby="panel-specs">
      <h2 id="panel-specs" className="page-card-title max-w-[28ch]">Our acoustic panels at a glance</h2>
      <dl className="m-0 mt-6 grid gap-x-8 sm:grid-cols-2">
        {SPECS.map((spec) => (
          <div className="border-t border-black/10 py-4" key={spec.label}>
            <dt className="text-sm font-semibold text-[var(--color-dark-100)]">{spec.label}</dt>
            <dd className="m-0 mt-1 text-[15px] leading-6 text-black/75">{spec.value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="page-card-title mt-10 max-w-[28ch]">What acoustic panels cost in Singapore</h2>
      <ul className="m-0 mt-5 grid list-none gap-4 p-0 sm:grid-cols-3">
        {PRICES.map((price) => (
          <li className="glass-card flex flex-col gap-1 p-5" key={price.label}>
            <span className="text-sm text-[var(--color-gray-100)]">{price.label}</span>
            <span className="text-[22px] font-medium leading-tight text-[var(--color-dark-100)]" style={{ fontFamily: 'var(--font-heading)' }}>{price.value}</span>
            <span className="text-sm leading-6 text-[var(--color-gray-100)]">{price.note}</span>
          </li>
        ))}
      </ul>
      <p className="m-0 mt-5 max-w-[68ch] text-[15px] leading-7 text-black/75">
        Example: 10 panels supplied and installed come to about S$1,850. Payment is 50% deposit and 50% on completion, and quotes are valid for 30 days.
        For room-by-room ranges see our <Link href="/pricing" className="underline underline-offset-4">acoustic panel price guide</Link>, or work out how many you need with the{' '}
        <Link href="/acoustic-panel-calculator" className="underline underline-offset-4">panel calculator</Link>.
      </p>
    </section>
  )
}
