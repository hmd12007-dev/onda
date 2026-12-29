/**
 * Curated Catalog & Playlist Covers — Onda
 * All track cover art (600x600) and playable 30s AAC/M4A previews come directly
 * from the official Apple iTunes Search API.
 */

export const DEFAULT_PLAYLIST_COVERS = [
  {
    id: 'cover-aurora',
    label: 'Midnight Bollywood',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/54/48/a5/5448a5b2-599e-ef98-e98e-c766928cc21e/8909024127903.png/600x600bb.jpg',
  },
  {
    id: 'cover-atif',
    label: 'Romantic Classics',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/38/44/21/384421ca-69a0-83f2-0a34-88653d45db97/8901854001385.jpg/600x600bb.jpg',
  },
  {
    id: 'cover-sufi',
    label: 'Sufi Nights',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Music128/v4/da/cc/80/dacc8042-e493-4568-124e-38555270ac63/00602537882793.rgb.jpg/600x600bb.jpg',
  },
  {
    id: 'cover-punjabi',
    label: 'Punjabi Vibes',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/8a/89/e4/8a89e445-d2c6-f8ac-a828-27818b0c1afe/859749638209_cover.jpg/600x600bb.jpg',
  },
  {
    id: 'cover-indie',
    label: 'Indie Acoustic',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/cd/df/37/cddf37f9-9794-175e-d68f-272c8a3853b2/24UMGIM79558.rgb.jpg/600x600bb.jpg',
  },
  {
    id: 'cover-neon',
    label: 'Bollywood Drive',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/10/01/bb/1001bb92-f99f-824b-f71a-3c3f26343c8b/8909024128214.png/600x600bb.jpg',
  },
  {
    id: 'cover-velvet',
    label: 'Tere Liye Classics',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/88/92/1d/88921d57-d5b1-25f7-8897-3dbb3858e1d4/8901854003938.jpg/600x600bb.jpg',
  },
  {
    id: 'cover-obsidian',
    label: 'Saiyaara Nights',
    url: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/c6/6a/a3/c66aa366-4522-14b8-c629-7cfee5422fc0/Saiyaara_Album_Cover.jpg/600x600bb.jpg',
  },
];

const BROKEN_COVER_FRAGMENTS = ['photo-1614613535768-55872d95e584'];

export function sanitizeCoverUrl(url, seed = '', fallbackIndex = 0) {
  if (
    url &&
    typeof url === 'string' &&
    url.trim() &&
    !BROKEN_COVER_FRAGMENTS.some((frag) => url.includes(frag))
  ) {
    return url;
  }
  const key = String(seed || fallbackIndex);
  let hash = fallbackIndex;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return DEFAULT_PLAYLIST_COVERS[hash % DEFAULT_PLAYLIST_COVERS.length].url;
}

/**
 * Returns a playlist's custom cover URL, or a deterministic verified cover if empty/broken.
 */
export function getPlaylistCover(playlist, fallbackIndex = 0) {
  return sanitizeCoverUrl(
    playlist?.cover_url,
    playlist?.id || playlist?.title || String(fallbackIndex),
    fallbackIndex
  );
}

