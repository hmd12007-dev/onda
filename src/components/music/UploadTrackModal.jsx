import { useRef, useState } from 'react';
import { ImagePlus, Music2, UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { MUSIC_GENRES } from '@/data/mockCatalog';
import { useUI } from '@/context/UIContext';
import {
  isCloudinaryConfigured,
  uploadAudioToCloudinary,
  uploadImageToCloudinary,
} from '@/lib/cloudinary';
import { createUploadedTrack } from '@/services/musicService';

export function UploadTrackModal({ isOpen, onClose, onUploaded }) {
  const { toast } = useUI();
  const audioInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [artistName, setArtistName] = useState('');
  const [genre, setGenre] = useState('Electronic');
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [progress, setProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const handleCoverSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !artistName.trim() || !audioFile) {
      toast.error('Missing fields', 'Please add a title, artist name, and audio file.');
      return;
    }

    setSubmitting(true);
    setProgress(0);
    try {
      const audioRes = await uploadAudioToCloudinary(audioFile, {
        folder: 'onda/audio',
        onProgress: (p) => setProgress(Math.round(p * 0.8)),
      });

      let coverUrl = '';
      if (coverFile) {
        const imgRes = await uploadImageToCloudinary(coverFile, {
          folder: 'onda/covers',
          onProgress: (p) => setProgress(80 + Math.round(p * 0.2)),
        });
        coverUrl = imgRes.url;
      }

      const track = await createUploadedTrack({
        title,
        artistName,
        genre,
        durationSeconds: audioRes.duration || 180,
        audioUrl: audioRes.url,
        coverUrl,
        cloudinaryPublicId: audioRes.publicId,
      });

      toast.success('Track published!', `${track.title} is ready to stream.`);
      onUploaded?.(track);
      onClose();
    } catch (err) {
      toast.error('Upload failed', err.message);
    } finally {
      setSubmitting(false);
      setProgress(0);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Upload Audio Track"
      description="Upload lossless or MP3 audio + cover art directly via Cloudinary."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {!isCloudinaryConfigured && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            Configure <code className="font-mono">VITE_CLOUDINARY_CLOUD_NAME</code> and{' '}
            <code className="font-mono">VITE_CLOUDINARY_UPLOAD_PRESET</code> in{' '}
            <code className="font-mono">.env</code> to enable uploads.
          </div>
        )}

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => coverInputRef.current?.click()}
            className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/20 bg-surface-elevated hover:border-brand-mint"
          >
            {coverPreview ? (
              <img src={coverPreview} alt="Cover preview" className="h-full w-full object-cover" />
            ) : (
              <ImagePlus className="h-6 w-6 text-ink-muted" />
            )}
            <input
              ref={coverInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleCoverSelect}
              className="hidden"
            />
          </button>

          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            className="flex flex-1 items-center gap-3 rounded-2xl border border-dashed border-white/20 bg-surface-elevated/70 p-4 text-left hover:border-brand-cyan"
          >
            <Music2 className="h-6 w-6 shrink-0 text-brand-mint" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink-primary">
                {audioFile ? audioFile.name : 'Choose Audio File'}
              </p>
              <p className="text-xs text-ink-muted">MP3, WAV, FLAC, M4A, OGG (max 50MB)</p>
            </div>
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"
              onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Track Title"
            placeholder="Midnight Echo"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Input
            label="Artist Name"
            placeholder="Your Artist Name"
            value={artistName}
            onChange={(e) => setArtistName(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
            Genre
          </label>
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-surface-elevated px-3.5 py-2.5 text-sm text-ink-primary focus:border-brand-mint focus:outline-none"
          >
            {MUSIC_GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        {submitting && (
          <div className="space-y-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-aurora-gradient transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-brand-mint">Uploading to Cloudinary ({progress}%)...</p>
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={submitting}
            leftIcon={<UploadCloud className="h-4 w-4" />}
          >
            Publish Track
          </Button>
        </div>
      </form>
    </Modal>
  );
}
