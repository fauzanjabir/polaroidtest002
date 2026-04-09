'use client'

import { useRef, useState, useEffect } from 'react'
import { clsx } from 'clsx'

// Static preview color swatches per filter (simulated)
const FILTER_SWATCHES = {
  polaroid600: ['#d4a87a', '#c9936b', '#e8d0a8', '#b8825a'],
  kodakgold:   ['#e8a040', '#d4803a', '#f0c870', '#c86828'],
  fujisuperia: ['#6a9890', '#548878', '#a0c4bc', '#3d7068'],
  lofi:        ['#c040c0', '#a02880', '#e060e0', '#601840'],
  expiredfilm: ['#c08098', '#9860a0', '#d4a0b8', '#703060'],
}

export default function FilterSelector({ filters, activeFilter, onFilterChange, videoRef }) {
  const scrollRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, scrollLeft: 0 })
  const previewCanvasRefs = useRef({})

  // Drag-to-scroll
  const onMouseDown = (e) => {
    setIsDragging(true)
    setDragStart({ x: e.pageX, scrollLeft: scrollRef.current.scrollLeft })
  }
  const onMouseMove = (e) => {
    if (!isDragging) return
    e.preventDefault()
    const dx = e.pageX - dragStart.x
    scrollRef.current.scrollLeft = dragStart.scrollLeft - dx
  }
  const onMouseUp = () => setIsDragging(false)

  // Draw filter preview onto canvas thumbnails
  useEffect(() => {
    filters.forEach((filter) => {
      const canvas = previewCanvasRefs.current[filter.id]
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      const swatches = FILTER_SWATCHES[filter.id] || ['#888', '#666', '#aaa', '#444']

      // Simple gradient swatch preview
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
      swatches.forEach((color, i) => {
        grad.addColorStop(i / (swatches.length - 1), color)
      })
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Add grain simulation
      if (filter.grain > 0.3) {
        for (let i = 0; i < 500; i++) {
          const x = Math.random() * canvas.width
          const y = Math.random() * canvas.height
          ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.3})`
          ctx.fillRect(x, y, 1, 1)
        }
      }
    })
  }, [filters])

  return (
    <div className="w-full">
      <p className="font-mono text-[10px] text-film-cream/40 uppercase tracking-widest mb-2 px-1">
        Film Stock
      </p>
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-2 film-scroll"
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        {filters.map((filter) => {
          const isActive = activeFilter?.id === filter.id
          return (
            <button
              key={filter.id}
              onClick={() => onFilterChange(filter)}
              className={clsx(
                'flex-shrink-0 flex flex-col items-center gap-1.5 rounded-lg p-1.5 transition-all duration-200 focus:outline-none',
                isActive
                  ? 'ring-2 ring-film-orange bg-film-surface'
                  : 'ring-1 ring-film-card hover:ring-film-brown bg-film-surface/50 hover:bg-film-surface'
              )}
              style={{ minWidth: 72 }}
            >
              {/* Preview swatch */}
              <div className="relative w-16 h-12 rounded overflow-hidden">
                <canvas
                  ref={(el) => (previewCanvasRefs.current[filter.id] = el)}
                  width={64}
                  height={48}
                  className="w-full h-full"
                />
                {/* Vignette overlay preview */}
                {filter.vignette > 0.4 && (
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `radial-gradient(ellipse at center, transparent 40%, ${filter.vignetteColor}cc 100%)`,
                    }}
                  />
                )}
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-film-orange" />
                )}
              </div>

              {/* Filter name */}
              <div className="text-center">
                <p
                  className={clsx(
                    'font-mono text-[9px] uppercase tracking-wide leading-tight',
                    isActive ? 'text-film-orange font-bold' : 'text-film-cream/60'
                  )}
                  style={{ maxWidth: 60 }}
                >
                  {filter.name}
                </p>
                <p className="text-[8px] text-film-cream/30 mt-0.5 leading-tight" style={{ maxWidth: 60 }}>
                  {filter.description}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
