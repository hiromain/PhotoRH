import { useTagStore, usePhotoStore } from '../../store/useStore.js';
import TagBadge from './TagBadge.jsx';

export default function TagList({ onNewTag }) {
  const tags       = useTagStore((s) => s.tags);
  const setFilter  = usePhotoStore((s) => s.setFilter);
  const activeTagId = usePhotoStore((s) => s.activeTagId);

  return (
    <div className="sidebar-section" style={{ flex: 1, overflowY: 'auto' }}>
      <h3>Tags</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {tags.map((tag) => (
          <div
            key={tag.id}
            className={`sidebar-item${activeTagId === tag.id ? ' active' : ''}`}
            onClick={() => setFilter({ tagId: tag.id })}
          >
            <span className="tag-dot" style={{ background: tag.color, width: 8, height: 8 }} />
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {tag.name}
            </span>
            {tag.shortcut && (
              <kbd style={{
                fontSize: 10, opacity: 0.5,
                background: 'rgba(255,255,255,0.08)',
                borderRadius: 3, padding: '1px 4px',
              }}>
                {tag.shortcut}
              </kbd>
            )}
          </div>
        ))}
        <button
          className="sidebar-item btn"
          style={{ border: 'none', background: 'none', marginTop: 4,
                   justifyContent: 'flex-start', color: 'var(--text-muted)' }}
          onClick={onNewTag}
        >
          + Nouveau tag
        </button>
      </div>
    </div>
  );
}
