export const beforeAfterVideos = [
  { id: 'elim', title: 'Elim', label: 'Church Meeting Room' },
  { id: 'techcov', title: 'Techcov', label: 'Office Space' },
  { id: 'cafe', title: 'Café', label: 'Restaurant / Café' },
  { id: 'capital-asia-blue-room', title: 'Capital Asia Blue Room', label: 'Meeting Room' },
] as const

export type BeforeAfterVideo = (typeof beforeAfterVideos)[number]

export function getFeaturedBeforeAfterVideos(selection: unknown) {
  const selected = Array.isArray(selection)
    ? [...new Set(selection)].flatMap((id) => beforeAfterVideos.find((video) => video.id === id) ?? [])
    : []

  return [...new Set([...selected, ...beforeAfterVideos])].slice(0, 3)
}
