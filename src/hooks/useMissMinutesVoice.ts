import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';

const VOICE_PLAYBACK_RATE = 1.15;

export interface UseMissMinutesVoiceOptions {
  muted: boolean;
  prefersReducedMotion?: boolean;
}

export interface UseMissMinutesVoiceResult {
  playLine: (src: string, onEnded?: () => void, onStart?: () => void, onBlocked?: () => void) => void;
  stop: () => void;
  unlockAudio: () => void;
  isAudioPlaying: boolean;
  audioDurationMs: number | null;
  mouthAmplitudeRef: MutableRefObject<number>;
  audioBlocked: boolean;
}

interface PendingLine {
  src: string;
  onEnded?: () => void;
  onStart?: () => void;
  onBlocked?: () => void;
}

export function useMissMinutesVoice({
  muted,
  prefersReducedMotion = false,
}: UseMissMinutesVoiceOptions): UseMissMinutesVoiceResult {
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioDurationMs, setAudioDurationMs] = useState<number | null>(null);
  const [audioBlocked, setAudioBlocked] = useState(false);

  const mouthAmplitudeRef = useRef<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const rafRef = useRef<number | null>(null);
  const onEndedRef = useRef<(() => void) | undefined>(undefined);
  const pendingPlayRef = useRef<PendingLine | null>(null);
  const mutedRef = useRef<boolean>(muted);
  const playSeqRef = useRef<number>(0);
  const playLineRef = useRef<
    ((src: string, onEnded?: () => void, onStart?: () => void, onBlocked?: () => void) => void) | null
  >(null);

  useEffect(() => {
    mutedRef.current = muted;
    if (audioRef.current) {
      audioRef.current.muted = muted;
    }
    if (muted) {
      mouthAmplitudeRef.current = 0;
    }
  }, [muted]);

  const cancelRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    mouthAmplitudeRef.current = 0;
  }, []);

  const ensureAudioElement = useCallback(() => {
    if (typeof window === 'undefined') return null;

    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.muted = mutedRef.current;
      audio.defaultPlaybackRate = VOICE_PLAYBACK_RATE;
      audio.playbackRate = VOICE_PLAYBACK_RATE;
      audio.preservesPitch = true;
      audioRef.current = audio;
    }

    return audioRef.current;
  }, []);

  // Only create MediaElementAudioSourceNode once AudioContext.state === 'running'
  // so a suspended AudioContext never mutes native <audio> playback.
  const attachAnalyserIfRunning = useCallback(() => {
    const audio = audioRef.current;
    const ctx = audioCtxRef.current;
    if (!audio || !ctx || ctx.state !== 'running' || sourceNodeRef.current) {
      return;
    }

    try {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.65;

      const source = ctx.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      analyserRef.current = analyser;
      sourceNodeRef.current = source;
      freqDataRef.current = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    } catch {
      // Fallback gracefully if MediaElementAudioSourceNode cannot be attached
    }
  }, []);

  const startAmplitudeLoop = useCallback(() => {
    cancelRaf();
    if (prefersReducedMotion || mutedRef.current) return;

    const tick = () => {
      const analyser = analyserRef.current;
      const bins = freqDataRef.current;
      const audio = audioRef.current;

      if (!audio || audio.paused || audio.ended || mutedRef.current) {
        mouthAmplitudeRef.current = 0;
        rafRef.current = null;
        return;
      }

      if (analyser && bins) {
        analyser.getByteFrequencyData(bins);
        // Speech energy band (roughly 150Hz - 3.5kHz)
        const startBin = 1;
        const endBin = Math.min(18, bins.length - 1);
        let sum = 0;
        for (let i = startBin; i <= endBin; i += 1) {
          sum += bins[i];
        }
        const avg = sum / Math.max(1, endBin - startBin + 1);
        const normalized = Math.min(1, Math.max(0, (avg - 14) / 115));
        const prev = mouthAmplitudeRef.current;
        mouthAmplitudeRef.current = prev + (normalized - prev) * 0.38;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [cancelRaf, prefersReducedMotion]);

  const stop = useCallback(() => {
    playSeqRef.current += 1;
    onEndedRef.current = undefined;
    pendingPlayRef.current = null;
    cancelRaf();

    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore if metadata not loaded
      }
    }

    setIsAudioPlaying(false);
    setAudioDurationMs(null);
  }, [cancelRaf]);

  const playLine = useCallback(
    (src: string, onEnded?: () => void, onStart?: () => void, onBlocked?: () => void) => {
      stop();

      if (mutedRef.current) {
        return;
      }

      const audio = ensureAudioElement();
      if (!audio) return;

      if (audioCtxRef.current?.state === 'suspended') {
        void audioCtxRef.current.resume().catch(() => {});
      }
      attachAnalyserIfRunning();

      const seq = playSeqRef.current;
      onEndedRef.current = onEnded;

      const handleLoadedMetadata = () => {
        if (playSeqRef.current !== seq) return;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setAudioDurationMs(Math.round((audio.duration / VOICE_PLAYBACK_RATE) * 1000));
        }
      };

      const handleEnded = () => {
        if (playSeqRef.current !== seq) return;
        cancelRaf();
        setIsAudioPlaying(false);
        const cb = onEndedRef.current;
        onEndedRef.current = undefined;
        cb?.();
      };

      const handleError = () => {
        if (playSeqRef.current !== seq) return;
        cancelRaf();
        setIsAudioPlaying(false);
        setAudioDurationMs(null);
        onEndedRef.current = undefined;
      };

      audio.onloadedmetadata = handleLoadedMetadata;
      audio.onended = handleEnded;
      audio.onerror = handleError;
      audio.muted = mutedRef.current;
      audio.defaultPlaybackRate = VOICE_PLAYBACK_RATE;
      audio.playbackRate = VOICE_PLAYBACK_RATE;
      audio.preservesPitch = true;
      audio.src = src;

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (playSeqRef.current !== seq) {
              audio.pause();
              return;
            }
            pendingPlayRef.current = null;
            setAudioBlocked(false);
            setIsAudioPlaying(true);
            attachAnalyserIfRunning();
            startAmplitudeLoop();
            onStart?.();
          })
          .catch((err: unknown) => {
            if (playSeqRef.current !== seq) return;
            cancelRaf();
            setIsAudioPlaying(false);
            if (err instanceof DOMException && err.name === 'NotAllowedError') {
              pendingPlayRef.current = { src, onEnded, onStart, onBlocked };
              setAudioBlocked(true);
              onBlocked?.();
            }
          });
      }
    },
    [attachAnalyserIfRunning, cancelRaf, ensureAudioElement, startAmplitudeLoop, stop],
  );

  useEffect(() => {
    playLineRef.current = playLine;
  }, [playLine]);

  const unlockAudio = useCallback(() => {
    if (typeof window === 'undefined') return;
    const audio = ensureAudioElement();

    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (AudioCtx && !audioCtxRef.current) {
      try {
        audioCtxRef.current = new AudioCtx();
      } catch {
        // Ignore AudioContext creation failure
      }
    }

    // Prime HTMLAudioElement inside the user gesture if nothing is loaded yet
    if (audio && !audio.src && !pendingPlayRef.current) {
      audio.src =
        'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      const primePromise = audio.play();
      if (primePromise !== undefined) {
        primePromise
          .then(() => {
            audio.pause();
            audio.removeAttribute('src');
            setAudioBlocked(false);
          })
          .catch(() => {
            audio.removeAttribute('src');
          });
      }
    }

    const replayPending = () => {
      const pending = pendingPlayRef.current;
      if (pending && !mutedRef.current) {
        pendingPlayRef.current = null;
        playLineRef.current?.(pending.src, pending.onEnded, pending.onStart, pending.onBlocked);
      }
    };

    const ctx = audioCtxRef.current;
    if (ctx) {
      if (ctx.state === 'running') {
        attachAnalyserIfRunning();
        replayPending();
      } else if (ctx.state === 'suspended') {
        void ctx
          .resume()
          .then(() => {
            attachAnalyserIfRunning();
            replayPending();
          })
          .catch(() => {
            // Ignore resume failure prior to user gesture
          });
      }
    } else {
      replayPending();
    }
  }, [attachAnalyserIfRunning, ensureAudioElement]);

  // Global first-gesture unlock so any click/tap/keypress on the page unlocks audio
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleFirstGesture = () => {
      unlockAudio();
    };

    window.addEventListener('pointerdown', handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleFirstGesture, { capture: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture, { capture: true });
      window.removeEventListener('touchstart', handleFirstGesture, { capture: true });
      window.removeEventListener('keydown', handleFirstGesture, { capture: true });
    };
  }, [unlockAudio]);

  // Full cleanup on unmount
  useEffect(() => {
    return () => {
      playSeqRef.current += 1;
      pendingPlayRef.current = null;
      cancelRaf();

      const audio = audioRef.current;
      if (audio) {
        audio.onloadedmetadata = null;
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.removeAttribute('src');
        audioRef.current = null;
      }

      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.disconnect();
        } catch {
          // Ignore disconnect errors
        }
        sourceNodeRef.current = null;
      }

      if (analyserRef.current) {
        try {
          analyserRef.current.disconnect();
        } catch {
          // Ignore disconnect errors
        }
        analyserRef.current = null;
      }

      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {
          // Ignore close errors
        });
        audioCtxRef.current = null;
      }
    };
  }, [cancelRaf]);

  return {
    playLine,
    stop,
    unlockAudio,
    isAudioPlaying,
    audioDurationMs,
    mouthAmplitudeRef,
    audioBlocked,
  };
}
