-- Create the notes table
create table public.notes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  title text not null default '',
  content text not null default '',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.notes enable row level security;

-- Create policy for users to see only their own notes
create policy "Users can only access their own notes"
  on public.notes for all
  using (auth.uid() = user_id);

-- Create a function to update the updated_at column
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Create a trigger to call the function on update
create trigger set_updated_at
  before update on public.notes
  for each row
  execute function public.handle_updated_at();
