import { useEffect, useRef, type ReactNode } from 'react'
import { clsx } from 'clsx'
import Photo from './Photo'
import type { PhotoName } from '@/config/photos'

interface ParallaxProps {
  photo: PhotoName
  className?: string
  /** Overlay classes drawn over the photograph */
  overlay?: string
  children: ReactNode
}

/** Section with a photograph that moves slightly slower than the page while scrolling. */
export default function Parallax({ photo, className, overlay = 'bg-brand-950/75', children }: ParallaxProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const image = imageRef.current
    if (!section || !image || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const update = () => {
      frame = 0
      const rect = section.getBoundingClientRect()
      const progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / (window.innerHeight + rect.height)
      image.style.transform = `translate3d(0, ${(progress * rect.height * 0.3).toFixed(1)}px, 0)`
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        update()
        window.addEventListener('scroll', onScroll, { passive: true })
        window.addEventListener('resize', onScroll)
      } else {
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', onScroll)
      }
    })
    observer.observe(section)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section ref={sectionRef} className={clsx('relative isolate overflow-hidden bg-brand-950', className)}>
      <div ref={imageRef} className="absolute inset-x-0 -top-[18%] -z-10 h-[136%] will-change-transform">
        <Photo name={photo} decorative sizes="100vw" className="h-full w-full" />
      </div>
      <div className={clsx('absolute inset-0 -z-10', overlay)} aria-hidden />
      {children}
    </section>
  )
}
