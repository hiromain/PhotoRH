import { useState } from 'react';
import { open } from '@tauri-apps/plugin-dialog';
import { usePhotoStore, useScannerStore, useTagStore } from '../../store/useStore.js';
import { useScanner } from '../../hooks/useScanner.js';
import TagList from '../TagPanel/TagList.jsx';
import TagEditor from '../TagPanel/TagEditor.jsx';

export default function Sidebar() {
  const { scan }       = useScanner();
  const directories    = useScannerStore((s) => s.directories);
  const isScanning     = useScannerStore((s) => s.isScanning);
  const setFilter      = usePhotoStore((s) => s.setFilter);
  const activeDir      = usePhotoStore((s) => s.activeDirectory);
  const [showTagEditor, setShowTagEditor] = useState(false);

  const handleAddFolder = async () => {
    const selected = await open({ directory: true, multiple: false });
    if (selected) {
      await scan(selected);
    }
  };

  return (
    <aside className="sidebar">
      {/* Logo / app name */}
      <div style={{ padding: 'var(--sp-4)', borderBottom: '1px solid var(--glass-border)' }}>
        <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: '-0.02em' }}>
          Photo<span style={{ color: 'var(--accent)' }}>RH</span>
        </span>
      </div>

      {/* All photos shortcut */}
      <div className="sidebar-section">
        <div
          className={`sidebar-item${!activeDir && !usePhotoStore.getState().activeTagId ? ' active' : ''}`}
          onClick={() => setFilter({})}
        >
          ▦ &nbsp;Toutes les photos
        </div>
      </div>

      {/* Indexed folders */}
      <div className="sidebar-section" style={{ flex: '0 0 auto' }}>
        <h3>Dossiers</h3>
        {directories.map((dir) => (
          <div
            key={dir.id}
            className={`sidebar-item${activeDir === dir.path ? ' active' : ''}`}
            onClick={() => setFilter({ directory: dir.path })}
            title={dir.path}
          >
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {dir.path.split(/[/\\]/).filter(Boolean).pop() ?? dir.path}
            </span>
            <span style={{ fontSize: 11, opacity: 0.45 }}>{dir.photo_count}</span>
          </div>
        ))}
        <button
          className="sidebar-item"
          style={{ color: 'var(--text-muted)', border: 'none', background: 'none', cursor: 'pointer',
                   marginTop: 4, width: '100%', justifyContent: 'flex-start', display: 'flex' }}
          onClick={handleAddFolder}
          disabled={isScanning}
        >
          + Ajouter un dossier
        </button>
      </div>

      {/* Tags */}
      <TagList onNewTag={() => setShowTagEditor(true)} />

      {showTagEditor && <TagEditor onClose={() => setShowTagEditor(false)} />}
    </aside>
  );
}
