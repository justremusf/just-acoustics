import { MetadataRoute } from 'next'
import { getAllPostSlugs, getAllShopItemSlugs, getAllSpaceSlugs, getAllProjectSlugs, getAllProjects } from '@/sanity/lib/queries'
import { matrixPagePath, publishableMatrixPages } from '@/lib/landingMatrix'
import { SITE_URL } from '@/lib/seo'
import type { Project } from '@/lib/types'

const BASE_URL = SITE_URL

// Articles and space pages are published from Sanity without a code deploy, so rebuild the sitemap hourly.
export const revalidate = 86400

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [postSlugs, productSlugs, spaceSlugs, projectSlugs, allProjects] = await Promise.all([
    getAllPostSlugs().catch(() => []),
    getAllShopItemSlugs().catch(() => []),
    getAllSpaceSlugs().catch(() => []),
    getAllProjectSlugs().catch(() => []),
    getAllProjects().catch(() => []),
  ])

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE_URL}/about`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/contact`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/spaces`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/projects`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/blog`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${BASE_URL}/shop`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/pricing`, changeFrequency: 'monthly', priority: 0.8 },
    // High-intent evergreen landing pages are intentionally listed alongside
    // CMS routes so Google can discover their canonical URLs directly.
    { url: `${BASE_URL}/acoustic-panels-singapore`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/soundproofing-singapore`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/studio-acoustic-treatment`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/office-acoustic-treatment`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/restaurant-echo-reduction`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/church-acoustics`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/school-acoustic-treatment`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/acoustic-panel-calculator`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/acoustic-treatment`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/trade`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/trade/interior-designers`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/trade/architects`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/trade/main-contractors`, changeFrequency: 'monthly', priority: 0.8 },
  ]

  const posts = postSlugs.map((s: { slug: string; _updatedAt?: string }) => ({
    url: `${BASE_URL}/blog/${s.slug}`,
    lastModified: s._updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  const products = productSlugs.map((s: { slug: string; _updatedAt?: string }) => ({
    url: `${BASE_URL}/shop/${s.slug}`,
    lastModified: s._updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const spaces = spaceSlugs.map((s: { slug: string; _updatedAt?: string }) => ({
    url: `${BASE_URL}/spaces/${s.slug}`,
    lastModified: s._updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  const projects = projectSlugs.map((s: { slug: string; _updatedAt?: string }) => ({
    url: `${BASE_URL}/projects/${s.slug}`,
    lastModified: s._updatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  // Matrix pages: only those that pass the thin-content guard (lib/landingMatrix/guard.ts).
  const matrixPages = publishableMatrixPages((allProjects ?? []) as Project[]).map((page) => ({
    url: `${BASE_URL}${matrixPagePath(page)}`,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  return [...staticPages, ...matrixPages, ...posts, ...products, ...spaces, ...projects]
}
