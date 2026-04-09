'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { FILTERS } from '@/lib/filters'
import { captureFrame, playShutterSound } from '@/lib/camera'
import { renderFinalPolaroid } from '@/lib/canvas'
import Viewfinder from '@/components/Viewfinder'
import ShutterButton from '@/components/ShutterButton'
import FilterSelector from '@/components/FilterSelector'
import FilmStrip from '@/components/FilmStrip'
import FilmRollModal from '@/components/FilmRollModal'
import Lightbox from '@/components/Lightbox'

const MAX_SHOTS = 12

export default function Home() {
  const [photos, setPhotos] = useState([])
  const [activeFilter, setActiveFilter] = useState(FILTERS[0])
  const [stream, setStream] = useState(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [filmCount, setFilmCount] = useState(0)
  const [showModal, setShowModal] = useState(false)
  const [lightboxPhoto, setLightboxPhoto] = useState(null)
  const [facingMode, setFacingMode] = useState('user')

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const remainingShots = MAX_SHOTS - filmCount

  const initCamera = useCallback(async (mode) => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
        streamRef.current = null
      }
      setStream(null)
      await new Promise(r => setTimeout(r, 200))

      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      })
      streamRef.current = newStream
      setStream(newStream)
    } catch (err) {
      console.error('Camera error:', err.name, err.message)
      setStream(null)
    }
  }, [])

  useEffect(() => {
    initCamera('user')
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop())
    }
  }, []) // eslint-disable-line

  // Attach stream to video element
  useEffect(() => {
    const video = videoRef.current
    if (!video || !stream) return
    if (video.srcObject === stream) return
    video.srcObject = stream
    video.muted = true
    video.playsInline = true
    video.play().catch(() => {})
  }, [stream])

  const handleToggleCamera = async () => {
    const newMode = facingMode === 'user' ? 'environment' : 'user'
    setFacingMode(newMode)
    await initCamera(newMode)
  }

  const handleCapture = async () => {
    if (isCapturing || filmCount >= MAX_SHOTS || !videoRef.current || !stream) return
    setIsCapturing(true)
    playShutterSound()
    try {
      const rotation = (Math.random() - 0.5) * 6
      const rawCanvas = captureFrame(videoRef.current)
      const dataURL = await renderFinalPolaroid(rawCanvas, activeFilter, '', rotation)
      const newPhoto = {
        id: crypto.randomUUID(),
        dataURL,
        filter: activeFilter.id,
        filterName: activeFilter.name,
        caption: '',
        rotation,
        createdAt: new Date(),
      }
      setPhotos(prev => [...prev, newPhoto])
      const newCount = filmCount + 1
      setFilmCount(newCount)
      if (newCount >= MAX_SHOTS) setTimeout(() => setShowModal(true), 400)
    } catch (err) {
      console.error('Capture error:', err)
    } finally {
      setTimeout(() => setIsCapturing(false), 400)
    }
  }

  return (
    <div className="min-h-screen bg-film-bg flex flex-col">
      <header className="px-4 pt-6 pb-3 flex items-center justify-between border-b border-film-card/50">
        <div>
          <h1 className="font-display text-xl text-film-cream leading-tight">Polaroid</h1>
          <p className="font-mono text-[9px] text-film-orange tracking-[0.2em] uppercase -mt-0.5">Instant Memories</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-film-surface border border-film-card rounded-lg px-3 py-1.5 text-center">
            <p className="font-mono text-[8px] text-film-cream/40 uppercase tracking-widest">Film</p>
            <p className="font-mono text-lg text-film-orange leading-none">{String(remainingShots).padStart(2, '0')}</p>
          </div>
          <button onClick={handleToggleCamera} className="w-9 h-9 rounded-full bg-film-surface border border-film-card flex items-center justify-center text-film-cream/60 hover:text-film-cream transition-all" aria-label="Flip camera">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 8a6 6 0 0 1 10.7-3.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M14 8a6 6 0 0 1-10.7 3.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M13 4.3L14 8l-3.7-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3 11.7L2 8l3.7 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col gap-4 px-4 py-4 max-w-lg mx-auto w-full">
        <Viewfinder stream={stream} videoRef={videoRef} isCapturing={isCapturing} activeFilter={activeFilter} />
        <FilterSelector filters={FILTERS} activeFilter={activeFilter} onFilterChange={setActiveFilter} />
        <div className="flex justify-center py-2">
          <ShutterButton onClick={handleCapture} disabled={isCapturing || filmCount >= MAX_SHOTS || !stream} remainingShots={remainingShots} />
        </div>
        <FilmStrip photos={photos} onPhotoClick={(photo) => setLightboxPhoto(photo)} />
        <div className="h-4" />
      </main>

      <FilmRollModal isOpen={showModal} onNewRoll={() => { setFilmCount(0); setShowModal(false) }} onClose={() => setShowModal(false)} />
      <Lightbox
        photo={lightboxPhoto} photos={photos}
        onClose={() => setLightboxPhoto(null)}
        onDelete={(id) => setPhotos(prev => prev.filter(p => p.id !== id))}
        onCaptionChange={(id, caption) => setPhotos(prev => prev.map(p => p.id === id ? { ...p, caption } : p))}
        onNavigate={(photo) => setLightboxPhoto(photo)}
      />
    </div>
  )
}
