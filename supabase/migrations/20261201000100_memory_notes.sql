-- Short notes that each member of the space leaves on a memory, like handwritten
-- margins in an album. Anyone in the space can read and add notes; only the
-- person who wrote a note can remove it.
create table if not exists public.memory_notes (
  id uuid primary key default gen_random_uuid(),
  memory_id uuid not null references public.memories(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists memory_notes_memory_order_idx
  on public.memory_notes (memory_id, created_at asc, id asc);

alter table public.memory_notes enable row level security;

create policy "members can read memory notes"
  on public.memory_notes for select
  using (
    exists (
      select 1
      from public.memories
      where memories.id = memory_notes.memory_id
        and public.is_space_member(memories.space_id)
    )
  );

create policy "members can add memory notes"
  on public.memory_notes for insert
  with check (
    author_id = auth.uid()
    and exists (
      select 1
      from public.memories
      where memories.id = memory_notes.memory_id
        and public.is_space_member(memories.space_id)
    )
  );

create policy "authors can delete their memory notes"
  on public.memory_notes for delete
  using (
    author_id = auth.uid()
    and exists (
      select 1
      from public.memories
      where memories.id = memory_notes.memory_id
        and public.is_space_member(memories.space_id)
    )
  );
