import { useState, useEffect, useCallback } from 'react';
import { DEFAULT_MEDIA_MANIFEST } from '../config/salonData';
import type { MediaManifest, MediaSlotKey } from '../utils/imageOptimizer';

export function useMediaManifest() {
  const [manifest, setManifest] = useState<MediaManifest>(DEFAULT_MEDIA_MANIFEST);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshMedia = useCallback(async () => {
    try {
      const response = await fetch('/api/media', { cache: 'no-store' });
      if (!response.ok) return;
      const data = (await response.json()) as MediaManifest;
      if (data && data.slots) {
        setManifest(data);
      }
    } catch {
      // Keep current/default Indian beauty media manifest on transient errors
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMedia();
  }, [refreshMedia]);

  const getSlotUrl = useCallback(
    (slotKey: MediaSlotKey): string | null => {
      if (Object.prototype.hasOwnProperty.call(manifest.slots, slotKey)) {
        return manifest.slots[slotKey];
      }
      return DEFAULT_MEDIA_MANIFEST.slots[slotKey];
    },
    [manifest.slots]
  );

  return {
    manifest,
    isLoading,
    refreshMedia,
    getSlotUrl,
    setManifest,
  };
}
