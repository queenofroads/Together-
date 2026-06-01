import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useEvent } from '../hooks/useEvent'
import { QRDisplay } from '../components/QRDisplay'
import { isEventEnded } from '../lib/utils'

export function EventLobby() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { event, participants, loading } = useEvent(id)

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

  const joinUrl = `${window.location.origin}/join/${event.join_code}`
  const ended = isEventEnded(event.ends_at)

  return (
    <div className="min-h-screen bg-film-black px-6 py-10">
      <motion.div
        className="max-w-sm mx-auto flex flex-col gap-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="text-center">
          <div className="text-film-muted font-mono text-xs uppercase tracking-widest mb-1">
            Event created
          </div>
          <h1 className="text-film-text font-mono text-2xl font-bold">{event.name}</h1>
          <div className="text-film-muted font-mono text-xs mt-2">
            {event.max_photos} shots per person
          </div>
        </div>

        <QRDisplay code={event.join_code} joinUrl={joinUrl} />

        <div className="flex flex-col gap-2">
          <div className="text-film-muted font-mono text-xs uppercase tracking-widest mb-1">
            Guests ({participants.length})
          </div>
          {participants.map(p => (
            <div
              key={p.id}
              className="flex items-center justify-between px-3 py-2 bg-film-dark border border-film-border rounded-sm"
            >
              <span className="text-film-text font-mono text-sm">{p.display_name}</span>
              <span className="text-film-muted font-mono text-xs">{p.photos_taken} shots</span>
            </div>
          ))}
        </div>

        <button
          onClick={() => navigate(`/event/${event.id}/camera`)}
          disabled={ended}
          className="w-full py-4 bg-film-accent text-film-black font-mono font-bold
                     text-sm tracking-widest uppercase rounded-sm hover:brightness-110
                     active:scale-95 transition-all disabled:opacity-40"
        >
          {ended ? 'Event Ended' : 'Start Shooting →'}
        </button>
      </motion.div>
    </div>
  )
}
