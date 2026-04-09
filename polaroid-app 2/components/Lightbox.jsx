'use client'

import { useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import PolaroidCard from './PolaroidCard'

export default function Lightbox({ photo, photos, onClose, onDelete, onCaptionChange, onNavigate }) {
  const currentIndex = photos.findIndex((p) => p.id === photo?.id)

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) onNavigate(photos[currentIndex - 1])
  }, [currentIndex, photos, onNavigate])

  const handleNext = useCallback(() => {
    if (currentIndex < photos.length - 1) onNavigate(photos[currentIndex + 1])
  }, [currentIndex, photos, onNavigate])

  // Keyboard navigation
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') handlePrev()
      if (e.key === 'ArrowRight') handleNext()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose, handlePrev, handleNext])

  const handleDelete = (id) => {
    onDelete(id)
    // Navigate to adjacent photo or close
    if (photos.length <= 1) {
      onClose()
    } else if (currentIndex > 0) {
      onNavigate(photos[currentIndex - 1])
    } else {
      onNavigate(photos[1])
    }
  }

  return (
    <AnimatePresence>
      {photo && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md z-40"
            onClick={onClose}
          />

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-film-card hover:bg-film-surface border border-film-card text-film-cream/60 hover:text-film-cream flex items-center justify-center transition-all z-10"
              aria-label="Tutup"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 2l12 12M14 2L2 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>

            {/* Prev button */}
            {currentIndex > 0 && (
              <button
                onClick={handlePrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-film-card hover:bg-film-surface border border-film-card text-film-cream/60 hover:text-film-cream flex items-center justify-center transition-all z-10"
                aria-label="Foto sebelumnya"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            )}

            {/* Photo */}
            <div className="w-full max-w-md">
              <AnimatePresence mode="wait">
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <PolaroidCard
                    photo={photo}
                    size="full"
                    onDelete={handleDelete}
                    onCaptionChange={onCaptionChange}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Next button */}
            {currentIndex < photos.length - 1 && (
              <button
                onClick={handleNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-film-card hover:bg-film-surface border border-film-card text-film-cream/60 hover:text-film-cream flex items-center justify-center transition-all z-10"
                aria-label="Foto berikutnya"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            )}

            {/* Counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-film-card/80 backdrop-blur-sm rounded-full px-4 py-1.5">
              <span className="font-mono text-xs text-film-cream/60">
                {currentIndex + 1} / {photos.length}
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
