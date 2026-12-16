'use client'

import { useRef } from 'react'
import BeforeAfterPlayer from '@/components/BeforeAfterPlayer'
import { getFeaturedBeforeAfterVideos } from '@/data/beforeAfterVideos'

export default function HearTheDifference({ selection }: { selection?: unknown }) {
  const sectionRef = useRef<HTMLElement>(null)
  const videos = getFeaturedBeforeAfterVideos(selection)

  function muteOtherVideos(active: HTMLVideoElement) {
    sectionRef.current?.querySelectorAll('video').forEach((video) => {
      if (video !== active) video.muted = true
    })
  }

  return (
    <section id="before-and-after" ref={sectionRef} className="scroll-mt-24 px-4 py-12 md:px-5 md:py-14">
      <div
        className="section-shell-pad mx-auto max-w-[1580px] bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(247,243,236,0.96))] shadow-[0_26px_80px_rgba(0,0,0,0.08),0_1px_0_rgba(255,255,255,0.82)_inset]"
        style={{ borderRadius: 'var(--section-radius)', border: '1px solid var(--section-border)' }}
      >
        <div className="mb-8 max-w-[700px] md:mb-12">
          <h2 className="home-heading text-[var(--color-dark-100)]">Listen to the results yourself</h2>
          <p className="mt-5 max-w-[52ch] text-[15px] leading-7 text-[var(--color-gray-100)] sm:text-base">
            <span className="md:hidden">Swipe to browse. Tap play to hear the before and after.</span>
            <span className="hidden md:inline">Press play to hear the difference before and after treatment.</span>
          </p>
        </div>

        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-3 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:pb-0">
          {videos.map((video) => (
            <BeforeAfterPlayer key={video.id} clip={video} onAudio={muteOtherVideos} />
          ))}
        </div>
      </div>
    </section>
  )
}
