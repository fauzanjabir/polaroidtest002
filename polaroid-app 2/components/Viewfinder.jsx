'use client'

import { useEffect, useState } from 'react'

export default function Viewfinder({ stream, videoRef, isCapturing, activeFilter }) {
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef?.current
    if (!video || !stream) { setIsPlaying(false); return }

    video.srcObject = stream
    video.muted = true
    video.playsInline = true

    const onPlaying = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    video.addEventListener('playing', onPlaying)
    video.addEventListener('pause', onPause)
    video.play().catch(() => {})

    return () => {
      video.removeEventListener('playing', onPlaying)
      video.removeEventListener('pause', onPause)
    }
  }, [stream, videoRef])

  return (
    <div className="relative w-full" style={{ aspectRatio: '4/3', maxHeight: '60vh' }}>
      <div className="absolute inset-0 rounded-lg overflow-hidden border border-film-card bg-black">

        {/* Video selalu di DOM agar ref selalu attached */}
        <video
          ref={videoRef}
          autoPlay playsInline muted
          className="w-full h-full object-cover"
          style={{
            filter: activeFilter?.cssFilter || 'none',
            transform: 'scaleX(-1)',
            display: stream ? 'block' : 'none',
          }}
        />

        {stream && isPlaying && (
          <>
            <div className="absolute inset-0 thirds-grid pointer-events-none" />
            <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-film-orange opacity-70" />
            <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-film-orange opacity-70" />
            <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-film-orange opacity-70" />
            <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-film-orange opacity-70" />
            <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-film-red animate-blink" />
              <span className="font-mono text-[10px] text-film-cream tracking-widest">REC</span>
            </div>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-sm px-3 py-1 rounded-full">
              <span className="font-mono text-[10px] text-film-orange tracking-widest uppercase">{activeFilter?.name}</span>
            </div>
            {isCapturing && <div className="absolute inset-0 bg-white animate-flash pointer-events-none z-20" />}
          </>
        )}

        {stream && !isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center bg-black">
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 border-2 border-film-orange border-t-transparent rounded-full animate-spin" />
              <span className="font-mono text-[10px] text-film-cream/50">Memuat kamera...</span>
            </div>
          </div>
        )}

        {!stream && (
          <div className="flex flex-col items-center justify-center h-full gap-4 p-6 text-center">
            <div className="relative">
              <div className="w-20 h-20 rounded-full border-2 border-film-card flex items-center justify-center">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <rect x="4" y="10" width="32" height="22" rx="3" stroke="#f5a623" strokeWidth="2"/>
                  <circle cx="20" cy="21" r="6" stroke="#f5a623" strokeWidth="2"/>
                  <circle cx="20" cy="21" r="3" fill="#f5a623" opacity="0.4"/>
                  <rect x="14" y="7" width="6" height="4" rx="1" stroke="#f5a623" strokeWidth="1.5"/>
                  <circle cx="32" cy="14" r="2" fill="#f5a623" opacity="0.6"/>
                </svg>
              </div>
              <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-film-red flex items-center justify-center">
                <span className="text-white text-[10px] font-bold">!</span>
              </div>
            </div>
            <div>
              <p className="font-mono text-sm text-film-cream mb-1">Kamera tidak aktif</p>
              <p className="text-xs text-film-cream/50 leading-relaxed max-w-[220px]">Izinkan akses kamera di browser kamu untuk mulai memotret</p>
            </div>
            <div className="text-left bg-film-surface rounded-lg p-3 w-full max-w-xs">
              <p className="font-mono text-[10px] text-film-orange mb-2 uppercase tracking-widest">Cara mengizinkan:</p>
              <ol className="text-xs text-film-cream/60 space-y-1 list-decimal list-inside">
                <li>Klik ikon 🔒 di address bar</li>
                <li>Pilih "Site settings"</li>
                <li>Set Camera → Allow</li>
                <li>Reload halaman ini</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
