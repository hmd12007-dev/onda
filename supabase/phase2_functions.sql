-- ============================================================================
-- Onda — Phase 2 Database Functions, Policies & Seed Data
-- Run this script in your Supabase SQL Editor AFTER phase 1 schema.sql.
-- ============================================================================

-- 1. Safe RPC to increment track play counts without opening UPDATE RLS on tracks
create or replace function public.increment_track_play_count(track_uuid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.tracks
  set play_count = play_count + 1
  where id = track_uuid;
end;
$$;

grant execute on function public.increment_track_play_count(uuid) to anon, authenticated;

-- 2. Allow authenticated users to insert tracks uploaded via Cloudinary
drop policy if exists "Authenticated users can upload tracks" on public.tracks;
create policy "Authenticated users can upload tracks"
  on public.tracks for insert
  to authenticated
  with check (true);

-- 3. Add optional metadata columns on albums & tracks for richer Phase 2 views
alter table public.tracks
  add column if not exists cloudinary_public_id text default '',
  add column if not exists audio_quality text default 'Hi-Fi 24-bit';

alter table public.artists
  add column if not exists monthly_listeners bigint not null default 0,
  add column if not exists genres text[] not null default '{}';

-- 4. Seed Sample Artists, Albums & Tracks (idempotent)
insert into public.artists (id, name, slug, bio, image_url, verified, monthly_listeners, genres)
values
  ('11111111-1111-1111-1111-111111111101', 'Kaelen Vey', 'kaelen-vey', 'Electronic producer blending warm analog synths with nocturnal ambient textures.', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80', true, 1280400, array['Electronic', 'Ambient']),
  ('11111111-1111-1111-1111-111111111102', 'Nora Solis', 'nora-solis', 'Vocalist and synth architect crafting lush downtempo & nu-disco soundscapes.', 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=600&q=80', true, 945200, array['Synthwave', 'Pop']),
  ('11111111-1111-1111-1111-111111111103', 'Soren Halcyon', 'soren-halcyon', 'Minimal piano and modular synthesizer composer focused on deep-focus acoustics.', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80', true, 672000, array['Classical', 'Lo-Fi'])
on conflict (id) do nothing;

insert into public.albums (id, artist_id, title, cover_url, release_year, genre)
values
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101', 'Nocturne Telemetry', 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/10/01/bb/1001bb92-f99f-824b-f71a-3c3f26343c8b/8909024128214.png/600x600bb.jpg', 2026, 'Electronic'),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111102', 'Subzero Bloom', 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80', 2026, 'Synthwave'),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111103', 'Onda Archive', 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?auto=format&fit=crop&w=600&q=80', 2025, 'Ambient')
on conflict (id) do nothing;