export const FALLBACK_ARTISTS = [
  {
    id: 'artist-arijit',
    name: 'Arijit Singh',
    slug: 'arijit-singh',
    bio: 'One of the most celebrated playback voices in modern Bollywood and soulful Indian pop.',
    image_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/54/48/a5/5448a5b2-599e-ef98-e98e-c766928cc21e/8909024127903.png/600x600bb.jpg',
    verified: true,
    monthly_listeners: 41200000,
    genres: ['Bollywood', 'Romantic'],
  },
  {
    id: 'artist-atif',
    name: 'Atif Aslam',
    slug: 'atif-aslam',
    bio: 'Iconic Pakistani vocalist famed for timeless romantic anthems and rock ballads.',
    image_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/38/44/21/384421ca-69a0-83f2-0a34-88653d45db97/8901854001385.jpg/600x600bb.jpg',
    verified: true,
    monthly_listeners: 18400000,
    genres: ['Bollywood', 'Pop'],
  },
  {
    id: 'artist-shreya',
    name: 'Shreya Ghoshal',
    slug: 'shreya-ghoshal',
    bio: 'Acclaimed Indian vocalist spanning classical melodies, film soundtracks, and global pop.',
    image_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/c6/6a/a3/c66aa366-4522-14b8-c629-7cfee5422fc0/Saiyaara_Album_Cover.jpg/600x600bb.jpg',
    verified: true,
    monthly_listeners: 26800000,
    genres: ['Bollywood', 'Pop'],
  },
  {
    id: 'artist-rahat',
    name: 'Rahat Fateh Ali Khan',
    slug: 'rahat-fateh-ali-khan',
    bio: 'Master of qawwali, Sufi soul, and deeply emotive South Asian ballads.',
    image_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music128/v4/da/cc/80/dacc8042-e493-4568-124e-38555270ac63/00602537882793.rgb.jpg/600x600bb.jpg',
    verified: true,
    monthly_listeners: 14600000,
    genres: ['Sufi', 'Indian Pop'],
  },
  {
    id: 'artist-ap',
    name: 'AP Dhillon',
    slug: 'ap-dhillon',
    bio: 'Global Punjabi-hip-hop hitmaker blending synth grooves with infectious melodies.',
    image_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/5a/ac/00/5aac005f-9403-70e4-bce0-cf452017476e/197189606472.jpg/600x600bb.jpg',
    verified: true,
    monthly_listeners: 15900000,
    genres: ['Punjabi', 'Pop'],
  },
  {
    id: 'artist-anuv',
    name: 'Anuv Jain',
    slug: 'anuv-jain',
    bio: 'Indie singer-songwriter known for intimate ukulele storytelling and viral acoustic ballads.',
    image_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/cd/df/37/cddf37f9-9794-175e-d68f-272c8a3853b2/24UMGIM79558.rgb.jpg/600x600bb.jpg',
    verified: true,
    monthly_listeners: 11200000,
    genres: ['Indie', 'Acoustic'],
  },
  {
    id: 'artist-diljit',
    name: 'Diljit Dosanjh',
    slug: 'diljit-dosanjh',
    bio: 'Superstar Punjabi vocalist and performer bringing bhangra-pop to stadiums worldwide.',
    image_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/8a/89/e4/8a89e445-d2c6-f8ac-a828-27818b0c1afe/859749638209_cover.jpg/600x600bb.jpg',
    verified: true,
    monthly_listeners: 21500000,
    genres: ['Punjabi', 'Indian Pop'],
  },
];

export const FALLBACK_ALBUMS = [
  {
    id: 'album-yaadon-ka-safar',
    artist_id: 'artist-arijit',
    artist_name: 'Arijit Singh',
    title: 'Yaadon Ka Safar',
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/54/48/a5/5448a5b2-599e-ef98-e98e-c766928cc21e/8909024127903.png/600x600bb.jpg',
    release_year: 2026,
    genre: 'Bollywood',
  },
  {
    id: 'album-race',
    artist_id: 'artist-atif',
    artist_name: 'Atif Aslam',
    title: 'Race (OST)',
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/38/44/21/384421ca-69a0-83f2-0a34-88653d45db97/8901854001385.jpg/600x600bb.jpg',
    release_year: 2008,
    genre: 'Bollywood',
  },
  {
    id: 'album-back-2-love',
    artist_id: 'artist-rahat',
    artist_name: 'Rahat Fateh Ali Khan',
    title: 'Back 2 Love',
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music128/v4/da/cc/80/dacc8042-e493-4568-124e-38555270ac63/00602537882793.rgb.jpg/600x600bb.jpg',
    release_year: 2014,
    genre: 'Indian Pop',
  },
  {
    id: 'album-moonchild-era',
    artist_id: 'artist-diljit',
    artist_name: 'Diljit Dosanjh',
    title: 'MoonChild Era',
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/8a/89/e4/8a89e445-d2c6-f8ac-a828-27818b0c1afe/859749638209_cover.jpg/600x600bb.jpg',
    release_year: 2021,
    genre: 'Indian Pop',
  },
  {
    id: 'album-bollywood-drive',
    artist_id: 'artist-arijit',
    artist_name: 'Arijit Singh & Pritam',
    title: 'Bollywood Dance Drive',
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/10/01/bb/1001bb92-f99f-824b-f71a-3c3f26343c8b/8909024128214.png/600x600bb.jpg',
    release_year: 2026,
    genre: 'Bollywood',
  },
];

