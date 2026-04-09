'use client'

import { useState } from 'react'

const MAX_SHOTS = 12

export default function ShutterButton({ onClick, disabled, remainingShots }) {
  const [pressed, setPressed] = useState(false)

  const handlePress = () => {
    if (disabled) return
    setPressed(true)
    onClick()
    setTimeout(() => setPressed(false), 200)
  }

  const isFilmEmpty = remainingShots <= 0

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      {/* Outer ring + button assembly */}
      <div className="relative flex items-center justify-center">
        {/* Outer decorative ring */}
        <div
          className="absolute rounded-full border-2 border-film-card transition-all duration-200"
          style={{
            width: pressed ? 108 : 116,
            height: pressed ? 108 : 116,
            borderColor: isFilmEmpty ? '#444' : '#5a4a3a',
            boxShadow: isFilmEmpty ? 'none' : '0 0 20px rgba(245, 166, 35, 0.15)',
          }}
        />

        {/* Middle ring */}
        <div
          className="absolute rounded-full transition-all duration-200"
          style={{
            width: pressed ? 96 : 102,
            height: pressed ? 96 : 102,
            background: isFilmEmpty
              ? '#222'
              : 'linear-gradient(145deg, #2a1f14, #3d2b1f)',
            boxShadow: isFilmEmpty
              ? 'none'
              : 'inset 0 2px 4px rgba(0,0,0,0.5), 0 2px 8px rgba(0,0,0,0.4)',
          }}
        />

        {/* Actual shutter button */}
        <button
          onClick={handlePress}
          disabled={disabled}
          aria-label={isFilmEmpty ? 'Film habis' : `Ambil foto, ${remainingShots} foto tersisa`}
          className="relative z-10 rounded-full transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-film-orange focus-visible:ring-offset-2 focus-visible:ring-offset-film-bg disabled:cursor-not-allowed"
          style={{
            width: 80,
            height: 80,
            transform: pressed ? 'scale(0.93)' : 'scale(1)',
            background: isFilmEmpty
              ? 'radial-gradient(circle at 35% 35%, #555, #333 40%, #222 70%, #111)'
              : 'radial-gradient(circle at 35% 35%, #e8e8e8, #a0a0a0 40%, #787878 70%, #505050)',
            boxShadow: isFilmEmpty
              ? 'inset 0 2px 4px rgba(0,0,0,0.6)'
              : pressed
              ? '0 1px 4px rgba(0,0,0,0.6), inset 0 2px 4px rgba(0,0,0,0.3)'
              : '0 3px 12px rgba(0,0,0,0.6), inset 0 1px 2px rgba(255,255,255,0.4), inset 0 -1px 2px rgba(0,0,0,0.3)',
          }}
        >
          {/* Inner circle highlight */}
          {!isFilmEmpty && (
            <div
              className="absolute rounded-full"
              style={{
                top: '20%',
                left: '20%',
                width: '25%',
                height: '25%',
                background: 'rgba(255,255,255,0.5)',
                filter: 'blur(2px)',
              }}
            />
          )}

          {/* Film empty icon */}
          {isFilmEmpty && (
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="absolute inset-0 m-auto opacity-40">
              <path d="M14 6v8M14 18v2" stroke="#888" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="14" cy="14" r="11" stroke="#888" strokeWidth="1.5"/>
            </svg>
          )}
        </button>
      </div>

      {/* Shot counter */}
      <div className="text-center">
        {isFilmEmpty ? (
          <span className="font-mono text-xs tracking-widest text-film-red uppercase">
            FILM HABIS
          </span>
        ) : (
          <div className="flex flex-col items-center gap-0.5">
            <span className="font-mono text-xs tracking-widest text-film-orange uppercase">
              {remainingShots} SHOT{remainingShots !== 1 ? 'S' : ''} LEFT
            </span>
            {/* Mini shot indicator dots */}
            <div className="flex gap-0.5 mt-1">
              {Array.from({ length: MAX_SHOTS }).map((_, i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full transition-colors duration-300"
                  style={{
                    backgroundColor: i < (MAX_SHOTS - remainingShots)
                      ? '#3d2b1f'
                      : '#f5a623',
                    opacity: i < (MAX_SHOTS - remainingShots) ? 0.4 : 1,
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
