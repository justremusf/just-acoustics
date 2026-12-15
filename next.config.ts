import type { NextConfig } from 'next'
import mediaCdn from './lib/mediaCdn.json'

// Proxy PostHog through our own domain, to the region in NEXT_PUBLIC_POSTHOG_HOST: us.i.posthog.com or eu.i.posthog.com
const posthogApiHost = new URL(process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com').hostname
const posthogAssetHost = posthogApiHost.replace('.i.posthog.com', '-assets.i.posthog.com')

const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com https://connect.facebook.net https://va.vercel-scripts.com https://vercel.live https://tally.so https://www.clarity.ms https://*.clarity.ms",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https://cdn.sanity.io https://i.ytimg.com https://www.googletagmanager.com https://*.google-analytics.com https://www.google-analytics.com https://www.google.com https://www.google.com.sg https://googleads.g.doubleclick.net https://pagead2.googlesyndication.com https://www.facebook.com https://*.clarity.ms https://c.bing.com https://ad.doubleclick.net",
      "font-src 'self' data: https://fonts.gstatic.com",
      "connect-src 'self' https://vitals.vercel-insights.com https://*.vercel-insights.com https://va.vercel-scripts.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.google.com https://www.google.com.sg https://www.googleadservices.com https://googleads.g.doubleclick.net https://stats.g.doubleclick.net https://pagead2.googlesyndication.com https://www.facebook.com https://connect.facebook.net https://cdn.sanity.io https://*.api.sanity.io https://tally.so https://*.clarity.ms https://analytics.google.com https://ad.doubleclick.net",
      "media-src 'self' blob: https://cdn.sanity.io",
      "worker-src 'self' blob:",
      "frame-src 'self' https://tally.so https://www.googletagmanager.com https://td.doubleclick.net https://www.youtube.com https://www.youtube-nocookie.com https://www.facebook.com",
      "frame-ancestors 'self'",
      "form-action 'self' https://tally.so https://www.facebook.com",
      "base-uri 'self'",
      "object-src 'none'",
    ].join('; '),
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=()',
  },
]

