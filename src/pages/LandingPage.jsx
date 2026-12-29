import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  AudioWaveform,
  Disc3,
  Headphones,
  Layers,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GlassCard, TiltCard } from '@/components/ui/Card';
import { useAuth } from '@/context/AuthContext';
import { FEATURED_MIXES } from '@/data/mockCatalog';
import { fadeInUp, staggerContainer, staggerItem } from '@/utils/motion';

const FEATURES = [
  {
    icon: AudioWaveform,
    title: '24-Bit Studio Fidelity',
    description:
      'Engineered from the ground up for crisp lossless playback, warm dynamics, and effortless listening.',
    accent: 'text-brand-mint',
  },
  {
    icon: Layers,
    title: 'Obsidian Warm Canvas',
    description:
      'Deep obsidian surfaces, solar coral-to-orchid accents, and fluid depth that let cover art shine.',
    accent: 'text-brand-cyan',
  },
  {
    icon: ShieldCheck,
    title: 'Cloud-Synced Identity',
    description:
      'Instant authentication, row-level security, and Cloudinary-accelerated profiles powered by Supabase.',
    accent: 'text-brand-violet',
  },
  {
    icon: Zap,
    title: 'Responsive Mobile-First UX',
    description:
      'Buttery 60fps gestures, adaptive bottom dock & drawer navigation, and zero layout clutter on any screen.',
    accent: 'text-brand-emerald',
  },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [heroPlaying, setHeroPlaying] = useState(true);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-surface-void text-ink-primary">
      {/* Ambient Background Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-aurora-subtle"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 h-[420px] w-[720px] max-w-[95vw] -translate-x-1/2 rounded-full bg-brand-emerald/15 blur-[120px]"
      />

      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-surface-void/80 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0">
            <Logo size="sm" animated />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-secondary">
            <a href="#features" className="transition-colors hover:text-ink-primary">
              Experience
            </a>
            <a href="#curated" className="transition-colors hover:text-ink-primary">
              Curated Mixes
            </a>
            <a href="#architecture" className="transition-colors hover:text-ink-primary">
              Foundation
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {isAuthenticated ? (
              <Link to="/app/home">
                <Button size="sm" className="sm:h-10 sm:px-4 sm:text-sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Open App
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="sm:h-10 sm:px-4 sm:text-sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm" className="sm:h-10 sm:px-4 sm:text-sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    <span className="xs:hidden">Join</span>
                    <span className="hidden xs:inline">Get Started</span>
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="lg:col-span-7 space-y-6"
            >
              <motion.div variants={staggerItem}>
                <Badge variant="emerald" className="px-3.5 py-1.5 text-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                  Introducing Onda • Feel Every Wave
                </Badge>
              </motion.div>

              <motion.h1
                variants={staggerItem}
                className="font-display text-3xl font-extrabold tracking-tight text-ink-primary xs:text-4xl sm:text-5xl lg:text-[62px] lg:leading-[1.06]"
              >
                Every rhythm,{' '}
                <span className="aurora-text">warmly tuned</span> in obsidian
                fidelity.
              </motion.h1>

              <motion.p
                variants={staggerItem}
                className="max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-lg"
              >
                Onda pairs studio-grade sound discovery with a fluid, responsive
                dark canvas. Shape your sonic identity and move effortlessly across
                mobile and desktop.
              </motion.p>

              <motion.div
                variants={staggerItem}
                className="flex flex-col gap-3 pt-1 xs:flex-row xs:flex-wrap xs:items-center"
              >
                <Link to={isAuthenticated ? '/app/home' : '/signup'} className="w-full xs:w-auto">
                  <Button size="lg" className="w-full xs:w-auto" rightIcon={<ArrowRight className="h-4 w-4" />}>
                    {isAuthenticated ? 'Enter Onda App' : 'Create Free Account'}
                  </Button>
                </Link>
                <Link to="/login" className="w-full xs:w-auto">
                  <Button
                    variant="glass"
                    size="lg"
                    className="w-full xs:w-auto"
                    leftIcon={<Headphones className="h-4 w-4" />}
                  >
                    Sign In
                  </Button>
                </Link>
              </motion.div>

              <motion.div
                variants={staggerItem}
                className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-ink-muted"
              >
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-brand-cyan" />
                  24-bit Lossless Ready
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-brand-emerald" />
                  60fps Fluid Interface
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-brand-violet" />
                  Mobile-First Responsive
                </span>
              </motion.div>
            </motion.div>

            {/* Interactive 3D Hero Showcase Card */}
            <motion.div
              variants={fadeInUp}
              initial="initial"
              animate="animate"
              className="lg:col-span-5"
            >
              <TiltCard intensity={7} className="p-5 sm:p-7">
                <div className="space-y-5 sm:space-y-6">
                  <div className="flex items-center justify-between">
                    <Badge variant="violet">Live Studio Preview</Badge>
                    <span className="font-mono text-xs text-ink-muted">96 kHz / 24-bit</span>
                  </div>

                  {/* Artwork Visual */}
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-500/35 via-amber-500/20 to-purple-600/35 p-5 sm:p-6 ring-1 ring-white/15">
                    <div className="flex items-center justify-between">
                      <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl bg-surface-void/65 ring-1 ring-white/15">
                        <Disc3
                          className={`h-8 w-8 sm:h-9 sm:w-9 text-brand-mint ${
                            heroPlaying ? 'animate-spin' : ''
                          }`}
                          style={{ animationDuration: '9s' }}
                        />
                      </div>
                      <div className="flex items-end gap-1.5 h-11 sm:h-12">
                        {[38, 74, 52, 92, 66, 84, 44].map((height, idx) => (
                          <motion.span
                            key={idx}
                            animate={
                              heroPlaying
                                ? {
                                    scaleY: [1, 0.55, 1.05, 0.72, 1],
                                  }
                                : { scaleY: 0.45 }
                            }
                            transition={{
                              duration: 1.4,
                              repeat: heroPlaying ? Infinity : 0,
                              delay: idx * 0.12,
                              ease: 'easeInOut',
                            }}
                            style={{ height: `${height}%`, transformOrigin: 'bottom' }}
                            className="w-1.5 rounded-full bg-aurora-gradient"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="mt-7 sm:mt-8">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-mint">
                        Featured Atmosphere
                      </p>
                      <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-white">
                        Solar Drift
                      </h3>
                      <p className="text-xs sm:text-sm text-ink-secondary">
                        Kaelen Vey • Nocturne Telemetry
                      </p>
                    </div>
                  </div>

                  {/* Interactive Mock Scrubber */}
                  <div className="space-y-2.5">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-3/5 rounded-full bg-aurora-gradient" />
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono text-ink-muted">
                      <span>02:14</span>
                      <button
                        type="button"
                        onClick={() => setHeroPlaying((p) => !p)}
                        aria-label={heroPlaying ? 'Pause preview' : 'Play preview'}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-surface-void shadow-lg transition-transform active:scale-95 hover:scale-105"
                      >
                        {heroPlaying ? (
                          <Pause className="h-4 w-4 fill-current" />
                        ) : (
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        )}
                      </button>
                      <span>03:48</span>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          </div>
        </section>

        {/* Features Bento Grid */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 sm:mb-10 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-mint">
              Built for Listeners
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-4xl">
              Crafted with precision from the first pixel.
            </h2>
          </div>

          <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <GlassCard key={feature.title} hoverable className="flex flex-col justify-between p-5 sm:p-6">
                  <div>
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.06] ring-1 ring-white/10">
                      <Icon className={`h-5 w-5 ${feature.accent}`} />
                    </div>
                    <h3 className="font-display text-lg font-bold text-ink-primary">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {feature.description}
                    </p>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </section>

        {/* Curated 3D Mixes Preview */}
        <section id="curated" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 sm:mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-cyan">
                Editorial Showcase
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-4xl">
                Curated atmospheres for every hour.
              </h2>
            </div>
            <Link to={isAuthenticated ? '/app/explore' : '/signup'}>
              <Button variant="secondary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Explore All Moods
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {FEATURED_MIXES.map((mix) => (
              <TiltCard key={mix.id} className="p-4">
                <div
                  className={`relative aspect-square w-full overflow-hidden rounded-xl p-3.5 ring-1 ring-white/10`}
                  style={{ backgroundColor: 'transparent' }}
                >
                  <div
                    className="absolute inset-0 h-full w-full"
                    style={{ background: `linear-gradient(to bottom right, ${mix.accent}45, ${mix.accent}25, #242424)` }}
                  />
                  {mix.cover_url ? (
                    <img
                      src={mix.cover_url}
                      alt={mix.title}
                      className="absolute inset-0 h-full w-full object-cover opacity-90"
                    />
                  ) : null}
                  <Badge variant="outline" className="bg-black/45">
                    {mix.badge}
                  </Badge>
                  <div className="absolute bottom-3.5 right-3.5 flex h-10 w-10 items-center justify-center rounded-full bg-brand-emerald text-white shadow-glow-emerald">
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  </div>
                </div>
                <div className="mt-3.5">
                  <h3 className="font-display text-base font-bold text-ink-primary">
                    {mix.title}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-ink-secondary">
                    {mix.subtitle}
                  </p>
                </div>
              </TiltCard>
            ))}
          </div>
        </section>

        {/* Foundation Callout */}
        <section id="architecture" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <GlassCard className="aurora-border-glow overflow-hidden p-6 sm:p-10 lg:p-12">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <Badge variant="cyan">Phase 1 Foundation Live</Badge>
                <h2 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-4xl">
                  Ready for your sound identity.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  Create your Onda account today, customize your Cloudinary-backed
                  profile, and step inside our responsive dark workspace.
                </p>
              </div>
              <Link to={isAuthenticated ? '/app/home' : '/signup'}>
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  {isAuthenticated ? 'Go to Dashboard' : 'Join Onda'}
                </Button>
              </Link>
            </div>
          </GlassCard>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] py-8 sm:py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <Logo size="sm" />
          <p className="text-xs text-ink-muted text-center">
            © {new Date().getFullYear()} Onda Audio Platform. Phase 1 Foundation.
          </p>
        </div>
      </footer>
    </div>
  );
}
