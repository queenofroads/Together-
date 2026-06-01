import QRCode from 'react-qr-code'

interface Props {
  code: string
  joinUrl: string
}

export function QRDisplay({ code, joinUrl }: Props) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="bg-white p-4 rounded-xl">
        <QRCode value={joinUrl} size={180} />
      </div>
      <div className="text-center">
        <div className="text-film-muted font-mono text-xs uppercase tracking-widest mb-1">or enter code</div>
        <div className="text-film-accent font-mono text-3xl font-bold tracking-[0.4em]">{code}</div>
      </div>
    </div>
  )
}
