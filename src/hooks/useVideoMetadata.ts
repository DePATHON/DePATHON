import { useEffect, useState, type RefObject } from 'react';

export interface VideoMetadataState {
  duration: number;
  videoWidth: number;
  videoHeight: number;
  isMetadataLoaded: boolean;
  isCanPlay: boolean;
  hasError: boolean;
}

/**
 * Tracks HTML5 video metadata, readiness, and load errors without duplicate listeners.
 */
export function useVideoMetadata(
  videoRef: RefObject<HTMLVideoElement | null>,
  src: string,
): VideoMetadataState {
  const [state, setState] = useState<VideoMetadataState>({
    duration: 0,
    videoWidth: 0,
    videoHeight: 0,
    isMetadataLoaded: false,
    isCanPlay: false,
    hasError: false,
  });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setState({
      duration: 0,
      videoWidth: 0,
      videoHeight: 0,
      isMetadataLoaded: false,
      isCanPlay: false,
      hasError: false,
    });

    const handleLoadedMetadata = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      setState((prev) => ({
        ...prev,
        duration,
        videoWidth: video.videoWidth || 0,
        videoHeight: video.videoHeight || 0,
        isMetadataLoaded: duration > 0,
        hasError: false,
      }));
    };

    const handleCanPlay = () => {
      setState((prev) => ({
        ...prev,
        isCanPlay: true,
      }));
    };

    const handleError = () => {
      setState((prev) => ({
        ...prev,
        hasError: true,
        isMetadataLoaded: false,
      }));
    };

    // Handle case where metadata is already cached before listener attaches
    if (video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) {
      handleLoadedMetadata();
    }
    if (video.readyState >= 3) {
      handleCanPlay();
    }

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
    };
  }, [videoRef, src]);

  return state;
}

