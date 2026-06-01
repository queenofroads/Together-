import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useCamera(eventId: string, userId: string) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [ready, setReady] = useState(false)
  const [capturing, setCapturing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment')

  const startStream = useCallback(async () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.onloadedmetadata = () => setReady(true)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Camera not available')
    }
  }, [facingMode])

  useEffect(() => {
    void startStream()
    return () => { streamRef.current?.getTracks().forEach(t => t.stop()) }
  }, [startStream])

  async function capture(): Promise<boolean> {
    if (!videoRef.current || capturing) return false
    setCapturing(true)
    try {
      const video = videoRef.current
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      canvas.getContext('2d')!.drawImage(video, 0, 0)

      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(b => b ? resolve(b) : reject(new Error('Capture failed')), 'image/jpeg', 0.85)
      )

      const filename = `${eventId}/${userId}/${Date.now()}.jpg`
      const { error: uploadError } = await supabase.storage
        .from('event-photos')
        .upload(filename, blob, { contentType: 'image/jpeg', upsert: false })

      if (uploadError) throw uploadError

      const { error: insertError } = await supabase.from('photos').insert({
        event_id: eventId,
        user_id: userId,
        storage_path: filename,
      })
      if (insertError) throw insertError

      const { error: updateError } = await supabase.rpc('increment_photos_taken', {
        p_event_id: eventId,
        p_user_id: userId,
      })
      if (updateError) throw updateError

      return true
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to take photo')
      return false
    } finally {
      setCapturing(false)
    }
  }

  function flipCamera() {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment')
    setReady(false)
  }

  return { videoRef, ready, capturing, error, capture, flipCamera }
}
