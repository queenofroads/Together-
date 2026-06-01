import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { useEvent } from '../hooks/useEvent'
import { useCamera } from '../hooks/useCamera'
import { ShotCounter } from '../components/ShotCounter'
import { isEventEnded } from '../lib/utils'

export function Camera() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { event, myParticipant, loading, refetchMyParticipant } = useEvent(id)
  const [flashVisible, setFlashVisible] = useState(false)
  const [shotsTaken, setShotsTaken] = useState(0)

  const userId = user?.id ?? ''
  const { videoRef, ready, capturing, error, capture, flipCamera } = useCamera(id ?? '', userId)

  useEffect(() => {
    if (myParticipant) setShotsTaken(myParticipant.photos_taken)
  }, [myParticipant])

  useEffect(() => {
    if (!event) return
    if (isEventEnded(event.ends_at)) {
      navigate(`/event/${event.id}/developing`)
    }
  }, [event, navigate])

  async function handleShutter() {
    if (!event || !myParticipant) return
    const remaining = event.max_photos - shotsTaken
    if (remaining <= 0) return

    const ok = await capture()
    if (ok) {
      setShotsTaken(prev => prev + 1)
      setFlashVisible(true)
      setTimeout(() => setFlashVisible(false), 120)
      await refetchMyParticipant()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-film-black flex items-center justify-center">
        <div className="text-film-muted font-mono text-sm animate-pulse">Loading camera…</div>
      </div>
    )
  }

  if (!event || !myParticipant) {
    return (
      <div className="min-h-screen bg-film-black flex flex-col items-center justify-center gap-4 px-6">
        <div className="text-film-muted font-mono text-sm text-center">
          {!event ? 'Event not found.' : 'You haven\'t joined this event yet.'}
        </div>
        <button onClick={() => navigate('/')} className="text-film-accent font-mono text-sm">
          Go Home
        </button>
      </div>
    )
  }

  const remaining = event.max_photos - shotsTaken
  const outOfFilm = remaining <= 0

  return (
    <div className="min-h-screen bg-film-black flex flex-col select-none">
      {/* Viewfinder */}
      <div className="relative flex-1 overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: 'scaleX(1)' }}
        />

        {/* Flash overlay */}
        <AnimatePresence>
          {flashVisible && (
            <motion.div
              className="absolute inset-0 bg-white"
              initial={{ opacity: 0.9 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            />
          )}
        </AnimatePresence>

        {/* Out of film overlay */}
        {outOfFilm && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-4">
            <div className="text-4xl">🎞️</div>
            <div className="text-film-text font-mono text-center">
              <div className="text-lg font-bold">Film's up!</div>
              <div className="text-film-muted text-sm mt-1">All {event.max_photos} shots used</div>
            </div>
            <button
              onClick={() => navigate(`/event/${event.id}/developing`)}
              className="mt-4 px-6 py-3 bg-film-accent text-film-black font-mono font-bold
                         text-sm tracking-widest uppercase rounded-sm"
            >
              See When It Develops
            </button>
          </div>
        )}

        {/* Loading overlay */}
        {!ready && !outOfFilm && (
          <div className="absolute inset-0 bg-film-black flex items-center justify-center">
            <div className="text-film-muted font-mono text-sm animate-pulse">
              {error ?? 'Starting camera…'}
            </div>
          </div>
        )}

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 pt-safe-top pb-3
                        bg-gradient-to-b from-black/60 to-transparent">
          <div className="text-film-accent font-mono text-xs tracking-widest uppercase">
            {event.name}
          </div>
          <button
            onClick={flipCamera}
            className="text-film-text text-xl active:scale-90 transition-transform"
          >
            🔄
          </button>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="bg-film-black flex items-center justify-between px-8 py-6 gap-6">
        <button
          onClick={() => navigate(`/event/${event.id}/developing`)}
          className="text-film-muted font-mono text-xs hover:text-film-text transition-colors text-center"
        >
          View<br />Status
        </button>

        {/* Shutter */}
        <motion.button
          onClick={handleShutter}
          disabled={capturing || outOfFilm || !ready}
          whileTap={{ scale: 0.9 }}
          className="w-20 h-20 rounded-full border-4 border-film-text bg-transparent
                     flex items-center justify-center active:border-film-accent
                     disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <div className="w-14 h-14 rounded-full bg-film-text" />
        </motion.button>

        <ShotCounter taken={shotsTaken} max={event.max_photos} />
      </div>
    </div>
  )
}
