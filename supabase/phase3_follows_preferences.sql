-- ============================================================================
-- Onda — Phase 3: Follow Artists & User Preferences
-- Run this script in your Supabase SQL Editor AFTER phase2_functions.sql
-- ============================================================================

-- ── 1. Artist Follows Table ────────────────────────────────────────────────
create table if not exists public.artist_follows (
  user_id uuid not null references public.profiles(id) on delete cascade,
  artist_id uuid not null references public.artists(id) on delete cascade,
  followed_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, artist_id)
);

create index if not exists idx_artist_follows_user on public.artist_follows (user_id);
create index if not exists idx_artist_follows_artist on public.artist_follows (artist_id);

alter table public.artist_follows enable row level security;

create policy "Users can view their own follows"
  on public.artist_follows for select
  using (auth.uid() = user_id);

create policy "Users can follow artists"
  on public.artist_follows for insert
  with check (auth.uid() = user_id);

create policy "Users can unfollow artists"
  on public.artist_follows for delete
  using (auth.uid() = user_id);

-- ── 2. User Preferences Columns ────────────────────────────────────────────
-- Add preference columns to profiles table
alter table public.profiles
  add column if not exists audio_quality_pref text not null default 'auto' check (audio_quality_pref in ('auto', 'hifi', 'lossless', 'spatial')),
  add column if not exists autoplay boolean not null default true,
  add column if not exists show_explicit boolean not null default true,
  add column if not exists notifications_enabled boolean not null default true,
  add column if not exists email_notifications boolean not null default true;

-- ── 3. Function to get followed artists with metadata ──────────────────────
create or replace function public.get_followed_artists(p_user_id uuid)
returns table (
  id uuid,
  name text,
  slug text,
  bio text,
  image_url text,
  verified boolean,
  monthly_listeners bigint,
  genres text[],
  followed_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  select
    a.id,
    a.name,
    a.slug,
    a.bio,
    a.image_url,
    a.verified,
    a.monthly_listeners,
    a.genres,
    af.followed_at
  from public.artists a
  inner join public.artist_follows af on af.artist_id = a.id
  where af.user_id = p_user_id
  order by af.followed_at desc;
end;
$$;

grant execute on function public.get_followed_artists(uuid) to authenticated;

-- ── 4. Function to get follower count per artist ───────────────────────────
create or replace function public.get_artist_follower_count(p_artist_id uuid)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  follower_count bigint;
begin
  select count(*) into follower_count
  from public.artist_follows
  where artist_id = p_artist_id;
  
  return coalesce(follower_count, 0);
end;
$$;

grant execute on function public.get_artist_follower_count(uuid) to anon, authenticated;

-- ── 5. Update monthly listeners when users follow ──────────────────────────
-- This trigger keeps artist.monthly_listeners in sync with follower count
create or replace function public.update_artist_monthly_listeners()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (TG_OP = 'INSERT') then
    update public.artists
    set monthly_listeners = monthly_listeners + 1
    where id = NEW.artist_id;
  elsif (TG_OP = 'DELETE') then
    update public.artists
    set monthly_listeners = greatest(0, monthly_listeners - 1)
    where id = OLD.artist_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_update_artist_monthly_listeners on public.artist_follows;
create trigger trg_update_artist_monthly_listeners
  after insert or delete on public.artist_follows
  for each row execute function public.update_artist_monthly_listeners();

