-- Host announcement: a short message shown to every player as a scroll at
-- the top of the screen. Public, like the deck. Null when there is none.
-- Shape: { "text": string, "at": ISO timestamp }

alter table public.rooms
  add column if not exists announcement jsonb;
