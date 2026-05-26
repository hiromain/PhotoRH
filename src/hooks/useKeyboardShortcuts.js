import { useEffect } from 'react';
import { usePhotoStore, useTagStore } from '../store/useStore.js';

export function useKeyboardShortcuts() {
  const selectPhoto     = usePhotoStore((s) => s.selectPhoto);
  const photos          = usePhotoStore((s) => s.photos);
  const selectedId      = usePhotoStore((s) => s.selectedId);
  const applyTagToPhoto = useTagStore((s) => s.applyTagToPhoto);
  const getShortcutMap  = useTagStore((s) => s.getShortcutMap);

  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      // 1-9: apply quick tag to selected photo
      if (e.key >= '1' && e.key <= '9') {
        const shortcutMap = getShortcutMap();
        const tag = shortcutMap[parseInt(e.key, 10)];
        if (tag && selectedId) {
          applyTagToPhoto(selectedId, tag.id);
        }
        return;
      }

      const idx = photos.findIndex((p) => p.id === selectedId);

      if (e.key === 'ArrowRight' && idx < photos.length - 1) {
        selectPhoto(photos[idx + 1].id);
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        selectPhoto(photos[idx - 1].id);
      } else if (e.key === 'Escape') {
        selectPhoto(null);
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [photos, selectedId, selectPhoto, applyTagToPhoto, getShortcutMap]);
}