const nextConfig: NextConfig = {
  // Allow verification builds without overwriting a running dev server.
  distDir: process.env.NEXT_OUTPUT_DIR || ".next",
  devIndicators: false,
  outputFileTracingRoot: process.cwd(),
  // ESLint runs explicitly via `npm run check`; avoid Next 15's legacy ESLint bridge.
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Required to support PostHog trailing slash API requests
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      { source: '/ingest/static/:path*', destination: `https://${posthogAssetHost}/static/:path*` },
      { source: '/ingest/array/:path*', destination: `https://${posthogAssetHost}/array/:path*` },
      { source: '/ingest/:path*', destination: `https://${posthogApiHost}/:path*` },
    ]
  },
  async redirects() {
    return [
      // Videos and PDFs moved to Sanity's CDN; keep links already sent to clients working.
      ...Object.entries(mediaCdn).map(([source, destination]) => ({ source, destination, permanent: true })),
      // Old Shopify URLs still used by Google Ads sitelinks (disapproved as 404). Point straight at the final page, no chains.
      { source: '/wall-panels', destination: '/shop/flexi-acoustic-panels', permanent: true },
      { source: '/ceiling-panels', destination: '/shop/flexi-acoustic-panels', permanent: true },
      { source: '/collections/all', destination: '/shop', permanent: true },
      { source: '/pages/faq', destination: '/#faq', permanent: true },
      { source: '/pages/gallery', destination: '/projects', permanent: true },
      { source: '/pages/page-2', destination: '/shop', permanent: true },
      // Retired test landing pages.
      { source: '/studio-lander', destination: '/spaces/studios', permanent: true },
      { source: '/studio-landing-page', destination: '/spaces/studios', permanent: true },
      // Preserve inbound links to retired slugs without adding or moving pages.
      { source: '/shop/standard-flexi-acoustic-panel', destination: '/shop/flexi-acoustic-panels', permanent: true },
      { source: '/shop/custom-print-acoustic-panel', destination: '/shop/flexi-custom-print-panels', permanent: true },
      { source: '/shop/acoustic-ceiling-panels', destination: '/shop/flexi-acoustic-panels', permanent: true },
      { source: '/products/acoustic-ceiling-panels', destination: '/shop/flexi-acoustic-panels', permanent: true },
      { source: '/products/acoustic-wall-panels', destination: '/shop/flexi-acoustic-panels', permanent: true },
      { source: '/products/custom-print-acoustic-panels', destination: '/shop/flexi-custom-print-panels', permanent: true },
      { source: '/services/churches-event-spaces', destination: '/spaces/churches', permanent: true },
      { source: '/services/offices-meeting-rooms', destination: '/spaces/offices', permanent: true },
      { source: '/services/restaurants-cafes-bars', destination: '/spaces/restaurants', permanent: true },
      // Retired slugs reached through the legacy /products/:slug route (avoid a two-hop chain).
      { source: '/products/standard-flexi-acoustic-panel', destination: '/shop/flexi-acoustic-panels', permanent: true },
      { source: '/products/custom-print-acoustic-panel', destination: '/shop/flexi-custom-print-panels', permanent: true },
      // Removed internal test page.
      { source: '/shop/test-product', destination: '/shop', permanent: true },
      // Blog consolidation (Oct 2026): overlapping articles merged into their stronger twin.
      { source: '/blog/acoustic-treatment-houses-of-worship-singapore', destination: '/blog/church-acoustic-treatment-singapore', permanent: true },
      { source: '/blog/acoustic-treatment-church-singapore', destination: '/blog/church-acoustic-treatment-singapore', permanent: true },
      { source: '/blog/echo-problem-vs-soundproofing-problem', destination: '/blog/acoustic-treatment-vs-soundproofing-singapore', permanent: true },
      { source: '/blog/why-singapore-restaurants-need-acoustic-treatment', destination: '/blog/acoustic-treatment-for-restaurants-singapore', permanent: true },
      { source: '/blog/how-much-acoustic-treatment-does-a-restaurant-usually-need', destination: '/blog/restaurant-acoustic-panel-cost-singapore', permanent: true },
      { source: '/blog/how-acoustic-panels-improve-office-productivity', destination: '/blog/acoustic-treatment-for-offices-singapore', permanent: true },
      { source: '/blog/what-to-prepare-before-an-acoustic-site-visit', destination: '/blog/what-happens-during-acoustic-site-visit', permanent: true },
      { source: '/blog/why-cheap-acoustic-foam-disappoints', destination: '/blog/acoustic-foam-vs-acoustic-panels-singapore', permanent: true },
      { source: '/blog/rental-home-acoustic-panels-no-drilling', destination: '/blog/acoustic-panels-without-drilling-singapore', permanent: true },
      { source: '/blog/what-acoustic-panels-actually-do-before-you-buy-them', destination: '/blog/do-acoustic-panels-really-work', permanent: true },
      { source: '/blog/video-call-room-acoustic-treatment-singapore', destination: '/blog/room-too-echoey-for-video-calls', permanent: true },
      { source: '/blog/acoustic-panel-colours-for-home-office-studio', destination: '/blog/choose-acoustic-panel-colours-office-studio-cafe', permanent: true },
      { source: '/blog/wall-panels-vs-ceiling-panels-studio-acoustic-treatment', destination: '/blog/ceiling-panels-vs-wall-panels-acoustic-treatment-singapore', permanent: true },
    ]
  },
  async headers() {
    return [
      {
        source: '/media/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/assets/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
  images: {
    // Keeps images off Vercel's capped optimiser; see lib/imageLoader.ts.
    loader: 'custom',
    loaderFile: './lib/imageLoader.ts',
    formats: ['image/avif', 'image/webp'],
    qualities: [62, 70, 72, 75],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    deviceSizes: [320, 393, 640, 768, 1024, 1280, 1536, 1920],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
    ],
  },
}

export default nextConfig
