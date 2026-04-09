'use client'

import { useState } from 'react'
import { clsx } from 'clsx'

export default function PolaroidCard({ photo, onDelete, onCaptionChange, size = 'thumb', onClick }) {
  const [caption, setCaption] = useState(photo.caption || '')
  const [hovered, setHovered] = useState(false)

  const isThumb = size === 'thumb'

  const handleCaptionChange = (e) => {
    const val = e.target.value
    setCaption(val)
    if (onCaptionChange) onCaptionChange(photo.id, val)
  }

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = photo.dataURL
    link.download = `polaroid-${photo.id}.jpg`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (isThumb) {
    return (
      <div
        className="flex-shrink-0 cursor-pointer transition-all duration-200"
        style={{
          transform: `rotate(${photo.rotation}deg) scale(${hovered ? 1.06 : 1})`,
          transformOrigin: 'bottom center',
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={onClick}
      >
        <div
          className="polaroid-paper rounded-sm overflow-hidden"
          style={{
            width: 100,
            padding: '6px 6px 20px 6px',
            boxShadow: hovered
              ? '0 12px 30px rgba(0,0,0,0.7), 0 2px 8px rgba(0,0,0,0.4)'
              : '0 4px 16px rgba(0,0,0,0.5), 0 1px 4px rgba(0,0,0,0.3)',
          }}
        >
          {/* Photo */}
          <div className="w-full bg-black" style={{ aspectRatio: '1/1', overflow: 'hidden' }}>
            <img
              src={photo.dataURL}
              alt={caption || 'Polaroid photo'}
              className="w-full h-full object-cover"
              draggable={false}
            />
          </div>
          {/* Caption area */}
          <div className="mt-1 text-center">
            <p
              className="caption-font text-gray-700 leading-tight truncate"
              style={{ fontSize: 9, maxWidth: 88 }}
            >
              {caption || ''}
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Full size
  return (
    <div
      className="flex flex-col items-center"
      style={{ transform: `rotate(${photo.rotation}deg)` }}
    >
      <div
        className="polaroid-paper rounded-sm overflow-hidden"
        style={{
          width: '100%',
          maxWidth: 400,
          padding: '12px 12px 48px 12px',
          boxShadow: '0 8px 40px rgba(0,0,0,0.6), 0 2px 10px rgba(0,0,0,0.4)',
        }}
      >
        {/* Photo */}
        <div className="w-full bg-black" style={{ aspectRatio: '4/3', overflow: 'hidden' }}>
          <img
            src={photo.dataURL}
            alt={caption || 'Polaroid photo'}
            className="w-full h-full object-cover"
            draggable={false}
          />
        </div>

        {/* Caption input */}
        <div className="mt-3 px-2">
          <input
            type="text"
            value={caption}
            onChange={handleCaptionChange}
            placeholder="write something here..."
            maxLength={60}
            className={clsx(
              'caption-font w-full bg-transparent border-none outline-none text-center text-gray-700',
              'placeholder:text-gray-400 placeholder:italic'
            )}
            style={{ fontSize: 18, fontStyle: 'italic' }}
          />
        </div>

        {/* Metadata */}
        <div className="flex justify-between items-center mt-2 px-2">
          <span className="font-mono text-[9px] text-gray-400">
            {new Date(photo.createdAt).toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </span>
          <span className="font-mono text-[9px] text-gray-400 uppercase">{photo.filter}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3 mt-4">
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 bg-film-orange hover:bg-film-orange/80 text-film-bg px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wide transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v8M4 6l3 3 3-3M2 11h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Download
        </button>
        <button
          onClick={() => onDelete && onDelete(photo.id)}
          className="flex items-center gap-2 bg-film-card hover:bg-film-red/20 border border-film-card hover:border-film-red text-film-cream/60 hover:text-film-red px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wide transition-all"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 3.5h10M5.5 3.5V2.5h3V3.5M5 3.5l.5 8M9 3.5l-.5 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Hapus
        </button>
      </div>
    </div>
  )
}
