import 'server-only'
import { createClient } from '@sanity/client'

export const serverClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  // Prefer a Viewer-scoped token (SANITY_READ_TOKEN); the write token is for local scripts only.
  token: process.env.SANITY_READ_TOKEN || process.env.SANITY_API_TOKEN,
  perspective: 'published',
  useCdn: false,
  timeout: 5000,
})
