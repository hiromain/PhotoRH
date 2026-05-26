import { useRef, useMemo, useEffect } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { usePhotoStore, useUiStore } from '../../store/useStore.js';
import PhotoCard from './PhotoCard.jsx';

const CELL_HEIGHT = 200; // px

export default function PhotoGrid() {
  const photos      = usePhotoStore((s) => s.photos);
  const totalCount  = usePhotoStore((s) => s.totalCount);
  const isLoading   = usePhotoStore((s) => s.isLoading);
  const loadMore    = usePhotoStore((s) => s.loadMore);
  const columnCount = useUiStore((s) => s.columnCount);

  const parentRef = useRef(null);

  const rows = useMemo(() => {
    const result = [];
    for (let i = 0; i < photos.length; i += columnCount)
      result.push(photos.slice(i, i + columnCount));
    return result;
  }, [photos, columnCount]);

  const virtualizer = useVirtualizer({
    count:            rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize:     () => CELL_HEIGHT + 4, // + gap
    overscan:         5,
  });

  // Infinite scroll
  useEffect(() => {
    const items = virtualizer.getVirtualItems();
    if (!items.length) return;
    const last = items[items.length - 1];
    if (last.index >= rows.length - 3 && photos.length < totalCount && !isLoading) {
      loadMore();
    }
  }, [virtualizer.getVirtualItems()]);

  if (!photos.length && !isLoading) {
    return (
      <div className="empty-state">
        <h2>Aucune photo indexée</h2>
        <p>Cliquez sur "Ajouter un dossier" dans la barre latérale pour démarrer l'indexation.</p>
      </div>
    );
  }

  return (
    <div ref={parentRef} className="photo-grid-scroll">
      <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {virtualizer.getVirtualItems().map((vRow) => (
          <div
            key={vRow.index}
            style={{
              position: 'absolute',
              top:  vRow.start,
              left: 0,
              right: 0,
              height: CELL_HEIGHT,
              display: 'flex',
              gap: 4,
              padding: '0 2px',
            }}
          >
            {rows[vRow.index]?.map((photo) => (
              <PhotoCard key={photo.id} photo={photo} />
            ))}
            {/* Pad last row with empty spacers so cards keep uniform width */}
            {vRow.index === rows.length - 1 &&
              Array.from({ length: columnCount - (photos.length % columnCount || columnCount) }).map((_, i) => (
                <div key={`pad-${i}`} style={{ flex: '1 1 0', minWidth: 0 }} />
              ))
            }
          </div>
        ))}
      </div>
      {isLoading && (
        <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
          Chargement…
        </div>
      )}
    </div>
  );
}
