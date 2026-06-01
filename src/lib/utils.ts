export function generateJoinCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase()
}

export function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00:00'
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return [hours, minutes, seconds].map(n => String(n).padStart(2, '0')).join(':')
}

export function isRevealed(revealAt: string): boolean {
  return new Date(revealAt) <= new Date()
}

export function isEventEnded(endsAt: string): boolean {
  return new Date(endsAt) <= new Date()
}
