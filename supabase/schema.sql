-- ============================================================================
-- Auralis — Phase 1 Database Schema (Supabase / PostgreSQL)
-- Run this script in your Supabase Project -> SQL Editor.
-- ============================================================================

-- Extensions
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Helper Trigger Function: Auto-update `updated_at`
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. User Profiles (`public.profiles`)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text not null default 'Auralis Listener',
  bio text default '',
  avatar_url text default '',
  cloudinary_public_id text default '',
  favorite_genres text[] not null default '{}',
  subscription_tier text not null default 'free' check (subscription_tier in ('free', 'studio', 'lossless')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_profiles_username on public.profiles (username);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 3. Auto-create Profile on Signup
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  final_username text;
begin
  base_username := coalesce(
    nullif(regexp_replace(lower(coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))), '[^a-z0-9_]', '', 'g'), ''),
    'listener'
  );
  final_username := base_username || '_' || substr(replace(new.id::text, '-', ''), 1, 5);

  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    final_username,
    coalesce(
      nullif(new.raw_user_meta_data->>'display_name', ''),
      nullif(new.raw_user_meta_data->>'full_name', ''),
      split_part(new.email, '@', 1),
      'Auralis Listener'
    ),
    coalesce(new.raw_user_meta_data->>'avatar_url', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 4. Core Music Catalog Tables (Ready for Phase 2 Streaming & Library)
-- ----------------------------------------------------------------------------
create table if not exists public.artists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  bio text default '',
  image_url text default '',
  verified boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.artists enable row level security;

create policy "Artists are publicly readable"
  on public.artists for select
  using (true);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references public.artists(id) on delete set null,
  title text not null,
  cover_url text default '',
  release_year int,
  genre text default 'Electronic',
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.albums enable row level security;

create policy "Albums are publicly readable"
  on public.albums for select
  using (true);

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  album_id uuid references public.albums(id) on delete set null,
  artist_id uuid references public.artists(id) on delete set null,
  title text not null,
  artist_name text not null,
  duration_seconds int not null check (duration_seconds > 0),
  audio_url text not null,
  cover_url text default '',
  genre text default 'Ambient',
  play_count bigint not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_tracks_genre on public.tracks (genre);

alter table public.tracks enable row level security;

create policy "Tracks are publicly readable"
  on public.tracks for select
  using (true);

-- ----------------------------------------------------------------------------
-- 5. User Playlists, Likes & History
-- ----------------------------------------------------------------------------
create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text default '',
  cover_url text default '',
  is_public boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_playlists_owner on public.playlists (owner_id);

drop trigger if exists trg_playlists_updated_at on public.playlists;
create trigger trg_playlists_updated_at
  before update on public.playlists
  for each row execute function public.set_updated_at();

alter table public.playlists enable row level security;

create policy "Public playlists or owner playlists are readable"
  on public.playlists for select
  using (is_public = true or auth.uid() = owner_id);

create policy "Users can create their own playlists"
  on public.playlists for insert
  with check (auth.uid() = owner_id);

create policy "Users can update their own playlists"
  on public.playlists for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Users can delete their own playlists"
  on public.playlists for delete
  using (auth.uid() = owner_id);

create table if not exists public.playlist_tracks (
  id uuid primary key default gen_random_uuid(),
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  track_id uuid not null references public.tracks(id) on delete cascade,
  position int not null default 0,
  added_at timestamptz not null default timezone('utc', now()),
  unique (playlist_id, track_id)
);

alter table public.playlist_tracks enable row level security;

create policy "Playlist tracks follow parent playlist visibility"
  on public.playlist_tracks for select
  using (
    exists (
      select 1 from public.playlists p
      where p.id = playlist_id and (p.is_public = true or p.owner_id = auth.uid())
    )
  );

create policy "Playlist owners can manage playlist tracks"
  on public.playlist_tracks for all
  using (
    exists (
      select 1 from public.playlists p
      where p.id = playlist_id and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.playlists p
      where p.id = playlist_id and p.owner_id = auth.uid()
    )
  );

create table if not exists public.liked_tracks (
  user_id uuid not null references public.profiles(id) on delete cascade,
  track_id uuid not null references public.tracks(id) on delete cascade,
  liked_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, track_id)
);

alter table public.liked_tracks enable row level security;

create policy "Users can view their own liked tracks"
  on public.liked_tracks for select
  using (auth.uid() = user_id);

create policy "Users can like or unlike tracks"
  on public.liked_tracks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.listening_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  track_id uuid not null references public.tracks(id) on delete cascade,
  played_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_history_user_played on public.listening_history (user_id, played_at desc);

alter table public.listening_history enable row level security;

create policy "Users can view their own listening history"
  on public.listening_history for select
  using (auth.uid() = user_id);

create policy "Users can insert their own listening history"
  on public.listening_history for insert
  with check (auth.uid() = user_id);
