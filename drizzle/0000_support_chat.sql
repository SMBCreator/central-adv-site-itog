CREATE TABLE IF NOT EXISTS chat_sessions (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  visitor_name text,
  visitor_contact text,
  page_url text,
  utm jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id serial PRIMARY KEY,
  session_id text NOT NULL REFERENCES chat_sessions (id) ON DELETE CASCADE,
  direction text NOT NULL CHECK (direction IN ('visitor', 'manager')),
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  telegram_message_id bigint
);

CREATE INDEX IF NOT EXISTS chat_messages_session_idx
  ON chat_messages (session_id, id);

CREATE UNIQUE INDEX IF NOT EXISTS chat_messages_telegram_message_id_idx
  ON chat_messages (telegram_message_id)
  WHERE telegram_message_id IS NOT NULL;
