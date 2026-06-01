-- Events
CREATE TABLE events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  host_id     UUID REFERENCES auth.users(id) NOT NULL,
  join_code   TEXT UNIQUE NOT NULL,
  max_photos  INT NOT NULL DEFAULT 20,
  ends_at     TIMESTAMPTZ NOT NULL,
  reveal_at   TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Participants
CREATE TABLE event_participants (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id      UUID REFERENCES events(id) ON DELETE CASCADE,
  user_id       UUID REFERENCES auth.users(id),
  display_name  TEXT NOT NULL,
  photos_taken  INT DEFAULT 0,
  joined_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- Photos (paths in storage, no direct URL stored)
CREATE TABLE photos (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id      UUID REFERENCES events(id) ON DELETE CASCADE,
  user_id       UUID REFERENCES auth.users(id),
  storage_path  TEXT NOT NULL,
  taken_at      TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;

-- Events: anyone authenticated can read; only host can insert/update
CREATE POLICY "events_read" ON events FOR SELECT TO authenticated USING (true);
CREATE POLICY "events_insert" ON events FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = host_id);

-- Participants: anyone authenticated can read; users insert/update own row
CREATE POLICY "participants_read" ON event_participants FOR SELECT TO authenticated USING (true);
CREATE POLICY "participants_insert" ON event_participants FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "participants_update_own" ON event_participants FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

-- Photos: read only after reveal_at; insert own photos only
CREATE POLICY "photos_read_after_reveal" ON photos FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM events e
      WHERE e.id = event_id AND e.reveal_at <= NOW()
    )
  );
CREATE POLICY "photos_insert_own" ON photos FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RPC: atomically increment photos_taken
CREATE OR REPLACE FUNCTION increment_photos_taken(p_event_id UUID, p_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql SECURITY DEFINER
AS $$
BEGIN
  UPDATE event_participants
  SET photos_taken = photos_taken + 1
  WHERE event_id = p_event_id AND user_id = p_user_id;
END;
$$;