const CURATED_TRACKS = [
  {
    id: 'itunes-6842824011',
    album_id: 'album-yaadon-ka-safar',
    album_title: 'Yaadon Ka Safar',
    artist_id: 'artist-arijit',
    artist_name: 'Arijit Singh, Mithoon & Shashaa Tirupati',
    title: 'Phir Bhi Tumko Chaahunga',
    duration_seconds: 352,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/54/48/a5/5448a5b2-599e-ef98-e98e-c766928cc21e/8909024127903.png/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/b2/59/bf/b259bf14-f8db-c29b-c860-db032d2a04c8/mzaf_8880746471776325555.plus.aac.p.m4a',
    genre: 'Bollywood',
    play_count: 14820000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-18T10:00:00Z',
  },
  {
    id: 'itunes-6844639751',
    album_id: 'album-bollywood-drive',
    album_title: 'Bollywood Dance Drive',
    artist_id: 'artist-arijit',
    artist_name: 'Pritam, Arijit Singh & Neeti Mohan',
    title: 'First Class',
    duration_seconds: 277,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/10/01/bb/1001bb92-f99f-824b-f71a-3c3f26343c8b/8909024128214.png/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/9b/38/a6/9b38a670-1542-6133-5b8a-20fbd7fe8176/mzaf_5551991580841544172.plus.aac.p.m4a',
    genre: 'Bollywood',
    play_count: 12150000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-17T10:00:00Z',
  },
  {
    id: 'itunes-6844639559',
    album_id: 'album-bollywood-drive',
    album_title: 'Bollywood Dance Drive',
    artist_id: 'artist-arijit',
    artist_name: 'Vishal Mishra, Arijit Singh & Nikhita Gandhi',
    title: 'Mast Malang Jhoom',
    duration_seconds: 201,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/10/01/bb/1001bb92-f99f-824b-f71a-3c3f26343c8b/8909024128214.png/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/40/5e/8a/405e8a60-db23-b602-c803-71847de1692c/mzaf_1091846267830966263.plus.aac.p.m4a',
    genre: 'Bollywood',
    play_count: 9320000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-16T10:00:00Z',
  },
  {
    id: 'itunes-1537031094',
    album_id: 'album-race',
    album_title: 'Race (OST)',
    artist_id: 'artist-atif',
    artist_name: 'Atif Aslam & Pritam',
    title: 'Pehli Nazar Mein',
    duration_seconds: 313,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/38/44/21/384421ca-69a0-83f2-0a34-88653d45db97/8901854001385.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/0d/db/cf/0ddbcf31-22d7-088e-c71f-1dd88a3dd8a2/mzaf_16563349538675654632.plus.aac.p.m4a',
    genre: 'Bollywood',
    play_count: 16400000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-15T10:00:00Z',
  },
  {
    id: 'itunes-1537035416',
    album_id: 'album-race',
    album_title: 'Prince (OST)',
    artist_id: 'artist-atif',
    artist_name: 'Atif Aslam & Shreya Ghoshal',
    title: 'Tere Liye',
    duration_seconds: 280,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/88/92/1d/88921d57-d5b1-25f7-8897-3dbb3858e1d4/8901854003938.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/db/b4/a1/dbb4a1a6-d51b-2816-a2cc-7015f92fd2c4/mzaf_747489561941178244.plus.aac.p.m4a',
    genre: 'Bollywood',
    play_count: 13900000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-14T10:00:00Z',
  },
  {
    id: 'itunes-1888495036',
    album_id: 'album-race',
    album_title: 'Zeher (OST)',
    artist_id: 'artist-atif',
    artist_name: 'Atif Aslam & Mithoon',
    title: 'Woh Lamhe Woh Baatein',
    duration_seconds: 320,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/9d/4e/5a/9d4e5a11-1eb8-ae96-eb4b-cf01c89f583c/0602465590869.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c5/ca/a3/c5caa321-497e-84f9-6c69-1ac257f518df/mzaf_7054101797817312922.plus.aac.p.m4a',
    genre: 'Bollywood',
    play_count: 11850000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-13T10:00:00Z',
  },
  {
    id: 'itunes-1888494912',
    album_id: 'album-race',
    album_title: 'Kalyug (OST)',
    artist_id: 'artist-atif',
    artist_name: 'Jal, Mithoon & Atif Aslam',
    title: 'Aadat',
    duration_seconds: 334,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/27/41/48/27414810-2929-aa34-e145-000948a5c8b7/0602465586596.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/f1/f8/67/f1f86771-97d0-91a3-f619-659586af410c/mzaf_8775280278482094900.plus.aac.p.m4a',
    genre: 'Bollywood',
    play_count: 10900000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-12T10:00:00Z',
  },
  {
    id: 'itunes-1443855006',
    album_id: 'album-back-2-love',
    album_title: 'Back 2 Love',
    artist_id: 'artist-rahat',
    artist_name: 'Rahat Fateh Ali Khan',
    title: 'Zaroori Tha',
    duration_seconds: 342,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music128/v4/da/cc/80/dacc8042-e493-4568-124e-38555270ac63/00602537882793.rgb.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/25/2a/8e/252a8ea4-dc67-484e-6ac8-82dfec35e20b/mzaf_11557386641413694141.plus.aac.p.m4a',
    genre: 'Indian Pop',
    play_count: 15200000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-11T10:00:00Z',
  },
  {
    id: 'itunes-1538987720',
    album_id: 'album-back-2-love',
    album_title: 'Sanson Ki Mala - Single',
    artist_id: 'artist-rahat',
    artist_name: 'Rahat Fateh Ali Khan',
    title: 'Sanson Ki Mala',
    duration_seconds: 286,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/fd/a0/66/fda06601-486d-1f2a-997f-5b4674e31c66/1394.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/bd/0e/a3/bd0ea3c1-5793-d873-6146-e6a4c61e5285/mzaf_15820062363652364938.plus.aac.p.m4a',
    genre: 'Sufi',
    play_count: 8740000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-10T10:00:00Z',
  },
  {
    id: 'itunes-1842069638',
    album_id: 'album-back-2-love',
    album_title: 'Love Aaj Kal (OST)',
    artist_id: 'artist-rahat',
    artist_name: 'Pritam & Rahat Fateh Ali Khan',
    title: 'Ajj Din Chadheya',
    duration_seconds: 315,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/6c/c9/98/6cc9988b-b6ce-51e5-9396-fd11d65ad8a7/196871083010.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/26/c2/1e/26c21e3e-c669-e731-4d8d-04c6d1f3d61a/mzaf_8669286577101140009.plus.aac.p.m4a',
    genre: 'Bollywood',
    play_count: 7920000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-09T10:00:00Z',
  },
  {
    id: 'itunes-1824400214',
    album_id: 'album-yaadon-ka-safar',
    album_title: 'Saiyaara (OST)',
    artist_id: 'artist-shreya',
    artist_name: 'Shreya Ghoshal & Tanishk Bagchi',
    title: 'Saiyaara Reprise - Female',
    duration_seconds: 183,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/c6/6a/a3/c66aa366-4522-14b8-c629-7cfee5422fc0/Saiyaara_Album_Cover.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/61/96/ac/6196ace1-d0fe-089f-f4ff-e322160010e1/mzaf_17718692881128881262.plus.aac.p.m4a',
    genre: 'Bollywood',
    play_count: 9680000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-08T10:00:00Z',
  },
  {
    id: 'itunes-1826597856',
    album_id: 'album-moonchild-era',
    album_title: 'Thodi Si Daaru - Single',
    artist_id: 'artist-shreya',
    artist_name: 'AP Dhillon & Shreya Ghoshal',
    title: 'Thodi Si Daaru',
    duration_seconds: 180,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/78/99/aa/7899aaf6-391d-715b-3b50-5e0f3d2b4fb3/25UMGIM91523.rgb.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/87/d8/cf/87d8cf61-85c6-daba-e756-a26d3f94bc52/mzaf_6968223182607551222.plus.aac.p.m4a',
    genre: 'Pop',
    play_count: 11400000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-07T10:00:00Z',
  },
  {
    id: 'itunes-1700880858',
    album_id: 'album-moonchild-era',
    album_title: 'With You - Single',
    artist_id: 'artist-ap',
    artist_name: 'AP Dhillon',
    title: 'With You',
    duration_seconds: 155,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/5a/ac/00/5aac005f-9403-70e4-bce0-cf452017476e/197189606472.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/ff/82/5a/ff825a62-0478-4166-34a7-fe1b4aa1aad9/mzaf_13829495794614683801.plus.aac.p.m4a',
    genre: 'Punjabi',
    play_count: 13200000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-06T10:00:00Z',
  },
  {
    id: 'itunes-1758669726',
    album_id: 'album-yaadon-ka-safar',
    album_title: 'Jo Tum Mere Ho - Single',
    artist_id: 'artist-anuv',
    artist_name: 'Anuv Jain',
    title: 'Jo Tum Mere Ho',
    duration_seconds: 252,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/cd/df/37/cddf37f9-9794-175e-d68f-272c8a3853b2/24UMGIM79558.rgb.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b8/f0/ec/b8f0ecd5-79e2-dc95-f4ab-b4fdda3ab02d/mzaf_9450036655132036167.plus.aac.p.m4a',
    genre: 'Indie',
    play_count: 14100000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-05T10:00:00Z',
  },
  {
    id: 'itunes-1717140552',
    album_id: 'album-yaadon-ka-safar',
    album_title: 'Husn - Single',
    artist_id: 'artist-anuv',
    artist_name: 'Anuv Jain',
    title: 'Husn',
    duration_seconds: 218,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/b6/3d/12/b63d1218-7bc1-f4f2-5fdd-5d1909abda1c/23UM1IM56437.rgb.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/31/5d/58/315d5836-7db4-90fa-96c7-36fa4f3ceb96/mzaf_761014035866726482.plus.aac.p.m4a',
    genre: 'Indie',
    play_count: 12700000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-04T10:00:00Z',
  },
  {
    id: 'itunes-1581006912',
    album_id: 'album-moonchild-era',
    album_title: 'MoonChild Era',
    artist_id: 'artist-diljit',
    artist_name: 'Diljit Dosanjh',
    title: 'Lover',
    duration_seconds: 190,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/8a/89/e4/8a89e445-d2c6-f8ac-a828-27818b0c1afe/859749638209_cover.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/38/d5/7a/38d57a99-39fc-e901-7c45-fa6260ec83c1/mzaf_8083696285926392389.plus.aac.p.m4a',
    genre: 'Punjabi',
    play_count: 11900000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-03T10:00:00Z',
  },
  {
    id: 'itunes-1523521149',
    album_id: 'album-moonchild-era',
    album_title: 'G.O.A.T.',
    artist_id: 'artist-diljit',
    artist_name: 'Diljit Dosanjh',
    title: 'G.O.A.T.',
    duration_seconds: 224,
    cover_url:
      'https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/d2/89/ac/d289ac98-749e-3822-6b6e-b06aa4815715/859740651597_cover.jpg/600x600bb.jpg',
    audio_url:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/ba/5c/57/ba5c5769-536b-1884-dfbf-5930cab13332/mzaf_7745269360294572986.plus.aac.p.m4a',
    genre: 'Indian Pop',
    play_count: 10300000,
    audio_quality: 'iTunes Preview',
    created_at: '2026-12-02T10:00:00Z',
  },
];

export function resolveFallbackTracks() {
  return CURATED_TRACKS.map((track) => ({ ...track }));
}
