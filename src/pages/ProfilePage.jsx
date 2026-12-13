import { useEffect, useRef, useState } from 'react';
import { Camera, Check, Settings, Shield, Sliders, Sparkles, UploadCloud } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { GlassCard } from '@/components/ui/Card';
import { Input, Textarea } from '@/components/ui/Input';
import { ProfileSkeleton } from '@/components/ui/Skeleton';
import { AccountSettingsModal } from '@/components/common/AccountSettingsModal';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { MUSIC_GENRES } from '@/data/mockCatalog';
import { isCloudinaryConfigured, uploadImageToCloudinary } from '@/lib/cloudinary';
import { validateDisplayName, validateUsername, validateBio } from '@/utils/validation';
import { cn } from '@/utils/cn';
import { usePageMeta } from '@/hooks/usePageMeta';

const AUDIO_QUALITY_OPTIONS = [
  { value: 'auto', label: 'Auto', description: 'Adapts to your connection speed' },
  { value: 'hifi', label: 'Hi-Fi', description: '320 kbps AAC — best for wireless' },
  { value: 'lossless', label: 'Lossless', description: 'FLAC 24-bit — wired / Wi-Fi only' },
  { value: 'spatial', label: 'Spatial 3D', description: 'Dolby Atmos-style immersive audio' },
];

const TABS = [
  { id: 'profile', label: 'Profile', icon: Sparkles },
  { id: 'preferences', label: 'Preferences', icon: Sliders },
  { id: 'account', label: 'Account', icon: Settings },
];

