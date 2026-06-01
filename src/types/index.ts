export interface Event {
  id: string
  name: string
  host_id: string
  join_code: string
  max_photos: number
  ends_at: string
  reveal_at: string
  created_at: string
}

export interface Participant {
  id: string
  event_id: string
  user_id: string
  display_name: string
  photos_taken: number
  joined_at: string
}

export interface Photo {
  id: string
  event_id: string
  user_id: string
  storage_path: string
  taken_at: string
}
