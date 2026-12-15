import Link from 'next/link'
import ShimmerButton from '@/components/ui/shimmer-button'
import HomeCtaButtons from '@/components/sections/HomeCtaButtons'

type ContactCTAProps = {
  showBadge?: boolean
  /** 'home' closes the home page on the hero's promise, with the same pair of buttons. */
  variant?: 'default' | 'home'
}

export default function ContactCTA({ showBadge = true, variant = 'default' }: ContactCTAProps = {}) {
  const isHome = variant === 'home'
  return (
    <section className="px-4 py-10 md:px-6 md:py-14">
      <div className="relative mx-auto max-w-[1580px] overflow-hidden rounded-[26px] border border-white/16 py-20 shadow-[0_28px_80px_rgba(0,0,0,0.22)] md:rounded-[30px] md:py-[112px]">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(120deg, rgba(1,1,1,0.74), rgba(1,1,1,0.46)), url('/assets/webflow/696a459f805f921445e4427e_9.avif')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,165,0,0.20),transparent_28%)]" />

        <div className="relative z-10 mx-auto max-w-[920px] px-6 py-5 text-center md:px-8 md:py-0">
          {showBadge ? (
            <span className="inline-flex rounded-[100px] border border-white/16 bg-white/10 px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/80 backdrop-blur-sm">
              Let&apos;s get started.
            </span>
          ) : null}
          <h2 className="mt-7 text-white home-heading" style={{ textWrap: 'balance' }}>
            {isHome ? 'Ready to get rid of the echo?' : 'We are ready to transform your space'}
          </h2>
          {isHome ? (
            <p className="mx-auto mt-6 max-w-[32ch] text-[15px] leading-7 text-white/78 sm:max-w-[60ch] sm:text-base">
              Free consultation, and a 1-year warranty on every panel. We reply within 1 hour, or call us on{' '}
              <a
                href="tel:+6589301905"
                className="font-semibold text-white underline decoration-white/45 underline-offset-4 transition-colors hover:text-[var(--color-brand-orange)]"
              >
                +65 8930 1905
              </a>
              .
            </p>
          ) : (
            <p className="mx-auto mt-6 max-w-[29ch] text-[15px] leading-7 text-white/78 sm:max-w-[62ch] sm:text-base">
              Need a FREE acoustic survey or expert advice? Call us on{' '}
              <a
                href="tel:+6589301905"
                className="font-semibold text-white underline decoration-white/45 underline-offset-4 transition-colors hover:text-[var(--color-brand-orange)]"
              >
                +65 8930 1905
              </a>{' '}
              or request a free quote below — our team will respond promptly.
            </p>
          )}
          {isHome ? (
            <HomeCtaButtons source="home_final_cta" className="mt-12 items-center justify-center" />
          ) : (
            <div className="mt-14 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/contact" className="w-full no-underline sm:w-auto">
                <ShimmerButton className="h-auto w-full px-8 py-4 text-sm">Free Consultation</ShimmerButton>
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
