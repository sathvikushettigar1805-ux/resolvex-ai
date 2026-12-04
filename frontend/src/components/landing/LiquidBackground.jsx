import React, { useEffect, useRef, useState } from 'react'

/**
 * Liquid Scroll Background — CSS-based, performant, reduced-motion respecting.
 * Uses SVG turbulence filter + CSS mask animation driven by scroll progress.
 * No heavy JS animation libraries required.
 */
export function LiquidBackground() {
  const containerRef = useRef(null)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mediaQuery.matches)

    const handler = () => setPrefersReducedMotion(mediaQuery.matches)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

  useEffect(() => {
    if (prefersReducedMotion) return

    const handleScroll = () => {
      const container = containerRef.current
      if (!container) return

      const rect = container.getBoundingClientRect()
      const viewportHeight = window.innerHeight

      // Calculate progress: 0 when top of container at bottom of viewport, 1 when bottom at top
      const progress = 1 - (rect.bottom / (viewportHeight + rect.height))
      setScrollProgress(Math.max(0, Math.min(1, progress)))
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll() // initial

    return () => window.removeEventListener('scroll', handleScroll)
  }, [prefersReducedMotion])

  if (prefersReducedMotion) {
    // Static fallback gradient for reduced motion
    return (
      <div
        ref={containerRef}
        className="absolute inset-0 -z-10 bg-gradient-to-b from-base-900 via-base-800 to-base-900"
        aria-hidden="true"
      />
    )
  }

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
      style={{ maskImage: 'var(--liquid-mask)' }}
    >
      {/* SVG Filter Definition */}
      <svg className="absolute inset-0 w-full h-full" style={{ overflow: 'visible' }}>
        <defs>
          <filter id="liquidTurbulence" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.008 0.015"
              numOctaves="4"
              seed="42"
              stitchTiles="stitch"
              result="noise"
            >
              <animate
                attributeName="baseFrequency"
                values="0.008 0.015; 0.012 0.02; 0.008 0.015"
                dur="20s"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="30"
              xChannelSelector="R"
              yChannelSelector="G"
            />
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 18 -8"
            />
          </filter>
        </defs>

        {/* Animated liquid layers */}
        <g filter="url(#liquidTurbulence)">
          {/* Deep base layer */}
          <rect
            x="0" y="0" width="100%" height="100%"
            fill="url(#liquidGradientDeep)"
            opacity="0.6"
          />

          {/* Mid layer - follows scroll */}
          <rect
            x="0" y="0" width="100%" height="100%"
            fill="url(#liquidGradientMid)"
            opacity="0.5"
            style={{
              transform: `translateY(${scrollProgress * -100}px)`,
              transformOrigin: 'center center'
            }}
          />

          {/* Highlight layer - catches light */}
          <rect
            x="0" y="0" width="100%" height="100%"
            fill="url(#liquidGradientHighlight)"
            opacity="0.3"
            style={{
              transform: `translateY(${scrollProgress * -60}px) scaleY(${1 + scrollProgress * 0.3})`,
              transformOrigin: 'bottom center'
            }}
          />
        </g>

        {/* Gradients */}
        <linearGradient id="liquidGradientDeep" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0A0F1A" />
          <stop offset="50%" stopColor="#111827" />
          <stop offset="100%" stopColor="#164E63" />
        </linearGradient>

        <linearGradient id="liquidGradientMid" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.15" />
          <stop offset="40%" stopColor="#0891B2" stopOpacity="0.25" />
          <stop offset="70%" stopColor="#0E7490" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#164E63" stopOpacity="0.1" />
        </linearGradient>

        <linearGradient id="liquidGradientHighlight" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.1" />
          <stop offset="30%" stopColor="#06B6D4" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#0891B2" stopOpacity="0" />
        </linearGradient>
      </svg>

      {/* CSS-driven scroll mask for wave edge */}
      <style jsx>{`
        @keyframes liquidWave {
          0% { transform: translateX(0) translateY(0); }
          50% { transform: translateX(-2%) translateY(-8px); }
          100% { transform: translateX(0) translateY(0); }
        }
      `}</style>
    </div>
  )
}