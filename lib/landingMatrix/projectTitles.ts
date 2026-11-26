/*
 * Location-free project names for the matrix pages. Some Sanity project titles carry the client's
 * location ("Rise Bakehouse, Chinatown"), and we never show a client location. This is an explicit
 * alias map from project slug to the title we show; add a row whenever a new project is used on a
 * matrix page and its Sanity title or image alt contains a place.
 *
 * Plain module (type-only imports) so the component, the offline checks and the tests can all use it.
 */
import type { Project } from '@/lib/types'

export const PROJECT_TITLE_ALIASES: Readonly<Record<string, string>> = {
  'rise-bakehouse-chinatown': 'Rise Bakehouse',
  'baconking-balestier': 'BaconKing Korean BBQ',
  'acqua-e-farina': 'Acqua E Farina',
  'ppp-coffee-new-bahru': 'PPP Coffee',
  'schola-pilates-studio': 'Schola Pilates Studio',
  'drone-centre-grantral-mall': 'Drone Training Centre',
  'pasir-pajang-church-of-christ': 'Church of Christ',
}

type TitledProject = Pick<Project, 'title'> & { slug?: { current?: string }; mainImage?: { alt?: string } | null }

function aliasFor(project: TitledProject): string | undefined {
  const slug = project.slug?.current
  return slug ? PROJECT_TITLE_ALIASES[slug] : undefined
}

/** The project title to show on a matrix page: the alias when there is one, else the Sanity title. */
export function displayProjectTitle(project: TitledProject): string {
  return aliasFor(project) ?? project.title
}

/**
 * Image alt text without the location. Sanity alts usually start with the project title ("Rise Bakehouse,
 * Chinatown: acoustic panels installed by Just Acoustics"), so the original title is swapped for the alias.
 * An alt that does not contain the title is replaced by the aliased title alone for aliased projects.
 */
export function displayProjectAlt(project: TitledProject, alt?: string | null): string {
  const raw = (alt ?? project.mainImage?.alt ?? '').trim()
  const alias = aliasFor(project)
  if (!alias) return raw || project.title
  if (!raw) return alias
  if (raw.includes(project.title)) return raw.split(project.title).join(alias)
  return alias
}
