import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface CarouselProps {
  items: { image: ReactNode; alt?: string }[]
  interval?: number // milliseconds
  autoRotate?: boolean
  showDots?: boolean
  showArrows?: boolean
  className?: string
}

/** Rotating carousel for displaying multiple images in sequence. */
export function Carousel({ items, interval = 5000, autoRotate = true, showDots = false, showArrows = false, className }: CarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (!autoRotate || isPaused) return

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length)
    }, interval)

    return () => clearInterval(timer)
  }, [autoRotate, interval, items.length, isPaused])

  const goToSlide = (index: number) => {
    setCurrentIndex(index % items.length)
  }

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % items.length)
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length)
  }

  if (items.length === 0) return null

  return (
    <div
      className={cn('relative w-full overflow-hidden', className)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Image container */}
      <div className="relative w-full overflow-hidden rounded-card">
        {/* Slides */}
        <div className="relative w-full" style={{ aspectRatio: '4/3' }}>
          {items.map((item, index) => (
            <div
              key={index}
              className="absolute inset-0 transition-opacity duration-700"
              style={{ opacity: index === currentIndex ? 1 : 0, pointerEvents: index === currentIndex ? 'auto' : 'none' }}
            >
              {item.image}
            </div>
          ))}
        </div>

        {/* Arrows */}
        {showArrows && items.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white/80 transition hover:bg-black/60 hover:text-white"
              aria-label="Previous slide"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white/80 transition hover:bg-black/60 hover:text-white"
              aria-label="Next slide"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 19l7-7-7-7" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Dots */}
      {showDots && items.length > 1 && (
        <div className="mt-4 flex justify-center gap-2">
          {items.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn('h-2 rounded-full transition-all duration-300', index === currentIndex ? 'w-6 bg-primary' : 'w-2 bg-primary/30 hover:bg-primary/50')}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === currentIndex}
            />
          ))}
        </div>
      )}
    </div>
  )
}
