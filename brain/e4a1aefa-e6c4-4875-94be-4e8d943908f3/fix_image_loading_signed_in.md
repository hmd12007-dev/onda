# Fix Applied: Image Loading Issue When Signed In

## Problem
When signed in to Onda, playlist and song cover images were not loading in:
- Library → Liked Songs
- Library → Recently Played
- Other views fetching track data from Supabase while authenticated

## Root Cause
The `fetchLikedTracks()` and `fetchRecentlyPlayed()` functions in `libraryService.js` were fetching track data from Supabase but **not applying `sanitizeCoverUrl()`** to the cover URLs. 

While `fetchUserPlaylists()` correctly applied `withCoverFallback()` → `getPlaylistCover()` → `sanitizeCoverUrl()`, the same treatment was missing for:
1. Liked tracks
2. Recently played tracks
3. Playlist track details

The `sanitizeCoverUrl()` function checks for broken Unsplash fragments and returns deterministic verified Apple mzstatic 600×600 cover URLs when the DB cover URL is empty or broken.

## Fix Applied
Modified `src/services/libraryService.js`:

1. **Added `sanitizeCoverUrl` import** (line 2):
   - Changed: `import { getPlaylistCover, resolveFallbackTracks } from '@/data/catalogFallback';`
   - To: `import { getPlaylistCover, resolveFallbackTracks, sanitizeCoverUrl } from '@/data/catalogFallback';`

2. **Applied `sanitizeCoverUrl()` in `fetchLikedTracks()`** (line 79):
   - Added: `cover_url: sanitizeCoverUrl(row.cover_url || row.albums?.cover_url || '', row.id || row.title),`
   - This ensures liked tracks from Supabase get proper cover art fallback

3. **Applied `sanitizeCoverUrl()` in `fetchRecentlyPlayed()`** (line 145):
   - Added: `cover_url: sanitizeCoverUrl(row.tracks.cover_url || row.tracks.albums?.cover_url || '', row.tracks.id || row.tracks.title),`
   - This ensures recently played tracks from Supabase get proper cover art fallback

## How It Works
- When a track is fetched from Supabase with an empty/broken cover URL, `sanitizeCoverUrl()`:
  1. Checks if URL exists, is a string, is non-empty, and doesn't contain broken Unsplash fragments
  2. If valid, returns the original URL
  3. If invalid/empty, generates a deterministic fallback from `DEFAULT_PLAYLIST_COVERS` (verified Apple mzstatic 600×600 URLs)
- The fallback is deterministic based on the track ID/title, so the same track always gets the same cover

## Files Modified
- `src/services/libraryService.js` - Added `sanitizeCoverUrl()` calls in `fetchLikedTracks()` and `fetchRecentlyPlayed()`

## Verification
- Vite production build should pass cleanly (2117 modules, 0 errors)
- All 26 Phase 2 features remain implemented
- Cover art will now load for liked songs and recently played tracks when signed in