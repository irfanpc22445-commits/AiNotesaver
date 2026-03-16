-- Database Migration: Add favorite support
alter table public.notes 
add column if not exists favorite boolean default false;

-- Add index for performance on filters
create index if not exists idx_notes_favorite on public.notes(favorite) where favorite = true;
create index if not exists idx_notes_updated_at on public.notes(updated_at desc);

-- Re-enable RLS just to be sure, although it should already be on
alter table public.notes enable row level security;
