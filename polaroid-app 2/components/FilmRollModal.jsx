'use client'

import { motion, AnimatePresence } from 'framer-motion'

const MAX_SHOTS = 12

export default function FilmRollModal({ isOpen, onNewRoll, onClose }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-film-surface border border-film-card rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
              {/* Icon */}
              <div className="flex justify-center mb-6">
                <div className="relative w-20 h-20 bg-film-card rounded-full flex items-center justify-center">
                  <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Film roll */}
                    <circle cx="22" cy="22" r="18" stroke="#f5a623" strokeWidth="2"/>
                    <circle cx="22" cy="22" r="10" stroke="#f5a623" strokeWidth="2" strokeDasharray="4 3"/>
                    <circle cx="22" cy="22" r="4" fill="#f5a623"/>
                    {/* Sprocket holes */}
                    <rect x="3" y="20" width="5" height="4" rx="1" fill="#f5a623" opacity="0.5"/>
                    <rect x="36" y="20" width="5" height="4" rx="1" fill="#f5a623" opacity="0.5"/>
                    {/* X mark */}
                    <path d="M30 12l2 2-2 2 2 2-2-2-2 2 2-2-2-2z" fill="#e03e3e" opacity="0.9"/>
                  </svg>
                  {/* Notification dot */}
                  <div className="absolute -top-1 -right-1 w-6 h-6 bg-film-red rounded-full flex items-center justify-center">
                    <span className="text-white font-mono text-xs font-bold">!</span>
                  </div>
                </div>
              </div>

              {/* Title */}
              <h2 className="font-display text-2xl text-film-cream mb-2">
                Roll Film Habis!
              </h2>
              <p className="font-mono text-xs text-film-cream/50 tracking-wide mb-2">
                Kamu sudah mengambil {MAX_SHOTS} foto di roll ini
              </p>

              {/* Shot count visualization */}
              <div className="flex justify-center gap-1 mb-6">
                {Array.from({ length: MAX_SHOTS }).map((_, i) => (
                  <div key={i} className="w-2 h-2 rounded-full bg-film-orange" />
                ))}
              </div>

              {/* Description */}
              <p className="text-film-cream/40 text-sm mb-8 leading-relaxed">
                Foto-foto lama tetap tersimpan di galeri. Mulai roll baru untuk terus memotret.
              </p>

              {/* Actions */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={onNewRoll}
                  className="w-full bg-film-orange hover:bg-film-orange/80 text-film-bg font-mono text-sm uppercase tracking-widest py-3 rounded-xl transition-colors"
                >
                  🎞 Mulai Roll Baru
                </button>
                <button
                  onClick={onClose}
                  className="w-full bg-film-card hover:bg-film-card/70 text-film-cream/70 font-mono text-sm uppercase tracking-widest py-3 rounded-xl transition-colors border border-film-card"
                >
                  Lihat Galeri
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
