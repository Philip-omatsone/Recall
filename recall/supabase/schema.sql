-- Recall App Database Schema

-- Media entries table
create table if not exists media_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  creator text,
  media_type text not null check (media_type in ('book', 'film', 'tv', 'podcast', 'music', 'youtube', 'article', 'live', 'other')),
  year integer,
  thumbnail_url text,
  source_url text,
  external_id text,
  note text check (char_length(note) <= 280),
  rating integer check (rating >= 1 and rating <= 5),
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

alter table media_entries enable row level security;

create policy "Users can view own entries" on media_entries
  for select using (auth.uid() = user_id);
create policy "Users can insert own entries" on media_entries
  for insert with check (auth.uid() = user_id);
create policy "Users can update own entries" on media_entries
  for update using (auth.uid() = user_id);
create policy "Users can delete own entries" on media_entries
  for delete using (auth.uid() = user_id);

create index if not exists idx_media_entries_user_id on media_entries(user_id);
create index if not exists idx_media_entries_created_at on media_entries(created_at desc);
create index if not exists idx_media_entries_media_type on media_entries(media_type);

-- User settings table
create table if not exists user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  tmdb_api_key text,
  spotify_access_token text,
  spotify_refresh_token text,
  spotify_token_expires_at timestamp with time zone,
  youtube_access_token text,
  youtube_refresh_token text,
  youtube_token_expires_at timestamp with time zone,
  updated_at timestamp with time zone default now()
);

alter table user_settings enable row level security;

create policy "Users can view own settings" on user_settings
  for select using (auth.uid() = user_id);
create policy "Users can insert own settings" on user_settings
  for insert with check (auth.uid() = user_id);
create policy "Users can update own settings" on user_settings
  for update using (auth.uid() = user_id);
