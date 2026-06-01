import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Event, Participant, Photo } from '../types'

export function useEvent(eventId: string | undefined) {
  const [event, setEvent] = useState<Event | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [myParticipant, setMyParticipant] = useState<Participant | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEvent = useCallback(async () => {
    if (!eventId) return
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single()
    if (error) { setError(error.message); return }
    setEvent(data)
  }, [eventId])

  const fetchParticipants = useCallback(async () => {
    if (!eventId) return
    const { data } = await supabase
      .from('event_participants')
      .select('*')
      .eq('event_id', eventId)
    setParticipants(data ?? [])
  }, [eventId])

  const fetchMyParticipant = useCallback(async () => {
    if (!eventId) return
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase
      .from('event_participants')
      .select('*')
      .eq('event_id', eventId)
      .eq('user_id', user.id)
      .single()
    setMyParticipant(data)
  }, [eventId])

  useEffect(() => {
    if (!eventId) return
    Promise.all([fetchEvent(), fetchParticipants(), fetchMyParticipant()])
      .finally(() => setLoading(false))

    const participantSub = supabase
      .channel(`participants:${eventId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'event_participants',
        filter: `event_id=eq.${eventId}`,
      }, () => { fetchParticipants(); fetchMyParticipant() })
      .subscribe()

    return () => { void supabase.removeChannel(participantSub) }
  }, [eventId, fetchEvent, fetchParticipants, fetchMyParticipant])

  return { event, participants, myParticipant, loading, error, refetchMyParticipant: fetchMyParticipant }
}

export function usePhotos(eventId: string | undefined, revealed: boolean) {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)

  const fetchPhotos = useCallback(async () => {
    if (!eventId || !revealed) { setLoading(false); return }
    const { data } = await supabase
      .from('photos')
      .select('*')
      .eq('event_id', eventId)
      .order('taken_at', { ascending: true })
    if (!data) { setLoading(false); return }
    setPhotos(data)

    const urls: Record<string, string> = {}
    await Promise.all(data.map(async (photo) => {
      const { data: urlData } = await supabase.storage
        .from('event-photos')
        .createSignedUrl(photo.storage_path, 3600)
      if (urlData) urls[photo.id] = urlData.signedUrl
    }))
    setPhotoUrls(urls)
    setLoading(false)
  }, [eventId, revealed])

  useEffect(() => {
    fetchPhotos()

    if (!eventId || !revealed) return
    const sub = supabase
      .channel(`photos:${eventId}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'photos',
        filter: `event_id=eq.${eventId}`,
      }, () => fetchPhotos())
      .subscribe()

    return () => { void supabase.removeChannel(sub) }
  }, [eventId, revealed, fetchPhotos])

  return { photos, photoUrls, loading }
}
