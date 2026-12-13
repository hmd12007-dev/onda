# Onda — Feel Every Wave 🎵

A modern, high-fidelity music streaming platform with **dark-mode aesthetics**, **lossless audio**, and **social features**. Built with React, Tailwind CSS, Supabase, and deployed on Vercel.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/onda-music)

## ✨ Features

### Core Features
- 🎵 **High-Fidelity Streaming** - Lossless FLAC 24-bit audio support
- 🎨 **Beautiful Dark UI** - Warm obsidian aesthetics with aurora gradients
- 🔐 **Secure Authentication** - Powered by Supabase Auth with RLS
- 📱 **Fully Responsive** - Optimized for mobile, tablet, and desktop
- ⚡ **Performance Optimized** - Lazy loading, code splitting, image optimization
- ♿ **Accessible** - WCAG 2.1 AA compliant with ARIA labels and keyboard navigation

### User Features
- 👤 **Profile Management** - Customize display name, username, bio, and avatar
- ☁️ **Cloudinary Integration** - Upload avatars and track covers
- ❤️ **Like & Save Tracks** - Build your personal music library
- 📋 **Custom Playlists** - Create and manage unlimited playlists
- 👥 **Follow Artists** - Get updates from your favorite musicians
- 📊 **Analytics Dashboard** - Track your listening habits and top genres
- 🎚️ **Audio Preferences** - Choose quality: Auto, Hi-Fi, Lossless, or Spatial 3D

