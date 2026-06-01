interface Props {
  taken: number
  max: number
}

export function ShotCounter({ taken, max }: Props) {
  const remaining = max - taken
  const pct = (taken / max) * 100

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="text-film-accent font-mono text-2xl font-bold tracking-widest">
        {remaining}
      </div>
      <div className="text-film-muted font-mono text-xs uppercase tracking-widest">
        shots left
      </div>
      <div className="w-24 h-1 bg-film-border rounded-full overflow-hidden mt-1">
        <div
          className="h-full bg-film-accent transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
