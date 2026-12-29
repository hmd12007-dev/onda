import { useEffect, useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useUI } from '@/context/UIContext';
import { DEFAULT_PLAYLIST_COVERS } from '@/data/catalogFallback';
import { uploadImageToCloudinary } from '@/lib/cloudinary';
import { cn } from '@/utils/cn';

export function PlaylistModal({
  isOpen,
  onClose,
  initialPlaylist = null,
  onSubmit,
}) {
  const { toast } = useUI();
  const fileRef = useRef(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(initialPlaylist?.title || '');
    setDescription(initialPlaylist?.description || '');
    setCoverUrl(initialPlaylist?.cover_url || '');
    setIsPublic(initialPlaylist?.is_public ?? true);
  }, [isOpen, initialPlaylist]);

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingCover(true);
    setProgress(0);
    try {
      const res = await uploadImageToCloudinary(file, {
        folder: 'onda/playlists',
        onProgress: setProgress,
      });
      setCoverUrl(res.url);
      toast.success('Cover uploaded', 'Cloudinary image attached.');
    } catch (err) {
      toast.error('Upload failed', err.message);
    } finally {
      setUploadingCover(false);
      setProgress(0);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Title required', 'Please enter a playlist name.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        coverUrl,
        isPublic,
      });
      onClose();
    } catch (err) {
      toast.error('Save failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialPlaylist ? 'Edit Playlist' : 'Create Playlist'}
      description="Customize your playlist cover, title, and visibility."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            disabled={uploadingCover}
            onClick={() => fileRef.current?.click()}
            className="group relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/20 bg-surface-elevated hover:border-brand-mint"
          >
            {coverUrl ? (
              <img
                src={coverUrl}
                alt="Playlist cover"
                className="h-full w-full object-cover"
              />
            ) : (
              <ImagePlus className="h-6 w-6 text-ink-muted group-hover:text-brand-mint" />
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleCoverUpload}
              className="hidden"
            />
          </button>

          <div className="flex-1 text-xs text-ink-secondary space-y-1">
            <p className="font-semibold text-ink-primary">Playlist Cover Art</p>
            <p>Upload via Cloudinary (max 5MB) or pick a cover below.</p>
            {uploadingCover && (
              <p className="font-medium text-brand-mint">Uploading {progress}%...</p>
            )}
          </div>
        </div>

        {/* Quick-Pick Curated Playlist Covers */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Quick-Pick Covers
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {DEFAULT_PLAYLIST_COVERS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setCoverUrl(preset.url)}
                title={preset.label}
                className={cn(
                  'h-12 w-12 shrink-0 overflow-hidden rounded-xl ring-2 transition-transform hover:scale-105',
                  coverUrl === preset.url
                    ? 'ring-brand-emerald'
                    : 'ring-white/10 hover:ring-white/30'
                )}
              >
                <img
                  src={preset.url}
                  alt={preset.label}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Playlist Title"
          placeholder="Late Night Telemetry"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <Textarea
          label="Description"
          rows={3}
          placeholder="What mood or vibe defines this collection?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <label className="flex items-center gap-2.5 text-sm text-ink-secondary cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="h-4 w-4 rounded border-white/20 bg-surface-elevated accent-brand-emerald"
          />
          <span>Make this playlist public</span>
        </label>

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={saving}>
            {initialPlaylist ? 'Save Changes' : 'Create Playlist'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
