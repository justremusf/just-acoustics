# Solution x space landing pages

Every search or ad click should land on a page that matches the exact intent, for example
"acoustic ceiling panels for restaurants", and that page must carry real proof. This is the matrix:
5 solutions (wall panels, ceiling panels, echo reduction, printed panels, soundproofing) by 8 spaces
(studios, offices, churches and halls, schools, homes, restaurants, gyms, clinics). Each cell is one page at
`/acoustic-treatment/<slug>`; `/acoustic-treatment` is the hub. The six hand-written landers
(`/restaurant-echo-reduction` and so on) stay as they are and are linked from the hub.

## Where things live

- `lib/landingMatrix/dimensions.ts`: the two axes (labels, estimator space, matching lander and `/spaces` link).
- `lib/landingMatrix/<space>.ts`: the pages for one space (`restaurants.ts`, `offices.ts`, ...). Adding a page is a data change in one of these files.
- `lib/landingMatrix/guard.ts`: the thin-content guard.
- `app/(site)/acoustic-treatment/[slug]/page.tsx` and `page.tsx`: the route and the hub.
- `scripts/check-matrix.mjs`: offline check, `npm run check:matrix`.

## Add a page

1. Pick the cell. Open `lib/landingMatrix/<space>.ts` and copy an existing entry.
2. Set `slug` (`acoustic-<solution>-for-<space>`), `metaTitle`, `metaDescription`, `primaryKeyword`. All four must be unique.
3. Fill `config` (same fields as the hand-written landers). Set `projectSlugs` to the real Sanity projects that prove this exact cell, best first. Write copy for this cell, not a find-and-replace of another page.
4. Write `intro`: 80+ words about how this solution works in this space (how it is fixed, what is checked first, what it does not fix).
5. Add `facts`: real numbers from real jobs, each with the `sourceProjectSlug` (must be in `projectSlugs`). Do not invent numbers.
6. Keep `status: 'draft'` while writing. Run `npm run check:matrix`, fix what it lists, then set `status: 'live'`.
7. `npm run check && npm run build`, then merge.

## What the guard enforces

`matrixPageProblems(page, projects, allPages)` returns reasons a page must not be published. Any reason
means the page is treated as a draft whatever its `status` says: no static params, no sitemap entry, so it 404s.
Build logs print `[matrix] <slug> held back: ...`.

- Fewer than 2 real projects with a photo resolved from `projectSlugs`.
- `intro` missing or under 80 words; FAQ under 3 items.
- Missing required fields; duplicate slug, meta title, meta description or primary keyword.
- Copy more than 60% similar (3-word shingles, Jaccard) to another matrix page. `check:matrix` also compares against the six hand-written landers.
- A price figure that is not in `lib/priceGuide.ts` or already on the existing landers.
- Banned words (factory, overseas, China, cheap), a named place or address, or a soundproofing promise. The word "soundproof" is only allowed in a sentence that limits it, or in `config.soundproofing`.
- A fact that cites a project outside `projectSlugs`.

If Sanity returns no projects at all (an outage), only the project-proof check is skipped, so one bad deploy
does not 404 every page. Everything else still applies.

## Google Ads final URLs

Send each ad group to the page for its own cell: "ceiling panels restaurant" goes to
`/acoustic-treatment/acoustic-ceiling-panels-for-restaurants`. Broad or mixed room terms keep going to the
hand-written landers. Do not point an ad group at a page that is not in the sitemap yet: it will 404.
Keep the ad group keyword and `primaryKeyword` aligned so the page matches the query.

## Real proof only

A page goes live only with real jobs, real numbers and prices from the price guide. No invented reviews,
projects or figures. Panels reduce echo inside the room; never promise soundproofing. Do not name a client's
location or address in the copy.
