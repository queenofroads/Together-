import { useEffect, useState } from 'react'
import { formatCountdown } from '../lib/utils'

interface Props {
  targetDate: string
  onComplete?: () => void
  label?: string
}

export function Countdown({ targetDate, onComplete, label = 'Ready in' }: Props) {
  const [ms, setMs] = useState(() => new Date(targetDate).getTime() - Date.now())

  useEffect(() => {
    if (ms <= 0) { onComplete?.(); return }
    const id = setInterval(() => {
      const remaining = new Date(targetDate).getTime() - Date.now()
      setMs(remaining)
      if (remaining <= 0) { clearInterval(id); onComplete?.() }
    }, 1000)
    return () => clearInterval(id)
  }, [targetDate, onComplete, ms])

  if (ms <= 0) return null

  return (
    <div className="text-center">
      <div className="text-film-muted font-mono text-xs uppercase tracking-widest mb-2">{label}</div>
      <div className="text-film-accent font-mono text-4xl font-bold tracking-widest">
        {formatCountdown(ms)}
      </div>
    </div>
  )
}
