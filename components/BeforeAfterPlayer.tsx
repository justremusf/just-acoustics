'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import VSLOverlay from '@/components/vsl/VSLOverlay'
import { FullscreenIcon, SpeakerIcon } from '@/components/vsl/VSLControls'
import VSLProgressTracker from '@/components/VSLProgressTracker'
import type { BeforeAfterVideo } from '@/data/beforeAfterVideos'
import { mediaUrl } from '@/lib/media'
import { capturePostHogEvent } from '@/lib/sitePostHog'

const controlClass = 'inline-flex size-11 items-center justify-center rounded-[14px] border border-white/20 bg-black/40 text-white backdrop-blur-xl hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-[var(--color-brand-orange)]'

function timeLabel(seconds: number) {
  const total = Math.floor(seconds)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export default function BeforeAfterPlayer({
  clip, onAudio,
}: {
  clip: BeforeAfterVideo
  onAudio: (video: HTMLVideoElement) => void
}) {
  const playerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const hasPlayedWithAudio = useRef(false)
  const hasInteracted = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [failed, setFailed] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const src = mediaUrl(`/media/before-after/${clip.id}.mp4`)

  useEffect(() => {
    const player = playerRef.current
    const video = videoRef.current
    if (!player || !video || !('IntersectionObserver' in window)) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.55) {
        if (document.fullscreenElement !== player) video.pause()
        return
      }
      if (hasInteracted.current || reducedMotion.matches || video.error) return
      if (!video.src) video.src = src
      video.defaultMuted = true
      video.muted = true
      void video.play().catch(() => {})
    }, { threshold: 0.55 })
    observer.observe(player)
    return () => observer.disconnect()
  }, [src])

  function playVideo(withAudio: boolean) {
    const video = videoRef.current
    if (!video) return
    hasInteracted.current = true
    if (!video.src) video.src = src
    if (video.error) {
      setFailed(false)
      video.load()
    }
    if (withAudio) {
      onAudio(video)
      // The first listen starts from the beginning of the before-and-after comparison.
      if (!hasPlayedWithAudio.current) video.currentTime = 0
      video.loop = false
      video.muted = false
      hasPlayedWithAudio.current = true
    }
    if (video.ended) video.currentTime = 0
    void video.play().then(() => {
      capturePostHogEvent('comparison_video_played', {
        clip_id: clip.id,
        method: withAudio ? 'audio' : 'muted',
        page_path: window.location.pathname,
      })
    }).catch(() => setPlaying(false))
  }

  function togglePlayback() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      playVideo(false)
    } else {
      hasInteracted.current = true
      video.pause()
    }
  }

  function toggleSound() {
    const video = videoRef.current
    if (!video) return
    if (video.muted) playVideo(true)
    else video.muted = true
  }

  async function toggleFullscreen() {
    const player = playerRef.current
    const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    if (!player || !video) return
    if (document.fullscreenElement === player) {
      await document.exitFullscreen().catch(() => {})
      return
    }
    if (player.requestFullscreen) {
      try {
        await player.requestFullscreen()
        return
      } catch {
        // iPhone Safari can present the video itself in fullscreen.
      }
    }
    if (video.readyState > 0) video.webkitEnterFullscreen?.()
  }

  const progress = duration > 0 ? time / duration : 0

  return (
    <article aria-label={clip.title} className="w-[86%] shrink-0 snap-start md:w-full">
      <div
        ref={playerRef}
        className="relative isolate mx-auto aspect-[9/16] max-h-[65svh] overflow-hidden rounded-[24px] bg-black shadow-lg md:max-h-[550px] [&:fullscreen]:max-h-none [&:fullscreen]:rounded-none"
      >
        <video
          ref={videoRef}
          aria-label={`${clip.title} before and after treatment`}
          className="absolute inset-0 h-full w-full object-contain"
          poster={`/assets/before-after/${clip.id}.webp`}
          playsInline
          muted
          loop
          preload="none"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onTimeUpdate={(event) => {
            const video = event.currentTarget
            setTime(video.currentTime)
            if (video.duration > 0) {
              progressRef.current?.style.setProperty('--vsl-progress', String(video.currentTime / video.duration))
            }
          }}
          onError={() => {
            setPlaying(false)
            setFailed(true)
          }}
        />

        {duration > 0 && !failed && (
          <VSLProgressTracker
            checkpoints={[]}
            showCheckpoints={false}
            progress={progress}
            progressFillRef={progressRef}
            elapsedLabel={timeLabel(time)}
            totalLabel={timeLabel(duration)}
            onSeek={(fraction) => {
              if (videoRef.current) videoRef.current.currentTime = Math.min(1, Math.max(0, fraction)) * duration
            }}
          />
        )}

        <div className="absolute inset-x-3 top-5 z-30 flex justify-between">
          <button type="button" className={controlClass} onClick={togglePlayback} aria-label={playing ? 'Pause video' : 'Play video'}>
            {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
          </button>
          <div className="flex gap-2">
            <button type="button" className={controlClass} onClick={toggleSound} aria-label={muted ? 'Unmute video' : 'Mute video'}>
              <SpeakerIcon muted={muted} />
            </button>
            <button type="button" className={controlClass} onClick={toggleFullscreen} aria-label="Toggle fullscreen">
              <FullscreenIcon />
            </button>
          </div>
        </div>

        {failed ? (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-black/65 p-4 text-center text-white">
            <p role="status">This video couldn’t load.</p>
            <button type="button" className={`${controlClass} w-auto px-4`} onClick={() => playVideo(true)}>Try again</button>
          </div>
        ) : (
          <VSLOverlay
            showCenterPlay={muted}
            showResumePlay={!muted && !playing}
            autoplayBlocked={false}
            videoError={false}
            onPrimaryPlay={() => playVideo(true)}
            onResumeFromOverlay={() => playVideo(false)}
          />
        )}
      </div>
      <h3 className="mt-3 text-center text-lg font-medium text-[var(--color-dark-100)]">{clip.title}</h3>
    </article>
  )
}
