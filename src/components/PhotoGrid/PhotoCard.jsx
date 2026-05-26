import { useCallback } from 'react';
import { convertFileSrc } from '@tauri-apps/api/core';
import { usePhotoStore, useTagStore } from '../../store/useStore.js';

export default function PhotoCard({ photo }) {
  const selectedId  = usePhotoStore((s) => s.selectedId);
  const selectPhoto = usePhotoStore((s) => s.selectPhoto);
  const photoTags   = useTagStore((s) => s.photoTags[photo.id] ?? []);

  const isSelected = photo.id === selectedId;

  const handleClick = useCallback(() => {
    selectPhoto(photo.id);
  }, [photo.id, selectPhoto]);

  return (
    <div
      className={`photo-card${isSelected ? ' selected' : ''}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-selected={isSelected}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
    >
      <img
        src={convertFileSrc(photo.path)}
        alt={photo.filename}
        loading="lazy"
        decoding="async"
      />
      {photoTags.length > 0 && (
        <div style={{ position: 'absolute', top: 4, left: 4, display: 'flex', gap: 3, flexWrap: 'wrap' }}>
          {photoTags.slice(0, 3).map((tag) => (
            <span
              key={tag.id}
              className="tag-badge"
              style={{ background: tag.color + '33', borderColor: tag.color + '55' }}
            >
              <span className="tag-dot" style={{ background: tag.color }} />
              {tag.shortcut ? tag.shortcut : tag.name.slice(0, 8)}
            </span>
          ))}
        </div>
      )}
      <div className="photo-card__overlay">
        <span className="photo-card__filename">{photo.filename}</span>
      </div>
    </div>
  );
}
