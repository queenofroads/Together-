import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

export function Home() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-film-black flex flex-col items-center justify-center px-6 gap-12">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="text-6xl mb-4">📷</div>
        <h1 className="text-film-text font-mono text-3xl font-bold tracking-widest uppercase">
          Together
        </h1>
        <p className="text-film-muted font-mono text-sm mt-2 tracking-wide">
          Disposable camera for your event
        </p>
      </motion.div>

      <motion.div
        className="flex flex-col gap-4 w-full max-w-xs"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <button
          onClick={() => navigate('/create')}
          className="w-full py-4 bg-film-accent text-film-black font-mono font-bold
                     text-sm tracking-widest uppercase rounded-sm hover:brightness-110
                     active:scale-95 transition-all"
        >
          Create Event
        </button>
        <button
          onClick={() => navigate('/join')}
          className="w-full py-4 bg-transparent border border-film-border text-film-text
                     font-mono font-bold text-sm tracking-widest uppercase rounded-sm
                     hover:border-film-accent hover:text-film-accent active:scale-95 transition-all"
        >
          Join Event
        </button>
      </motion.div>

      <p className="text-film-muted font-mono text-xs text-center max-w-xs leading-relaxed">
        Take photos together. No peeking until it's developed.
      </p>
    </div>
  )
}
