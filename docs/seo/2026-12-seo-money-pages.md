# SEO money pages, December 2026

Data: Search Console, 8 Nov to 5 Dec 2026 (545 clicks, 36,898 impressions). Written 8 Dec 2026.

## What the data says

- The homepage is the page Google shows for "acoustic panel(s) singapore": 314 impressions at position 5.3 for "acoustic panel singapore" and 0 clicks. Its title said "Acoustic Treatment", not "panels".
- The dedicated page /acoustic-panels-singapore sits at position 37 to 65 for the same queries. It shared one thin template with five other pages and had no price or spec table.
- /pricing never printed a per-panel price, so it could not answer "acoustic panels price singapore".
- "soundproof room singapore", "sound insulation singapore", "acoustic sound insulation" (about 270 impressions) landed on the homepage. There was no soundproofing page, and as of 6 Dec we sell soundproof doors, windows and seals.
- Fitness and pilates studios win 67% of quotes at about S$5.9k (insights, Nov 2026), but their landing page was a draft.

## Changes in this branch

| Page | Before | After |
| --- | --- | --- |
| / (title) | Acoustic Treatment Singapore, Installed from S$185 \| Just Acoustics | Acoustic Panels & Treatment Singapore, from S$185 |
| /acoustic-panels-singapore (title) | Acoustic Panels Singapore: Supply & Install from S$185 | Acoustic Panel Supplier & Installer Singapore, from S$185 |
| /acoustic-panels-singapore (body) | Shared template, about 400 words, no spec or price table | Unique intro, spec and price block (sizes, thickness, NRC, colours, S$185 installed, S$120 supply only), 3 more FAQs, links to room pages, price, calculator, soundproofing |
| /pricing (title) | Acoustic Panel & Treatment Prices Singapore \| Just Acoustics | Acoustic Panel Price Singapore: From S$185 Installed |
| /pricing (body) | Ranges by room only | H1 "Acoustic Panel Prices in Singapore", per-panel price block with examples, 2 new FAQs, soundproofing FAQ corrected |
| /soundproofing-singapore | Did not exist | New page: soundproof doors, windows, seals vs panels and baffles. Honest about what panels do not fix |
| /acoustic-treatment/acoustic-panels-for-gyms-and-pilates-studios | Draft (404) | Live (guard passes: check:matrix OK). Needs a second case study eventually |
| Blog articles | Lead link to the panels page on head-term slugs only | Cost-intent slugs link to /pricing, soundproofing and neighbour-noise slugs to /soundproofing-singapore, gym and pilates slugs to the fitness page. Applies to every article without editing Sanity |
| /blog hub | 12 article links in the HTML (rest behind a JS "Show more" button), so ~395 articles had no crawlable hub link | plain server-rendered list of every article by topic: 407 crawlable links |
| Footer | No price or soundproofing link | Soundproofing Singapore and Acoustic Panel Prices added |
| Sitemap | | /soundproofing-singapore added |

## Title and meta updates for articles (Sanity drafts, not published)

14 articles, see title-meta-updates-2026-12.csv. Drafts exist in Sanity with the new SEO fields. To publish after approval:
`node tools/publish_updates.mjs <slug> ...` in JA SEO Articles (updates live pages only).

## 301 merge plan (not shipped: each needs the Sanity article unpublished first so the sitemap stops listing it)

| Retire | Into | Why |
| --- | --- | --- |
| /blog/sound-absorbing-panels-singapore | /acoustic-panels-singapore | Position 48 for the head term it splits with the money page. Page now carries the "sound absorbing" wording |
| /blog/acoustic-panels-cost-per-square-metre-singapore | /blog/acoustic-panels-singapore-price | Same query, position 61 vs 22 |
| /blog/how-acoustic-panels-affect-restaurant-atmosphere | /blog/best-acoustic-panels-for-restaurants | Shares 5 restaurant queries, position 14 to 21 vs 12 |

Redirect lines to add to next.config.ts once the Sanity docs are unpublished:

```
{ source: '/blog/sound-absorbing-panels-singapore', destination: '/acoustic-panels-singapore', permanent: true },
{ source: '/blog/acoustic-panels-cost-per-square-metre-singapore', destination: '/blog/acoustic-panels-singapore-price', permanent: true },
{ source: '/blog/how-acoustic-panels-affect-restaurant-atmosphere', destination: '/blog/best-acoustic-panels-for-restaurants', permanent: true },
```
