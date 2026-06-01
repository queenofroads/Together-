import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Html5Qrcode } from 'html5-qrcode'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'

export function JoinEvent() {
  const navigate = useNavigate()
  const { code: prefilledCode } = useParams<{ code?: string }>()
  const { ensureSignedIn } = useAuth()
  const [code, setCode] = useState(prefilledCode?.toUpperCase() ?? '')
  const [displayName, setDisplayName] = useState('')
  const [scanning, setScanning] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const scanDivId = 'qr-reader'

  useEffect(() => {
    return () => { scannerRef.current?.stop().catch(() => {}) }
  }, [])

  async function startScan() {
    setScanning(true)
    setError(null)
    await new Promise(r => setTimeout(r, 100))
    const scanner = new Html5Qrcode(scanDivId)
    scannerRef.current = scanner
    try {
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 220 },
        (text) => {
          scanner.stop().catch(() => {})
          setScanning(false)
          const match = text.match(/\/join\/([A-Z0-9]{6})/i)
          if (match) setCode(match[1].toUpperCase())
          else setError('Invalid QR code')
        },
        () => {}
      )
    } catch {
      setScanning(false)
      setError('Camera not available for scanning')
    }
  }

  function stopScan() {
    scannerRef.current?.stop().catch(() => {})
    setScanning(false)
  }

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault()
    if (!code.trim() || !displayName.trim()) return
    setLoading(true)
    setError(null)
    try {
      const user = await ensureSignedIn()

      const { data: event, error: eventError } = await supabase
        .from('events')
        .select('*')
        .eq('join_code', code.trim().toUpperCase())
        .single()

      if (eventError || !event) {
        setError('Event not found. Check the code and try again.')
        return
      }

      const { error: joinError } = await supabase
        .from('event_participants')
        .upsert({
          event_id: event.id,
          user_id: user.id,
          display_name: displayName.trim(),
        }, { onConflict: 'event_id,user_id' })

      if (joinError) throw joinError

      navigate(`/event/${event.id}/camera`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to join event')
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
          Join Event
        </h2>

        {scanning ? (
          <div className="flex flex-col gap-4">
            <div id={scanDivId} className="rounded-sm overflow-hidden" />
            <button
              onClick={stopScan}
              className="text-film-muted font-mono text-sm hover:text-film-text transition-colors"
            >
              Cancel scanning
            </button>
          </div>
        ) : (
          <form onSubmit={handleJoin} className="flex flex-col gap-6">
            <button
              type="button"
              onClick={startScan}
              className="w-full py-3 border border-film-border text-film-muted font-mono text-sm
                         tracking-widest uppercase rounded-sm hover:border-film-accent hover:text-film-accent
                         active:scale-95 transition-all"
            >
              📷 Scan QR Code
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-film-border" />
              <span className="text-film-muted font-mono text-xs">or</span>
              <div className="flex-1 h-px bg-film-border" />
            </div>

            <label className="flex flex-col gap-2">
              <span className="text-film-muted font-mono text-xs uppercase tracking-widest">Event Code</span>
              <input
                value={code}
                onChange={e => setCode(e.target.value.toUpperCase())}
                placeholder="X7K2PQ"
                maxLength={6}
                required
                className="bg-film-dark border border-film-border text-film-accent font-mono text-xl
                           text-center tracking-[0.4em] px-4 py-3 rounded-sm focus:border-film-accent
                           focus:outline-none placeholder-film-border uppercase"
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

            {error && <p className="text-red-400 font-mono text-xs">{error}</p>}

            <button
              type="submit"
              disabled={loading || !code.trim() || !displayName.trim()}
              className="w-full py-4 bg-film-accent text-film-black font-mono font-bold
                         text-sm tracking-widest uppercase rounded-sm hover:brightness-110
                         active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? 'Joining…' : 'Join Event →'}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  )
}