### Developer Features
- 🛡️ **Security First** - XSS prevention, CSRF protection, input sanitization
- 📈 **Error Tracking** - Client-side error logging and monitoring
- 🔍 **SEO Optimized** - Meta tags, Open Graph, structured data, sitemap
- 🧪 **Type-Safe** - Comprehensive validation utilities
- 🎯 **Performance Monitoring** - Web Vitals tracking

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account (free tier works)
- Cloudinary account (optional, for uploads)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/onda-music.git
   cd onda-music
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Fill in your `.env` file:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
   VITE_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
   VITE_APP_URL=http://localhost:5173
   ```

4. **Set up Supabase database**:
   
   Run these SQL scripts in order in your Supabase SQL Editor:
   
   ```bash
   # 1. Core schema (users, tracks, playlists)
   supabase/schema.sql
   
   # 2. Functions and seed data
   supabase/phase2_functions.sql
   
   # 3. Follows and preferences
   supabase/phase3_follows_preferences.sql
   ```

5. **Start development server**:
   ```bash
   npm run dev
   ```

6. **Open in browser**:
   ```
   http://localhost:5173
   ```

## 📁 Project Structure

```
onda-music/
├── public/
│   ├── favicon.svg
│   ├── logo.svg
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── components/
│   │   ├── brand/          # Logo components
│   │   ├── common/         # ErrorBoundary, LoadingScreen
│   │   ├── layout/         # AppShell, Navbar, Sidebar
│   │   ├── music/          # MediaCard, TrackRow, Modals
│   │   ├── player/         # MiniPlayer, FullScreenPlayer
│   │   └── ui/             # Button, Card, Input, Modal, etc.
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   ├── LibraryContext.jsx
│   │   ├── PlayerContext.jsx
│   │   └── UIContext.jsx
│   ├── hooks/
│   │   ├── useAudioPlayer.js
│   │   ├── useDebounce.js
│   │   ├── usePageMeta.js
│   │   └── usePerformance.js
│   ├── lib/
│   │   ├── cloudinary.js    # Upload utilities
│   │   └── supabase.js      # Supabase client
│   ├── pages/
│   │   ├── auth/            # Login, Signup, Callback
│   │   ├── HomePage.jsx
│   │   ├── ExplorePage.jsx
│   │   ├── SearchPage.jsx
│   │   ├── LibraryPage.jsx
│   │   ├── ProfilePage.jsx
│   │   ├── AnalyticsPage.jsx
│   │   ├── ArtistPage.jsx
│   │   ├── AlbumPage.jsx
│   │   └── PlaylistPage.jsx
│   ├── services/
│   │   ├── libraryService.js
│   │   ├── musicService.js
│   │   └── socialService.js
│   ├── styles/
│   │   ├── design-tokens.css
│   │   └── index.css
│   ├── utils/
│   │   ├── accessibility.js
│   │   ├── cn.js
│   │   ├── errors.js
│   │   ├── errorTracking.js
│   │   ├── formatTime.js
│   │   ├── imageOptimization.js
│   │   ├── logger.js
│   │   ├── performance.js
│   │   ├── security.js
│   │   ├── seo.js
│   │   └── validation.js
│   ├── App.jsx
│   └── main.jsx
├── supabase/
│   ├── schema.sql
│   ├── phase2_functions.sql
│   └── phase3_follows_preferences.sql
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
└── vite.config.js
```

## 🗄️ Database Schema

### Core Tables
- **profiles** - User profiles with preferences
- **artists** - Music artists and bands
- **albums** - Album metadata
- **tracks** - Individual songs
- **playlists** - User-created playlists
- **playlist_tracks** - Playlist song associations
- **liked_tracks** - User favorites
- **listening_history** - Playback history
- **artist_follows** - Artist following system

## 🎨 Tech Stack

- **Frontend**: React 19, Vite 6
- **Styling**: Tailwind CSS 3, Framer Motion
- **Backend**: Supabase (PostgreSQL + Auth)
- **Storage**: Cloudinary (media uploads)
- **Deployment**: Vercel
- **Icons**: Lucide React

## 🔒 Security Features

- ✅ XSS Prevention & Input Sanitization
- ✅ CSRF Protection
- ✅ Content Security Policy (CSP)
- ✅ Row Level Security (RLS) in Supabase
- ✅ Secure Headers (X-Frame-Options, X-Content-Type-Options)
- ✅ Rate Limiting (client-side)
- ✅ Password Strength Validation

## ⚡ Performance

- **Lazy Loading**: Route-based code splitting
- **Image Optimization**: Responsive srcset, WebP support
- **Asset Caching**: Immutable assets cached for 1 year
- **Bundle Size**: Optimized vendor chunking
- **Web Vitals**: LCP, FID, CLS monitoring

## ♿ Accessibility

- **WCAG 2.1 AA** compliant
- **Keyboard Navigation**: Full keyboard support
- **Screen Readers**: ARIA labels and live regions
- **Focus Management**: Proper focus trapping in modals
- **Skip Links**: Skip to main content
- **Color Contrast**: Passes WCAG contrast requirements

## 📱 Pages

| Page | Route | Description |
|------|-------|-------------|
| Landing | `/` | Marketing homepage |
| Login | `/login` | Sign in |
| Signup | `/signup` | Create account |
| Home | `/app/home` | Personalized dashboard |
| Explore | `/app/explore` | Discover new music |
| Search | `/app/search` | Search tracks, artists, albums |
| Library | `/app/library` | Your playlists and liked songs |
| Profile | `/app/profile` | Edit profile and preferences |
| Analytics | `/app/analytics` | Listening statistics |
| Artist | `/app/artist/:id` | Artist profile |
| Album | `/app/album/:id` | Album details |
| Playlist | `/app/playlist/:id` | Playlist view |
| Song | `/app/song/:id` | Track details |

## 🚀 Deployment

### Deploy to Vercel

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin your-repo-url
   git push -u origin main
   ```

2. **Deploy**:
   - Go to [vercel.com](https://vercel.com)
   - Import your repository
   - Add environment variables from `.env`
   - Deploy!

3. **Configure Supabase**:
   - Add your Vercel URL to Supabase Auth Redirect URLs
   - Update VITE_APP_URL in Vercel environment variables

### Environment Variables

Add these in Vercel Dashboard → Settings → Environment Variables:

```
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
VITE_CLOUDINARY_CLOUD_NAME
VITE_CLOUDINARY_UPLOAD_PRESET
VITE_APP_URL
```

## 🛠️ Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🙏 Acknowledgments

- Design inspired by Spotify and Apple Music
- Icons by [Lucide](https://lucide.dev)
- Fonts: Inter & Plus Jakarta Sans from Google Fonts

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For questions or issues, please open an issue on GitHub.

---

**Built with ❤️ by [Your Name]**
