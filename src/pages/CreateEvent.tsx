import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { generateJoinCode } from '../lib/utils'
import { useAuth } from '../hooks/useAuth'

export function CreateEvent() {
  const navigate = useNavigate()
  const { ensureSignedIn } = useAuth()
  const [name, setName] = useState('')
  const [durationHours, setDurationHours] = useState(4)
  const [maxPhotos, setMaxPhotos] = useState(20)
  const [revealDelayHours, setRevealDelayHours] = useState(24)
  const [displayName, setDisplayName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !displayName.trim()) return
    setLoading(true)
    setError(null)
    try {
      const user = await ensureSignedIn()
      const now = new Date()
      const endsAt = new Date(now.getTime() + durationHours * 60 * 60 * 1000)
      const revealAt = new Date(endsAt.getTime() + revealDelayHours * 60 * 60 * 1000)

      const { data: event, error: eventError } = await supabase
        .from('events')
        .insert({
          name: name.trim(),
          host_id: user.id,
          join_code: generateJoinCode(),
          max_photos: maxPhotos,
          ends_at: endsAt.toISOString(),
          reveal_at: revealAt.toISOString(),
        })
        .select()
        .single()

      if (eventError) throw eventError

      await supabase.from('event_participants').insert({
        event_id: event.id,
        user_id: user.id,
        display_name: displayName.trim(),
      })

      navigate(`/event/${event.id}/lobby`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create event')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-film-black px-6 py-10">
      <motion.div
        className="max-w-sm mx-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <button
          onClick={() => navigate('/')}
          className="text-film-muted font-mono text-sm mb-8 hover:text-film-text transition-colors"
        >
          ← Back
        </button>

        <h2 className="text-film-text font-mono text-xl font-bold tracking-widest uppercase mb-8">
          Create Event
        </h2>

        <form onSubmit={handleCreate} className="flex flex-col gap-6">
          <label className="flex flex-col gap-2">
            <span className="text-film-muted font-mono text-xs uppercase tracking-widest">Event Name</span>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Summer BBQ 2025"
              required
              className="bg-film-dark border border-film-border text-film-text font-mono text-sm
                         px-4 py-3 rounded-sm focus:border-film-accent focus:outline-none placeholder-film-muted"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-film-muted font-mono text-xs uppercase tracking-widest">Your Name</span>
            <input
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="Alex"
              required
              className="bg-film-dark border border-film-border text-film-text font-mono text-sm
                         px-4 py-3 rounded-sm focus:border-film-accent focus:outline-none placeholder-film-muted"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-film-muted font-mono text-xs uppercase tracking-widest">
              Shooting Duration — {durationHours}h
            </span>
            <input
              type="range" min={1} max={24} value={durationHours}
              onChange={e => setDurationHours(Number(e.target.value))}
              className="accent-film-accent"
            />
            <div className="flex justify-between text-film-muted font-mono text-xs">
              <span>1h</span><span>24h</span>
            </div>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-film-muted font-mono text-xs uppercase tracking-widest">
              Shots Per Person — {maxPhotos}
            </span>
            <input
              type="range" min={5} max={50} step={5} value={maxPhotos}
              onChange={e => setMaxPhotos(Number(e.target.value))}
              className="accent-film-accent"
            />
            <div className="flex justify-between text-film-muted font-mono text-xs">
              <span>5</span><span>50</span>
            </div>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-film-muted font-mono text-xs uppercase tracking-widest">
              Reveal Delay — {revealDelayHours}h after event
            </span>
            <input
              type="range" min={1} max={72} value={revealDelayHours}
              onChange={e => setRevealDelayHours(Number(e.target.value))}
              className="accent-film-accent"
            />
            <div className="flex justify-between text-film-muted font-mono text-xs">
              <span>1h</span><span>72h</span>
            </div>
          </label>

          {error && (
            <p className="text-red-400 font-mono text-xs">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading || !name.trim() || !displayName.trim()}
            className="w-full py-4 bg-film-accent text-film-black font-mono font-bold
                       text-sm tracking-widest uppercase rounded-sm hover:brightness-110
                       active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating…' : 'Create Event →'}
          </button>
        </form>
      </motion.div>
    </div>
  )
}
