import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useEvent } from '../hooks/useEvent'
import { Countdown } from '../components/Countdown'
import { FilmStrip } from '../components/FilmStrip'
import { isRevealed } from '../lib/utils'

export function Developing() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { event, participants, loading } = useEvent(id)

  useEffect(() => {
    if (!event) return
    if (isRevealed(event.reveal_at)) {
      navigate(`/event/${event.id}/gallery`)
    }
  }, [event, navigate])

  if (loading) {
    return (
      <div className="min-h-screen bg-film-black flex items-center justify-center">
        <div className="text-film-muted font-mono text-sm animate-pulse">Loading…</div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-film-black flex items-center justify-center">
        <div className="text-film-muted font-mono text-sm">Event not found</div>
      </div>
    )
  }

  const totalPhotos = participants.reduce((sum, p) => sum + p.photos_taken, 0)

  return (
    <div className="min-h-screen bg-film-black flex flex-col items-center justify-between py-16 px-6">
      <motion.div
        className="flex flex-col items-center gap-8 flex-1 justify-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="text-center">
          <div className="text-5xl mb-4 animate-spin-slow inline-block">🎞️</div>
          <h1 className="text-film-text font-mono text-2xl font-bold tracking-wide mb-1">
            {event.name}
          </h1>
          <div className="text-film-muted font-mono text-sm">
            Film is developing…
          </div>
        </div>

        <Countdown
          targetDate={event.reveal_at}
          label="Photos reveal in"
          onComplete={() => navigate(`/event/${event.id}/gallery`)}
        />

        <div className="text-center text-film-muted font-mono text-xs">
          <div className="text-film-accent text-lg font-bold">{totalPhotos}</div>
          <div className="uppercase tracking-widest">photos taken</div>
        </div>

        <div className="flex flex-col gap-1 w-full max-w-xs">
          {participants.map(p => (
            <div key={p.id} className="flex items-center justify-between px-3 py-2 bg-film-dark rounded-sm">
              <span className="text-film-text font-mono text-xs">{p.display_name}</span>
              <span className="text-film-accent font-mono text-xs">{p.photos_taken} shots</span>
            </div>
          ))}
        </div>
      </motion.div>

      <div className="w-full overflow-hidden">
        <FilmStrip />
      </div>

      <p className="text-film-muted font-mono text-xs text-center mt-6 max-w-xs leading-relaxed">
        Come back when the timer hits zero to see everyone's photos together.
      </p>
    </div>
  )
}
