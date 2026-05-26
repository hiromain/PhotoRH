import Sidebar from './Sidebar.jsx';
import PhotoGrid from '../PhotoGrid/PhotoGrid.jsx';
import PhotoDetail from '../PhotoDetail/PhotoDetail.jsx';
import ScanProgress from '../Scanner/ScanProgress.jsx';
import { usePhotoStore, useUiStore } from '../../store/useStore.js';

export default function AppShell() {
  const selectedId = usePhotoStore((s) => s.selectedId);
  const detailOpen = useUiStore((s) => s.detailOpen);
  const openDetail = useUiStore((s) => s.openDetail);

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <ScanProgress />

        {/* Toolbar */}
        <div className="main-toolbar">
          <span style={{ fontSize: 13, color: 'var(--text-2)' }}>
            {usePhotoStore.getState().totalCount} photos
          </span>
          {selectedId && (
            <button className="btn btn-accent" onClick={openDetail}>
              Voir les détails
            </button>
          )}
        </div>

        <PhotoGrid />
      </main>

      {detailOpen && <PhotoDetail />}
    </div>
  );
}