export function ProfilePage() {
  const { user, profile, isProfileLoading, updateProfile } = useAuth();
  const { toast } = useUI();
  const fileInputRef = useRef(null);

  usePageMeta({ title: 'Profile', description: 'Manage your Onda listener identity, sonic preferences, and account settings.', noIndex: true });

  const [activeTab, setActiveTab] = useState('profile');
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  // Profile fields
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [favoriteGenres, setFavoriteGenres] = useState([]);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  // Preferences
  const [audioQuality, setAudioQuality] = useState('auto');
  const [autoplay, setAutoplay] = useState(true);
  const [showExplicit, setShowExplicit] = useState(true);
  const [isSavingPrefs, setIsSavingPrefs] = useState(false);

  useEffect(() => {
    if (!profile && !user) return;
    setDisplayName(profile?.display_name || user?.user_metadata?.display_name || user?.email?.split('@')[0] || '');
    setUsername(profile?.username || '');
    setBio(profile?.bio || '');
    setFavoriteGenres(Array.isArray(profile?.favorite_genres) ? profile.favorite_genres : []);
    setAvatarUrl(profile?.avatar_url || '');
    setAudioQuality(profile?.audio_quality_pref || 'auto');
    setAutoplay(profile?.autoplay !== false);
    setShowExplicit(profile?.show_explicit !== false);
  }, [profile, user]);

  const toggleGenre = (genre) => {
    setFavoriteGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre].slice(0, 6)
    );
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    setUploadProgress(0);
    try {
      const result = await uploadImageToCloudinary(file, {
        folder: 'onda/avatars',
        onProgress: setUploadProgress,
      });
      setAvatarUrl(result.url);
      await updateProfile({ avatar_url: result.url, cloudinary_public_id: result.publicId });
      toast.success('Avatar updated', 'Uploaded via Cloudinary and synced to your profile.');
    } catch (err) {
      toast.error('Avatar upload failed', err.message);
    } finally {
      setIsUploadingAvatar(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const errors = {};
    const nameCheck = validateDisplayName(displayName);
    if (!nameCheck.valid) errors.displayName = nameCheck.message;
    const userCheck = validateUsername(username);
    if (!userCheck.valid) errors.username = userCheck.message;
    const bioCheck = validateBio(bio);
    if (!bioCheck.valid) errors.bio = bioCheck.message;
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSaving(true);
    try {
      await updateProfile({
        display_name: displayName.trim(),
        username: username.trim().toLowerCase() || null,
        bio: bio.trim(),
        favorite_genres: favoriteGenres,
      });
      toast.success('Profile saved', 'Your Onda listener identity is up to date.');
    } catch (err) {
      toast.error('Could not save profile', err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSavePreferences = async () => {
    setIsSavingPrefs(true);
    try {
      await updateProfile({
        audio_quality_pref: audioQuality,
        autoplay,
        show_explicit: showExplicit,
      });
      toast.success('Preferences saved', 'Your listening preferences have been updated.');
    } catch (err) {
      toast.error('Could not save preferences', err.message);
    } finally {
      setIsSavingPrefs(false);
    }
  };

  if (isProfileLoading && !profile) return <ProfileSkeleton />;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <GlassCard className="aurora-border-glow p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative self-start">
              <Avatar src={avatarUrl} name={displayName} size="xl" ring />
              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload new avatar"
                className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-surface-card text-ink-primary shadow-lg transition-transform hover:scale-105 hover:bg-surface-hover disabled:opacity-50"
              >
                <Camera className="h-4 w-4 text-brand-mint" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleAvatarChange}
                className="hidden"
                aria-label="Avatar file input"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="emerald">
                  <Sparkles className="h-3.5 w-3.5" />
                  {profile?.subscription_tier || 'Free'} Listener
                </Badge>
                {username && <Badge variant="outline">@{username}</Badge>}
              </div>
              <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                {displayName || 'Onda Listener'}
              </h1>
              <p className="mt-1 text-xs text-ink-muted">{user?.email}</p>
              {isUploadingAvatar && (
                <div className="mt-3 w-48 space-y-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-aurora-gradient transition-all"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-brand-mint">
                    Uploading to Cloudinary ({uploadProgress}%)
                  </p>
                </div>
              )}
            </div>
          </div>
          <Button
            variant="glass"
            size="sm"
            leftIcon={<UploadCloud className="h-4 w-4" />}
            onClick={() => fileInputRef.current?.click()}
            isLoading={isUploadingAvatar}
          >
            Change Avatar
          </Button>
        </div>

        {!isCloudinaryConfigured && (
          <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            Cloudinary avatar uploads require{' '}
            <code className="font-mono">VITE_CLOUDINARY_CLOUD_NAME</code> and{' '}
            <code className="font-mono">VITE_CLOUDINARY_UPLOAD_PRESET</code> in your{' '}
            <code className="font-mono">.env</code> file.
          </div>
        )}
      </GlassCard>

      {/* Tab Bar */}
      <div className="flex overflow-x-auto no-scrollbar">
        <div className="inline-flex shrink-0 rounded-2xl border border-white/10 bg-surface-elevated/70 p-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              aria-selected={activeTab === id}
              className={cn(
                'inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition-all sm:text-sm',
                activeTab === id
                  ? 'bg-white/10 text-ink-primary shadow-sm'
                  : 'text-ink-muted hover:text-ink-primary'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Profile Tab ───────────────────────────────────── */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="grid gap-6 lg:grid-cols-12">
          <GlassCard className="space-y-4 p-6 lg:col-span-7">
            <h2 className="font-display text-lg font-bold text-ink-primary">Listener Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Display Name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your public name"
                required
                error={fieldErrors.displayName}
              />
              <Input
                label="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                placeholder="handle"
                error={fieldErrors.username}
              />
            </div>
            <Textarea
              label="Bio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share your favorite late-night albums, instruments, or sonic moods..."
              maxLength={240}
              hint={`${bio.length}/240 characters`}
              error={fieldErrors.bio}
            />
            <div className="flex items-center justify-between pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                <Shield className="h-3.5 w-3.5 text-brand-mint" />
                Protected by Supabase RLS
              </span>
              <Button type="submit" isLoading={isSaving}>Save Profile</Button>
            </div>
          </GlassCard>

          <GlassCard className="space-y-4 p-6 lg:col-span-5">
            <div>
              <h2 className="font-display text-lg font-bold text-ink-primary">Sonic Taste</h2>
              <p className="mt-1 text-xs text-ink-secondary">
                Select up to 6 genres to shape your recommendations.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {MUSIC_GENRES.map((genre) => {
                const selected = favoriteGenres.includes(genre);
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => toggleGenre(genre)}
                    aria-pressed={selected}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all',
                      selected
                        ? 'border-brand-emerald/50 bg-brand-emerald/20 text-brand-mint shadow-sm'
                        : 'border-white/10 bg-white/[0.04] text-ink-secondary hover:border-white/25 hover:text-ink-primary'
                    )}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    {genre}
                  </button>
                );
              })}
            </div>
          </GlassCard>
        </form>
      )}

      {/* ── Preferences Tab ───────────────────────────────── */}
      {activeTab === 'preferences' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <GlassCard className="space-y-6 p-6 lg:col-span-7">
            <h2 className="font-display text-lg font-bold text-ink-primary">Audio Quality</h2>
            <div className="space-y-3">
              {AUDIO_QUALITY_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={cn(
                    'flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-all',
                    audioQuality === opt.value
                      ? 'border-brand-emerald/50 bg-brand-emerald/10'
                      : 'border-white/10 bg-white/[0.03] hover:border-white/20'
                  )}
                >
                  <input
                    type="radio"
                    name="audioQuality"
                    value={opt.value}
                    checked={audioQuality === opt.value}
                    onChange={() => setAudioQuality(opt.value)}
                    className="h-4 w-4 accent-brand-mint"
                  />
                  <div>
                    <p className="text-sm font-semibold text-ink-primary">{opt.label}</p>
                    <p className="text-xs text-ink-muted">{opt.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="space-y-6 p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-ink-primary">Playback</h2>
            <div className="space-y-5">
              {[
                {
                  id: 'autoplay',
                  label: 'Autoplay',
                  description: 'Automatically play similar songs when your queue ends.',
                  value: autoplay,
                  onChange: setAutoplay,
                },
                {
                  id: 'explicit',
                  label: 'Show Explicit Content',
                  description: 'Include tracks with explicit lyrics in search and recommendations.',
                  value: showExplicit,
                  onChange: setShowExplicit,
                },
              ].map(({ id, label, description, value, onChange }) => (
                <div key={id} className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-ink-primary">{label}</p>
                    <p className="mt-0.5 text-xs text-ink-muted">{description}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={value}
                    onClick={() => onChange((p) => !p)}
                    className={cn(
                      'relative h-6 w-11 shrink-0 rounded-full border transition-colors',
                      value
                        ? 'border-brand-emerald/50 bg-brand-emerald/40'
                        : 'border-white/20 bg-white/10'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
                        value ? 'translate-x-5' : 'translate-x-0.5'
                      )}
                    />
                    <span className="sr-only">{label}</span>
                  </button>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Button onClick={handleSavePreferences} isLoading={isSavingPrefs}>
                Save Preferences
              </Button>
            </div>
          </GlassCard>
        </div>
      )}

      {/* ── Account Tab ───────────────────────────────────── */}
      {activeTab === 'account' && (
        <GlassCard className="space-y-5 p-6">
          <h2 className="font-display text-lg font-bold text-ink-primary">Account Management</h2>
          <p className="text-sm text-ink-secondary">
            Change your password, sign out of all devices, or permanently delete your account.
          </p>
          <Button
            variant="glass"
            leftIcon={<Settings className="h-4 w-4" />}
            onClick={() => setIsAccountModalOpen(true)}
          >
            Open Account Settings
          </Button>
        </GlassCard>
      )}

      <AccountSettingsModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
      />
    </div>
  );
}
