'use client'

import { useRef, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import PolaroidCard from './PolaroidCard'

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-6 px-8 min-w-full">
      {/* Film roll illustration */}
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" stroke="#2a2a2a" strokeWidth="2"/>
        <circle cx="32" cy="32" r="16" stroke="#3d2b1f" strokeWidth="3"/>
        <circle cx="32" cy="32" r="6" fill="#3d2b1f"/>
        <rect x="6" y="30" width="8" height="4" rx="1" fill="#2a2a2a"/>
        <rect x="50" y="30" width="8" height="4" rx="1" fill="#2a2a2a"/>
        <rect x="30" y="6" width="4" height="8" rx="1" fill="#2a2a2a"/>
        <rect x="30" y="50" width="4" height="8" rx="1" fill="#2a2a2a"/>
        <circle cx="32" cy="32" r="2" fill="#f5a623"/>
        {/* Star sparkles */}
        <path d="M20 18l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#f5a623" opacity="0.5"/>
        <path d="M46 42l.7 1.4 1.4.7-1.4.7-.7 1.4-.7-1.4-1.4-.7 1.4-.7z" fill="#f5a623" opacity="0.4"/>
      </svg>
      <div className="text-center">
        <p className="font-display text-film-cream/50 text-sm italic mb-1">Belum ada foto.</p>
        <p className="font-mono text-film-cream/30 text-xs tracking-wide uppercase">Mulai jepret!</p>
      </div>
      {/* Decorative film strip perforations */}
      <div className="flex gap-2 opacity-20">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="w-3 h-4 rounded-sm border border-film-card" />
        ))}
      </div>
    </div>
  )
}

export default function FilmStrip({ photos, onPhotoClick }) {
  const scrollRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, scrollLeft: 0 })

  // Auto-scroll to newest photo
  useEffect(() => {
    if (scrollRef.current && photos.length > 0) {
      scrollRef.current.scrollTo({
        left: scrollRef.current.scrollWidth,
        behavior: 'smooth',
      })
    }
  }, [photos.length])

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

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-2 px-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-film-orange" />
          <span className="font-mono text-[10px] text-film-cream/40 uppercase tracking-widest">
            Galeri
          </span>
        </div>
        <span className="font-mono text-[10px] text-film-cream/30">
          {photos.length} foto
        </span>
      </div>

      {/* Film strip container */}
      <div className="relative">
        {/* Top perforation row */}
        <div className="flex gap-1 mb-1 px-2">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 w-4 h-2.5 rounded-sm bg-film-surface border border-film-card opacity-60" />
          ))}
        </div>

        {/* Photos scroll area */}
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto pb-2 film-scroll bg-film-surface/30 rounded px-4 py-4"
          style={{
            minHeight: 160,
            cursor: isDragging ? 'grabbing' : photos.length > 0 ? 'grab' : 'default',
          }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
        >
          {photos.length === 0 ? (
            <EmptyState />
          ) : (
            <AnimatePresence initial={false}>
              {photos.map((photo) => (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, x: 60, rotate: photo.rotation + 5 }}
                  animate={{ opacity: 1, x: 0, rotate: photo.rotation }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  style={{ flexShrink: 0 }}
                >
                  <PolaroidCard
                    photo={photo}
                    size="thumb"
                    onClick={() => onPhotoClick(photo)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Bottom perforation row */}
        <div className="flex gap-1 mt-1 px-2">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 w-4 h-2.5 rounded-sm bg-film-surface border border-film-card opacity-60" />
          ))}
        </div>
      </div>
    </div>
  )
}
