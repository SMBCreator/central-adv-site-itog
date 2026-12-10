CREATE TABLE IF NOT EXISTS vk_events (
  event_id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
