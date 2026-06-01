import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useEvent, usePhotos } from '../hooks/useEvent'
import { PhotoGrid } from '../components/PhotoGrid'
import { isRevealed } from '../lib/utils'

export function Gallery() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { event, participants, loading: eventLoading } = useEvent(id)
  const revealed = event ? isRevealed(event.reveal_at) : false
  const { photos, photoUrls, loading: photosLoading } = usePhotos(id, revealed)

  if (eventLoading) {
    return (
      <div className="min-h-screen bg-film-black flex items-center justify-center">
        <div className="text-film-muted font-mono text-sm animate-pulse">Loading gallery…</div>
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

  if (!revealed) {
    return (
      <div className="min-h-screen bg-film-black flex flex-col items-center justify-center gap-6 px-6">
        <div className="text-4xl">🔒</div>
        <div className="text-film-text font-mono text-center">
          <div className="text-lg font-bold mb-1">Not revealed yet</div>
          <div className="text-film-muted text-sm">Photos are still developing</div>
        </div>
        <button
          onClick={() => navigate(`/event/${event.id}/developing`)}
          className="px-6 py-3 border border-film-border text-film-muted font-mono text-sm
                     rounded-sm hover:border-film-accent hover:text-film-accent transition-colors"
        >
          Back to countdown
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-film-black">
      <div className="sticky top-0 z-10 bg-film-black/95 backdrop-blur-sm px-4 py-4 border-b border-film-border">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center justify-between max-w-lg mx-auto"
        >
          <div>
            <h1 className="text-film-text font-mono font-bold">{event.name}</h1>
            <div className="text-film-muted font-mono text-xs">
              {photos.length} photos · {participants.length} guests
            </div>
          </div>
          <div className="text-2xl">📸</div>
        </motion.div>
      </div>

      <div className="p-1 max-w-lg mx-auto">
        {photosLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-film-muted font-mono text-sm animate-pulse">Developing photos…</div>
          </div>
        ) : (
          <PhotoGrid photos={photos} photoUrls={photoUrls} participants={participants} />
        )}
      </div>
    </div>
  )
}
