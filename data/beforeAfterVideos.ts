export const beforeAfterVideos = [
  { id: 'elim', title: 'Elim' },
  { id: 'techcov', title: 'Techcov' },
  { id: 'cafe', title: 'Café' },
  { id: 'capital-asia-blue-room', title: 'Capital Asia Blue Room' },
] as const

export type BeforeAfterVideo = (typeof beforeAfterVideos)[number]

export function getFeaturedBeforeAfterVideos(selection: unknown) {
  const selected = Array.isArray(selection)
    ? [...new Set(selection)].flatMap((id) => beforeAfterVideos.find((video) => video.id === id) ?? [])
    : []

  return [...new Set([...selected, ...beforeAfterVideos])].slice(0, 3)
}
