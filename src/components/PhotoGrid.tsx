import { motion } from 'framer-motion'
import type { Photo } from '../types'

interface Props {
  photos: Photo[]
  photoUrls: Record<string, string>
  participants: { user_id: string; display_name: string }[]
}

export function PhotoGrid({ photos, photoUrls, participants }: Props) {
  const nameMap = Object.fromEntries(participants.map(p => [p.user_id, p.display_name]))

  if (photos.length === 0) {
    return (
      <div className="text-center py-16 text-film-muted font-mono">
        No photos yet
      </div>
    )
  }

  return (
    <div className="columns-2 gap-1 sm:columns-3">
      {photos.map((photo, i) => (
        <motion.div
          key={photo.id}
          className="mb-1 break-inside-avoid relative group"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.04, duration: 0.3 }}
        >
          {photoUrls[photo.id] ? (
            <img
              src={photoUrls[photo.id]}
              alt=""
              className="w-full rounded-sm object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full aspect-[3/4] bg-film-gray rounded-sm animate-pulse-slow" />
          )}
          <div className="absolute bottom-0 left-0 right-0 p-1.5 bg-gradient-to-t from-black/70 to-transparent
                          opacity-0 group-hover:opacity-100 transition-opacity rounded-b-sm">
            <div className="font-mono text-xs text-film-text truncate">
              {nameMap[photo.user_id] ?? 'Guest'}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
