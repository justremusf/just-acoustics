import Link from 'next/link'
import { RESOURCE_TOPICS } from '@/lib/resourceTopics'
import type { Post } from '@/lib/types'

/**
 * Plain, server-rendered list of every article, grouped by topic.
 * The explorer above only prints 12 cards in the HTML (the rest sit behind a "Show more" button),
 * so without this list most articles had no crawlable link from the blog hub (Search Console, Dec 2026:
 * 35 of 135 recent articles indexed). Newest first inside each topic.
 */
export default function BlogArchive({ posts }: { posts: Post[] }) {
  const usable = posts.filter((post) => post.slug?.current && post.title)
  const known = new Set<string>(RESOURCE_TOPICS.map((topic) => topic.value))
  const groups = [
    ...RESOURCE_TOPICS.map((topic) => ({ key: topic.value, title: topic.title, items: usable.filter((post) => post.category === topic.value) })),
    { key: 'more', title: 'More guides', items: usable.filter((post) => !post.category || !known.has(post.category)) },
  ].filter((group) => group.items.length > 0)

  if (groups.length === 0) return null

  return (
    <section className="home-shell page-hero-shell" aria-labelledby="all-guides">
      <h2 id="all-guides" className="page-card-title">All guides by topic</h2>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        {groups.map((group) => (
          <div key={group.key}>
            <h3 className="m-0 text-base font-semibold text-[var(--color-dark-100)]">{group.title}</h3>
            <ul className="m-0 mt-3 flex list-none flex-col gap-1.5 p-0 text-sm leading-6">
              {group.items.map((post) => (
                <li key={post.slug.current}>
                  <Link href={`/blog/${post.slug.current}`} className="text-[var(--color-gray-100)] underline underline-offset-4 hover:text-[var(--color-dark-100)]">
                    {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
