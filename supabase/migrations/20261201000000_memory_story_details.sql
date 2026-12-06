-- Story details for a memory: where it happened, who was there, how it felt and
-- one sentence worth keeping. Every column is optional and additive, so memories
-- saved before this migration keep working, and the app keeps saving memories
-- if it is deployed before this migration is applied.
alter table public.memories
  add column if not exists place text,
  add column if not exists quote text,
  add column if not exists companions text[] not null default '{}',
  add column if not exists mood text;

alter table public.memories
  drop constraint if exists memories_place_length_check;

alter table public.memories
  add constraint memories_place_length_check
  check (place is null or char_length(place) between 1 and 120);

alter table public.memories
  drop constraint if exists memories_quote_length_check;

alter table public.memories
  add constraint memories_quote_length_check
  check (quote is null or char_length(quote) between 1 and 280);

alter table public.memories
  drop constraint if exists memories_companions_count_check;

alter table public.memories
  add constraint memories_companions_count_check
  check (cardinality(companions) <= 6);

alter table public.memories
  drop constraint if exists memories_mood_check;

alter table public.memories
  add constraint memories_mood_check
  check (mood is null or mood in ('calm', 'joyful', 'nostalgic', 'moved', 'grateful'));
