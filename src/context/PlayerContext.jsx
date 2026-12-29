import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { resolveFallbackTracks } from '@/data/catalogFallback';
import { recordTrackPlay } from '@/services/musicService';

const PlayerContext = createContext(null);

const VOLUME_STORAGE_KEY = 'onda_player_volume';

export function PlayerProvider({ children }) {
  const { user } = useAuth();
  const { toast } = useUI();

  const audioRef = useRef(null);
  const initialTracks = useMemo(() => resolveFallbackTracks(), []);

  const [queue, setQueue] = useState(initialTracks);
  const [queueIndex, setQueueIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(initialTracks[0]?.duration_seconds || 0);
  const [volume, setVolumeState] = useState(() => {
    try {
      const saved = parseFloat(localStorage.getItem(VOLUME_STORAGE_KEY));
      return Number.isFinite(saved) ? Math.min(1, Math.max(0, saved)) : 0.8;
    } catch {
      return 0.8;
    }
  });
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState('off'); // 'off' | 'all' | 'one'
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isFullScreenOpen, setIsFullScreenOpen] = useState(false);

  const currentTrack = queue[queueIndex] || null;

  // Keep latest state accessible in audio event callbacks
  const stateRef = useRef({ queue, queueIndex, shuffle, repeatMode, user });
  stateRef.current = { queue, queueIndex, shuffle, repeatMode, user };

  // Initialize single persistent Audio element
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
      setIsBuffering(false);
    };
    const onWaiting = () => setIsBuffering(true);
    const onCanPlay = () => setIsBuffering(false);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      const code = audio.error?.code;
      const reason =
        code === 1
          ? 'Playback aborted.'
          : code === 2
            ? 'Network error while loading audio.'
            : code === 3
              ? 'Audio decoding failed.'
              : code === 4
                ? 'Audio format not supported by this browser.'
                : 'Could not load this audio stream.';
      setIsBuffering(false);
      setIsPlaying(false);
      toast.error('Playback error', reason);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.src = '';
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
    };
  }, [toast]);

  // Sync volume & mute to audio element
  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const loadAndPlayAtIndex = useCallback(
    async (nextQueue, nextIndex, autoPlay = true) => {
      const audio = audioRef.current;
      const track = nextQueue[nextIndex];
      if (!audio || !track) return;

      setQueueIndex(nextIndex);
      setCurrentTime(0);
      setDuration(track.duration_seconds || 0);

      if (!track.audio_url) {
        setIsBuffering(false);
        setIsPlaying(false);
        toast.error('No audio source', `${track.title} has no stream URL.`);
        return;
      }

      if (audio.src !== track.audio_url) {
        setIsBuffering(true);
        audio.src = track.audio_url;
      }

      if (autoPlay) {
        try {
          await audio.play();
          recordTrackPlay(stateRef.current.user?.id, track.id);
          window.dispatchEvent(new CustomEvent('onda:track-played'));
        } catch (err) {
          setIsBuffering(false);
          if (err.name === 'NotAllowedError') {
            toast.info('Tap Play again', 'Browser blocked autoplay until you interact.');
          } else if (err.name !== 'AbortError') {
            console.warn('Audio play interrupted:', err);
            toast.error('Playback failed', err.message || 'Could not start playback.');
          }
        }
      }
    },
    []
  );

  const nextTrack = useCallback(() => {
    const { queue: q, queueIndex: idx, shuffle: isShuffled, repeatMode: repeat } = stateRef.current;
    if (q.length === 0) return;

    if (repeat === 'one') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
      return;
    }

    let targetIndex = idx + 1;
    if (isShuffled && q.length > 1) {
      do {
        targetIndex = Math.floor(Math.random() * q.length);
      } while (targetIndex === idx);
    } else if (targetIndex >= q.length) {
      if (repeat === 'all') {
        targetIndex = 0;
      } else {
        setIsPlaying(false);
        return;
      }
    }

    loadAndPlayAtIndex(q, targetIndex, true);
  }, [loadAndPlayAtIndex]);

  // Attach ended handler referencing latest nextTrack
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;
    const onEnded = () => nextTrack();
    audio.addEventListener('ended', onEnded);
    return () => audio.removeEventListener('ended', onEnded);
  }, [nextTrack]);

  const prevTrack = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    const { queue: q, queueIndex: idx, repeatMode: repeat } = stateRef.current;
    if (q.length === 0) return;

    let targetIndex = idx - 1;
    if (targetIndex < 0) {
      targetIndex = repeat === 'all' ? q.length - 1 : 0;
    }
    loadAndPlayAtIndex(q, targetIndex, true);
  }, [loadAndPlayAtIndex]);

  const playTrack = useCallback(
    (track, trackList = null) => {
      if (!track) return;
      const nextQueue = Array.isArray(trackList) && trackList.length > 0 ? trackList : queue;
      let idx = nextQueue.findIndex((item) => item.id === track.id);

      let finalQueue = nextQueue;
      if (idx === -1) {
        finalQueue = [track, ...nextQueue];
        idx = 0;
      }

      setQueue(finalQueue);
      loadAndPlayAtIndex(finalQueue, idx, true);
    },
    [queue, loadAndPlayAtIndex]
  );

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (!audio.src) {
      await loadAndPlayAtIndex(queue, queueIndex, true);
      return;
    }

    if (audio.paused) {
      try {
        await audio.play();
      } catch (err) {
        console.warn('Resume failed:', err);
      }
    } else {
      audio.pause();
    }
  }, [currentTrack, queue, queueIndex, loadAndPlayAtIndex]);

  const seek = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(0, Math.min(seconds, audio.duration || duration || 0));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, [duration]);

  const setVolume = useCallback((nextVol) => {
    const clamped = Math.min(1, Math.max(0, nextVol));
    setVolumeState(clamped);
    if (clamped > 0) setIsMuted(false);
    try {
      localStorage.setItem(VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // ignore
    }
  }, []);

  const toggleMute = useCallback(() => setIsMuted((prev) => !prev), []);
  const toggleShuffle = useCallback(() => setShuffle((prev) => !prev), []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      if (prev === 'off') return 'all';
      if (prev === 'all') return 'one';
      return 'off';
    });
  }, []);

  const addToQueue = useCallback(
    (track) => {
      if (!track) return;
      setQueue((prev) => {
        if (prev.some((item) => item.id === track.id)) return prev;
        return [...prev, track];
      });
      toast.info('Added to queue', track.title);
    },
    [toast]
  );

  const removeFromQueue = useCallback(
    (index) => {
      setQueue((prev) => {
        if (prev.length <= 1) return prev;
        const next = prev.filter((_, i) => i !== index);
        if (index < queueIndex) {
          setQueueIndex((i) => Math.max(0, i - 1));
        } else if (index === queueIndex) {
          const nextIdx = Math.min(index, next.length - 1);
          loadAndPlayAtIndex(next, nextIdx, isPlaying);
        }
        return next;
      });
    },
    [queueIndex, isPlaying, loadAndPlayAtIndex]
  );

  const moveQueueItem = useCallback((fromIndex, toIndex) => {
    setQueue((prev) => {
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= prev.length ||
        toIndex >= prev.length ||
        fromIndex === toIndex
      ) {
        return prev;
      }
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);

      setQueueIndex((currentIdx) => {
        if (currentIdx === fromIndex) return toIndex;
        if (fromIndex < currentIdx && toIndex >= currentIdx) return currentIdx - 1;
        if (fromIndex > currentIdx && toIndex <= currentIdx) return currentIdx + 1;
        return currentIdx;
      });

      return next;
    });
  }, []);

  const clearUpcomingQueue = useCallback(() => {
    if (!currentTrack) return;
    setQueue([currentTrack]);
    setQueueIndex(0);
    toast.info('Queue cleared', 'Kept only the current track.');
  }, [currentTrack, toast]);

  const playQueueAt = useCallback(
    (index) => {
      loadAndPlayAtIndex(queue, index, true);
    },
    [queue, loadAndPlayAtIndex]
  );

  const value = useMemo(
    () => ({
      currentTrack,
      queue,
      queueIndex,
      isPlaying,
      isBuffering,
      currentTime,
      duration,
      volume,
      isMuted,
      shuffle,
      repeatMode,
      isQueueOpen,
      isFullScreenOpen,
      playTrack,
      togglePlay,
      nextTrack,
      prevTrack,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      addToQueue,
      removeFromQueue,
      moveQueueItem,
      clearUpcomingQueue,
      playQueueAt,
      setIsQueueOpen,
      toggleQueueDrawer: () => setIsQueueOpen((p) => !p),
      setIsFullScreenOpen,
      openFullScreen: () => setIsFullScreenOpen(true),
      closeFullScreen: () => setIsFullScreenOpen(false),
    }),
    [
      currentTrack,
      queue,
      queueIndex,
      isPlaying,
      isBuffering,
      currentTime,
      duration,
      volume,
      isMuted,
      shuffle,
      repeatMode,
      isQueueOpen,
      isFullScreenOpen,
      playTrack,
      togglePlay,
      nextTrack,
      prevTrack,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      addToQueue,
      removeFromQueue,
      moveQueueItem,
      clearUpcomingQueue,
      playQueueAt,
    ]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return ctx;
}
