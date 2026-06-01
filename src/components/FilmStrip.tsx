import { motion } from 'framer-motion'

export function FilmStrip() {
  const frames = Array.from({ length: 8 })

  return (
    <div className="overflow-hidden w-full">
      <motion.div
        className="flex gap-2 py-2"
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        style={{ width: 'max-content' }}
      >
        {[...frames, ...frames].map((_, i) => (
          <div
            key={i}
            className="w-16 h-20 border-2 border-film-border rounded-sm flex-shrink-0 relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #1a1a1a 0%, #0f0f0f 100%)',
            }}
          >
            <div className="absolute top-1 left-1 right-1 flex justify-between">
              {[0, 1].map(j => (
                <div key={j} className="w-2 h-1.5 bg-film-border rounded-sm" />
              ))}
            </div>
            <div className="absolute bottom-1 left-1 right-1 flex justify-between">
              {[0, 1].map(j => (
                <div key={j} className="w-2 h-1.5 bg-film-border rounded-sm" />
              ))}
            </div>
            <div className="absolute inset-3 rounded-sm"
              style={{
                background: i % 3 === 0
                  ? 'radial-gradient(circle at 40% 40%, #2a2a2a, #111)'
                  : i % 3 === 1
                  ? 'radial-gradient(circle at 60% 30%, #222, #0f0f0f)'
                  : 'radial-gradient(circle at 50% 60%, #1e1e1e, #0a0a0a)',
              }}
            />
          </div>
        ))}
      </motion.div>
    </div>
  )
}
